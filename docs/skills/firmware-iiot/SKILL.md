---
name: firmware-iiot
description: Mandatory professional firmware/IIoT process for ESP32, embedded control, OTA, radio/node, relay/pump, and device-release work.
---

# Firmware IIoT

Use for any firmware, embedded, ESP32, IIoT gateway/node, radio
protocol, relay/pump control, OTA, provisioning, or device-release
task. This skill is mandatory when triggered, not optional reference.
Read and follow [the firmware gate](references/gate.md) and
[the sourced process](references/process.md). Canonical repo paths:
`ai-coworkers/docs/gates/firmware-iiot.md` and
`ai-coworkers/docs/references/firmware-iiot-process.md`. Precedence:
gate canonical for trigger/enforcement/waivers; this skill is the
entry summary; reference is detailed process. Project spec and Ben
approvals govern scope, production, secrets, eFuse, signing, and
release. LAB flashing follows a project standing release-train rule
where one exists; field flashing is exact-SHA approval.

## Required sequence

1. Classify trigger and lane separately in the brief. Triggered
   behaviour/control/release work is high-risk; docs-only `N/A`
   needs reason, and false `N/A` is a bounce.
2. Architect freezes requirements, hazards/FMEA, architecture,
   contracts, sourced checklist, and verification mapping before Coder
   dispatch. Cite current vendor/standard sources for the exact
   version and target actually used; label inference and project rules.
3. Coder implements only the frozen slice. Deviation stops work for
   re-freeze/approval; no silent scope, contract, or safety change.
4. Verify in layers: host/SIL and contract tests in CI; emulator where
   supported; HIL/bench with real board/interfaces; fault injection;
   soak. Record `N/A` plus reason only where a layer truly does not
   apply, Architect records it, and QA + Reviewer explicitly accept
   it. HIL/soak/commissioning/field-release waiver needs Ben.
   SIL/emulator success never substitutes for HIL, and HIL never
   substitutes for field commissioning.
5. Release only an immutable CI artifact identified by commit SHA,
   version, target, toolchain/SDK, partition/config, contract version,
   size, hash, and signature status. LAB/canary precede field.
6. Before flash/OTA verify device identity; after, verify boot/version/
   hash, configuration sequence, heartbeat, and control proof. OTA
   needs two slots, first-boot validation, rollback, and power-loss
   tests. Secure boot, flash encryption, eFuse, and anti-rollback
   require sacrificial-board proof and separate explicit approval.
7. QA maps every checklist item to evidence or returns Not verified.
   Reviewer bounces missing trigger/checklist/evidence/rollback proof,
   however green CI is.

## Evidence rule

Never claim done from build success, publish/ACK alone, or a UI badge.
State what was proven, what remains `UNKNOWN`, and the exact artifact
and device identity. Ambiguous control outcomes stay `UNKNOWN` until
reconciled by the project proof rule.
