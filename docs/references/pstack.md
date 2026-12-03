# Reference — pstack (Lauren Tan)

pstack is Lauren Tan's open-source pack of AI coding skills, workflows, and
principles, published as a Cursor plugin (v0.15.2, MIT). This file is based on
Eric's walkthrough video "Pstack: How a Cursor Engineer Ships Code With AI"
(Eric, ex-Amazon/Microsoft senior engineer, founder of bookzero.ai), which
breaks pstack down across six stages of the AI software development
lifecycle: planning, multi-model design, TDD, end-to-end verification,
shipping the PR, and maintaining. Eric also compares pstack to Matt Pocock's
skills and to Superpowers.

- Video: <https://www.youtube.com/watch?v=4wBVuj2an8E>
- Source: <https://github.com/cursor/plugins> (pstack plugin)

## What it is

- **47 skills:** 24 working skills plus 23 one-rule "principle" skills.
- **23 playbooks** (step-by-step recipes for kinds of work: feature, bug fix,
  refactoring, performance, prototype, shipping, and more) and **2 subagents**.
- **Router `/poteto-mode`:** the entry point for any non-trivial task. It
  matches the task to a playbook, copies that playbook's steps verbatim into a
  todo list (a skipped step stays listed as `skip: <reason>`), and calls the
  other skills as the steps need them.
- **`/setup-pstack`:** run once at install (and again when model access
  changes). It detects which models are available, picks a model and a
  reasoning budget per role, and writes an always-applied rule mapping each
  role (code, judgment, review panel) to a model. Default split out of the
  box: code delegates (feature, refactoring, bug fix, performance) go to a
  fast code model (Grok); the hardest changes, prose, and judgment go to a
  frontier model (Fable 5.1). Default review panel: Fable 5.1 / Sol / Grok /
  Opus 5.

## Key skills

| Skill | What it does |
|---|---|
| `/how` | Walkthrough of how a subsystem actually works, with N+1s and surprises called out. |
| `/why` | History: why was this built this way. Queries source control, issue tracker, docs, chat, observability, error tracking, and analytics in parallel. |
| `/teach` | Turns `/how` + `/why` into a plain-language explanation. |
| `/in-your-own-words` | Restate the task before any code, to catch misunderstandings early. |
| `/interrogate` | Several different models try to break a diff, including a strict code-quality lens. |
| `/architect` | Before writing code that crosses a function boundary — settle the caller's usage, types, and module shape first. |
| `/arena` | Parallel attempts at a design by several models, then cross-judge and graft the best parts. |
| `/tdd` | Fix bugs test-first. |
| `/create-verification-skill` | Writes a skill that drives your app like a real user, so the agent can check its own work. |
| `/maintain-verification-skill` | Keeps the verification skill current as the app changes. |
| `/swarm` | Fans a task out to parallel workers. |
| `/blast-radius` | Proves why a risky-looking change is safe. |
| `/no-comments` | Removes comments that excuse weak code. |
| `/correct` | Turn a correction into a lint rule / architecture constraint. |
| `/reflect`, `/automate-me` | Turn sessions into skill edits; the setup tunes itself to how you work. |
| `/show-me-your-work` | Logs decisions in long runs. |
| `/recall` | Rebuilds recent working context from chats, git, PRs, tickets, and other shared records, and hands back a short brief with the next move. |
| `/figure-it-out` | Designs an auditable playbook for work nothing else fits, then runs it as a hypothesis loop with a decision log. |

## Principles

- **Write LESS code, higher quality** — the goal is the opposite of maximum
  output (not max LOC).
- **"The best spec is code"** — pstack ships **NO planning skills on
  purpose**. It is the dissent against the artifact-loop SDLCs (Anthropic's
  AI-native SDLC, AWS AI-DLC): it spends its effort on design exploration,
  multi-model review, and proving the change works on the real app, not on
  planning documents.
- **Verification replaces line-by-line review.** An agent that can run your
  app and prove its own work lets you check outcomes, not diffs.
- **"Green Tests ≠ A Working App."** Passing tests only prove the tests pass;
  the verifier runs the real app with real data.
- **First move: "Subtract: Delete Code, Not Add It."** Make the smallest
  change that solves the problem; fewer places for bugs to hide.
- **Costs 2× time and more tokens. NOT for every project.** For a small UI
  change you probably do not need it. "The product isn't speed. It sells
  proof. The slower run you can trust."
- **Go deep on one agent first, trust it, THEN parallelise.** Parallelism
  comes late on purpose: without verification, more agents only mean more
  output to babysit.

## Adoption order (step by step)

1. Prefix prompts with `/poteto-mode` — rigor by default.
2. `/create-verification-skill` — the agent can run your app and check its
   own work.
3. `/in-your-own-words`, `/teach` — catch misunderstandings before any code.
4. Prototype playbook, `/architect` — better designs, decided by evidence.
5. `/swarm`, `/arena` — several agents at once without losing quality,
   because step 2 verifies each one.
6. `/no-comments`, `/correct`, lints — agents stop copying each other's
   hacks, so quality improves instead of decaying.
7. Babysit and shipping playbooks, daily `/maintain-verification-skill` —
   PRs land with less of your time, even overnight.
8. `/reflect`, `/automate-me` — the setup tunes itself.

## What transfers to this repo — and what does not

- **pstack is a Cursor plugin. It is NOT installable in Muse.** Do not try to
  install it. Adapt individual `SKILL.md` files after vetting them, the same
  way vendor skills are handled (see [docs/skills/index.md](../skills/index.md)
  and the Cloudflare `security-audit` example). The skills are small
  (principles are 10–20 lines), so adapting one is cheap.
- **Directly transferable ideas:** the verification skill (agent runs the app
  like a user — already in [docs/gates/verification.md](../gates/verification.md));
  `/interrogate` (a different model tries to break the diff — the Reviewer
  role, ideally on a different model family); `/how` + `/why` + `/teach`
  (understand before coding — the BA/Discovery phase);
  `/correct` (correction → lint rule — already a principle here);
  "subtract first" (smallest change — already the small-maintenance rule in
  the trust ladder); "go deep on one agent, then parallelise" (do not add
  roles or parallel workers before Step 4 measurement).
- **The planning dissent is NOT adopted wholesale.** This repo deliberately
  keeps a planning chain (BA/Discovery → Architect → Planner → Docs) because
  the user's pain point is exactly that planning is currently manual and
  unstructured. pstack's "no planning skills" position assumes a strong
  engineer doing the planning in their head; for a solo founder who wants the
  orchestrator to do the planning, the plan must be written down. Take the
  rigor (prototype before plan, evidence over abstract plans), not the
  no-planning rule.
- **Model routing (was OmniRoute).** pstack's per-role model split was the
  same idea as this repo's OmniRoute routing (fast model for mechanical code,
  strongest model for judgment/review). OmniRoute was retired 2026-11-24
  (ADR-0009); execution is now Muse-only. The transferable idea remains:
  do not hard-code one model for everything.

## Scale figures — SELF-REPORTED, not benchmarks

- Tan's reported PR counts vary across her own reports (about 1,000 PRs in a
  month in one August 2026 report; about 2,000–2,500/month in another note;
  3,000/month in talk 2; 4,000/month in talk 1). Treat all of them as claims,
  not benchmarks. Do not pick one as canonical.
