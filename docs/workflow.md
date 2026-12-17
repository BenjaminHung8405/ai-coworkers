# Workflow

Leader settles decisions, dispatches roles; no one large
plan. Agent files English; deliverables Vietnamese.

## Lanes ([gates/lanes.md](gates/lanes.md))

Classify Step 0 by highest trigger; uncertainty escalates.
Fast = reversible/local/known in Ben-approved frame,
owner+implementer+verifier; #3 waived only earned-L3
small maintenance. Standard = scope/behaviour/contract/
new domain/UI/cross-module, roles by trigger. High-risk =
auth/billing/data/migration/secret/production/firmware/
network/safety/irreversible: full roles, exact #3,
rollback; never fast. No frozen checklist ⇒ ≥standard.

## Steps

0. **Preflight + Initiation** ([gates/preflight.md](gates/preflight.md)):
   audit PASS/SETUP/SKIP before spec; sponsor, decider,
   outcome + non-goals, charter, privacy; assign lane.
1. **Discovery / BA** (triggered; [roles/ba.md](roles/ba.md)) →
   `docs/srs.md` + decision memo; research-first domain
   flagged only ([gate](gates/research-first.md)).
2. **Spec freeze — #1 (Ben)** for new/changed scope; change → Step 1 + re-freeze.
3. **Architect** (triggered; [roles/architect.md](roles/architect.md)):
   architecture/contract/schema/ADRs, bounded tasks; owns
   research-first checklist frozen before dispatch.
4. **Plan approval — #2 (Ben, big work);** else leader
   ready-check.
5. **Selection** (leader; UI/design at Architect/plan). Name
   class + failure mode; check [catalog.md](catalog.md) —
   absent from core/mirror ≠ skip. UI/design: pulled skill or
   explicit rejection. ≤1 primary; checker cheaper? Record
   pin/why/rejected/cost vs 8000/lands. Vet, implement, use.
6. **Code.** Coder on Mac, brief: files/commands/evidence/
   branch/budget/scope/DO NOT TOUCH/checkpoints; frozen
   research-first checklist, deviation stops. Leader
   verifies diff/tests/negatives. One task/branch; CI;
   no solo scope/contract change ([tooling.md](tooling.md)).
7. **QA** (triggered; [roles/qa.md](roles/qa.md)): tests +
   real-app artefact; research-first checklist → cases; no
   checklist = Not verified.
8. **Reviewer** (triggered; [roles/reviewer.md](roles/reviewer.md)):
   independent, no write access; repeat → correction→rule.
9. **Release — #3** per lane/trust ([trust-ladder.md](trust-ladder.md));
   high-risk always exact artifact.

## Closure rule

One update: handoff ([templates/handoff.md](../templates/handoff.md));
skill verdict + evidence → catalog; measurement row
([measurement.md](measurement.md); escaped defect
`pending-14d` + revisit); Now row removed
([status.md](status.md)). No verdict/row = not closed.

## Checkpoint / watchdog / escalation

Checkpoint/task (Now row; default
`docs/tasks/<id>.checkpoint.md`): step/done/next/blocker/
artefact/activity. Update ≥ every 15 min; push small.
Silence 20 min = breach; watchdog 5 min marks `stale`,
alerts leader. Ladder: self-check → nudge (10 min) →
30 min take over/re-spawn narrowed (branch kept).
Interrupt Ben only if leader silent, blocker is Ben's,
or re-spawn breaches. >10 min late without revised
estimate+reason triggers ladder; second revision →
leader review. No Now row+checkpoint = not dispatched.

## Authority matrix

Ben: #1/#2/#3 per lane, denylist, decisions, spending,
production. Else leader dispatches/verifies/merges within
trust. Small decisions batch (recommendation/default/date).

## Lost result / budget

Small commits + draft handoff. Lost: verify on disk,
re-dispatch narrowed, record session-drop. Over budget:
stop, report.
