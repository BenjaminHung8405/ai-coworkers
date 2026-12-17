# Principles

## 1. Inverted pyramid — 5 layers

Invest at bottom: (1) codebase/API/architecture, (2) lint/
type/compiler/tests in CI, (3) runtime + formal verification,
(4) prose/skills, (5) human. Push catching down: lint bans
nuance-heavy patterns; one folder/feature; boundaries via
dependency-graph + import bans; guidance as lint diagnostics.

## 2. Correction → rule

Repeated mistake (2nd): never a note. Change API so it is
hard to express, and/or add CI check catching it + saying
what to fix, same task as fix.
Record in measurement log/ADR. Only CI-run rules enforce.

## 3. Codebase is memory

Standards/contracts/state/decisions live in repo.
Hallucinated API → fix schema/lint/source, not prompt.
Agents differ → fix single source. Files trusted; chat not.
Skill files here only if core; rest catalog until pulled.

## 4. Verification artefacts, not diff reading

Never "ok" from reading code. Run real app; attach proof.
No artefact = no pass
([gates/verification.md](gates/verification.md)). Order
(ADR-0007): property tests, schema validation, smoke test,
lint rule per repeated bug. Formal verification opt-in
(ADR-0011).

## 5. Skills written through to their destination

Skill: when, procedure, interpretation, record.
Credentials never agent-readable or in prompt/file/task;
write-only outside sandbox, swapped per domain.

## 6. Product judgment is the bottleneck

Who for, problem, success, NOT do. No memo → no Architect.

## 7. Hard gates — and what is not one

Hard: blocking deterministic CI; Reviewer, no write
permission; independent diff verification. Not hard:
unenforced whitelists; guidance conventions. "Code good"
≠ "right card read"; neither guarantees other.

## 8. Do not do

No separate orchestrator (ADR-0001/0009); no agent
auto-merge except L3 ([trust-ladder.md](trust-ladder.md));
leader standing ai-coworkers merge ≠ L3. No role to
"complete the set"; no banking skills — vet on first pull.
