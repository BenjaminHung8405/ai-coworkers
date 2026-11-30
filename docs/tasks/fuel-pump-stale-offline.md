# Task — fuel-pump-stale-offline

## ID

`fuel-pump-stale-offline`

## Goal (1 sentence)

Make the mobile app mark a pump "Mất kết nối" when its last sensor message/snapshot is stale (>60s, 1 day if status 112), exactly like fuel-ui — in both Home and Pump Monitoring, derived once in the shared provider.

## Input

- Orchestrator review (2026-11-30, verified in code, not inferred): Petrolife 1, Vòi 4 last message 29/11/2026 13:42 — web shows "Mất kết nối", mobile shows all 6 "Sẵn sàng".
- Source of truth: `/Users/benjaminhung8405/Code/MitelAI/fuel-ui` (see "Web rule" below). Mobile mirrors web; backend `/Users/benjaminhung8405/Code/MitelAI/fuel-management-service` is reference only.
- Target repo (only repo to edit): `/Users/benjaminhung8405/Code/MitelAI/fuel-mobile-app`, branch `fix/pump-stale-offline` from `dev` (HEAD `bb43be0` at dispatch).
- Graph: `graphify-out/GRAPH_REPORT.md` refreshed 2026-11-30 (built from `bb43be02`, 9595 nodes). Read it before broad search.

## Web rule (verified, fuel-ui)

- Live source: WebSocket MQTT `…/sensor?regionId&stationId`, one `PumpMsg` per pump (`state`, `info.status`, `timestamp`/`lastSeen`).
- "Mất kết nối" from two paths: (a) WS message with `state == 512`; (b) **staleness: no new message for >60s** (1 day if `info.status == 112` PowerOff) — `fuel-nozzle-list/components/PumpSensorItem.tsx` (render-time override to 'Mất kết nối', grey) and `fuel-nozzle-list/hooks/usePumpData.ts` (3s interval marks `failed: true` when `now - lastUpdate > 60000`).
- Status text map: `fuel-nozzle-list/utils/pump-status.ts` `getPumpUiStatus()` (unknown code falls back to "Sẵn sàng").
- Backend `POST /pump/snapshot` (`GetPumpSnapShotStatus`, `internal/handler/Pump/handler.go:359`) returns the last Redis message verbatim (`sensor:{region}:{station}:{code}`) — no staleness filtering server-side. The client must apply the rule.

## Root cause (verified in mobile code)

- Mobile ported the rule as `PumpStatusUtils.isStale()` (`lib/features/pump_monitoring/utils/pump_status_utils.dart:121`, 60s / 1-day for powerOff) but **it is never called anywhere in `lib/` — 0 call sites** (verified by grep).
- `PumpSensorWidget` (`lib/features/pump_monitoring/presentation/widgets/pump_sensor_widget.dart`) and Home `PumpStatusCard` (`lib/features/home/presentation/widgets/pump_status_home_widget.dart`) only check `state == 512` via `isDisconnectedState()`. The snapshot returns Vòi 4's last message (status 16 Ready, timestamp 29/11) and it renders "Sẵn sàng" forever — a manual refresh re-fetches the same stale snapshot.
- Secondary gaps in the same derivation: `_buildPumpData(..., false)` hardcodes `isOutdated=false`; `PumpSummaryNotifier._calculateSummary` (`lib/features/pump_monitoring/providers/pump_state_providers.dart`) counts only `state == 512` as offline; the Monitoring screen has no re-evaluation tick (Home has a 10s tick, unused for staleness).
- Already good (do not break): Home and Monitoring already share `realTimePumpStatusesProvider` (same WS `/sensor` + snapshot baseline, `lib/features/pump_monitoring/providers/realtime_providers.dart`). The split is in status derivation, not data. `serverClockProvider` (`lib/features/pump_monitoring/providers/server_clock_providers.dart`) already syncs a server-time offset — use it for `now` when synchronized, device clock otherwise.

## Output (file + schema)

- File: diff on branch `fix/pump-stale-offline` in `fuel-mobile-app` (commits on the branch are fine; no push to remote, no merge until human approval #3).
- Content: the staleness derivation wired in once, consumed by Monitoring cards, Home cards, and the summary counts; plus tests (see ACs).

## Acceptance criteria

- [x] A pump whose last message/snapshot timestamp is older than 60s shows "Mất kết nối" (grey `#64748B`) in the Pump Monitoring cards. (Coder: test + implementation; orchestrator re-verified: 17/17 tests pass.)
- [x] The same pump shows "Mất kết nối" in the Home pump cards. (Coder; orchestrator re-verified.)
- [x] The summary counts (`PumpSummaryCard`) count a stale pump as offline. (Coder: test; orchestrator re-verified.)
- [x] A WS message with `state == 512` still shows "Mất kết nối" (unchanged behaviour). (Coder: test; orchestrator re-verified.)
- [x] A fresh message (<60s) shows the status-mapped text exactly as before (Ready → "Sẵn sàng", etc.). (Coder: test; orchestrator re-verified.)
- [x] A pump with `info.status == 112` (PowerOff) and a timestamp <1 day old still shows "Tắt nguồn", not "Mất kết nối". (Coder: tests 23h/25h; orchestrator re-verified.)
- [x] The staleness derivation lives in ONE place consumed by both screens and the summary — no duplicated staleness logic in widgets. (`resolveDisplayStatus` + `pumpDisplayStatusesProvider`; orchestrator read the diff.)
- [x] The displayed status flips to "Mất kết nối" while the screen is open, with no new message arriving (periodic re-evaluation, interval ≤10s). (5s tick; real-time flip test 55s→6s; orchestrator re-verified 17/17.)
- [x] `now` for the staleness comparison uses the server clock when `serverClockProvider` is synchronized, device clock as fallback. (Coder: tests for both; orchestrator re-verified.)
- [x] `_buildPumpData` receives the real outdated value (the hardcoded `false` is gone); the time indicator shows the outdated warning like web. (Coder; orchestrator read the diff.)
- [x] `flutter analyze` on changed files: no issues. Existing pump tests pass. New tests (below) pass. (Coder: analyze clean, 17/17 new; orchestrator re-ran both: analyze clean, 17/17; full pump_monitoring+home suite 74 pass / 4 fail — the 4 are pre-existing `pump_sensor_widget_small_screen_test.dart`, verified identical on clean dev via worktree.)
- [x] QA report in `docs/qa/fuel-pump-stale-offline.md` with case table + artefact. (QA: Verified by tests — 11/11 Coder ACs Pass; mutation demo 8 tests fail on broken derivation, revert byte-identical sha256 `88e74e13…`; device artefact still open, waits for approval #3.)
- [x] Reviewer verdict (approve / request changes / reject). (Reviewer: **Approve conditional** — merge into `dev` only after the device check passes. 0 blocking findings. Widget test NOT required before merge (render step covered by the device check; H1 follow-up). Device check REQUIRED before merge. Report `docs/reviews/fuel-pump-stale-offline.md`.)
- [x] Human approval #3 before any commit/merge to `dev`. (Ben, 2026-11-30 16:05, "Merge fix pump vao dev luon".)

## Red-Before-Green (mandatory)

- Write the failing tests FIRST, before any implementation code. Record the failing test command + its exact failure output in the handoff before writing the fix.
- Minimum tests: (1) snapshot/WS message with timestamp 61s old, status 16 → "Mất kết nối"; (2) timestamp 30s old, status 16 → "Sẵn sàng"; (3) timestamp 23h old, status 112 → "Tắt nguồn"; (4) timestamp 25h old, status 112 → "Mất kết nối"; (5) `state == 512` fresh → "Mất kết nối"; (6) summary counts a stale pump as offline.
- No implementation code until at least one test fails first. (This was NOT followed on the tank task — do not repeat that deviation.)

## Out of scope / DO NOT TOUCH (mandatory)

- Files / paths this task must NOT touch: `fuel-ui`, `fuel-management-service` (reference only); `fuel-mobile-app` outside pump status derivation + its tests (no changes to the WS service, snapshot service, pump list fetch, permissions, tank files, router, or any other feature); no API/WS protocol changes; no `PumpMsg` schema changes unless the derivation strictly requires it (justify in the handoff if so); no new dependencies.

## Dependencies

- Blocked by: none.
- Blocks: nothing (independent fix; the 1.1.41 release already shipped without it — this rides the next release).

## Budget

| Item | Limit |
|----------|----------|
| Tokens (estimated) | Small task, derivation + 3 call sites + tests |
| Max steps / tool calls | — |
| Max fix rounds | 2 |
| Time | — |

Over budget → stop, report to the orchestrator, do not keep running on your own.

## Actual cost (fill in when done)

- Actual tokens: (not reported by subagent)
- Actual fix rounds: 1 (flip test rewritten; fakeAsync does not fake DateTime.now())
- Actual time: ~21 min (12:29 dispatch → 12:50 done)
- Recorded in `docs/cost-log.md`: [ ] done

## Role performing it

- Role: Coder (Muse native subagent on the Mac over SSH, briefed per `muse_mac_work` skill).
- Trust ladder level: per `docs/status.md`; human approval #3 required before merge.

## Notes / risks

- Pre-dispatch tooling checklist (`docs/tooling.md`) RUN before this dispatch: graph refreshed 2026-11-30 (`bb43be02`), `.graphifyignore` tracked, `graphify-out/` ignored, ponytail rules in the brief.
- Same bug class as the 2026-11-12 fuel_type stale cache (last-known value shown forever, no TTL) — the fix must not introduce another "show forever" path: any place that reads `PumpMsg.timestamp` to decide display must go through the one shared derivation.
- Device check at approval #3: the bug needs a pump silent for >60s to observe live; the orchestrator will arrange the check with Ben (a silent pump or a faked old snapshot timestamp in a profile build) — Coder/QA must make the state reproducible without the field pump going offline.

- Coder evidence (2026-11-30 12:50 UTC): branch `fix/pump-stale-offline`, commits `ac4459a` (Red: tests only, +429, 3 files) + `f604570` (fix), diff 8 files +625/-20, tree clean, no push/merge. Red verified by orchestrator in a worktree at ac4459a (compile failure `Member not found: 'PumpStatusUtils.resolveDisplayStatus'`). 1 fix round used: flip test rewritten (fakeAsync fakes Timers but not DateTime.now(); replaced by server-clock-offset flip + real-time 6s flip). Pre-existing failures: `pump_sensor_widget_small_screen_test.dart` 4 tests fail with SharedPreferences-not-initialized on clean dev too (verified by orchestrator in a dev worktree: +0 -4), left untouched as out of scope. Lesson recorded: time-based tests must move `now` via the server-clock offset or real waiting, never fakeAsync.

- QA evidence (2026-11-30 12:57 UTC): report `docs/qa/fuel-pump-stale-offline.md` + test log `fuel-pump-stale-offline-test.log`, both untracked (QA does not commit). Verdict: Verified (by tests), ready for Reviewer. Independently re-ran: analyze clean (8 files), 17/17 new tests, full suite 74 pass / 4 fail (4 pre-existing, re-confirmed on clean dev worktree). Mutation demo: `stale = false` breaks exactly 8 stale-sensitive tests (+9 -8), revert byte-identical (sha256 `88e74e13b5e7dbf54db06e36d68fe6e99476dc489af51d843a3cce2c10873c70`), diff back to 8 files +625/-20. OPEN CONDITIONS (not fails): (1) no widget test renders a stale card — AC1/AC2 proven at derivation + wiring level only (provider test + code read); orchestrator confirmed by grep: only the small-screen test mentions PumpSensorWidget/PumpStatusCard and no widget test references isStale/resolveDisplayStatus. Reviewer to decide whether a widget test is required before merge. (2) No device artefact — needs a pump silent >60s; QA did not touch the phone; reproducible via profile build with faked old snapshot timestamp at approval #3.

- Reviewer evidence (2026-11-30 13:01 UTC): report `docs/reviews/fuel-pump-stale-offline.md` (9,407 bytes). Verdict: Approve conditional, 0 blocking findings. Verified independently: re-read the full product diff, re-checked the web rule against fuel-ui source (correction to the orchestrator's review: the `failed` flag in `usePumpData.ts` has NO consumer outside that file — the only user-visible web rule is the `PumpSensorItem` render override, which mobile mirrors exactly: strict `>`, 60s/1-day, ms epoch, server time as `now`), re-ran analyze (clean) + 17/17 tests, grep-confirmed one derivation (`resolveDisplayStatus` exactly one call site, `isStale` called only inside it). Hardening notes (non-blocking): H1 widget test as follow-up; N2 web prefers `lastSeen` over `timestamp` (mobile has no `lastSeen` — transit delay, negligible vs 60s); N3 web grey `#6b7280` vs mobile `#64748B` (task contract specifies `#64748B`); N4 5s tick only alive while Home/Monitoring/summary are listened to (all autoDispose). Orchestrator re-verified the one-derivation grep.

- Device check + merge (2026-11-30, orchestrator): profile APK built 13:05 (61,586,348 bytes, sha256 `b57b519c...`, version 1.1.40 (69)) with uncommitted `FAKE_STALE_PUMP=4` (ages pump 4 timestamp by 2h in `_normalizeToSubscribedStore`); installed via adb (flaky WiFi, kill-server + reconnect needed; `flutter devices` showed offline between attempts). Ben tested on the physical phone himself and confirmed "da test xong, on" (~16:04). Nibbles verified the build installed (login screen, version 1.1.40 (69)) but did NOT capture a screenshot of the stale card - the pass is per Ben's confirmation, not Nibbles' observation. Fake discarded before merge (`git checkout -- lib/features/pump_monitoring/providers/realtime_providers.dart`, tree clean). Approval #3 granted by Ben 16:05. Merged into dev fast-forward `bb43be0..f604570` (8 files +625/-20), post-merge new tests 17/17 pass on dev. NOT pushed to GitLab remote (push never approved).
