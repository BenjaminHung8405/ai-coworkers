# Principles

## 1. Inverted pyramid — 5 layers

Invest at bottom: (1) codebase/API, (2) lint/type/tests
in CI, (3) runtime+formal, (4) prose/skills, (5) human.
Push catching down: lint/import bans, one folder/feature.

## 2. Correction → rule

Repeated mistake (2nd): never a note. Change API so hard to
express, and/or CI check + fix hint, same task. Record in
measurement/ADR. Only CI-run rules enforce.

## 3. Codebase is memory

Standards/contracts/state/decisions live in repo.
Hallucinated API → fix schema/lint/source, not prompt.
Agents differ → fix single source. Files trusted; chat not.
Skills here only if core; rest catalog until pulled.

## 4. Verification artefacts, not diff reading

Never "ok" from reading code. Run real app; attach proof.
No artefact = no pass ([gates/verification.md](gates/verification.md)).
Order (ADR-0007): property tests, schema, smoke, lint per
repeated bug. Formal verification opt-in (ADR-0011).

## 5. Skills written through to their destination

Skill: when, procedure, interpretation, record.
Credentials never agent-readable/in prompt/file/task;
write-only outside sandbox, swapped per domain.

## 6. Product judgment is the bottleneck

Who for, problem, success, NOT do. No memo → no Architect.

## 7. Hard gates — and what is not one

Hard: blocking CI; Reviewer, no write permission;
independent diff verification. Not hard: unenforced
whitelists; conventions. "Code good" ≠ "right card read".

## 8. Do not do

No separate orchestrator (ADR-0001/0009); no agent
auto-merge except L3 ([trust-ladder.md](trust-ladder.md));
leader merge ≠ L3. No role to "complete the set"; no
banking skills — vet on first pull.
