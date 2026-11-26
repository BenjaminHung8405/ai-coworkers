---
name: adr-writing
description: >
  Design the architecture and split it into bounded, verifiable tasks
  from a frozen SRS. Use in Step 3 when the SRS is frozen (approval #1
  given) and no architecture or task list exists yet; do not start
  before the freeze.
---

# ADR writing and task splitting (Architect)

Design the architecture and split it into bounded, verifiable tasks — from
a frozen SRS.

## When to select this skill

Step 3 of the workflow: the SRS is frozen (approval #1 given) and no
architecture or task list exists yet. Do NOT start before the freeze, and
do NOT redesign from an unfrozen SRS.

## ADRs

- One ADR per significant decision, numbered `ADR-XXXX`, following the
  repo's ADR format: status, context, decision, consequences (good and
  bad), alternatives considered + why they were rejected. An ADR without
  rejected alternatives is not done — it has not shown its work.
- ADRs are immutable: never rewrite one. A changed decision gets a NEW ADR
  that supersedes the old one, and the old ADR records
  "Superseded by ADR-YYYY".
- Record the decision the same day it is made, with its date and decider.

## Architecture document

`docs/architecture.md`: components, API contract, schema, boundaries
between components, and what is explicitly out of scope. The contract is
what the Reviewer will check the code against — if it is vague, the review
cannot be strict.

## Splitting tasks

- Each task is bounded and testable immediately when done. One branch per
  task. A task the Coder cannot verify on its own is too big — split it.
- Every task file follows `templates/task.md`: budget fields
  (tokens/steps/time), acceptance criteria, the Red-Before-Green field,
  and the DO NOT TOUCH scope lock (files/paths the task must not change).
- Do not hand one large plan to one agent. Planning itself is decomposed:
  BA/Discovery → Architect → Planner → Docs, each bounded.

## Script

None — this is document work. The check: every task file has budget +
acceptance criteria + DO NOT TOUCH; every ADR has alternatives +
consequences. The gate is plan approval #2 (human) before any coding.

## Where to record

- `docs/decisions/ADR-XXXX.md`, `docs/architecture.md`,
  `docs/tasks/*.md` — in the target project's repo, in English (agent
  instruction files are English; deliverables to the user stay
  Vietnamese).
- Architecture decisions, patterns chosen/rejected, lessons — in
  `docs/memory/architect.md` (conclusions + file links only).
