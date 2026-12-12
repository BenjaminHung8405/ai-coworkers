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
| Current step | RB-3 budget script dual mode DONE 2026-12-12 15:31 +07; committed and pushed on `discovery/rebuild` |
| Done | RB-3: dual-mode budget script (old scope C `--cap 2500` unchanged; new H1 1800/H2 3400/catalog 6000/status 4000/description sub-cap 350, unknown flags exit 2, per-component output, counted descriptions = 6); `--cap-d` dropped from CI, `docs/ci.md` scope-D claim corrected; demos (a)-(e) all as specified, catalog by script 5581 = interim 5581, entry average 150.6 reported; gates pass locally, live CI unverified from coordinator; `A3` = 0; 10 untracked FIX-MQTT handoffs untouched, unstaged |
| Timestamp | 2026-12-12 15:31 +07 (RB-3 complete) |
| Next milestone | Leader/QA verification of RB-3, then RB-4 harness slimming; RB-4 not started |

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
