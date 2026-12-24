# Gate — Incident log

An incident that lives only in chat gets retried blind.
Origin: aeroponics field-clock incident 2026-12-23/24 —
repeated schedule republishes ran before any do-not-retry
record existed, the incident file was created spontaneously
on a feature branch and was stale the same day, and no
workflow step, template, preflight item, or QA/Reviewer
check required it. Ben decision 2026-12-24 (gate 2,
decision 16): hard incident gate in both repos. This file
is the ai-coworkers half; the project repo holds the
incident files themselves.

## Trigger

Any one of these triggers the gate:

- production, field, or user-visible failure, outage, or
  silently wrong behaviour;
- data, dose, safety, or security integrity at risk, or
  secret exposure;
- fake success: an ACK, badge, preview, or status claims
  a state that matching evidence does not prove;
- a second intervention of the same class, a failed first
  fix, or the symptom returning;
- a merged fix not yet deployed/flashed, enabled, or
  verified live while the live risk remains;
- Ben or the operator reports the system not behaving as
  claimed.

Doubt: the leader decides and records the reason in the
task's Incident block. If an intervention repeats, the
gate triggers retroactively before the next attempt,
whatever the earlier call was.

## Non-trigger lean path

An ordinary bug with a known cause, no production/field
impact, and a single fix path is not an incident: the
task records `Trigger: N` plus a one-line reason and no
incident file is created. Nothing else in this gate
applies. A reason contradicted by the evidence (repeat
attempt, live impact) is a bounce, not a lean path.

## Home, owner, skeleton deadline

- Home: the project repo, default
  `.agent/incidents/<date>-<slug>.md`; a project
  AGENTS/harness may name another home, and preflight
  item 8 records which. ai-coworkers holds this gate
  only, never project incident files.
- Owner: the leader. Workers supply evidence; the leader
  creates and updates the file. Nobody else's branch is
  its only home: it lands on the project's default
  branch in the same batch as the intervention/fix, or
  its PR is opened the same session — never stranded
  unpushed on a feature branch.
- Deadline: skeleton within 30 minutes of the trigger
  being recognised, and before the second same-class
  intervention, whichever is earlier. A first emergency
  action to stop harm may precede the skeleton; the
  30-minute clock and the no-repeat rule still bind.

## Skeleton fields

Status (`OPEN` / `MITIGATED` / `CLOSED` — this vocabulary
only), trigger, impact, timeline, evidence links,
hypotheses (verified / inference / unknown kept apart),
interventions tried, do-not-retry list, actions table
(owner + status + evidence per action), closure
evidence. Unknown fields say unknown; never backfilled
from memory as fact.

## Do-not-retry — mandatory read

Every incident file carries a do-not-retry section (it
may start as `none yet`). Before intervening on a
triggered incident, the actor reads it and the task and
handoff cite that read (`do-not-retry read: Y`).
Repeating a listed action needs new evidence plus leader
approval recorded in the incident file; without both,
stop — QA marks Not verified, Reviewer bounces.

## Updates in the same batch

The leader updates the incident file in the same batch
and session as any intervention, deploy/flash,
verification result, or status change. Merged,
deployed-or-flashed, enabled, and verified-in-production
are four separate states, stated separately, never
collapsed into "fixed". An incident file stale against
the batch that changed the state is a bounce.

## Closure evidence

`CLOSED` requires all of: root cause proven, or unknown
with a guard/monitor in place; closure evidence matching
the claim in production/field (for example ACK plus
matching poll, a numeric skew, an observed dose — a
publish, badge, or preview is not evidence); the four
states above stated; do-not-retry final; follow-ups
with owner + trigger, or none. Anything less stays
`OPEN` or `MITIGATED`. Ben may accept a residual risk:
record the acceptance, then close.

## Bounce — hard, not a minor

Leader blocks dispatch of a repeat intervention until
the skeleton exists and the brief cites it (emergency
stop-harm excepted, logged in the skeleton). QA marks
Not verified and the Reviewer bounces (request changes)
when: trigger `Y` lacks incident cite, status, or
do-not-retry read; trigger `N` lacks a reason or the
evidence contradicts it; the skeleton is missing or late
against the deadline; the incident file is stale against
the batch; or closure is claimed without closure
evidence. Green tests do not override any of these.

## Worked example (simulated, run by CR-004)

Simulated task: "Republish the schedule sequence again;
gateway still shows 0 doses." Trigger: `Y` (field
failure plus repeat intervention). Incident cite blank,
do-not-retry read blank. Verdict: leader blocks
dispatch, QA Not verified, Reviewer bounce — the task
does not proceed until the skeleton exists and the brief
cites path + status + do-not-retry read. The same task
with that cite filled proceeds. A docs-typo task with
`Trigger: N — no production impact, single fix` proceeds
with no incident file. `scripts/correction-rules/
CR-004-incident-log-gate.mjs` runs exactly this
simulation in CI, so the bounce is a check, not prose.

Cost: leader-read when a task opens or an incident
triggers; detailed text here, outside the H1/H2 caps
like the hard gate and preflight, pointers in
workflow/templates/role cards kept lean and traded
against redundant wording — recorded, not hidden.
