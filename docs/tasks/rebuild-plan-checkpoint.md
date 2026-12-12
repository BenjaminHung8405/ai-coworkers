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
| Current step | Architect fix round in progress: amending plan for QA 3 must-fix + 3 minors, ETA ~15:00 +07 (40-min time-box from 14:21) |
| Done | Rebuild plan written at `docs/plans/rebuild-plan.md` (1,092 lines) for Ben Approval #2: RB-0 to RB-10 execution order, per-step verification with negative demos, CI-green sequence, rollback, individually-gated security steps S1-S4, F1/npm out of scope. Gates: instruction-budget exit 0 (architect 2488/2500), markdownlint 0 errors on plan + checkpoint |
| Timestamp | 2026-12-12 14:22 +07 (fix round started; repo verified branch `discovery/rebuild` @ `1f07c83`, main @ `e492e72`) |
| Next milestone | Amendments + gates + push by ~15:00 +07, then QA re-check of amended lines, then Ben Approval #2. No execution before Approval #2; each security step additionally needs Ben's separate approval |

## Milestone log

| Milestone | Time (+07) | Note |
| --- | --- | --- |
| M1 — spec edited, checkpoint created | 2026-12-12 14:12 | §10 decisions + §11 freeze record; this file created |
| M2 — gates pass, committed, pushed | 2026-12-12 14:12 | instruction-budget exit 0 (architect 2488/2500); markdownlint 0 errors (2 files); commit + push on `discovery/rebuild` |
| Architect M1 — spec read, outline + ETA | 2026-12-12 14:15 | Plan at `docs/plans/rebuild-plan.md`; M2 ETA ~15:13, M3 ETA ~15:28 +07 |
| Architect M2/M3 — plan complete, gates pass, pushed | 2026-12-12 14:17 +07 | `docs/plans/rebuild-plan.md` 1,092 lines; budget exit 0; markdownlint 0 errors (2 files) |
| QA verdict — FAIL, 3 must-fix | 2026-12-12 14:35 +07 | Spec §10/§11 faithful; plan coverage, CI sequence, rollback, gating verified. Must-fix: RB-6b count formula ignores RB-6a deletions + RB-1..5 additions; CR-001 schema-vs-runtime mode switch unspecified vs no-arg CI runner; RB-2a catalog-by-script before RB-3 and RB-4a/b cap-trajectory criterion uncheckable |
