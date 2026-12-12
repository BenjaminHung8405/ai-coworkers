# Rebuild plan checkpoint — ai-coworkers

Heartbeat record for the rebuild planning work (BA → Architect →
QA), per CR-001 stuck-detection discipline (spec §10 Q14):
heartbeat 15 min, watchdog 5 min, silence threshold 20 min,
nudge deadline +10, takeover 30 min, late-milestone trigger +10.
Each role updates the Now row at its milestones, with a
timestamp. Silence past the threshold is a defect, not a state.

## Now

| Field | Value |
| --- | --- |
| Task id | rebuild RB-10 |
| Owner | Coordinator + Coder/QA subagents |
| State | blocked |
| Current step | RB-10 T9 gate definition recorded in `docs/measurement.md`; waiting for the next real task from Ben (T9, Q13) |
| Done | RB-0 to RB-9 complete; main = `b403dd7` (RB-9 merge `a412d80` + record, same SHA flow, no squash), tracked count 88, inventory verified vs spec section 5 keep set; RB-10 gate definition recorded; `discovery/rebuild` kept until watchdog fetch-ref switch to `main` |
| Last activity | 2026-12-12 16:44 +07 |
| Next milestone | T9 verification on the next real task from Ben; RB-10 closes after measurement row #1 complete + Ben review; checkpoint/execution-log retirement only then |
| Checkpoint pointer | `docs/tasks/rebuild-plan-checkpoint.md` |
| Blocker | Waiting for the next real task from Ben; no task running, do not stage one |

## Milestone log

| Milestone | Time (+07) | Note |
| --- | --- | --- |
| M1 — spec edited, checkpoint created | 2026-12-12 14:12 | §10 decisions + §11 freeze record; this file created |
| M2 — gates pass, committed, pushed | 2026-12-12 14:12 | instruction-budget exit 0 (architect 2488/2500); markdownlint 0 errors (2 files); commit + push on `discovery/rebuild` |
| Architect M1 — spec read, outline + ETA | 2026-12-12 14:15 | Plan at `docs/plans/rebuild-plan.md`; M2 ETA ~15:13, M3 ETA ~15:28 +07 |
| Architect M2/M3 — plan complete, gates pass, pushed | 2026-12-12 14:17 +07 | `docs/plans/rebuild-plan.md` 1,092 lines; budget exit 0; markdownlint 0 errors (2 files) |
| QA verdict — FAIL, 3 must-fix | 2026-12-12 14:35 +07 | Spec §10/§11 faithful; plan coverage, CI sequence, rollback, gating verified. Must-fix: RB-6b count formula ignores RB-6a deletions + RB-1..5 additions; CR-001 schema-vs-runtime mode switch unspecified vs no-arg CI runner; RB-2a catalog-by-script before RB-3 and RB-4a/b cap-trajectory criterion uncheckable |
| Architect fix round — amendments done, gates pass, pushed | 2026-12-12 14:23 +07 | 3 must-fix + 3 minors addressed in plan only; spec/main untouched; QA re-check next |
| QA re-check verdict — FAIL, 1 must-fix | 2026-12-12 14:26 +07 | 3 must-fix + 3 minors verified against plan text and real runner/CI; count/CR-001/criteria/minors pass. Remaining: RB-6b exact byte total = baseline + added - deleted omits size changes from RB-1..RB-5 edits to existing files, so criterion cannot pass as written. Minor: watchdog fetch ref after RB-9 branch deletion unstated; conditional gitleaks allowlist file not in A7 count terms |
| Architect fix round 2 — amendments done, gates pass, pushed | 2026-12-12 14:30 +07 | Must-fix: exact byte total dropped for exact D6a/D6b deleted-bytes check (option b, trade-off in §3 RB-6); minors: watchdog fetch ref → `main` at RB-9, conditional gitleaks allowlist as recorded +1 in A7. Plan 1,280 lines; spec/main untouched; QA narrow re-check next |
| QA narrow re-check verdict — PASS | 2026-12-12 14:31 +07 | Fix round 2 verified: deleted-bytes discipline (option b, rationale §3 RB-6), watchdog fetch ref → `main` at RB-9, `A7` conditional allowlist term; no regressions; gates pass. Plan ready for Ben Approval #2 |
| RB-0 preflight and baseline DONE | 2026-12-12 15:08 +07 | Execution log created (A0); B=2037, mirror manifest 37 dirs, sweep 60 lines, local CI replication 4/4; main untouched, FIX-MQTT untouched; RB-1 next |
| RB-1 ADR-0013 DONE | 2026-12-12 15:12 +07 | ADR-0013 landed (A1=+1); gates pass locally; RB-2 next |
| RB-2a catalog (21 entries) DONE | 2026-12-12 15:15 +07 | `docs/catalog.md` landed (A2=+1); interim 3368 tokens, headroom 2632; gates pass locally; RB-2b next |
| RB-2a fix round 1 DONE | 2026-12-12 15:20 +07 | Catalog QA gaps fixed (5 entries); interim 3393 tokens, headroom 2607, entry average 149.9; gates pass locally; QA verification, then RB-2b |
| RB-2b candidate/parked/indexes DONE | 2026-12-12 15:26 +07 | Catalog complete (candidates + parked + source indexes); accounting 58/58; interim 5581 tokens, headroom 419; gates pass locally; QA verification, then RB-3 |
| RB-3 budget script dual mode DONE | 2026-12-12 15:31 +07 | Dual-mode script + CI flag drop + ci.md correction; demos (a)-(e) pass, catalog 5581 by script, descriptions counted 6; gates pass locally; QA verification, then RB-4 |
| RB-4a principles/workflow/tooling DONE | 2026-12-12 15:44 +07 | H1 1669/1800 PASS; gates pass locally; RB-4b next, ETA 16:10 +07 |
| RB-4b cards/templates DONE | 2026-12-12 15:48 +07 | H1 1757, H2 PASS all roles; RB-4a SHA 7d3cffc; RB-4c next ETA 16:20 +07 |
| RB-4c status/measurement/pain DONE | 2026-12-12 15:52 +07 | All caps PASS, sweep 0; RB-4b SHA 2156ba6; RB-4d next ETA 16:10 +07 |
| RB-4d CI flip DONE | 2026-12-12 15:54 +07 | Budget job flipped, old scopes deleted; RB-4c SHA f1ddf4e; QA + live CI next |
| RB-5 started; QA carry-forward fix | 2026-12-12 15:53 +07 | Trust-ladder cost-log/pilots references repointed to measurement log before RB-6a deletions; Now row shows RB-5 running; RB-5 ETA 16:40 +07 |
| RB-5 local demos pass | 2026-12-12 15:56 +07 | Demos (a)-(e),(g) 35/35 in scratch trees; demo-branch CI proof + commit/push next, ETA 16:40 +07 |
| RB-5 demo branch pushed + deleted | 2026-12-12 15:59 +07 | Seed 789e3f4 on rb5-cr001-negative-demo pushed 15:57, waited ~100 s, conclusions unobservable in coder session (no browser, gh unauthenticated), branch deleted remote+local; parent verifies run jobs |
| RB-5 watchdog created + demo (f) PASS | 2026-12-12 16:01 +07 | Muse scheduled job ai-coworkers-watchdog, 5-min poll (plan 9.4); demo (f) scratch tree seeded last-activity 14:18 +07, poll 16:00:47 +07 CR-001 runtime exit 1 naming rebuild RB-5 silence 102.8 min, leader marked row stale 16:00:53 +07, scratch removed; QA RB-5 next, parent live-CI verification of demo seed 789e3f4 + a798eb2 pending |
| Chunk 3 started; pre-RB-6 cleanup | 2026-12-12 16:07 +07 | Dead pyr-2-5/pyr-3-3 links dropped from registry + ci.md, CR-001 demo run #110 evidence recorded, Now rows synced to RB-6; RB-6a deletions next |
| RB-6a archive deletions DONE | 2026-12-12 16:12 +07 | 39 files deleted in `d11e893` (deletions only, pushed); count 2044 to 2005; D6a deleted bytes 394510 vs baseline `0221dbf`; gates pass locally; record commit next, then RB-6b |
| RB-6b skill deletions DONE | 16:17 | 1919 files deleted in `f868dca` (deletions only, pushed); count 2005 to 86; D6b deleted bytes 47622253 vs baseline `0221dbf`; keep set 7 dirs / 39 files verified; gates pass locally; RB-7 mirror pruning next |
| RB-7 mirror pruning DONE | 2026-12-12 16:25 +07 | Pre-manifest 37/37 match, 2 syncs repo to mirror, 27 dirs quarantined (1918 files), mirror exactly 10 dirs; manifest + check-mirror `3f6dd93` pushed, A7=+2, count 88; check exit 0, seeded drift exit 1; gates pass locally; chunk 4 RB-8 next |
| RB-8 lint-all + ci.md DONE | 2026-12-12 16:38 +07 | Config ignores empty; lint-all 49 tracked markdown 0 errors (2 MD034 in statechart render.md fixed repo+mirror+manifest, mirror check exit 0); seeded bare URL failed MD034 in scratch, seed removed; ci.md rewritten to actual 4 jobs, catalog tense fixed, 4 dead ADR links de-linked; A8=0, count 88; gates pass locally; RB-9 next |
| RB-9 merge to main DONE | 2026-12-12 16:38 +07 | Same-SHA push `a412d80` to main accepted by ruleset `main-ci-gate` first attempt; origin/main verified = `a412d80`, count 88 = 2037 + (1+1+1+0+3+1+2+0) - 39 - 1919; branch kept pending watchdog fetch-ref switch; RB-10 next |
| RB-10 T9 gate definition DONE | 2026-12-12 16:44 +07 | Gate checklist + failure handling in `docs/measurement.md`, 10-task triggers recorded, Now row blocked (not running) so watchdog cannot false-alert; T9 itself waits for the next real task from Ben |
