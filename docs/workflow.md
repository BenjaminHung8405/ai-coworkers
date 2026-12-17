# Workflow

Leader settles/dispatches. Agent files English; deliverables Vietnamese.

## Lanes ([gates/lanes.md](gates/lanes.md))

Classify Step 0 by highest trigger; uncertainty escalates.
Fast = reversible/local/known, Ben-approved frame; #3
waived only earned-L3 small maintenance. Standard = scope/
behaviour/contract/new domain/UI/cross-module. High-risk =
auth/billing/data/migration/secret/production/firmware/
network/safety/irreversible: full roles, exact #3,
rollback; never fast. No checklist ⇒ ≥standard.

## Queue ([gates/queue.md](gates/queue.md))

WIP ≤2 running, ≤3 in review; review full ⇒ stop
generation. No unsequenced overlap. Age/blocker/wait/load counted;
check `check-queue.mjs`.

## Steps

0. **Preflight + Initiation** ([gates/preflight.md](gates/preflight.md)):
   audit PASS/SETUP/SKIP+harness; sponsor/decider, outcome/
   non-goals, charter, privacy; lane.
1. **Discovery / BA** (triggered; [roles/ba.md](roles/ba.md)) →
   `docs/srs.md` + memo; research-first domain flagged
   only ([gate](gates/research-first.md)).
2. **Spec freeze — #1 (Ben)**, new/changed scope; change → Step 1, re-freeze.
3. **Architect** (triggered; [roles/architect.md](roles/architect.md)):
   architecture/contract/schema/ADRs, bounded tasks; owns
   research-first checklist, frozen pre-dispatch.
4. **Plan approval — #2 (Ben, big work);** else leader ready-check.
5. **Selection** (leader; UI/design at Architect/plan): class
   + failure mode; check [catalog.md](catalog.md) — absent
   core/mirror ≠ skip; UI/design pulled or explicit rejection. ≤1 primary; checker cheaper? Record
   pin/why/rejected/cost vs 8000/lands. Vet, implement, use.
6. **Code.** Coder on Mac; brief: files/commands/evidence/
   branch/budget/scope/DO NOT TOUCH/checkpoints; frozen
   research-first checklist, deviation stops. Leader verifies diff/tests/
   negatives. One task/branch; CI; no solo scope/contract
   change ([tooling.md](tooling.md)).
7. **QA** (triggered; [roles/qa.md](roles/qa.md)): tests +
   artefact; research-first checklist → cases; none = Not verified.
8. **Reviewer** (triggered; [roles/reviewer.md](roles/reviewer.md)):
   independent, no write; repeat → correction→rule.
9. **Release — #3** per lane/trust ([trust-ladder.md](trust-ladder.md));
   high-risk always exact artifact.

## Closure rule

Update handoff, skill verdict+evidence→catalog, measurement
row (escaped defect `pending-14d`+revisit), remove Now row.
No verdict/row = not closed.

## Checkpoint / watchdog / escalation

Checkpoint/task (Now row; `docs/tasks/<id>.checkpoint.md`):
step/done/next/blocker/artefact/activity; update ≥15 min,
push small. Silence 20 min = breach; watchdog 5 min marks
`stale`, alerts leader. Ladder: self-check → nudge 10 min →
30 min take over/re-spawn narrowed. Interrupt Ben only if
leader silent,
blocker Ben's, or re-spawn breaches. >10 min late, no
revised estimate+reason → ladder; second revision →
leader review. No Now row+checkpoint = no dispatch.

## Authority matrix

Ben: #1/#2, denylist, decisions, spending, production/release #3.
ai-coworkers PR merge ≠ release: leader merges, no
per-PR ask, iff QA+Reviewer pass, CI green exact SHA,
orchestrator independently verifies (Ben 2026-12-17);
L3 auto-merge unchanged. Else leader dispatches/verifies
within trust; small decisions batch.

## Lost result / budget

Small commits + draft handoff. Lost: verify disk, re-dispatch
narrowed, record session-drop. Over budget: stop, report.
