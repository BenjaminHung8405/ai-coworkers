# Mobile ops checklist (reference)

Source of truth for audit depth: OWASP MASVS v2.1 + MASTG (MAS-L2
profile). This file condenses; it does not replace them.

## Storage / crypto
- Keys in Android Keystore / iOS Keychain; StrongBox/Secure Enclave
  where available with TEE/software fallback (not all devices have it).
- No signing keystores/certificates/passwords in Git.
- SQLCipher only with migration + key recovery plan.

## Network
- Cleartext off; ATS strict, per-domain exceptions justified.
- SPKI pin + backup pin + rotation procedure + kill-switch.

## Platform / resilience / privacy
- Exported components, deep links, WebView reviewed.
- Root/tamper signals are risk input, not sole gate.
- FLAG_SECURE only where screenshot blocking is a product decision.
- Play Integrity / App Attest for high-value API calls, with fallback.

## Release
- Staged rollout (e.g. 5 -> 20 -> 100%), halt on crash/ANR regression
  vs baseline with enough sessions to be statistically meaningful.
- Kill-switch / force-update path tested before rollout.
- Fastlane lanes already in project win over generic instructions.

## Performance measurement targets (not gates)
- Cold start p50 <2s reference device, macrobenchmark/profile mode.
- Frame: janky % + p95 frame time, not per-frame pass/fail.
- Crash-free / ANR per Android vitals thresholds, session-volume aware.
