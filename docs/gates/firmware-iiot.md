# Gate — Firmware IIoT

Mandatory process gate (Ben, 2026-12-30). Detailed sourced process: `docs/references/firmware-iiot-process.md`.
Skill entry point: `docs/skills/firmware-iiot/SKILL.md`.

## Trigger

Any task touching firmware, embedded code, ESP32 or another MCU,
IIoT gateway/node, radio protocol, sensor/actuator control,
relay/pump behaviour, provisioning, OTA, bootloader, partition/NVS,
device identity/credentials, flashing, device release, electrical/
wiring/calibration, or backend/UI/MQTT changes to device-control
contracts or state claims. Gate trigger is separate from lane:
triggered behaviour/control/release work is high-risk; a docs-only
task with no behaviour, contract, or release effect may record
`N/A` plus reason. Silent skip and false `N/A` are bounces.

## Binding workflow

1. Leader records trigger, lane, approvals, device/target, and
   DO-NOT-TOUCH boundaries in the brief. Triggered behaviour/control/release work is
   high-risk; never fast lane.
2. BA flags the domain and hazards. Architect freezes requirements,
   FMEA/safe state, architecture/contracts, authoritative sources for
   the exact version/target, sourced checklist, and QA mapping before
   Coder dispatch.
3. Coder executes the frozen checklist only. Deviation, missing
   source, unsafe state, or ambiguous proof stops work for leader/Ben
   decision and re-freeze.
4. Verification layers are mandatory: host/SIL, contract, emulator
   where supported, HIL/bench, fault injection, soak,
   commissioning/canary. Layer `N/A` needs reason recorded by
   Architect and explicit QA + Reviewer acceptance. HIL, soak,
   commissioning, or field-release waiver needs Ben approval.
5. Release uses one immutable CI artifact by SHA/hash. LAB/canary
   precede field. Flash/OTA verifies device identity before and
   boot/version/config/heartbeat/control proof after. Rollback path
   and artifact are named before release.
6. OTA, secure boot, flash encryption, eFuse, signing, secrets, and
   production/field actions keep separate explicit approvals. LAB
   flashing follows the project standing release-train rule where one
   exists; field flashing is exact-SHA approval. Irreversible eFuse
   work requires sacrificial-board proof first.

## Enforcement

- No trigger record, false `N/A`, or frozen checklist: leader blocks
  Coder dispatch. Unaccepted waiver is missing evidence.
- QA cannot map an item to evidence: **Not verified**.
- Reviewer sees missing trigger, checklist, evidence, identity, or
  rollback proof: **bounce**, however green CI is.
- Build success, MQTT publish, group ACK, or UI state alone is not
  control proof. Ambiguous outcomes remain `UNKNOWN` until reconciled.
