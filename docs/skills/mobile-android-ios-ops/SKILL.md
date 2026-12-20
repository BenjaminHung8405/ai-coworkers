---
name: mobile-android-ios-ops
description: Mobile Android/iOS operations audit: MASVS-aligned checks, SPKI pinning, release rollout and performance measurement targets for Flutter/native apps.
---

# Mobile Android/iOS Ops

Use when: mobile app security audit, store release readiness, certificate
pinning, staged rollout, or mobile performance measurement. Pull trigger:
a real mobile task naming audit/release/pinning/rollout. Not core-loaded;
vet on first pull against the project, record verdict in catalog Usage.

## Honest scope

- This is a MASVS-aligned checklist + thin static audit, NOT a MASVS L2
  certification. MASVS v2.1 has 24 controls / 8 groups; "L2" is the
  MAS-L2 testing profile in MASTG. A clean script run never proves L2.
- Six Sigma numbers are measurement targets, not release gates:
  cold start p50 <2s on a reference device (not <1s hard gate),
  janky/frozen frame %, crash-free and ANR tracked per Android vitals
  (ANR internal target <0.1% (vitals bad-behavior 0.47%); crash-free 99.95% needs large session volume).
- Secret scanning: gitleaks/CI secret-scan is stronger; this script is
  a quick local complement. Firebase/Google API keys (AIza...) are
  designed to ship in apps; protect by restriction, not secrecy.

## Audit script

```sh
python3 scripts/mobile_audit.py <project-dir> [--json]
python3 scripts/mobile_audit.py --dry-run
python3 scripts/mobile_audit.py spki <host> [port]
```

Checks: signing files in repo, cleartext traffic, debuggable,
allowBackup, ATS arbitrary loads, common secret patterns.
SPKI prints SHA-256/base64 pin + Android/TrustKit directives.
Pinning operations matter more than the pin: always ship a backup pin,
document cert rotation, and a kill-switch/remote-disable path.

## Checklist

See `references/checklist.md`: storage/keystore, network/pinning,
platform, resilience, privacy, release (staged rollout, halt criteria,
kill-switch/force-update), performance targets.

## Do not

- Do not apply to a project without its brief/approvals (fuel included).
- Do not claim MASVS L2 / Six Sigma compliance from this skill alone.
- Do not add StrongBox/SQLCipher/FLAG_SECURE/Play Integrity/App Attest
  by default: each has cost/fallback trade-offs, decide per project.
