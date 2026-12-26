# Mobile development — reference map

Reference map only (Ben 2026-12-22): no install/pull by
itself; §Mobile UI loop below is mandatory process, not
reference. Official docs win over skills; a skill that
conflicts with the official source loses. Catalog entries
`flutter-agent-plugins`, `android-skills`, `expo-skills`
stay vet-on-first-pull (one named skill, copy/adapt at
pin, never bulk/plugin); this map routes the
research-first lookup ([gate](../gates/research-first.md),
[catalog](../catalog.md)).

| Area | Official source | When to use | Harness/catalog link |
|---|---|---|---|
| Official docs | [Flutter](https://docs.flutter.dev), [Dart](https://dart.dev), [Android](https://developer.android.com), [Apple](https://developer.apple.com), [Expo](https://docs.expo.dev), [React Native](https://reactnative.dev), [Material](https://m3.material.io) | First lookup for any mobile domain question; cite the version actually used | research-first gate; catalog `flutter-agent-plugins`/`android-skills`/`expo-skills` (vet-on-first-pull) |
| Security | [OWASP MASVS](https://mas.owasp.org/MASVS/), [MASWE](https://mas.owasp.org/MASWE/), [MASTG](https://mas.owasp.org/MASTG/) | Mobile security audit, storage/network/auth review. MAS-L2 is a testing profile, not a certification — never claim certified | catalog `mobile-android-ios-ops` audit; `security-audit` |
| Testing | Flutter unit/widget/integration ([docs.flutter.dev/testing](https://docs.flutter.dev/testing)); Android Espresso/UI Automator ([developer.android.com](https://developer.android.com)); iOS XCTest ([developer.apple.com](https://developer.apple.com)); Maestro/Appium/Detox/Patrol reference only | Pick the test layer per change; mobile done needs real-device evidence, unit/golden alone is not device evidence | core `tdd-test-writing`; catalog qa-skills/testland reference lines |
| Performance | Flutter profile mode on a real device ([docs.flutter.dev/perf/ui-performance](https://docs.flutter.dev/perf/ui-performance)); [Android vitals](https://developer.android.com/google/play/vitals) (overall user-perceived bad-behaviour thresholds: crash 1.09%, ANR 0.47%); iOS Xcode Organizer/MetricKit | Jank, startup, crash/ANR investigation; release-health gate | catalog `mobile-android-ios-ops` perf, `benchmark-checklist` |
| Release | Play Console staged rollout; App Store Connect/TestFlight; fastlane (project lanes win over generic advice); EAS only with explicit paid/spending approval | Store submission, staged rollout, halt/rollback | catalog `mobile-android-ios-ops` release; `expo-skills` EAS boundary |
| Offline | Platform docs above (Flutter/Android/Apple persistence + background work) | Offline-first design questions (sync, conflict, recovery): routing only — pattern + citation frozen in brief (gate) | research-first checklist error/recovery + lifecycle rows |
| Analytics/privacy | Platform privacy docs above (Apple/Android); MASVS-PRIVACY/MASWE above | Adding crash/analytics questions (consent, minimization, test builds): routing only — handling + citation frozen in brief (gate) | catalog `security-audit`, `mobile-android-ios-ops` |
| Accessibility | [WCAG](https://www.w3.org/TR/WCAG22/); TalkBack (Android), VoiceOver (iOS) platform guidance | UI build/review: screen-reader labels/order, Dynamic Type/font scale, Material/platform touch-target minimums | catalog design entries (`ui-ux-pro-max` etc.); research-first UI/design check |

Use: Architect cites the source actually read in the
brief attestation; QA spot-checks citations pre-freeze (gate).
Update this map when an official source moves; do not
copy doc bodies here.

## Mobile UI loop — mandatory

Flutter UI: mandatory as written. Other mobile stacks:
equivalent live-reload/screenshot/device loop, named in
attestation. Non-mobile-UI: N/A+reason.

1. Design first, same slice: name design-system tokens/components/
   patterns; missing pattern→design system same batch, no
   one-off; mock/component sample or sibling screenshot before
   deep impl; logic-first/design-later banned.
2. Live loop: `flutter run` debug session kept — Dart/UI
   hot reload; `main`/initState/globals/enums/structure hot
   restart; native/plugin/dependency/asset/font/pubspec/
   permission/config full build; build-install per tweak banned
   ([hot reload](https://docs.flutter.dev/tools/hot-reload)).
3. Screenshot self-critique/meaningful round:
   hierarchy/overflow/ellipsis/thumb reach/first-3s/state matrix.
4. Tests: unit/widget 320dp+large textScaler, selective
   golden pinned; green tests ≠ real-device screenshot.
5. A11y floor: target ≥48dp, contrast ≥4.5:1, status
   never colour-only, textScaler 1.3–2.0, disabled legible.
6. Merge gate: clean full build+real-device verify (correct
   app/package, account/data cross-check, clean logs,
   user-approved screenshot); analyze+tests green; debug ≠
   perf/release proof.
