# Workflow

Ben gives a raw idea; Muse (leader) settles decisions,
dispatches role sub-agents — no "one large plan" to one
agent. Agent files English; deliverables to Ben Vietnamese.

## Steps

0. **Preflight + Initiation** ([gates/preflight.md](gates/preflight.md)):
   audit PASS/SETUP/SKIP before spec; then sponsor,
   decider, outcome + non-goals, charter, privacy.
1. **Discovery / BA** ([roles/ba.md](roles/ba.md)) →
   `docs/srs.md` + decision memo; research-first domain
   flagged only ([gate](gates/research-first.md)).
2. **Spec freeze — #1 (Ben).** Scope change → 1.
3. **Architect** ([roles/architect.md](roles/architect.md)):
   architecture/contract/schema/ADRs, bounded tasks;
   owns research-first: sourced checklist frozen in
   plan/ADR before dispatch.
4. **Plan approval — #2 (Ben, big work);** small tasks:
   leader ready-check only.
5. **Selection** (leader, pre-dispatch). Name task class +
   failure mode a skill prevents; none → no skill.
   Consult [catalog.md](catalog.md); ≤1 primary skill/job;
   checker/test/lint cheaper? Brief records skill/"none",
   pin, why, rejected alternatives, cost vs 8000 soft cap,
   where it lands. Implement in project first, then use.
6. **Code.** Coder on Mac (SSH), written brief: files,
   commands, evidence, branch, budget, scope + DO NOT
   TOUCH, checkpoint milestones+path; frozen research-first
   checklist followed, deviation stops. Leader
   verifies itself (diff, tests, negative demos). One task,
   one branch, CI runs; no scope/contract change alone.
   Checklist: [tooling.md](tooling.md).
7. **QA** ([roles/qa.md](roles/qa.md)): tests + real-app
   artefact; research-first checklist → cases; no
   checklist = Not verified.
8. **Reviewer** ([roles/reviewer.md](roles/reviewer.md)):
   independent, no write access; repeat → correction→rule.
9. **Release — approval #3 (Ben)** before merge/deploy,
   except earned L3 ([trust-ladder.md](trust-ladder.md)).

## Closure rule

Closure = one update: handoff
([templates/handoff.md](../templates/handoff.md)); skill
verdict (helped/neutral/hurt + evidence → catalog);
measurement row ([measurement.md](measurement.md); escaped
defect `pending-14d` + revisit); Now row removed
([status.md](status.md)). No verdict/row = not closed.

## Checkpoint / watchdog / escalation

Checkpoint per task (brief + Now row path; default
`docs/tasks/<task-id>.checkpoint.md`): step, done, next
milestone + time, blocker, artefact, last-activity. Update
per milestone, ≥ every 15 min; commit/push small. Silence
20 min = breach; watchdog polls every 5 min while a Now row
runs, marks `stale`, alerts leader. Ladder: self-check →
nudge (10-min deadline) → at 30 min take over / re-spawn
narrowed (original superseded, branch preserved). Interrupt
Ben only if leader does not acknowledge, blocker is Ben's,
or re-spawn breaches. Milestone >10 min late without
revised estimate + reason triggers the ladder; second
revision → leader review. No Now row + checkpoint = not
dispatched.

## Authority matrix

Ben approves only: #1, #2 (big), #3, denylist, decisions-
table entries, spending, production. Else standing
authority: leader dispatches, verifies, merges verified
work within trust level. Small decisions batch into the
decisions table (recommendation + safe default + need
date); outside-matrix requests return there, logged.

## Lost result / budget

Small commits + draft handoff. Lost result: verify on disk,
re-dispatch narrowed, record session-drop. Over budget →
stop, report.
