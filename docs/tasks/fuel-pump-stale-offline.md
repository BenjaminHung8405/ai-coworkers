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

- [ ] A pump whose last message/snapshot timestamp is older than 60s shows "Mất kết nối" (grey `#64748B`) in the Pump Monitoring cards.
- [ ] The same pump shows "Mất kết nối" in the Home pump cards.
- [ ] The summary counts (`PumpSummaryCard`) count a stale pump as offline.
- [ ] A WS message with `state == 512` still shows "Mất kết nối" (unchanged behaviour).
- [ ] A fresh message (<60s) shows the status-mapped text exactly as before (Ready → "Sẵn sàng", etc.).
- [ ] A pump with `info.status == 112` (PowerOff) and a timestamp <1 day old still shows "Tắt nguồn", not "Mất kết nối".
- [ ] The staleness derivation lives in ONE place consumed by both screens and the summary — no duplicated staleness logic in widgets.
- [ ] The displayed status flips to "Mất kết nối" while the screen is open, with no new message arriving (periodic re-evaluation, interval ≤10s).
- [ ] `now` for the staleness comparison uses the server clock when `serverClockProvider` is synchronized, device clock as fallback.
- [ ] `_buildPumpData` receives the real outdated value (the hardcoded `false` is gone); the time indicator shows the outdated warning like web.
- [ ] `flutter analyze` on changed files: no issues. Existing pump tests pass. New tests (below) pass.
- [ ] QA report in `docs/qa/fuel-pump-stale-offline.md` with case table + artefact. (QA, after Coder.)
- [ ] Reviewer verdict (approve / request changes / reject). (Reviewer, after QA.)
- [ ] Human approval #3 before any commit/merge to `dev`. (Ben.)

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

- Actual tokens:
- Actual fix rounds:
- Actual time:
- Recorded in `docs/cost-log.md`: [ ] done

## Role performing it

- Role: Coder (Muse native subagent on the Mac over SSH, briefed per `muse_mac_work` skill).
- Trust ladder level: per `docs/status.md`; human approval #3 required before merge.

## Notes / risks

- Pre-dispatch tooling checklist (`docs/tooling.md`) RUN before this dispatch: graph refreshed 2026-11-30 (`bb43be02`), `.graphifyignore` tracked, `graphify-out/` ignored, ponytail rules in the brief.
- Same bug class as the 2026-11-12 fuel_type stale cache (last-known value shown forever, no TTL) — the fix must not introduce another "show forever" path: any place that reads `PumpMsg.timestamp` to decide display must go through the one shared derivation.
- Device check at approval #3: the bug needs a pump silent for >60s to observe live; the orchestrator will arrange the check with Ben (a silent pump or a faked old snapshot timestamp in a profile build) — Coder/QA must make the state reproducible without the field pump going offline.
