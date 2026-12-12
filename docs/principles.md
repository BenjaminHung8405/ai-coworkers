# Principles

## 1. Inverted pyramid — 5 layers

Invest most at the bottom: (1) codebase/API/architecture,
(2) lint/type/compiler/tests in CI, (3) runtime + formal
verification, (4) prose/skills, (5) human. Push catching
down: ban nuance-heavy patterns with lint, not prose; one
folder per feature; boundaries via dependency-graph + import
bans; guidance as lint diagnostics, not comments.

## 2. Correction → rule

Repeated mistake (2nd occurrence): never a note. Change the
API so it is hard to express, and/or add a check that catches
it and says what to fix — in CI, same task as the fix.
Record in measurement log/ADR. Only CI-run rules enforce.

## 3. Codebase is memory

Standards, contracts, state, decisions live in the repo.
Hallucinated API → fix schema/lint/source, not a longer
prompt. Two agents differ → fix the single source, point both
to it. Files trusted; chat not. Skill files here only if
core; the rest is a catalog entry until pulled.

## 4. Verification artefacts, not diff reading

Never "ok" from reading code. Run the real app; attach proof
(test log, screenshot/video, API response). No artefact = no
pass ([gates/verification.md](gates/verification.md)). Order
(ADR-0007): property tests, schema validation, smoke test,
lint rule per repeated bug. Formal verification opt-in
(ADR-0011).

## 5. Skills written through to their destination

A skill states when to select it, procedure, interpretation,
where to record it. Guidance-only is unfinished. Credentials
never readable by the agent: write-only outside the sandbox,
swapped per approved domain, never in prompt/file/task.

## 6. Product judgment is the bottleneck

Before coding: who for, what problem, success measured how,
what NOT do (log it). No decision memo → no Architect.

## 7. Hard gates — and what is not one

Hard: blocking deterministic CI; Reviewer without write
permission; independent diff verification. Not hard:
unenforced tool whitelists; guidance conventions. "Code is
good" ≠ "right agent read the right card"; never claim one
guarantees the other.

## 8. Do not do

No separate orchestrator (ADR-0001/0009); no auto-merge
until measured except L3 ([trust-ladder.md](trust-ladder.md));
no role to "complete the set"; no banking skills — vet on
first pull.
