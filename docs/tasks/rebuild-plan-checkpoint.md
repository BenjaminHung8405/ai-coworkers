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
| Current step | Architect fix round 2 IN PROGRESS (started 2026-12-12 14:28 +07, ETA ~14:50 +07): amend plan for 1 must-fix (RB-6b byte-total formula) + 2 minors (watchdog fetch ref after RB-9, conditional gitleaks allowlist in A7); then QA narrow re-check |
| Done | `docs/plans/rebuild-plan.md` amended (1,249 lines): RB-6b/RB-9 count arithmetic itemised (B+A0..A5/A7/A8-D6a-D6b); CR-001 explicit `--mode=schema` / `--mode=runtime` contract (runner forwards, CI schema at RB-5, watchdog runtime direct, demo-branch job proof); RB-2a interim chars/4 + RB-3 by-script re-check, RB-4a/b concrete cap milestones; minors: promote-after-3 in catalog header, watchdog mechanism in §9.4, 7-description sub-cap re-check at RB-4c/RB-4d. Gates: instruction-budget exit 0 (architect 2488/2500), markdownlint 0 errors on plan + checkpoint. Spec untouched, main untouched. QA re-check: count formula, CR-001 mode contract, checkable criteria and 3 minors verified fixed; byte-total formula still wrong (edit deltas omitted) |
| Timestamp | 2026-12-12 14:28 +07 (Architect fix round 2 started; branch verified at 8a2242b, main e492e72 untouched) |
| Next milestone | Architect fixes byte-total criterion (add recorded edit-delta term or drop exact byte total to deleted-bytes check), QA re-checks, then Ben Approval #2. No execution before Approval #2 |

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
