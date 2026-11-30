# Task — fuel-tank-permission-phase1

## ID

`fuel-tank-permission-phase1`

## Goal (1 sentence)

Close the mobile tank-permission read bypass so a user without `tanks.read` can no longer see tank data via the BỒN CHỨA tab in pump monitoring.

## Input

- Fix plan (orchestrator chat, 2026-11-25): Phase 1 of the tank-permission plan; Phases 0/2/3/4 are separate tasks.
- Source of truth: `/Users/benjaminhung8405/Code/MitelAI/fuel-ui` (`types/mapermission.ts`, `MENU_MEGA` + `useFilteredMenu` hide the menu item without `tanks.read`). Mobile mirrors web; backend `/Users/benjaminhung8405/Code/MitelAI/fuel-management-service` is reference only.
- Target repo (only repo to edit): `/Users/benjaminhung8405/Code/MitelAI/fuel-mobile-app`, branch `dev` (HEAD `61f20e3` at dispatch).
- Design constraint (user, 2026-11-25): tanks live inside pump monitoring, NOT a Home tool — keep the app lean for older users.

## Output (file + schema)

- File: uncommitted diff on `dev` in `fuel-mobile-app` (no commit, no push until human approval #3).
- Content: exactly 2 files changed — `lib/features/pump_monitoring/presentation/screens/pump_monitoring_screen.dart` (hide BỒN CHỨA tab without `tanks.read`) and `lib/features/inventory_management/presentation/screens/tank_list_screen.dart` (gate `tanks.read` before watching `tankStatusNotifierProvider`).

## Acceptance criteria

- [x] User with only `sensor.read` sees 1 tab (VÒI BƠM) in Giám sát; no BỒN CHỨA tab. (Coder: implemented; QA must verify by test or runtime artefact.)
- [x] `TankListScreen` without `tanks.read` shows the unauthorized message (same copy as `PermissionGuard`) and triggers no `GET /tank/all`. (Coder: implemented; QA must verify.)
- [x] User with `tanks.read` and super admin see the tab and the tank list unchanged.
- [x] Write-action gates (create/update/delete/watch) unchanged.
- [x] `flutter analyze` on both files: no issues. (Coder: pass, 2026-11-25; orchestrator re-verified independently.)
- [x] `flutter test` on `role_based_access_test.dart` + `map_permission_parity_test.dart` + `permission_flow_test.dart`: 12/12 pass. (Coder: pass; orchestrator re-verified independently.)
- [x] QA report in `docs/qa/fuel-tank-permission-phase1.md` with case table + artefact. (QA: Verified by tests, 21/21; device check in `docs/qa/fuel-tank-permission-phase1-device-check.md` — cases (a) and (b) both PASS on the phone.)
- [x] Reviewer verdict (approve / request changes / reject). (Approve, conditional on the manual device check — conditions (a)+(b) now both met on device.)
- [x] Human approval #3 before any commit/merge. (Ben approved merge 2026-11-25 13:07, after choosing to test case (b) first.)

## Red-Before-Green (mandatory)

- PROCESS DEVIATION, recorded honestly: the Coder implemented before a failing test existed — no Red step was run for this task (it was dispatched as a fix for an already-verified bypass, and the brief asked for code first). QA must not fabricate a Red record; instead QA adds the missing tests now and records that Red-Before-Green was not followed.

## Out of scope / DO NOT TOUCH (mandatory)

- Files / paths this task must NOT touch: `fuel-ui`, `fuel-management-service` (reference only); `fuel-mobile-app` outside the 2 files above; no Home tool for tanks; no `MapPermission` changes; no router-guard changes; no `tanks.watch` semantics; no note keys; no API-call changes; no backend key alignment (`tank.*` → `tanks.*`) and no `RequirePermission` restore (Phase 2); no UI page gates (Phase 3).

## Dependencies

- Blocked by: none (Phase 1 is independent of backend/UI decisions D1–D5).
- Blocks: Phase 2 (backend enforcement) and Phase 3 (UI cleanup) rely on the same canonical `tanks.*` keys, not on this diff.

## Budget

| Item | Limit |
|----------|----------|
| Tokens (estimated) | Small task, 2 files |
| Max steps / tool calls | — |
| Max fix rounds | 2 |
| Time | — |

Over budget → stop, report to the orchestrator, do not keep running on your own.

## Actual cost (fill in when done)

- Actual tokens:
- Actual fix rounds: 0 (Coder first attempt, no fix round needed)
- Actual time:
- Recorded in `docs/cost-log.md`: [ ] done

## Role performing it

- Role: Coder (Muse native subagent on the Mac over SSH, briefed per `muse_mac_work` skill).
- Trust ladder level: per `docs/status.md`; L3 not yet enabled as of 2026-11-25 — human approval #3 required before merge.

## Notes / risks

- Coder evidence (2026-11-25 12:38 UTC): `git diff --stat` = 2 files, 63 insertions, 9 deletions; `flutter analyze` no issues; 12/12 tests pass. Orchestrator independently re-ran `git diff --stat`, `flutter analyze`, and the 3 test files over SSH and confirmed all three.
- Pre-dispatch tooling checklist (`docs/tooling.md`: fresh graph, `.graphifyignore`, ponytail) was NOT run before this dispatch — gap recorded; the repo does have `graphify-out/` from 2026-11-24.
- Device check CLOSED 2026-11-25 (see `docs/qa/fuel-tank-permission-phase1-device-check.md`): case (a) sensor.read-only → 1 tab, PASS; case (b) tanks.read → both tabs + list loads, PASS. Both on the phone, profile build from the uncommitted diff.
- MERGED 2026-11-25 13:08: commit `211f164` on `dev` (2 product files + QA test file), fast-forward merged into `main` (8 commits landed incl. F1/UX/docs), version bumped to `1.1.41+70` (`2dd1685`, `chore: bump version to 1.1.41+70`), 21/21 tests re-run green on `main`. Release AAB (prod) built: `build/app/outputs/bundle/release/app-release.aab` (54.0MB). Release IPA (prod) FAILED at code signing (`errSecInternalComponent`, login keychain locked for non-interactive SSH; valid identity "Apple Development: DINH GIANG NGUYEN" exists) — Ben needs to unlock the keychain / approve codesign on the Mac, then retry `flutter build ipa`. NOT pushed to remote yet.
- Client-side gates are UX only until Phase 2 restores backend enforcement; the API stays open to any authenticated user until then.
