# Checkpoint — SEC-S1-DESIGN

- Step: QA adversarial review FAIL (must-fix F1-F7,
  M1-M6, report `docs/tasks/sec-s1-design.qa.md` @
  6932402); Architect fix round amending plan + ADR-0014
  (design only, nothing executed)
- Done: plan `docs/plans/sec-s1-sandbox.md` and
  `docs/decisions/ADR-0014-agent-sandbox-account.md`
  revised to close every must-fix: F1 non-executing
  leader verification + hostile-tree quarantine import;
  F2 slice-by-default (spec 4.9 conflict surfaced in
  D4), single-ref bundle + list-heads + history scan;
  F3 full listener inventory, D7 split D7a pf / D7b
  sandbox-exec, pf IPv6/LAN/link-local/tailnet CGNAT +
  anchor/reboot/OrbStack + bind/listen test; F4
  root-owned AuthorizedKeysFile, restrict,from=,
  tamper test, baseline config non-boundary; F5 step-0
  /private/tmp + /Users/Shared inventory/cleanup, false
  claim withdrawn; F6 password never argv, FileVault/
  secure-token/access-group/login-window verifies,
  sudo markers + mechanisms steps 5-6, sshd Match
  placement + reload-by-new-connection, step-1
  OrbStack mounts/MySQL/adb, scratch-tree canary,
  complete teardown; F7 secret injection removed,
  D12 default none; M1-M6 metadata leaks + canary
  tests, test-criteria fixes, pinned dispatch wrapper,
  at/launchctl audit, D10/D11/D12 + D2 no-passphrase +
  D8 login-window decision gaps, D2/D3 merged.
  Defaults safe on "continue" (D4 slice, D7a pf on,
  D7b defer-labelled)
- Next milestone: QA re-review of fix-round diff only;
  then leader verification, merge, decision list
  (D1, D2, D4-D6, D7a, D7b, D8-D12) to Ben
- Blocker: none for design; execution blocked on Ben
  decision list (by design). No S1 step may run on the
  pre-fix text
- Artefact: `docs/plans/sec-s1-sandbox.md`,
  `docs/decisions/ADR-0014-agent-sandbox-account.md`
- Last activity: 2026-12-13 09:45 +07

## Now

| Field | Value |
| --- | --- |
| Task id | SEC-S1-DESIGN |
| Owner | Architect (subagent) |
| State | running |
| Current step | QA FAIL fix round: plan + ADR-0014 amended, local gates, commit, push |
| Done | F1-F7 + M1-M6 closed in design text; decision list revised |
| Last activity | 2026-12-13 09:45 +07 |
| Next milestone | QA re-review of fix-round diff; leader verification; decision list to Ben |
| Checkpoint pointer | `docs/tasks/sec-s1-design.checkpoint.md` |
| Blocker | Execution blocked on Ben decisions (by design) |
| Artefact | `docs/plans/sec-s1-sandbox.md`; `docs/decisions/ADR-0014-agent-sandbox-account.md` |
