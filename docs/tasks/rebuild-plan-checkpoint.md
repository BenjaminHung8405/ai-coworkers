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
| Current step | QA in progress (step 3 of 3); verifying plan against frozen spec and actual CI |
| Done | Rebuild plan written at `docs/plans/rebuild-plan.md` (1,092 lines) for Ben Approval #2: RB-0 to RB-10 execution order, per-step verification with negative demos, CI-green sequence, rollback, individually-gated security steps S1-S4, F1/npm out of scope. Gates: instruction-budget exit 0 (architect 2488/2500), markdownlint 0 errors on plan + checkpoint |
| Timestamp | 2026-12-12 14:20 +07 (QA start; branch verified f904673, main e492e72, diff 3 files +3584) |
| Next milestone | QA verdict (PASS or FAIL with must-fix items) ETA ~15:05 +07; then Ben Approval #2. No execution before Approval #2; each security step additionally needs Ben's separate approval |

## Milestone log

| Milestone | Time (+07) | Note |
| --- | --- | --- |
| M1 — spec edited, checkpoint created | 2026-12-12 14:12 | §10 decisions + §11 freeze record; this file created |
| M2 — gates pass, committed, pushed | 2026-12-12 14:12 | instruction-budget exit 0 (architect 2488/2500); markdownlint 0 errors (2 files); commit + push on `discovery/rebuild` |
| Architect M1 — spec read, outline + ETA | 2026-12-12 14:15 | Plan at `docs/plans/rebuild-plan.md`; M2 ETA ~15:13, M3 ETA ~15:28 +07 |
| Architect M2/M3 — plan complete, gates pass, pushed | 2026-12-12 14:17 +07 | `docs/plans/rebuild-plan.md` 1,092 lines; budget exit 0; markdownlint 0 errors (2 files) |
