# FIRMWARE-IIOT-REFERENCE (Ben approved 2026-12-30)

- ID FIRMWARE-IIOT-REFERENCE | Project ai-coworkers | Roles: Leader +
  Architect + Coder + QA + Reviewer | Trust D0, public facts only
- Lane standard | Effort standard: mandatory skill + gate + reference + wiring
- Approval: Ben asked to add the process file to ai-coworkers, then
  approved continuing in the separate worktree after the risk warning.
  Merge standing authority iff QA+Reviewer PASS, CI green exact SHA.
- Attestation: Ben requires a skill/process/rule agents actually follow,
  not implementing firmware, flashing, OTA, eFuse, or deployment.
  Evidence changing it: source mismatch, label loss, or cap raise needed.

## Step 0 preflight PASS

Worktree `/private/tmp/wt-firmware-iiot`, branch
`docs/firmware-iiot-reference` from `origin/main` 442298c, clean at
start; main clone on unrelated branch + untracked `docs/handoffs/`
untouched. Catalog 6392/6400, H1 1777/1800. Existing harness repo;
catalog source-index governs references. Ponytail/graphify/superpowers:
no code surface, not pulled.

## Research-first attestation

Read/accessed 2026-12-30: ISA ISA/IEC 62443 integration article and
ANSI/ISA-62443-4-1-2018 preview; NIST Technical Device Cybersecurity
Capabilities Catalog (NISTIR 8259A expansion); Zephyr Project Twister
v2.5.0; Espressif ESP-IDF OTA release-v5.3 ESP32, Bootloader v5.1.4
ESP32, Security Overview v5.3.1 ESP32-C5 page. URLs are in the
reference; project tasks must verify current version/exact target. Applicable: secure
lifecycle, device identity/configuration/update/state awareness,
emulator/SIL plus hardware testing, two-slot OTA with first-boot
validation and rollback, secure boot/flash encryption/anti-rollback.
Rejected as immediate action: firmware implementation, field OTA,
eFuse changes, and deployment; the reference labels these separately
from sourced claims. Aeroponics dose/ACK/poll rules are project rules,
not quotations from the standards.

## Outcome

QA PASS + Reviewer APPROVE final round; measurement row #26.
Mandatory skill `docs/skills/firmware-iiot/SKILL.md`, gate
`docs/gates/firmware-iiot.md`, sourced reference
`docs/references/firmware-iiot-process.md`, workflow/template/
research/role/catalog/tooling/principles wiring, CI checker, and
mirror coverage. Caps: H1 1795/1800, H2 QA/Reviewer 3400/3400,
catalog 6392/6400. Pending CI green exact SHA, then merge.
