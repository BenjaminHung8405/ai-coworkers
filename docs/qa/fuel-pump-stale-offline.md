# QA report — fuel-pump-stale-offline

- Task: `docs/tasks/fuel-pump-stale-offline.md`
- Target repo: `/Users/benjaminhung8405/Code/MitelAI/fuel-mobile-app`, branch `fix/pump-stale-offline`, HEAD `f604570` (base `dev` `bb43be0`)
- QA date: 2026-11-30
- QA role: Tester (QA concludes verified / not verified; approve/reject is the Reviewer's job)

## Conclusion

**Verified (by tests) — with two open conditions: no widget-level rendering test and no runtime artefact.** All 11 Coder acceptance criteria map to tests or to code QA read directly, all 17 new/changed tests pass, `flutter analyze` is clean on all 8 changed files, and the mutation demo proves the new tests can fail. The 4 failures in the wider suite are pre-existing on clean `dev` (same file, same cause) and unrelated to this fix. The manual device check with a pump silent >60s is still open — see "Runtime artefact" below.

## Diff verified

QA independently re-ran `git diff` on branch `fix/pump-stale-offline` vs `dev`:

```diff
.../widgets/pump_status_home_widget.dart           |  24 +-
.../presentation/widgets/pump_sensor_widget.dart   |  25 +-
.../providers/pump_state_providers.dart            |  22 +-
.../providers/realtime_providers.dart              |  47 ++++
.../pump_monitoring/utils/pump_status_utils.dart   |  46 ++++
.../providers/pump_display_statuses_test.dart      | 256 +++++++++++++++++++++
.../providers/pump_state_providers_test.dart       | 135 +++++++++++
.../utils/pump_status_utils_test.dart              |  90 ++++++++
8 files changed, 625 insertions(+), 20 deletions(-)
```

Product code touches ONLY the 5 pump-derivation files specified in the task (2 widgets, 2 providers, 1 util). The other 3 files are tests. No `pubspec.yaml` change (no new dependency), no WS/snapshot/API changes, no `PumpMsg` schema change, no files outside pump status derivation. Working tree clean; no push, no merge.

What the diff does (read by QA, not assumed from the Coder's claim):

- `pump_status_utils.dart`: new `PumpDisplayStatus` (`uiStatus`, `isDisconnected`, `isStale`) and `PumpStatusUtils.resolveDisplayStatus({state, status, timestampMilliseconds, now})`: `disconnected = state == 512 || isStale()`, where `isStale()` is the pre-existing 60s / 1-day-for-powerOff rule (`age > threshold`, unchanged). `getUiStatus`/`isStale` themselves untouched.
- `realtime_providers.dart`: new `pumpStaleTickProvider` (`StreamProvider`, 5s period) and `pumpDisplayStatusesProvider` (family by store code): watches the realtime statuses + server clock + tick, maps each `PumpMsg` through `resolveDisplayStatus`. `now` = server clock when `serverClockProvider` is synchronized, device clock otherwise; a try/catch around the server-clock watch falls back to the device clock if the clock chain throws (best-effort, per that provider's contract).
- `pump_sensor_widget.dart` (Monitoring): watches the display provider; renders `display?.uiStatus` (fallback `getUiStatus(sensorStatus)` only when no display entry exists); `isOutdated = display?.isStale ?? false` is now passed to `_buildPumpData` (the hardcoded `false` is gone).
- `pump_status_home_widget.dart` (Home): `PumpStatusCard` takes the shared `display` value and renders `display?.uiStatus`, falling back to the local `getUiStatus(statusCode, isDisconnected: isDisconnected)` only when no display entry exists.
- `pump_state_providers.dart` (summary): `PumpSummaryNotifier` listens to the display provider (recalculates on tick-driven flips) and counts `displayStatus?.isDisconnected` as offline instead of `realTimeStatus.state == 512`.

## Red-Before-Green (verified, not fabricated)

**Red-Before-Green WAS followed for this task** (unlike the tank task). The red commit `ac4459a` contains tests only (3 files, +429, no product code). The orchestrator verified Red in a worktree at `ac4459a`: the utils test failed to compile with `Member not found: 'PumpStatusUtils.resolveDisplayStatus'`, and the summary test failed at runtime with `Expected: <1>, Actual: <0>` (stale pump counted as working — the bug, reproduced). QA relied on that worktree record for Red and verified Green independently below.

## Tests

New/changed test files (17 tests total, all pass — QA re-ran independently):

- `test/features/pump_monitoring/utils/pump_status_utils_test.dart` (6 tests, pure derivation, fixed `now` 2026-11-30 09:32): 61s Ready → "Mất kết nối" grey `0xFF64748B`; 30s Ready → "Sẵn sàng"; 23h PowerOff → "Tắt nguồn"; 25h PowerOff → "Mất kết nối"; fresh `state == 512` → "Mất kết nối" (not stale); timestamp 0 → "Mất kết nối".
- `test/features/pump_monitoring/providers/pump_display_statuses_test.dart` (6 tests, provider with Riverpod overrides): stale 61s → offline; fresh 30s → ready; server clock +1h offset turns a 30s-old-by-device message stale; unsynchronized clock falls back to the device clock; clock-advance flip (offset +10s, 55s→65s, no new message); real-time flip (55s-old message flips offline after a 6s wait, proving the 5s tick).
- `test/features/pump_monitoring/providers/pump_state_providers_test.dart` (5 tests: 3 pre-existing regression + 2 new): stale pump (61s) counted offline (total 1, offline 1, working 0); fresh pump (30s) counted working (offline 0, working 1).

Method: Riverpod `ProviderContainer` overrides (`_FixedRealtimeNotifier`, `_FixedServerClockNotifier`), no network, no websocket, no real data. The real-time flip test waits ~6s of wall time (no `fakeAsync` — that approach was tried and dropped by the Coder because `fakeAsync` fakes Timers but not `DateTime.now()`).

## Case table

| ID | Input | Expected | Actual | Pass/fail |
|----|-------|----------|--------|-----------|
| D1 | `resolveDisplayStatus`, state 1536, status Ready (16), timestamp 61s old | `isStale` true, `isDisconnected` true, "Mất kết nối", grey `0xFF64748B` | Exactly that (utils test) | Pass |
| D2 | Same, timestamp 30s old | "Sẵn sàng", not stale/disconnected | Exactly that | Pass |
| D3 | Same, status PowerOff (112), timestamp 23h old | "Tắt nguồn", not stale | Exactly that | Pass |
| D4 | Same, status PowerOff (112), timestamp 25h old | "Mất kết nối", stale | Exactly that | Pass |
| D5 | Fresh message (5s), `state == 512`, status Ready | "Mất kết nối", `isStale` false | Exactly that | Pass |
| D6 | Timestamp 0 (no timestamp), status Ready | "Mất kết nối", stale | Exactly that | Pass |
| P1 | `pumpDisplayStatusesProvider`, message 61s old | `isDisconnected` true, "Mất kết nối" | Exactly that | Pass |
| P2 | Same provider, message 30s old | "Sẵn sàng", not disconnected | Exactly that | Pass |
| P3 | Same provider, server clock +1h ahead, message 30s old by device clock | Stale by server clock → "Mất kết nối" | Exactly that | Pass |
| P4 | Same provider, clock unsynchronized, message 30s old | Device clock used → "Sẵn sàng" | Exactly that | Pass |
| P5 | Same provider, 55s-old message, server-clock offset +10s, no new message | Flips to "Mất kết nối" | Exactly that | Pass |
| P6 | Same provider, 55s-old message, 6s real wait, no new message | Flips to "Mất kết nối" (5s tick) | Exactly that | Pass |
| S1 | `pumpSummaryProvider`, 1 pump, 61s-old message | total 1, offline 1, working 0 | Exactly that | Pass |
| S2 | Same, 30s-old message | total 1, offline 0, working 1 | Exactly that | Pass |
| A1 | `flutter analyze` on all 8 changed files | No issues | "No issues found!" (QA re-ran independently) | Pass |
| R1 | `flutter test` on the 3 new/changed test files | All pass | `00:06 +17: All tests passed!` (QA re-ran) | Pass |
| R2 | `flutter test test/features/pump_monitoring/ test/features/home/` | Pass except pre-existing failures | `+74 -4: Some tests failed.` — all 4 in `pump_sensor_widget_small_screen_test.dart` (see below) | Pass* |
| W1 | Monitoring widget code read | Renders `display?.uiStatus`; `_buildPumpData` receives real `isOutdated` | Code read: `display?.uiStatus ?? getUiStatus(sensorStatus)`; `isOutdated = display?.isStale ?? false` passed at call site; `_buildPumpData` switches the time indicator to red warning (red bg, warning icon, red bold) when `isOutdated` | Pass† |
| W2 | Home card code read | Renders `display?.uiStatus` | Code read: `display?.uiStatus ?? getUiStatus(statusCode, isDisconnected: isDisconnected)` | Pass† |

\* R2: the 4 failures are pre-existing, not caused by this fix — see "Pre-existing failures" below.
† W1/W2 precision note: verified by code read + the provider tests, NOT by a widget test rendering a stale card. No widget test in the repo covers staleness (grep: the only widget test file referencing `PumpSensorWidget`/`PumpStatusCard` is the small-screen test, which contains no staleness references). The derivation is proven (P1–P6) and the wiring is read directly in the diff, but the last step — a stale `PumpMsg` rendered as "Mất kết nối" on a real card — has no test. The Reviewer should decide whether to require one before merge.

Acceptance-criteria mapping: AC1 (Monitoring "Mất kết nối") → P1 + W1†; AC2 (Home "Mất kết nối") → P1 + W2†; AC3 (summary counts stale offline) → S1/S2; AC4 (`state == 512` unchanged) → D5; AC5 (fresh shows mapped text) → D2/P2; AC6 (PowerOff <1 day → "Tắt nguồn") → D3/D4; AC7 (one derivation) → grep below + P1–P6; AC8 (flip while open, ≤10s) → P5/P6 (5s tick); AC9 (server clock / device fallback) → P3/P4; AC10 (`_buildPumpData` real outdated value) → W1; AC11 (analyze + tests) → A1/R1/R2; AC12 (this report) → done; AC13/AC14 (Reviewer verdict, human approval #3) → not QA's.

## One-derivation check (AC7, grep by QA)

- `isStale` in `lib/` has exactly ONE call site: inside `resolveDisplayStatus` (`pump_status_utils.dart:152`).
- `resolveDisplayStatus` has exactly ONE call site: inside `pumpDisplayStatusesProvider` (`realtime_providers.dart:524`).
- Both widgets and the summary only read the derived fields (`display.uiStatus`, `display.isStale`, `display.isDisconnected`) — they never compute staleness.
- Observation (not a defect): the Home card keeps a local `getUiStatus(statusCode, isDisconnected: isDisconnected)` fallback for when no display entry exists. It cannot fire with a realtime entry present (display keys == realtime keys, so `rt != null` implies `display != null`); with no realtime entry `isDisconnected` is false and it renders the no-data status. It derives no staleness. The Monitoring widget's fallback `getUiStatus(sensorStatus)` is the same shape. Both are dead-in-practice defensive code, not a second derivation.

## Mutation demo (mandatory, TDD skill)

- What was broken: `final stale = isStale(...)` → `final stale = false; // MUTATION-DEMO: staleness never fires` in `resolveDisplayStatus` (`pump_status_utils.dart:152`).
- Result: exactly 8 tests failed (`+9 -8: Some tests failed.`), and they are precisely the staleness-sensitive ones:
  - display provider: stale 61s; server clock; clock-advance flip; real-time flip (4)
  - utils: 61s Ready; 25h PowerOff; timestamp 0 (3)
  - summary: stale pump counted offline (1)
  - The other 9 tests still passed (fresh, `state == 512`, 23h PowerOff, fallbacks, regressions) — the mutation is surgical, not a blanket break.
- Revert proof: file restored with `git checkout`; `sha256sum` after revert `88e74e13b5e7dbf54db06e36d68fe6e99476dc489af51d843a3cce2c10873c70` — identical to the pre-mutation hash; `MUTATION-DEMO` occurrences 0; `git diff --stat` back to 8 files, +625/−20; the 3 test files re-run green (`00:06 +17: All tests passed!`).

## Pre-existing failures (R2)

All 4 failures are in `test/features/pump_monitoring/presentation/widgets/pump_sensor_widget_small_screen_test.dart` (very small screen 320x568; small Android 360x640; landscape; grid heights). QA re-confirmed on clean `dev` (`bb43be0`) in a separate worktree (with `config/` copied in, as the worktree otherwise lacks the untracked env config): the same tests fail there with the same cause, `Exception: SharedPreferences not initialized yet` — a test-setup issue vs `sharedPreferencesSyncProvider`, unrelated to pump derivation. The worktree was removed afterwards; the main checkout is back on `fix/pump-stale-offline`, tree clean. The +0 −4 count on clean dev is per the orchestrator's earlier worktree record, corroborated by QA's dev-worktree run showing the identical exception.

## Test log

- Log: `docs/qa/fuel-pump-stale-offline-test.log`
- Commands (run on the Mac, Flutter `/Users/benjaminhung8405/Code/flutter/bin/flutter`):
  - `flutter analyze` (8 changed files) → `No issues found!`
  - `flutter test` (3 test files) → `00:06 +17: All tests passed!`
  - `flutter test test/features/pump_monitoring/ test/features/home/` → `00:07 +74 -4: Some tests failed.` (4 pre-existing, see above; re-run twice, same result)
  - Mutation run → `+9 -8: Some tests failed.` (8 staleness-sensitive tests fail, as expected)
  - Post-revert re-run → `00:06 +17: All tests passed!`

## Runtime artefact — NOT produced (recorded plainly)

No screenshot/video of the real app running could be produced by QA:

- The bug needs a pump silent for >60s to observe live. No pump is currently silent, and QA must not take a field pump offline.
- Concrete reproduction for approval #3 (no field pump touched): build a profile build from branch `fix/pump-stale-offline` with a faked old snapshot timestamp for one pump (e.g. inject a `PumpMsg` timestamp >60s old into the snapshot/WS feed, or point the app at a store whose pump is known silent), then open Giám sát (Monitoring) and Home: the stale card must show "Mất kết nối" in grey with the red outdated time warning, the summary offline count must be +1, and a fresh pump must stay "Sẵn sàng". Alternatively wait for a real silent pump and compare against web. QA did not install anything on the phone (`RMX3241` is the user's personal device, not a test environment) and did not attempt this build — it needs the orchestrator/Ben's go-ahead at approval #3.
- The widget tests that exist cover the derivation and the summary, not the rendered cards (see W1/W2 precision note) — so the on-device check is the only proof of the last rendering step.

Per the verification gate, a test log alone is not enough for a UI task — the manual device check remains open for the Reviewer/human approval step.

## Bugs found

- In scope: none. All 17 new/changed tests pass against the diff; the mutation demo proves they are not vacuous.
- Out of scope (recorded, not chased): the 4 pre-existing small-screen widget test failures (`SharedPreferences not initialized yet` on clean `dev` too) — a test-harness setup issue, untouched by this task and by QA.

## What QA did NOT do

- Did not edit product code (the only product-file change during QA was the temporary mutation, reverted byte-identical — see Mutation demo). Did not commit, push, merge, or deploy. Did not install or launch anything on the phone. Did not change acceptance criteria. Did not expand scope to backend `RequirePermission`, tank files, permissions, or any other feature.
