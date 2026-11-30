# Review — fuel-pump-stale-offline

- Task: `docs/tasks/fuel-pump-stale-offline.md`
- Target repo: `/Users/benjaminhung8405/Code/MitelAI/fuel-mobile-app`, branch `fix/pump-stale-offline`, HEAD `f604570` (base `dev` `bb43be0`)
- QA report: `docs/qa/fuel-pump-stale-offline.md` (verdict: Verified by tests, 2 open conditions)
- Reviewer date: 2026-11-30
- Reviewer role: no write permission on product code or ai-coworkers state; this report is the only file written. No commit, push, merge, or phone touched.

## Verdict

**Approve conditional** — merge into `dev` only after the device check passes (condition below). 0 blocking findings.

## What I verified myself (not taken from Coder/QA)

- Read the full product diff (`git diff dev...HEAD -- lib/`, 5 files) and the unchanged `isStale`/`getUiStatus` it builds on.
- Re-checked the web rule against fuel-ui source (not the task file's summary): `PumpSensorItem.tsx` computes `diffSec` from `lastSeen || timestamp` vs `lastSyncTime`, outdated at `> 60s` (`> 86400s` for status 112), then overrides text to `'Mất kết nối'` and color `#6b7280`; `usePumpData.ts:204` flips `failed` at `now - lastUpdate > 60000` on a 3s interval. The `failed` flag has **no consumer outside `usePumpData.ts`** in the whole `fuel-nozzle-list` tree (grep) — it drives no displayed text and no stats. The only user-visible web staleness rule is the `PumpSensorItem` render override, and the mobile fix mirrors exactly that rule: strict `>` comparison, 60s / 1-day-for-112, ms-epoch timestamps, server time as `now`.
- Re-ran `flutter analyze` on all 8 changed files: `No issues found!`
- Re-ran the 3 new/changed test files: `00:07 +17: All tests passed!` (the 7s wall time corroborates the real-time 6s flip test genuinely waits).
- Read the provider test file: the flip tests are genuine (clock-offset flip asserts via a live `container.listen`; real-time flip asserts the 5s tick fires). Fixed-notifier overrides, no network.
- Grep: `resolveDisplayStatus` has exactly one call site (`realtime_providers.dart:524`); `isStale` is called only inside it; the only other `isStale` read is the `display?.isStale` field in the Monitoring widget. No second staleness derivation anywhere in `lib/`. No other code reads `PumpMsg.timestamp` to decide display (only the pre-existing merge comparison and the time-ago label, which formats the timestamp as text, not a status).
- `PumpMsg` has no `lastSeen` field anywhere in mobile `lib/` — web's `lastSeen || timestamp` has no mobile counterpart; mobile uses `timestamp` only (see note N2).

## Correctness check (diff read)

- `resolveDisplayStatus` (`pump_status_utils.dart:141`): `disconnected = state == 512 || isStale()`, `uiStatus = getUiStatus(status, isDisconnected)`. `isStale` (pre-existing, untouched): `age > threshold`, 1 min, 1 day for status 112; timestamp 0 → stale; future timestamp (negative age) → not stale. Matches web's strict `>` on both thresholds.
- `pumpDisplayStatusesProvider` (`realtime_providers.dart:495`): family by store code; watches realtime statuses + server clock + 5s tick; `now` = device clock + `offsetMilliseconds` when synchronized (offset is `serverNow - deviceNow`, so the direction is correct), device clock otherwise; try/catch around the clock watch falls back to unsynchronized state instead of failing the realtime UI, and the 5s tick re-attempts the read. One subtlety checked: even if the `ref.watch` subscription did not survive the caught throw, the tick rebuilds the provider every 5s, so recovery is guaranteed either way.
- Monitoring widget: renders `display?.uiStatus`, `isOutdated = display?.isStale ?? false` now passed to `_buildPumpData` (hardcoded `false` gone); the outdated branch renders red background + warning icon + red bold time text. Fallback `getUiStatus(sensorStatus)` fires only when there is no display entry, which implies no realtime entry, which implies `sensorStatus == noData` — same output as before the change.
- Home card: renders `display?.uiStatus` with the local `getUiStatus(statusCode, isDisconnected)` fallback only when no display entry exists. The fallback cannot mask a stale pump: display keys are built by mapping the realtime map itself, so `rt != null` implies `display != null` (same keys, same build).
- Summary (`pump_state_providers.dart`): listens to the display provider (`fireImmediately: true`) and counts `displayStatus?.isDisconnected ?? false` as offline; the no-realtime branch (static `pump.status` switch) is unchanged. `pumpSummaryProvider` is `autoDispose`, so the tick chain disposes when the summary goes unlistened — no indefinite 5s timer.
- Scope: 8 files only (5 product files in pump derivation + 3 test files). No `pubspec.yaml` change, no WS/snapshot/API/`PumpMsg` changes, no permission/tank/backend changes. Red-Before-Green: red commit `ac4459a` contains tests only (+429, 3 files); the orchestrator's worktree record (compile failure on the missing symbol + summary `Expected: <1>, Actual: <0>`) is accepted — I did not re-run Red, the commit content makes fabrication implausible.

## Pre-existing failures (confirmed unrelated)

The 4 `pump_sensor_widget_small_screen_test.dart` failures reproduce on this branch (`+0 -4`). I read the failure output: the top stack frame is the test file itself (lines 115/130/144/158 — the test's own expectations), and the exception is `SharedPreferences not initialized yet` thrown from the test's widget setup via `sharedPreferencesSyncProvider`. None of the 5 changed product files touches SharedPreferences, and the same failure occurs on clean `dev` (orchestrator + QA worktree records). Unrelated; left untouched as out of scope.

## Findings

None blocking. 0 findings.

## Decision (a) — widget test rendering a stale card: NOT required before merge

QA proved AC1/AC2 at derivation + wiring level only (provider tests + code read); no widget test renders a stale card. I do **not** require one before merge, for three reasons:

1. The render step is pre-existing, unchanged code: both widgets already rendered `uiStatus.text`/`uiStatus.color` before this change; the fix only swaps where the `uiStatus` value comes from. There is no new rendering logic to test.
2. The wiring is correct by construction, not just by test: display keys are produced by mapping the realtime map itself, and both widgets read both maps in the same build from the same store code — a key mismatch (the only wiring failure mode, and a silent one, since the fallback would show the old "Sẵn sàng") is structurally impossible.
3. The only existing widget-test harness for these cards is broken pre-existing (the small-screen file fails on SharedPreferences setup). Requiring a widget test now would mean fixing that harness or building a new one from scratch — an unbounded fix round for a step the device check already covers end to end.

The render step is instead covered by the device check (condition below). A widget test is still worth having as a regression guard — see hardening note H1 — but as a follow-up task, not a merge blocker.

## Decision (b) — device check: REQUIRED before merge (the condition)

**Condition: the manual device check must pass before merging into `dev`.** Same structure as the tank task precedent (Approve conditional, conditions met before merge). Rationale: the render step — the one step no test covers — is exactly the step this bug is about (wrong text on a real card). Code + provider tests prove the derivation; only the device check proves the card a user sees.

Check to run (QA's reproduction, no field pump touched): profile build from `fix/pump-stale-offline` with a faked old snapshot timestamp (>60s) for one pump; on Giám sát and Home the stale card must show "Mất kết nối" in grey with the red outdated time warning, the summary offline count must be +1, and a fresh pump must stay "Sẵn sàng".

## Hardening notes (do NOT block merge)

- **H1 (follow-up task, not this merge): add a widget test rendering a stale card.** The `display == null` fallback is a silent-failure mode: if a future refactor breaks the wiring, the card silently shows the old text and no current test catches it. The test: pump `PumpSensorWidget` / `PumpStatusCard` with `realTimePumpStatusesProvider` overridden to hold a 61s-old message and expect the "Mất kết nối" text. Note the existing small-screen harness is broken (SharedPreferences setup) — the test needs its own provider overrides + SharedPreferences mock setup. File as a separate task; do not hold this merge for it.
- **N2 (verification note, no action):** web prefers `lastSeen` (receipt time) over `timestamp`; mobile has no `lastSeen` and uses `timestamp` only. The difference is message transit delay (sub-second) against a 60s threshold — negligible. No action.
- **N3 (verification note, no action):** web's render-override grey is `#6b7280`, mobile's established disconnected grey is `0xFF64748B` (also used for triggerOff/pause/noData). Both grey; the task contract specifies `#64748B` and the Coder matches it. No action.
- **N4 (verification note, no action):** the 5s tick rebuilds the display provider while Home/Monitoring/summary are alive; all three are `autoDispose`, so the chain stops when they go away. Cost is a map over a handful of entries every 5s — negligible, and by design (Home cards must flip too).
