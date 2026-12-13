# Status board

What is happening and what needs Ben. Done tasks leave the
board; the measurement log is their record. Leader is the
only writer; workers report in handoffs. Cap 4000 tokens,
enforced in CI.

## Now

| Task | Project | Step | Owner | State | Last activity | Next milestone + expected | Checkpoint | Blocker |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SEC-S2-EXEC | ai-coworkers security | Step 3 custody attempt: Keychain item not found | Coder (subagent) | blocked | 2026-12-13 16:45 +07 | Ben checks keychain location/name of museagent-pusher-app-key; custody criteria 6.2 pending | `docs/tasks/sec-s2-exec.checkpoint.md` | Keychain item absent from login/System keychains |

## Decisions waiting on Ben

| Decision | Options | Recommendation | Asked | Blocking |
| --- | --- | --- | --- | --- |
| F1 thumbnail fallback (render): decided 2026-12-12, remove fallback + fail loudly. Caveat: this understanding was stated to Ben for correction if wrong; if Ben corrects it, that correction is a superseding decision, not a silent edit. Execution is a separate render task after the rebuild, brief carries this caveat. | Dispatch as next real task / later | Good first real-task candidate; Ben's call when | 2026-12-12 | Nothing in rebuild |
| npm/pnpm (aeroponics): decided 2026-12-12, choose what the aeroponics UI side uses; regenerate lockfile, frozen install in CI. Execution is a separate aeroponics task, outside the rebuild. | Dispatch after rebuild / defer with recorded risk (`npm install` in CI, lockfile out of sync) | Dispatch after rebuild | 2026-12-12 | Nothing in rebuild |
| S2-S4 security follow-ups: S1 CLOSED 2026-12-13, ADR-0014 Accepted, KNOWN-OPEN in `docs/sandbox-ops.md`; S2 decisions S2-D1..S2-D13 accepted by Ben verbatim "Continue" 2026-12-13 15:35 +07 incl. root-key amendment, ADR-0015 Accepted, step 0 record done on branch task/sec-s2-exec | S2 execution steps 1-10 per plan, Ben-present 1,2,3,6,7,10; S3/S4 separate approval | Proceed step 1 with Ben present; S3/S4 each separate approval | 2026-12-13 | SEC-S2-EXEC step 1 |
| Smart-irrigation `ci/github-actions` tip commit `52b121b` not on main | Merge the one docs commit / drop it | Merge; it records the CI run | 2026-12-12 | Nothing |

## Measurement snapshot

6 measured tasks under the rebuilt harness: CAT-001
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
minors. SEC-S1 steps 2-10 row #5 (2026-12-13):
Ben-present session, pf D7a + DNS exception A,
reboot-verified, step 8 adversarial no unexpected
FAIL, pilot docs task in sandbox merged via
hostile-tree import, ADR-0014 Accepted; KNOWN-OPEN
egress/tmp-Shared/metadata/bind-listen; S2-S4 await
separate approval. SEC-S2-DESIGN row #6 (2026-12-13): GitHub App Phase A leader mint+push design, ADR-0015 Proposed, QA FAIL F1-F10 then PASS minors M1-M6; execution blocked on Ben S2-D1..S2-D13 incl. root-key gap. Declaration and gate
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
