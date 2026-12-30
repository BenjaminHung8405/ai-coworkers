# Workflow

Leader dispatches.Agent EN;deliverables VI.

## Hard gate ([gate](gates/hard-gate.md))

No Step 0+brief⇒leader blocks Coder dispatch,
no silent waiver;logged one-line ops exception only.

## Lanes ([gate](gates/lanes.md))

Step 0 by top trigger;doubt escalates;effort=lane.
Fast=reversible/local/known,Ben frame;#3 waived only for
earned-L3 small maintenance.Standard=scope/behaviour/
contract/new domain/UI/cross-module.High-risk=auth/billing/
data/migration/secret/production/firmware/network/safety/
irreversible: full roles,exact #3,rollback;never fast.

## Incident gate ([gate](gates/incident-log.md))

Trigger⇒leader skeleton ≤30m before 2nd same-class
intervention,cite+do-not-retry read in brief;missing/stale⇒
QA Not verified, Reviewer bounce.N+reason: lean.

## Firmware

[Gate](gates/firmware-iiot.md): trigger⇒mandatory skill/checklist/evidence;missing⇒block/Not verified/bounce.

## Queue ([gate](gates/queue.md))

WIP≤2 running,≤3 review;full⇒stop;no unsequenced overlap.

## Steps

0. **Preflight+Initiation** ([gate](gates/preflight.md)):
   PASS/SETUP/SKIP+harness;sponsor/outcome/non-goals/charter/privacy;lane.
1. **Discovery/BA** (triggered;[ba](roles/ba.md)) →
   `docs/srs.md`+memo;research-first domain flagged only
   ([gate](gates/research-first.md)).
2. **Spec freeze #1 (Ben)**+attestation;change→Step 1,re-freeze.
3. **Architect** (triggered;[architect](roles/architect.md)):
   architecture/contract/schema/ADRs,bounded tasks;owns
   research-first checklist frozen pre-dispatch.
4. **Plan #2 (Ben,big work)**+attestation;else ready-check.
5. **Selection** (leader;UI/design at Architect/plan):
   class+failure;check [catalog](catalog.md) — absent
   core/mirror≠skip;UI/design pull/reject explicit.
   ≤1 primary;checker cheaper? Record pin/why/rejected/
   cost/lands.Vet,implement,use.
6. **Code.** Coder on Mac;brief files/commands/evidence/
   branch/budget/scope/DO NOT TOUCH/checkpoints;frozen research-first
   checklist,deviation stops;mobile UI
   [loop](references/mobile-development.md#mobile-ui-loop--mandatory);
   leader verifies diff/tests/negatives.
   One task/branch+CI;no solo scope/contract change.
7. **QA** (triggered;[qa](roles/qa.md)): tests+artefact;
   research-first checklist→cases;none=Not verified.
8. **Reviewer** (triggered;[reviewer](roles/reviewer.md)):
   independent,no write;repeat→correction→rule.
9. **Release #3** per lane/trust;high-risk exact artifact always.

## Closure

Handoff,verdict→catalog,measurement row
(`pending-14d`+revisit),incident updated if triggered,remove
Now row.No verdict/row=open.

## Checkpoint/watchdog/escalation

Checkpoint/task (Now row;`docs/tasks/<id>.checkpoint.md`):
step/done/next/blocker/artefact/activity;update≥15m,push
small.Silence 20m=breach;watchdog 5m `stale`+alert.
Ladder: self-check→nudge 10m→30m take over/re-spawn.
Interrupt Ben only leader-silent/Ben-blocker/re-spawn breach.
>10m late without estimate+why→ladder;2nd revision→leader
review.No Now row+checkpoint=no dispatch.

## Authority matrix

Ben: #1/#2/denylist/decisions/spending/production/release #3.
ai-coworkers PR merge≠release: leader merges without
per-PR ask iff QA+Reviewer pass,CI green exact SHA,
orchestrator verifies (Ben 2026-12-17);L3 unchanged.

## Lost result/budget

Small commits,draft handoff;lost→verify disk,re-dispatch
narrowed,record drop.Over budget→stop/report.
