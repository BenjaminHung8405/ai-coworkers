# Principles

## 1. Inverted pyramid — 5 layers

Invest at bottom: (1) codebase/API/architecture,
(2) lint/type/compiler/tests in CI, (3) runtime + formal
verification, (4) prose/skills, (5) human. Push catching
down: lint bans nuance-heavy patterns, not prose; one
folder/feature; boundaries via dependency-graph + import
bans; guidance as lint diagnostics, not comments.

## 2. Correction → rule

Repeated mistake (2nd): never a note. Change API so it is
hard to express, and/or add CI check catching it + saying
what to fix, same task as fix.
Record in measurement log/ADR. Only CI-run rules enforce.

## 3. Codebase is memory

Standards/contracts/state/decisions live in repo.
Hallucinated API → fix schema/lint/source, not longer
prompt. Agents differ → fix single source. Files trusted;
chat not. Skill files here only if core; rest = catalog
entry until pulled.

## 4. Verification artefacts, not diff reading

Never "ok" from reading code. Run real app; attach proof.
No artefact = no pass
([gates/verification.md](gates/verification.md)). Order
(ADR-0007): property tests, schema validation, smoke test,
lint rule per repeated bug. Formal verification opt-in
(ADR-0011).

## 5. Skills written through to their destination

Skill states when to select, procedure, interpretation,
where recorded; guidance-only is unfinished.
Credentials: never agent-readable, write-only outside
sandbox, swapped per approved domain, never in
prompt/file/task.

## 6. Product judgment is the bottleneck

Before coding: who for, problem, success measure, NOT do
(log it). No decision memo → no Architect.

## 7. Hard gates — and what is not one

Hard: blocking deterministic CI; Reviewer, no write
permission; independent diff verification. Not hard:
unenforced whitelists; guidance conventions. "Code good"
≠ "right card read"; neither guarantees other.

## 8. Do not do

No separate orchestrator (ADR-0001/0009); no auto-merge
until measured except L3 ([trust-ladder.md](trust-ladder.md));
no role to "complete the set"; no banking skills — vet on
first pull.
