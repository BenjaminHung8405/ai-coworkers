# Principles

## 1. Inverted pyramid — Poteto, 5 layers

Invest the most in the bottom layers, the least in the top layers. The 5 layers in order (from widest and most deterministic to thinnest):

| Layer | Content | Property |
|-------|---------|----------|
| 1 | Codebase / API design / architecture | Widest, deterministic |
| 2 | Lint / type system / compiler / tests | Deterministic, runnable in CI |
| 3 | Runtime + formal verification | Run the real app; formal verification is experimental and dropped from the roadmap (see ADR-0007) |
| 4 | Prose rules / skills / AGENTS.md | Thin — guidance text only |
| 5 | Human | At the tip — most expensive |

Rule: the later a mistake is caught, the more it costs — first in tokens, then in human attention. Push mistake-catching down to as low a layer as possible.

Enforceable architecture (pattern learned from Dune, translated into a general pattern — not a literal copy of Electron rules):

- Ban nuance-heavy patterns in product code with lint, not with prose. Example: `useEffect` may only be used inside framework APIs, not directly in product code.
- One folder per feature.
- Directory boundaries enforced with a dependency-graph analyser + lint import bans (no imports across the boundary).
- Replace code comments used as guidance with lint rules / diagnostics shown right at the violation point — comments cannot be enforced, lint can.

## 2. Correction → rule

Mandatory process when a mistake repeats:

1. Reviewer/QA records the finding in the handoff, with the exact file/line.
2. On the 2nd occurrence of the same mistake: it must not be recorded only as a note in AGENTS.md.
3. Each repeated correction has two possible fixes — pick one (or both):
   - Change the API so the mistake is hard to express (a mistake that cannot be written does not need to be caught).
   - Add a check that catches the mistake and tells the author what to fix (lint rule / architecture constraint / test / diagnostic at the violation point).
4. Record in `docs/cost-log.md` or the corresponding ADR: what the mistake was, which rule it produced, and how it was verified.

A note in a guidance file is not enforcement. Only a rule that runs in CI is enforcement.

## 3. Codebase is memory

- Code standards, API contracts, state, and decisions live in the repo (code, schema, ADRs, `docs/`).
- When an agent hallucinates an API: fix the schema/lint/source code, do not add a longer prompt.
- When two agents understand the same concept differently: fix the single source file that defines the concept, then point both agents to it.
- Short-term chat memory is not a trusted source. Files are the trusted source.

## 4. Verification artefacts instead of diff reading

- Reviewer/QA must not conclude "ok" only because they read the code.
- They must run the real app like a user and attach runnable proof: test log, screenshot/video, or API response.
- No artefact = no pass. See [docs/gates/verification.md](gates/verification.md).
- Verification order by return on investment (decided 2026-11-24, see [ADR-0007](decisions/ADR-0007-formal-verification-experimental.md)): (1) property-based tests with fast-check for pure functions; (2) schema validation for Sheet rows; (3) render smoke test 1080×1920; (4) one lint rule per bug fixed more than once. TLA+ and Lean are dropped from the roadmap and kept experimental only.

## 5. Skills are written through to their destination

Learned from Philipp Schmid (Google DeepMind, `7 Things Your AI Coworker Needs` — see [docs/references/schmid-seven-needs.md](references/schmid-seven-needs.md)): a skill must state **when to select it, which script to run, how to interpret the result, and where to record it**. A skill that stops at general guidance is unfinished.

- **Credentials are never readable by the agent.** Credentials are held write-only outside the agent's sandbox and swapped in per approved domain by a proxy, so prompt injection cannot steal them. Limit: a domain-bound swap stops casual exfiltration, not misuse inside an allowed domain. Never put a credential in a prompt, a file, or a task description.
- **House rules are deterministic hooks, not prose.** Where possible, a rule is a check that runs (a regex matcher on a tool call, a CI gate, a lint rule) in a file the agent cannot silently change. In this setup agents *can* edit repo files, so the equivalent protection is the Reviewer + CI: a rule change is itself a reviewed, gated change.
- **Choose the execution location per operation** — sandbox, MCP/connector, or a call back to another machine — and record the choice in the task file.
- **Exercise a scheduled job by sending its real input on demand**, following the full chain (skill read → service calls → destination update) instead of only waiting for the scheduled time.

## 6. Product judgment is the bottleneck

When execution is cheap and fast, the biggest risk is building the wrong thing quickly.

- Before coding: the BA + orchestrator + user must answer: who is it for, what problem does it solve, how is success measured, what will we NOT do (non-goals).
- Keep a "will not do" log: decisions not to build something, why, and when.
- Without an approved decision memo, the Architect does not start.

## 7. What a hard gate is — and is not

Real hard gates:

- Deterministic CI: build, lint, type-check, test, coverage, security scan — a failure blocks.
- Reviewer has no write permission.
- Diff verification: an independent check that the merged code matches the reviewed code.

Not hard gates:

- A JSON tool whitelist (`~/.muse/agents/*.json` with `tools`): Muse does not enforce this whitelist at runtime.
- A rule in `~/AGENTS.md` requiring Muse to read the registry before spawning: this is a convention, not runtime enforcement. It helps Muse do the right thing, but does not guarantee Muse always does.
- Two different risk layers — do not conflate them: (a) is the code good — blocked by CI/reviewer; (b) did the right agent read the right role card — handled by convention + handoff files + orchestrator checks. Do not claim gate (a) guarantees (b).

## 8. Do not do

- Do not build a separate orchestrator with LangGraph first. Use Muse native mechanisms: `subagent.spawn` briefs, custom skills, memory, goals, file-based handoffs.
- Do not claim Code Critic / QA Iris exist — unverified, not in the roster.
- Do not let agents self-merge PRs. No auto-merge until measured, except L3 as defined in [docs/trust-ladder.md](trust-ladder.md).
- Do not add a role just to "complete the set". Add a role only when Step 4 measurements show it is needed.
