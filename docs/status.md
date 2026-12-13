# Status board

What is happening and what needs Ben. Done tasks leave the
board; the measurement log is their record. Leader is the
only writer; workers report in handoffs. Cap 4000 tokens,
enforced in CI.

## Now

| Task | Project | Step | Owner | State | Last activity | Next milestone + expected | Checkpoint | Blocker |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SEC-S1-PILOT | ai-coworkers | Step 8 PASS + QA PASS; pilot step 9 Coder in sandbox, then step 10 close-out | Leader/Coder | running | 2026-12-13 12:56 +07 | Pilot patch import, QA/Reviewer, ADR-0014 Accepted, merge + CI | `docs/tasks/sec-s1-exec.checkpoint.md` | none; Ben approved pilot slice verbatim 12:56 |

## Decisions waiting on Ben

| Decision | Options | Recommendation | Asked | Blocking |
| --- | --- | --- | --- | --- |
| F1 thumbnail fallback (render): decided 2026-12-12, remove fallback + fail loudly. Caveat: this understanding was stated to Ben for correction if wrong; if Ben corrects it, that correction is a superseding decision, not a silent edit. Execution is a separate render task after the rebuild, brief carries this caveat. | Dispatch as next real task / later | Good first real-task candidate; Ben's call when | 2026-12-12 | Nothing in rebuild |
| npm/pnpm (aeroponics): decided 2026-12-12, choose what the aeroponics UI side uses; regenerate lockfile, frozen install in CI. Execution is a separate aeroponics task, outside the rebuild. | Dispatch after rebuild / defer with recorded risk (`npm install` in CI, lockfile out of sync) | Dispatch after rebuild | 2026-12-12 | Nothing in rebuild |
| S1 sandbox execution decisions D1, D2, D4-D12: ACCEPTED 2026-12-13 11:10 +07, Ben verbatim "continue" = all plan section 11 recommendations (D1 museagent, D2 direct SSH restrict/from, D4 slice-only, D5 700, D6 dogfood, D7a pf deny, D7b defer sandbox-exec, D8 random hidden password, D9 leader pushes, D10 standing account, D11 disk floor 10 GiB, D12 no secrets); earlier 09:28 verbatim "Phê duyệt S1, thi hành" | Executing phase 1 steps 0-1; step 2+ Ben-present | Pause at step 2 for Ben | 2026-12-13 | Step 2+ only |
| Smart-irrigation `ci/github-actions` tip commit `52b121b` not on main | Merge the one docs commit / drop it | Merge; it records the CI run | 2026-12-12 | Nothing |

## Measurement snapshot

4 measured tasks under the rebuilt harness: CAT-001
(2026-12-12), T9 row #1, Ben reviewed the summary
2026-12-12 (verbatim reply "continue"), RB-10 closed,
rebuild complete; HK-001 housekeeping row #2
(2026-12-12): mirror quarantine deleted, 3 stale
branches deleted, `skills/rust-anything` kept, per Ben
verbatim "làm cả 2" 17:53 +07. SEC-S1-DESIGN row #3
(2026-12-13): S1 design + plan + ADR-0014 Proposed,
QA FAIL then PASS with minors after 2 fix rounds;
execution decisions accepted 2026-12-13 11:10
verbatim "continue" (all recommendations);
SEC-S1-EXEC phase 1 row #4: steps 0-1 done
(home+Code 700, tmp/Shared cleaned), QA PASS
minors, paused blocked at Ben-present step 2. Declaration and gate
checklist in [measurement.md](measurement.md), plan
section 11. Escaped-defect `pending-14d` revisits
2026-12-26 (rows #1, #2) and 2026-12-27 (rows #3, #4)
still open.
Pilot baseline: 9 tasks, 0 reverts, 0 escaped defects.
Artefact completeness %, first-pass acceptance %, escaped
defects: pending first 10-task review. Catalog: 21 full
entries + candidates/parked, 5907/6000 tokens (muse4ai
candidate added CAT-001). Core skills: 7. Pain register:
15 entries, 0 untriaged. Watchdog: CR-001 landed at RB-5;
Muse scheduled job ai-coworkers-watchdog polling every
5 min since 2026-12-12 16:02 +07, demo (f) PASS (seeded
102-min silence alerted, row marked stale).

## Pointers

- Workflow + closure/checkpoint/authority rules:
  [workflow.md](workflow.md); principles:
  [principles.md](principles.md); tooling + budget:
  [tooling.md](tooling.md)
- Catalog: [catalog.md](catalog.md); measurement:
  [measurement.md](measurement.md); pains:
  [pain-points.md](pain-points.md); trust ladder:
  [trust-ladder.md](trust-ladder.md)
- Roles: [roles/](roles/); templates:
  [../templates/](../templates/); gates: [gates/](gates/);
  decisions: [decisions/](decisions/); CI: [ci.md](ci.md)
