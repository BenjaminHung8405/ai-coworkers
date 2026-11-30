# Device check - fuel-pump-stale-offline

## Result

**PASS (per Ben's confirmation).** Ben tested on the physical phone himself (Realme RMX3241) on 2026-11-30 ~16:04 and confirmed "da test xong, on".

## Build under test

- Branch `fix/pump-stale-offline`, commits `ac4459a` + `f604570` (dev base `bb43be0`).
- Profile APK built 2026-11-30 13:05: `build/app/outputs/flutter-apk/app-profile.apk`, 61,586,348 bytes, SHA256 `b57b519cd69a907e29cb6e3be110e7f3916ac2ac53e7b7272de074d396f09280`.
- The build carried the uncommitted device-check-only fake `FAKE_STALE_PUMP=4` (`lib/features/pump_monitoring/providers/realtime_providers.dart` +23/-3): in `_normalizeToSubscribedStore`, when the define matches `message.pumpId`, the timestamp is aged by 2h before entering the store. Data-layer injection, so snapshot + WS both flow through the normal derivation.
- Installed version on the phone: 1.1.40 (69), verified by Nibbles from a screenshot of the login screen (the reinstall had cleared the login session).

## Method

- Installed via `adb install -r` over WiFi adb (connection flapped repeatedly: device went offline between commands; `adb kill-server` + reconnect was needed several times; `flutter devices` reported the device offline at 15:59 and again at 16:00).
- Ben logged in on the phone himself and checked Petrolife 1 (Voi 4 expected grey "Mat ket noi" + red time warning on Giam sat and Home, summary offline +1, other 5 pumps "San sang").
- Nibbles did NOT capture a screenshot of the stale card: the uiautomator dump carries no text for this Flutter app (single FlutterView, empty text nodes), and the screenshot attempts hit the flapping connection. The pass is per Ben's direct confirmation on the device.

## After the check

- Fake discarded before merge: `git checkout -- lib/features/pump_monitoring/providers/realtime_providers.dart`, tree clean, branch intact at `f604570`.
- Approval #3 granted by Ben 2026-11-30 16:05 ("Merge fix pump vao dev luon").
- Merged into `dev` fast-forward `bb43be0..f604570` (8 files, +625/-20). Post-merge new tests 17/17 pass on dev.
- NOT pushed to GitLab remote (push never approved).

## Follow-up

- H1 (Reviewer): add a widget test rendering a stale card (the `display == null` fallback is a silent-failure mode).
