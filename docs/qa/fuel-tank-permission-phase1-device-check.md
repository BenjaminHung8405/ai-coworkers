# Device check — fuel-tank-permission-phase1

- Date: 2026-11-25
- Device: RMX3241 (Android 13), wireless adb, user's personal phone
- Build: profile APK built from `fuel-mobile-app` branch `dev` (HEAD `61f20e3` + uncommitted Phase 1 diff), `flutter build apk --profile --dart-define=ENVIRONMENT=dev`, installed with `adb install -r` (data preserved in install, but the login session did not survive — the app opened at the login screen and Ben logged in manually on the phone).
- Method: `uiautomator dump` + grep on the UI hierarchy (no screenshots; the phone screen was driven via `adb shell input tap`).

## Account under test (ground truth from /auth/me, pasted by Ben from DevTools Network)

- Phạm Đức Nguyên, store Long Xuyên 3 (LX3), tenant Hoàng Long 2
- `is_store_admin: true`, `is_super_admin: false`, `is_tenant_admin: false`, `user_type: 3` (Quản trị nhóm cửa hàng)
- Permissions include `sensor.read` (platform 1). **No `tanks.*` key at all** — no `tanks.read/create/update/delete/watch`, no bare note keys. Also no `PriceChange.change`.

## Observed on device

- Home: tools shown are Giám sát, Giao dịch, Quản lý ca. No "Điều chỉnh giá" tool — consistent with the account lacking `PriceChange.change` (independent confirmation the permission gating on Home works).
- Giám sát (Pump Monitoring) screen: title "Giám sát Trạm", exactly **1 tab: VÒI BƠM**. **No BỒN CHỨA tab.** Pumps render normally (1 Sẵn sàng, 2 Logoff), so the screen is not broken/blank — only the tank tab is gone.
- No unauthorized message appears (expected: the tab is hidden, so `TankListScreen` is never rendered).

## Conclusion

- **Device check case (a) — PASS:** `sensor.read`-only user (no `tanks.read`, not super admin) opens Giám sát → 1 tab (VÒI BƠM only), no tank data. This was the Reviewer's merge-blocking condition (a).
- **Case (b) — PASS (tested 13:06, after Ben logged in with a `tanks.read` account):** Giám sát screen shows **both tabs, VÒI BƠM + BỒN CHỨA**. Tapping BỒN CHỨA loads the tank list ("Bồn 0", "Bồn 3", "Thao tác" buttons, "Thêm bồn" action — so the account also holds `tanks.create`). No unauthorized message. The positive case is now verified on device, not only by widget tests T2/G2/G3/G5.
- No-fetch property (`GET /tank/all` not called) was verified at repository-call level by QA test G1 + tripwire U1, not by intercepting traffic on the device.
