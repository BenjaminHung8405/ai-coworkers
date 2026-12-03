# QA report — fuel-tank-permission-phase1

- Task: `docs/tasks/fuel-tank-permission-phase1.md`
- Target repo: `/Users/benjaminhung8405/Code/MitelAI/fuel-mobile-app`, branch `dev`, HEAD `61f20e3`
- QA date: 2026-11-25
- QA role: Tester (QA concludes verified / not verified; approve/reject is the Reviewer's job)

## Conclusion

**Verified (by tests) — with one open condition: no runtime screenshot/video artefact exists.** All acceptance criteria map to tests, all 21 tests pass (9 new QA tests + 12 pre-existing), and the mutation demo proves the new tests can fail. The manual device check with a `sensor.read`-only user vs a `tanks.read` user is still open — see "Runtime artefact" below.

## Diff verified

QA independently re-ran `git diff` on `dev` (uncommitted):

```diff
.../presentation/screens/tank_list_screen.dart     | 47 ++++++++++++++++++++++
.../screens/pump_monitoring_screen.dart            | 25 +++++++-----
2 files changed, 63 insertions(+), 9 deletions(-)
```

Product code touches ONLY the 2 files specified in the task. The only other change is QA's own untracked test file (`test/features/inventory_management/presentation/screens/tank_permission_gate_test.dart`, new file, tests only — no product code).

What the diff does (read by QA, not assumed from the Coder's claim):

- `pump_monitoring_screen.dart`: computes `canViewTanks` from `tanks.read` (or super admin); `DefaultTabController` length 2 → 1 and the BỒN CHỨA tab + its `TabBarView` child are omitted when the user lacks the permission.
- `tank_list_screen.dart`: computes `hasReadPermission` and returns `_buildNoReadPermission` (same copy as `PermissionGuard`: "Bạn không có quyền truy cập" / "Liên hệ quản trị viên để được cấp quyền") BEFORE `ref.watch(tankStatusNotifierProvider)`, so the notifier — and its `GET /tank/all` in the constructor — is never created for an unauthorized user.

## Red-Before-Green (honest record)

**Red-Before-Green was NOT followed for this task.** The Coder implemented before any failing test existed (dispatched as a fix for an already-verified bypass; the brief asked for code first). No Red record is fabricated here. QA added the missing tests after the fix instead. The mutation demo below is the substitute proof that the new tests are not vacuous.

## Tests added by QA

File: `fuel-mobile-app/test/features/inventory_management/presentation/screens/tank_permission_gate_test.dart` (9 tests).

Method: widget tests with Riverpod overrides, following the existing harness in `test/features/home/presentation/screens/store_selection_screen_test.dart` (`_FakeAuthNotifier` + mock `SharedPreferences` + `AppConfig.initializeForTest()` + `ScreenSize.init`). A recording fake `InventoryRepository` tripwires any tank fetch; a fake `ApiClient` (returns `{}`) keeps the tests off the network; the realtime provider family is overridden with mocktail mocks whose streams are empty, so no websocket connection is attempted. No test touches the network or real data.

## Case table

| ID | Input | Expected | Actual | Pass/fail |
|----|-------|----------|--------|-----------|
| G1 | `TankListScreen`, user with only `sensor.read` (platform 1), no store | Unauthorized message shown; no AppBar/list; `getTanks` never called | "Bạn không có quyền truy cập" + "Liên hệ quản trị viên để được cấp quyền" shown; `getTanksCalls` empty | Pass |
| G2 | `TankListScreen`, user with `tanks.read`, store selected, repo returns `[]` | Empty state shown; `getTanks` called once with `store-1`; no unauthorized text | "Chưa có bồn chứa nào" shown; `getTanksCalls == ['store-1']` | Pass |
| G3 | `TankListScreen`, user with `tanks.read` only, repo returns 1 tank | Tank card shown; no "Thao tác" button, no "Thêm bồn" FAB | "Bồn A" shown; both write actions absent | Pass |
| G4 | `TankListScreen`, user with `tanks.read` + `tanks.create`, repo returns `[]` | Empty state + add-tank actions visible | "Thêm bồn chứa" button and "Thêm bồn" FAB shown | Pass |
| G5 | `TankListScreen`, super admin, no permissions, store selected | Gate bypassed; empty state; `getTanks` called once | "Chưa có bồn chứa nào" shown; `getTanksCalls` length 1 | Pass |
| T1 | `PumpMonitoringScreen`, user with only `sensor.read` | Only VÒI BƠM tab | `VÒI BƠM` found once; `BỒN CHỨA` not found | Pass |
| T2 | `PumpMonitoringScreen`, user with `tanks.read` | Both tabs | Both found once each | Pass |
| T3 | `PumpMonitoringScreen`, super admin, no permissions | Both tabs | Both found once each | Pass |
| U1 | `TankStatusNotifier` constructed directly (storeId non-empty), recording repo | `getTanks` called once (tripwire works — proves G1 is not vacuous) | `getTanksCalls` length 1; state tanks empty | Pass |
| A1 | `flutter analyze` on both changed product files | No issues | "No issues found!" (QA re-ran independently) | Pass |
| R1 | `flutter test` on the 3 permission test files | 12/12 pass | 12/12 pass (21/21 incl. the 9 new tests) | Pass |

Acceptance-criteria mapping: AC1 (1 tab) → T1/T2/T3; AC2 (unauthorized + no `GET /tank/all`) → G1 + U1; AC3 (`tanks.read`/super admin unchanged) → G2/G3/G5/T2/T3; AC4 (write gates unchanged) → G3/G4; AC5 (analyze) → A1; AC6 (12/12) → R1; AC7 (this report) → done; AC8/AC9 (Reviewer verdict, human approval #3) → not QA's.

Precision note on AC2: "no `GET /tank/all`" is proven at the repository-call level — the recording fake's `getTanks` is never invoked because the notifier is never created. No HTTP traffic was intercepted. The gate returns before the notifier is watched, which is the only path that calls the endpoint from this screen.

## Mutation demo (mandatory, TDD skill)

- What was broken: `if (!hasReadPermission)` → `if (false)` in `tank_list_screen.dart:365` (gate never fires).
- Result: exactly 1 test failed — G1 (`sensor.read-only user sees unauthorized…`), failing on `Expected: exactly one matching candidate / Actual: Found 0 widgets with text "Bạn không có quyền truy cập"`. The other 8 tests still passed (`+8 -1: Some tests failed.`).
- Revert proof: file restored from backup; `sha256sum` after revert `f2287935a6a86d1cf922a5c9201497718b9cbb69d2ba4c28a27dde9a598624ed` — identical to the pre-mutation hash; `cmp` identical; `MUTATION-DEMO` occurrences 0; `git diff --stat` back to 2 files, 63 insertions, 9 deletions.

## Test log

- Log: `docs/qa/fuel-tank-permission-phase1-test.log` (241 lines)
- Commands (run on the Mac, Flutter `/Users/benjaminhung8405/Code/flutter/bin/flutter`):
  - `flutter analyze lib/features/pump_monitoring/presentation/screens/pump_monitoring_screen.dart lib/features/inventory_management/presentation/screens/tank_list_screen.dart` → No issues found!
  - `flutter analyze test/features/inventory_management/presentation/screens/tank_permission_gate_test.dart` → No issues found!
  - `flutter test test/features/inventory_management/presentation/screens/tank_permission_gate_test.dart test/features/home/providers/role_based_access_test.dart test/shared/constants/map_permission_parity_test.dart test/integration/permission_flow_test.dart` → `00:00 +21: All tests passed!`

## Runtime artefact — NOT produced (recorded plainly)

No screenshot/video of the real app running could be produced in this environment:

- `xcrun simctl list devices` shows no iOS simulator devices (empty iOS 26.4 / 26.5 sections); `flutter emulators` lists only the `apple_ios_simulator` type with no created device.
- `flutter devices` finds only one device: a wirelessly connected personal Android phone (`RMX3241`, Android 13) — a user's personal device, not a sandbox/test device. QA did not install or launch anything on it (no approval, and it is not a test environment).
- Reaching the gated screens requires logging in with a `sensor.read`-only vs a `tanks.read` test account against the backend; no test accounts are available to QA, and QA must not use real production data.

Per the verification gate, a test log alone is not enough for a UI task — the manual device check remains open for the Reviewer/human approval step. The widget tests above cover the gated rendering and the no-fetch property; they do not cover the on-device login flow.

## Bugs found

- In scope: none. All 9 new tests pass against the diff on first run.
- Out of scope (recorded, not chased): client-side gates are UX only until Phase 2 restores backend enforcement — the API stays open to any authenticated user until then (already noted in the task file; no new severe bug spotted by QA).

## What QA did NOT do

- Did not edit product code (only the new test file). Did not commit, push, merge, or deploy. Did not change acceptance criteria. Did not expand scope to backend `RequirePermission`, UI, `tanks.watch`, or note keys.
