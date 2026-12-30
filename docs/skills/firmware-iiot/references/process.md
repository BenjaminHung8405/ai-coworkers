# Firmware IIoT Development Process

Status: mandatory process reference for firmware/IIoT tasks (Ben, 2026-12-30). It does not authorise implementation, flashing, OTA, eFuse changes, or deployment; project spec, approvals, and device-safety rules govern.

## Evidence rule

- Technical process claims must come from current authoritative sources, not trained memory.
- Label claims as `SOURCED`, `INFERENCE`, or `PROJECT RULE`. Sections 1-7 and the completion checklist are collectively `PROJECT RULE`/`INFERENCE` derived from the sources below, not sourced mandates.
- Record source title, publisher, version, URL, and access date in the task brief. Sources below were accessed 2026-12-30; before a project task, verify the current version and exact chip/board target actually used.
- If a claim cannot be verified from a source or project evidence, mark it `UNKNOWN`; do not present it as standard practice.

## Source-backed lifecycle

### SOURCED — ISA/IEC 62443-4-1

ISA/IEC 62443-4-1 defines a secure product development lifecycle covering security requirements definition, secure design, secure implementation including coding guidelines, verification and validation, defect management, patch management, and product end-of-life. It applies to developing, maintaining, and retiring hardware, software, or firmware.

Sources:
- ISA, ISA/IEC 62443 integration article: [isa.org](https://www.isa.org/web/acom/article/united-nations-commission-to-integrate-isa-iec-624)
- ISA, ANSI/ISA-62443-4-1-2018 preview: [isa.org](https://www.isa.org/documents/d/isa-public/isa-62443-4-1-preview)

### SOURCED — NISTIR 8259A device capabilities

The NIST IoT core baseline includes device identification, authorized configuration, data protection, restricted logical access, secure and configurable software update, cybersecurity state awareness, and device security.

Source:
- NIST, Technical Device Cybersecurity Capabilities Catalog (NISTIR 8259A expansion): [pages.nist.gov](https://pages.nist.gov/IoT-Device-Cybersecurity-Requirement-Catalogs/technical/)

### SOURCED — emulator, SIL, and hardware testing

Zephyr Twister builds tests for defined boards and runs them in an emulator when available. Its integration mode is intended for CI. It also supports tests on real hardware or QEMU, with a harness ranging from loopback wiring to a complete sensor/IO setup.

Source:
- Zephyr Project, Twister documentation v2.5.0 (accessed version; verify current): [docs.zephyrproject.org](https://docs.zephyrproject.org/2.5.0/guides/test/twister.html)

### SOURCED — ESP-IDF OTA and rollback

ESP-IDF OTA requires at least two OTA application slots and an OTA data partition. The new image is written to the slot not selected for booting. When app rollback is enabled, on first boot the application performs diagnostics, marks itself valid on success, or marks itself invalid and rolls back on failure. Reset or power loss before validation also leads to rollback. OTA for a production product should be tested with the same bootloader binary deployed in production.

Sources:
- Espressif, ESP-IDF OTA API, release-v5.3, ESP32: [docs.espressif.com](https://docs.espressif.com/projects/esp-idf/en/release-v5.3/esp32/api-reference/system/ota.html)
- Espressif, ESP-IDF Bootloader, v5.1.4, ESP32: [docs.espressif.com](https://docs.espressif.com/projects/esp-idf/en/v5.1.4/esp32/api-guides/bootloader.html)

### SOURCED — ESP-IDF platform security

ESP-IDF Secure Boot authenticates mutable software during boot and OTA. Flash Encryption protects confidentiality of off-chip flash contents. Secure OTA requires secure transport such as HTTPS. Anti-rollback compares the application security version with a value stored in eFuse.

Source:
- Espressif, ESP-IDF Security Overview, v5.3.1, ESP32-C5 page accessed; verify the exact target chip page before use: [docs.espressif.com](https://docs.espressif.com/projects/esp-idf/en/v5.3.1/esp32c5/security/security.html)

## Required agent workflow

### 1. Requirements and hazards

- Write functional requirements, safe state, failure modes, and verification method for each requirement.
- Cover power loss, brownout, watchdog reset, RTC error, corrupt or migrated NVS, network/broker loss, silent node, lost ACK, bad checksum, relay stuck ON/OFF, and storage exhaustion where applicable.
- Produce FMEA or an equivalent hazard table. Every high-severity failure needs a mitigation and a test.

### 2. Architecture

- Separate HAL/drivers, protocol, scheduler/state machine, storage, networking, and application logic.
- Define task/core ownership, priorities, bounded queues, stack/heap budgets, watchdog policy, and safe-state transitions.
- Define command identity, sequence, timeout, bounded retry, terminal states, and reconciliation after ambiguous failure.
- Keep backend/MQTT outside the real-time dose/control loop when the project requires autonomous operation.

### 3. Implementation

- Pin toolchain, SDK, dependencies, board target, partition table, and build configuration.
- Treat compiler warnings as errors unless a documented exception is approved.
- Run formatter/linter, static analysis, secret scan, dependency/license checks, and SBOM generation where available.
- Never hardcode production credentials. Provision device identity and credentials per device with least privilege.

### 4. Verification layers

- Host/SIL: scheduler, state machine, parser, CRC/checksum, clock jumps, blackout/override, storage migration, and fault paths with a fake clock.
- Contract tests: UI/backend/MQTT/firmware schemas, versions, topics, QoS, retained state, duplicate/out-of-order messages, and error states.
- Emulator/QEMU where supported: boot, watchdog, storage, OTA state transitions, and regression tests.
- HIL/bench: real board, radio/node or RF simulator, relay/load simulation, UART timing, reset/brownout, broker/network loss, and power interruption.
- Fault injection: power loss during NVS/flash/OTA writes, silent node, lost ACK, corrupt frame, RTC rollback, broker death, Wi-Fi flapping, and relay disagreement.
- Soak: multiple control cycles with heap/stack minimums, reset reasons, latency/lateness, missed/unknown outcomes, reconnect count, and dose/control log review.

SIL or emulator success never substitutes for HIL evidence. HIL success never substitutes for field commissioning evidence.

### 5. Build and release

- CI builds an immutable artifact from a clean checkout.
- Artifact metadata includes commit SHA, firmware version, target board/chip, SDK/toolchain versions, partition table, contract version, size, hash, and signature status.
- Do not flash a hand-built binary with unknown provenance.
- LAB receives release candidates first. Field receives only an artifact that passed bench/soak and the project approval gate for that exact SHA.
- Before flashing, verify device identity such as MAC/device ID. After flashing, verify boot ID/uptime change, running version/hash, configuration sequence, heartbeat, and control proof such as ACK plus poll.

### 6. OTA and rollback

- Use two OTA slots and a known-good rollback image.
- Verify signature, target hardware, version, and compatibility before installation.
- New firmware self-tests on first boot and marks itself valid only after required checks pass.
- Test power loss during download/write/first boot, corrupt image, incompatible image, boot loop, rollback, and configuration/NVS preservation.
- Test with the production bootloader binary.
- Secure Boot, Flash Encryption, eFuse, and anti-rollback changes require a sacrificial board first and separate explicit approval. Never enable irreversible eFuse settings directly on a field gateway.

### 7. Commissioning and operations

- Maintain a device record: identity/MAC, node/group IDs, radio channel, location, hardware revision, firmware SHA/version, configuration sequence, commissioning date, and calibration/check status.
- Canary one gateway/zone before wider rollout.
- Monitor heartbeat, boot reason, uptime, minimum heap, stack margin, RSSI, reconnects, control start/end, lateness, ACK/poll result, missed/unknown outcomes, and reset count.
- Maintain incident, rollback, board replacement, credential revocation, and configuration recovery procedures.

## Aeroponics project rules

These are `PROJECT RULE` and `INFERENCE`, not quotations from the standards above. Snapshot 2026-12-30; the aeroponics project repo/spec is source of truth and wins on conflict.

- ESP32 is the execution authority; backend/MQTT are auxiliary for configuration and monitoring.
- Schedule is anchored to wall-clock marks, persisted in NVS, and runs offline. No silent catch-up or double dose.
- Dose integrity is experimental data. Ambiguous outcomes remain `UNKNOWN` until reconciled by evidence.
- Group command ACK without node identity proves only that at least one node replied. Per-node poll is required for per-node relay proof.
- UI must not claim water is flowing beyond available proof.
- LAB flashing follows the standing release-train rule. Field flashing, production deployment, secrets, eFuse, and signing require separate approval for the exact artifact/SHA.
- Shared MQTT broker changes are separate from UI/backend deployment; do not restart or replace the shared broker as part of an unrelated deploy.
- Priority order: SIL scheduler/parser tests, fixed HIL bench, fault injection, soak, immutable SHA artifacts, canary. Secure Boot/Flash Encryption/signed OTA are productization work after release discipline is stable.

## Agent completion checklist

Before reporting firmware work complete, provide the items below. An item that is genuinely not applicable records `N/A` plus reason, Architect records it, and QA + Reviewer explicitly accept it; HIL/soak/commissioning/field-release waiver needs Ben approval. No silent omission or fake evidence.

- Requirement-to-test mapping.
- Source checklist with URLs and access date.
- Exact commit SHA and artifact hash.
- SIL/emulator evidence.
- HIL/bench evidence, including fault cases relevant to the change.
- Soak evidence or Ben-approved waiver with residual risk.
- Device identity before flash and boot/version/proof after flash.
- Rollback artifact and procedure.
- Known limitations and unverified claims labelled `UNKNOWN`.
