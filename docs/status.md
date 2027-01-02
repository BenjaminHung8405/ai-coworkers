# Status board

What is happening and what needs Ben. Done tasks leave the
board; the measurement log is their record. Leader is the
only writer; workers report in handoffs. Cap 4000 tokens,
enforced in CI.

## Now

| Task | Project | Step | Owner | State | Age | Last activity | Next milestone + expected | Checkpoint | Blocker |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CATALOG-DESLOP-UPDATE | ai-coworkers | QA PASS, Reviewer fix applied; PR/CI pending | Leader | Running | 2027-01-02 | 2027-01-02 19:33 +07 rebased on Humanizer merge | PR/CI, serialized merge | docs/tasks/catalog-deslop-update.checkpoint.md | Merge serialization with prelaunch/REA |
| Verification pilot slice 3 | ai-coworkers + fuel-mobile-app | Pilot pending first eligible real fuel task; slices 0-2 closed (slice 1 PR #29 merged 78deef3; slice 2 fuel merged/pushed ffdc5a0f) | Leader | Blocked | 2026-12-26 | 2026-12-26 12:52 +07 slices 1-2 closed; pilot not started | First eligible real fuel task starts pilot unit 1; no fabricated units | docs/tasks/verification-pilot.checkpoint.md | No eligible real task yet; baseline inconclusive (0/10 eligible), baseline-relative PL5 criteria cannot pass/fail |


WIP limits: ≤2 running, ≤3 in review
([gates/queue.md](gates/queue.md)); review full stops
generation. Blocked items still count.

## Review queue

| PR/task | Project | State/ready | Head SHA | Age | Review wait | Blocker | Owner | Next action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

## One-line ops log

Hard-gate one-line ops exceptions
([gates/hard-gate.md](gates/hard-gate.md)): the leader
appends one line per op when it runs. No log line, no
exception. A dirty-tree line counts as logged; it
lands with the next leader commit (board maintenance,
neither Coder dispatch nor a second exception).

| Date | Op | Why exception | Result |
| --- | --- | --- | --- |

## Decisions waiting on Ben

| Decision | Options | Recommendation | Asked | Blocking |
| --- | --- | --- | --- | --- |
| F1 thumbnail fallback (render): decided 2026-12-12, remove fallback + fail loudly. Caveat: this understanding was stated to Ben for correction if wrong; if Ben corrects it, that correction is a superseding decision, not a silent edit. Execution is a separate render task after the rebuild, brief carries this caveat. | Dispatch as next real task / later | Good first real-task candidate; Ben's call when | 2026-12-12 | Nothing in rebuild |
| npm/pnpm (aeroponics): decided 2026-12-12, choose what the aeroponics UI side uses; regenerate lockfile, frozen install in CI. Execution is a separate aeroponics task, outside the rebuild. | Dispatch after rebuild / defer with recorded risk (`npm install` in CI, lockfile out of sync) | Dispatch after rebuild | 2026-12-12 | Nothing in rebuild |
| S2 stopped by Ben 2026-12-13 22:55 +07 verbatim "Dừng S2 tại đây, giữ S1 + leader-push"; steps 0-5 done, ADR-0015 stopped/superseded-by-decision, torn down 2026-12-13 (Ben verbatim Dọn sạch S2 22:55): App/scratch repos/key deleted, nothing live remains, scripts retained as record | none | closed; S3/S4 separate approval | 2026-12-13 | Nothing; S1 + leader-push operating |
| Smart-irrigation `ci/github-actions` tip commit `52b121b` not on main | Merge the one docs commit / drop it | Merge; it records the CI run | 2026-12-12 | Nothing |
| Verification pilot baseline inconclusive (slice 0: 0/10 eligible fuel tasks in measurement log) | Waive baseline-relative PL5 criteria at review / name another baseline source / judge absolute criteria only | Judge absolute criteria; record baseline-relative as inconclusive or explicit waiver at slice 4, never as pass | 2026-12-26 | Slice 4 review only; slices 1-2 proceed |

## Measurement snapshot

16 measured tasks under the rebuilt harness: CAT-001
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
still open. SEC-S2-EXEC row #7 (2026-12-13): partial, stopped by Ben, teardown verified, no live credential. Rows #5-#7 revisit 2026-12-27; rows #8-#9 revisit 2026-12-30. RESEARCH-FIRST-GATE row #8 (2026-12-16): research-first gate all IT tasks, Architect-owned at plan, CR-002, QA FAIL placement then fix PASS checks. CATALOG-SKILL-LESSON row #9 (2026-12-16): UI/design catalog check at Architect/plan, QA PASS minors.
FACTORY-PR-A row #10 (2026-12-17): blast-radius lanes PR #4 merged 50d585b, QA/Reviewer findings fixed, revisit 2026-12-31.
FACTORY-PR-B row #11 (2026-12-17): six-metric schema +
extractor merged PR #6 34f3b84, real-row CI validation,
fix round 1; revisit 2026-12-31.
MERGE-AUTHORITY row #12 (2026-12-17): standing ai-coworkers
PR merge without per-PR ask iff QA+Reviewer pass, CI green
exact SHA, orchestrator independently verifies (Ben 17:07 +07).
FACTORY-PR-C row #13 (2026-12-17): project harness
one-command gate + manifest checker merged PR #8 c6e66c6
(head 35694a1), CI all pass, QA PASS, Reviewer APPROVE,
3 fix rounds; pilot SETUP gap (aeroponics: no root
setup/verify or manifest, separate project-repo task);
revisit 2026-12-31.
FACTORY-PR-D row #14 (2026-12-17): queue/WIP/review
capacity gate + checker merged PR #10 a590cb4, CI all
pass, QA PASS, Reviewer findings fixed 3 rounds;
Phase 1 implementation slices PR-A..D done, pilot gate
remains data-based; revisit 2026-12-31.
HARD-GATE-DEFAULT row #15 (2026-12-18): Step 0 preflight +
brief hard gate before Coder dispatch, logged one-line ops
exception, CR-003; PR #14, QA PASS 10/10, Reviewer APPROVE
(minors non-blocking), 2 fix rounds; revisit 2027-01-01.
LAUREN-AC row #16 (2026-12-19): bug root-cause brief +
effort tier, Lauren reference; QA PASS, Reviewer APPROVE
after 1 fix round; revisit 2027-01-02.
Pilot baseline: 9 tasks, 0 reverts, 0 escaped defects.
Preliminary 10-task review: artefact 10/10 rows; escaped
defects still pending-14d (final review after 2026-12-31);
caps H1 1784/1800, catalog 5999/6000; no cap change. Catalog: 22 full
entries + candidates/parked, 5999/6000 tokens. Core skills: 7. Pain register:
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
CI-COST-CUT (2026-12-17): ai-coworkers 1 job  1 billed min/run, aeroponics + 2 jobs/run, push main only + PR branches, rulesets updated via  CLI token file 600 over SSH (keyring unreadable in SSH), PR/CI/merge/ruleset default CLI no approval cards; budget zsh Ben self-sets in billing, quota ~300 min left, reset 2027-01-01.
