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
| Current step | RB-0 preflight and baseline DONE 2026-12-12 15:08 +07; execution log committed and pushed on `discovery/rebuild` |
| Done | Approval #2 closed 2026-12-12 15:03 +07. RB-0: main unmoved at `e492e72`, branch base `0221dbf`; baseline B=2037 files / 48649295 bytes in `docs/tasks/rebuild-execution-log.md` (A0=+1); docs/skills 1957 files; mirror manifest 37 dirs / 1964 files; core-skill lint 0 errors (7 dirs, 8 files); budget scope C architect 2488/2500, scope D 4137/5000 reported; local CI replication 4/4 pass (live CI unverified from coordinator, recorded in log); reference sweep 60 hit lines (CATALOG skill 2, REMOVE skill 1, REMOVE path 57) as RB-4 checklist; 10 untracked FIX-MQTT handoffs present, untouched, unstaged |
| Timestamp | 2026-12-12 15:08 +07 (RB-0 complete) |
| Next milestone | RB-1 ADR-0013, expected complete 2026-12-12 16:15 +07 |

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
