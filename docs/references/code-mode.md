# Reference — Code Mode (Anthropic, Claude Code)

Việt Nguyễn (Senior AI engineer, Berlin), "Code Mode: Tính năng giúp Claude
Code tiết kiệm 90% token" — a walkthrough of Anthropic's Code Mode feature
in Claude Code, with a live on/off demo.

- Video: <https://www.youtube.com/watch?v=IZY72dM9bTA>

## What Code Mode is

- An **experimental feature, off by default**, in Claude Code v2.1.323 and
  above (shipped 12/11/2026). Anthropic notes its syntax and default
  behaviour may change.
- **Same model, different tool use.** Without Code Mode, Claude calls tools
  one at a time and reads every result: search with Bash, call Read, call
  Edit, and the model participates in every intermediate step. With Code
  Mode, **Claude writes a small JavaScript program that makes the tool calls
  itself**, and Claude Code runs that code in the session. Only what matters
  returns to the model.
- Implementation: Code Mode operates through two tools, `repl` and `poll`.
  The REPL is a JavaScript session that stays active for the whole Claude
  Code session. Bash commands, file reads, edits, web fetches, and MCP
  functions all appear inside it as callable JavaScript functions. Because
  the process keeps running, a variable defined in one call is still in
  memory for the next — Claude can store a dataset once, then filter or
  transform it later without downloading or parsing it again.
- Inside a single script, Claude can loop over hundreds of files, run calls
  in parallel with `Promise.all`, total rows with `reduce`, remove
  duplicates with `Set`, and filter rows — all before any result returns to
  the context window.

## Why normal tool calling burns tokens

Two hidden overheads:

1. **Tool definitions, every round.** Independent evaluator bestagent.dev
   disassembled the request payload and found that without Code Mode, Claude
   Code sent **16 built-in tool definitions** to the model by default in each
   round, and the first round alone reached about **38,000 tokens**. With
   Code Mode the model-facing tool list shrinks to **3 core entry points**,
   and bestagent.dev measured the first request falling from about 38,000 to
   about 22,000 tokens. Bicameral measured a fixed reduction of roughly
   13,100 tokens per round across four models.
2. **Intermediate results stay in history.** Many tool return values only
   need a quick glance to filter out a few lines of useful content, but
   under round-by-round calling the entire log and the whole batch of
   original records must all be kept in the conversation history. In
   Bicameral's test, pulling 120 work orders through MCP forced all 120
   records into context in separate rounds. Anthropic's own example: a
   two-hour sales meeting transcript copied from Google Drive into
   Salesforce could add roughly **50,000 extra tokens** each time it flowed
   through the model.

The idea is more than a year old. Cloudflare popularised it for MCP: exposing
about 2,600 tool schemas directly to the model costs about 1,170,523 tokens;
a search-and-execute pattern with 2 tools costs 1,069 tokens — a 99.8%
reduction. Code Mode extends the same pattern past MCP to Claude Code's own
tools (file read, file write, edit, bash).

## Measured results

- **Bicameral benchmark (96 trials, four models, six tasks):**
  - Heaviest case (pull 120 tickets through MCP and sum refunds): context
    growth collapsed from about **54,000 tokens to 3,500–8,800** (84–94%
    down), total tokens processed dropped **62–77%**, all 16 runs correct.
  - Duplicate-charge review: token use fell 40–68%, though the three
    failures all came from the weaker Haiku model.
  - Ordinary file work (broken links across 47 Markdown files; renaming a
    function across 36 call sites): less dramatic — 14 of 16 comparisons
    produced more conversational content, because writing and debugging the
    script costs tokens. The fixed saving on tool definitions still left
    Opus, Sonnet, and Fable 15–54% lower.
- **Third-party tests:** real API bills falling **22–23%** on multi-step
  development tasks without changing the model; in scenarios where external
  tools are called frequently, total tokens processed fell 62–77%.
- **Anthropic's own example:** finding a configuration file, changing a retry
  count from 3 to 5, and running tests used to take four round trips; with
  Code Mode Claude writes a small script that does the whole sequence
  locally and reports only which file changed and whether the tests passed.
- **The "90%" in the video title is the creator's single demo** (context
  reduced by up to 90% with more accurate results in his comparison). It
  matches the heaviest Bicameral case, **not a general figure**. Do not cite
  90% as the expected saving.

## What transfers to this repo — and what does not

- **NOT directly applicable here. Code Mode is Claude Code-specific.** This
  repo uses Muse (orchestrator) + Muse native subagents on the Mac (Muse-only execution since 2026-11-24, ADR-0009). Do
  not try to enable Code Mode in this setup; it does not exist here.
- **The transferable principle: batch tool calls in code and filter before
  context.** Never round-trip bulk data through the model. The model should
  act as a programmer that orchestrates tools, not as a turn-by-turn router
  that reads every intermediate payload.
- **Practical rule for briefs and role cards:** tell agents to use
  scripts/`grep`/`jq` to filter and summarise, and to return summaries —
  not to paste whole files, whole logs, or whole record sets into the
  conversation. A subagent brief that asks for "the full output" is a token
  bug; ask for the filtered result plus the command that reproduces it.
- **Cost log relevance:** this is why [docs/cost-log.md](../cost-log.md)
  exists. Per-task token budgets should be measured against the work
  actually returned, and a task whose cost is dominated by unfiltered tool
  output is a harness problem to fix (better brief, better script), not a
  reason to buy a bigger model.
