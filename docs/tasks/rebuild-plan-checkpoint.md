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
| Current step | QA narrow re-check of fix round 2 verdict PASS 2026-12-12 14:31 +07: byte discipline, watchdog fetch ref, A7 allowlist term, no regressions, gates verified; plan ready for Ben Approval #2 |
| Done | `docs/plans/rebuild-plan.md` amended (1,249 lines): RB-6b/RB-9 count arithmetic itemised (B+A0..A5/A7/A8-D6a-D6b); CR-001 explicit `--mode=schema` / `--mode=runtime` contract (runner forwards, CI schema at RB-5, watchdog runtime direct, demo-branch job proof); RB-2a interim chars/4 + RB-3 by-script re-check, RB-4a/b concrete cap milestones; minors: promote-after-3 in catalog header, watchdog mechanism in §9.4, 7-description sub-cap re-check at RB-4c/RB-4d. Gates: instruction-budget exit 0 (architect 2488/2500), markdownlint 0 errors on plan + checkpoint. Spec untouched, main untouched. QA re-check: count formula, CR-001 mode contract, checkable criteria and 3 minors verified fixed; byte-total formula still wrong (edit deltas omitted). Fix round 2: exact byte total dropped (option b — edit-delta term rejected as identity, trade-off stated §3 RB-6); exact check now on recorded D6a/D6b deleted bytes vs RB-0 baseline tree, consistent at RB-0 recording, §3 RB-6 terms, §4 RB-6b criterion; minors: watchdog fetch ref switches to `main` at RB-9 (§9.4 + §3 RB-9), `A7` = +2 (+1 if gitleaks allowlist needed, recorded; §3 RB-6 + §5 RB-7). Plan now 1,280 lines. Gates: instruction-budget exit 0 (architect 2488/2500), markdownlint 0 errors on plan + checkpoint. Spec untouched (2,466 lines), main untouched (e492e72). QA narrow re-check PASS: no exact byte-total criterion survives anywhere in plan (grep-verified); D6a/D6b deleted-bytes check exact vs RB-0 baseline tree; watchdog fetch ref switch to `main` coherent at §3 RB-9 + §9.4; `A7` conditional +1 consistent at all occurrences, no `.gitleaks.toml` in repo; amendment diff plan+checkpoint only; gates re-run by QA: instruction-budget exit 0 (architect 2488/2500), markdownlint 0 errors on spec+plan+checkpoint |
| Timestamp | 2026-12-12 14:31 +07 (QA narrow re-check verdict PASS; committed and pushed on `discovery/rebuild`) |
| Next milestone | Ben Approval #2 on `docs/plans/rebuild-plan.md`. No execution/deletion before Approval #2 |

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
