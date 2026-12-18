# Workflow

Leader settles/dispatches. Agent files EN; deliverables VI.

## Hard gate ([gate](gates/hard-gate.md))

No Step 0 preflight+brief ⇒ leader blocks Coder dispatch,
no silent waiver; logged one-line exception only.

## Lanes ([gate](gates/lanes.md))

Classify Step 0 by highest trigger; doubt escalates.
Fast = reversible/local/known, Ben-approved frame; #3
waived only earned-L3 small maintenance. Standard = scope/
behaviour/contract/new domain/UI/cross-module. High-risk =
auth/billing/data/migration/secret/production/firmware/
network/safety/irreversible: full roles, exact #3,
rollback; never fast. No checklist ⇒ ≥standard.

## Queue ([gate](gates/queue.md))

WIP ≤2 running, ≤3 review; review full ⇒ stop generation.
No unsequenced overlap. Age/blocker/wait/load count;
check `check-queue.mjs`.

## Steps

0. **Preflight+Initiation** ([gate](gates/preflight.md)): audit
   PASS/SETUP/SKIP+harness; sponsor/decider, outcome/non-goals,
   charter, privacy; lane.
1. **Discovery/BA** (triggered; [ba](roles/ba.md)) →
   `docs/srs.md` + memo; research-first domain flagged
   only ([gate](gates/research-first.md)).
2. **Spec freeze — #1 (Ben)**, new/changed scope; change → Step 1, re-freeze.
3. **Architect** (triggered; [architect](roles/architect.md)):
   architecture/contract/schema/ADRs, bounded tasks; owns research-first
   checklist, frozen pre-dispatch.
4. **Plan approval — #2 (Ben, big work);** else leader ready-check.
5. **Selection** (leader; UI/design at Architect/plan): class+failure
   mode; check [catalog](catalog.md) — absent core/mirror ≠ skip;
   UI/design pulled or explicit rejection. ≤1 primary; checker cheaper?
   Record pin/why/rejected/cost vs 8000/lands. Vet, implement, use.
6. **Code.** Coder on Mac; brief: files/commands/evidence/
   branch/budget/scope/DO NOT TOUCH/checkpoints; frozen
   research-first checklist, deviation stops. Leader verifies
   diff/tests/negatives. One task/branch; CI; no solo scope/contract
   change ([tooling](tooling.md)).
7. **QA** (triggered; [qa](roles/qa.md)): tests+artefact;
   research-first checklist → cases; none = Not verified.
8. **Reviewer** (triggered; [reviewer](roles/reviewer.md)):
   independent, no write; repeat → correction→rule.
9. **Release — #3** per lane/trust ([trust ladder](trust-ladder.md));
   high-risk: exact artifact always.

## Closure

Update handoff, skill verdict+evidence→catalog, measurement
row (escaped defect `pending-14d`+revisit), remove Now row.
No verdict/row = not closed.

## Checkpoint/watchdog/escalation

Checkpoint/task (Now row; `docs/tasks/<id>.checkpoint.md`):
step/done/next/blocker/artefact/activity; update ≥15m, push
small. Silence 20m = breach; watchdog 5m marks `stale`, alerts
leader. Ladder: self-check → nudge 10m → 30m take over/re-spawn
narrowed. Interrupt Ben only if leader silent, blocker
Ben's, or re-spawn breaches. >10m late, no revised
estimate+reason → ladder; second revision → leader review. No Now row+checkpoint = no dispatch.

## Authority matrix

Ben: #1/#2, denylist, decisions, spending, production/release #3.
ai-coworkers PR merge ≠ release: leader merges, no
per-PR ask, iff QA+Reviewer pass, CI green exact SHA,
orchestrator independently verifies (Ben 2026-12-17);
L3 auto-merge unchanged. Else leader dispatches/verifies
in trust; batch small decisions.

## Lost result/budget

Small commits, draft handoff. Lost: verify disk, re-dispatch
narrowed, record drop. Over budget: stop, report.
