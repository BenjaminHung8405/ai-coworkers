# Review — fuel-tank-permission-phase1

- Task: `docs/tasks/fuel-tank-permission-phase1.md`
- Target repo: `/Users/benjaminhung8405/Code/MitelAI/fuel-mobile-app`, branch `dev`, HEAD `61f20e3`, uncommitted
- QA report: `docs/qa/fuel-tank-permission-phase1.md` + test log `docs/qa/fuel-tank-permission-phase1-test.log`
- Reviewer date: 2026-11-25
- Reviewer role: independent (did not write this code; no write permission on the branch)

## Verdict

**Approve — conditional on the manual device check at human approval #3 (see Conditions below). Merge is blocked until that check passes.**

## Findings

None. No finding meets the finding test (actor/code + violated boundary/contract + concrete observable consequence). The diff matches the task, breaks no existing test or contract, and adds no technical debt of substance.

## What was checked (independent verification, not skimmed)

- Diff scope: `git diff` on `dev` re-run by the Reviewer — exactly the 2 specified product files, 63 insertions / 9 deletions, uncommitted. Only other change is QA's untracked test file (tests only). No change to `fuel-ui`, `fuel-management-service`, `MapPermission`, router guards, `tanks.watch`, note keys, or API calls. No Home tool added.
- Entry points: `grep TankListScreen(` confirms only 2 — `lib/core/config/router.dart:198` (already behind `PermissionGuard`) and `lib/features/pump_monitoring/presentation/screens/pump_monitoring_screen.dart:200` (embedded tab). Both are now gated: the tab is hidden without `tanks.read`, and the screen self-gates as the shared choke point.
- Gate placement: in `tank_list_screen.dart` the `hasReadPermission` check returns `_buildNoReadPermission` before `ref.watch(tankStatusNotifierProvider)`, so the notifier — and its `GET /tank/all` in the constructor — is never created for an unauthorized user. The two bool computations before the gate (`hasWatchPermission`, `hasReadPermission`) are pure; no fetch happens before the gate.
- Reactivity: `AuthHook.of` uses `ref.watch(authStateProvider)`, so `ref.auth.hasPermissionByKey` rebuilds when auth state loads — the tab cannot get stuck at 1 tab for a `tanks.read` user whose permissions arrive after first build.
- Copy parity: `_buildNoReadPermission` matches `PermissionGuard` (`lib/features/auth/widgets/auth_guards.dart:170-195`) — same icon, sizes, and both lines of text (`Bạn không có quyền truy cập` / `Liên hệ quản trị viên để được cấp quyền`).
- Tab consistency: `DefaultTabController` length (`canViewTanks ? 2 : 1`) matches the `TabBar` tabs and the `TabBarView` children in both branches.
- Write gates unchanged: create/update/delete/watch gating code untouched; QA tests G3/G4 confirm write actions stay hidden without the write permissions.
- QA artefact reviewed, not just the report: read the full case table and the test log (241 lines, ends `All tests passed!`); spot-read the new test file — it follows the repo's existing `store_selection_screen_test.dart` harness, uses a recording fake repository as a tripwire, and stays off the network (fake `ApiClient`, empty realtime streams).
- Re-ran by the Reviewer (read-only): `flutter analyze` on the 2 product files + the new test file → `No issues found!`; `flutter test` on the 4 test files → `21/21 All tests passed!`.

## Acceptance-criteria mapping

AC1 (1 tab for `sensor.read`-only) → T1/T2/T3 pass. AC2 (unauthorized + no `GET /tank/all`) → G1 + U1 pass (proven at repository-call level: the recording fake's `getTanks` is never invoked because the notifier is never created). AC3 (`tanks.read`/super admin unchanged) → G2/G3/G5/T2/T3 pass. AC4 (write gates unchanged) → G3/G4 pass. AC5 (analyze) → pass, re-run by Reviewer. AC6 (12/12) → pass (21/21 incl. 9 new tests). AC7 (QA report) → done. AC8 (this verdict) → done. AC9 (human approval #3) → open, and it carries the device-check condition below.

## Red-Before-Green deviation

Not followed for this task (recorded honestly in the task file and QA report; no Red record fabricated). QA's mutation demo is an adequate substitute: breaking the gate (`if (!hasReadPermission)` → `if (false)`) fails exactly 1 test (G1), the other 8 pass, and the revert was proven byte-identical by sha256 (`f2287935…`) and `cmp`. The tests are therefore not vacuous. This is a first occurrence, not a repeat — no correction→rule trigger.

## Runtime artefact — judged, not hand-waved

No screenshot/video of the real app exists. The verification gate requires a screenshot/video for UI tasks and states a test log alone is not enough. QA documented why it could not be produced: no iOS simulator devices exist, the only connected device is the user's personal Android phone (not a sandbox, rightly untouched), and no `sensor.read`-only vs `tanks.read` test accounts exist — reaching the gated screens requires logging in, and QA must not use real production data.

Judgment: QA does have a verification artefact — the test log (mandatory for every task with code/tests) plus 9 widget tests that render the actual screens and assert the exact user-visible outcomes (tab present/absent, unauthorized text, no repository call), plus the mutation demo. That is UI-level verification by execution, not a diff reading. What it does not cover is the on-device login flow, which cannot be produced in this environment by the Coder or QA. Demanding it as a code change would deadlock the task, since the blocker is environment/test accounts, not the code. The device check is therefore attached as an explicit merge-blocking condition at human approval #3, where Ben (physical phone, real accounts) can perform it. This does not waive the gate — it moves the unobtainable part to the only actor who can do it, before any merge.

## Hardening notes (not findings — no contract violated, no observable consequence)

1. `lib/features/inventory_management/presentation/screens/tank_list_screen.dart:483` — `_buildNoReadPermission(ThemeData theme)` takes `theme` but never uses it; the body uses hardcoded styles (mirroring `PermissionGuard`). Smallest fix: drop the parameter and the argument at the call site, or use theme text styles.
2. The permission expression `hasPermissionByKey(MapPermission.tank.read) || isSuperAdmin` is now duplicated in `pump_monitoring_screen.dart:59-61` (`canViewTanks`) and `tank_list_screen.dart:356-358` (`hasReadPermission`). Drift risk if one side changes. Smallest fix: a shared `canViewTanks` getter on `AuthHook` or a small helper, used by both screens.

## Out-of-scope note (recorded, not chased)

Client-side gates are UX only until Phase 2 restores backend enforcement — the API stays open to any authenticated user until then. Already noted in the task file and QA report; not a finding against this diff.

## Conditions for passing (merge blocked until all hold)

1. Manual device check at human approval #3, performed by Ben on the physical phone with real accounts: (a) `sensor.read`-only user opens Giám sát → 1 tab (VÒI BƠM only), no BỒN CHỨA tab, no tank data; (b) `tanks.read` user → both tabs, tank list loads. If the device check fails, do not merge — return the task to the Coder with the observed behavior.
2. Human approval #3 itself (per the task file; L3 not yet enabled).
3. The merged code must match this reviewed diff (2 product files, 63 insertions / 9 deletions) plus QA's test file; any further product-code change re-opens review.

## Reviewer did NOT do

Did not edit product code, test code, or the task file. Did not commit, push, merge, or deploy. Did not change acceptance criteria or expand scope.
