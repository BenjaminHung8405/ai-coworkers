# Gate — Blast-radius lanes

Classify at Step 0 by highest trigger; uncertainty
escalates one lane. Workflow summary is enough for clear
cases; open this gate when ambiguous or high-risk (cost
outside H1/H2, like preflight/research-first). Validate a
task with `node scripts/check-lane.mjs '<json>'`; CI runs
`--demo` examples + negatives.

## Fast

Reversible, local, known pattern; existing frozen
research-first checklist if a tech domain applies. No
contract, data, auth, billing, secret, production,
firmware, migration, or external-behaviour change.
Owner + implementer + deterministic verifier; no
BA/Architect/QA/Reviewer by default. Frame must be a
pre-existing Ben-approved scope. Fast waives release #3 only at earned L3 small
maintenance ([trust-ladder.md](../trust-ladder.md));
otherwise Ben release #3. ai-coworkers PR merge follows
workflow authority matrix, not lane #3.
No per-task #1/#2 inside the approved frame. Examples:
docs typo; known bug with test.

## Standard

Unclear scope, behaviour/contract change, cross-module,
new domain, or UI/design. Roles by trigger. #1 on spec
change, #2 for big work, release #3 by trust. Examples:
UI feature; API contract change.

## High-risk

Auth, billing, data, migration, secret, production,
firmware, network, safety, or irreversible change.
Relevant full roles, research-first, ADR/threat/state
model as needed, exact-artifact #3, rollback/recovery.
Never fast. Examples: auth session; firmware flash or
production deploy.

## Role triggers

- BA: unclear users, scope, or acceptance.
- Architect: contract/schema/design or new tech domain;
  owns research-first at plan.
- QA: behaviour/integration or research checklist mapping.
- Reviewer: contract/security/debt or high-risk diff.

Deterministic verifier runs in every lane. Preflight,
catalog selection, and research-first gates still apply;
fast lane never waives them. Tech domain without an
existing frozen checklist escalates to at least standard
+ Architect. Checklist items map to deterministic checks
in fast lane; any item needing judgement opens QA.
