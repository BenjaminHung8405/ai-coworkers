# Checkpoint — SEC-S1-DESIGN

- Step: QA re-review of fix round 947681b FAIL narrow
  (R1-R3 + minors m1-m6, report
  `docs/tasks/sec-s1-design.qa.md` @ 9f04917);
  Architect fix round 2 amending plan + ADR-0014
  (design only, nothing executed)
- Done: R1 account shell `/bin/sh` + inner wrapper
  `/bin/sh -c` (zsh `.zshenv` executed on leader
  identity/cleanup/audit path), absolute-path leader
  commands, planted rc/PATH-shim adversarial test,
  false "routes none" claim corrected; R2 pf deny set
  adds IPv6 ULA `fc00::/7` (Tailscale `fd7a::/48`, LAN
  ULA) + tailnet-IPv6/ULA probe, D7a consequence
  fixed; R3 slice return pinned as `format-patch
  --binary` against recorded synthetic base,
  integrated onto pinned sha via `git apply --check`
  then `git am` in a non-bare quarantine worktree,
  synthetic commits never fetched into Ben's clone,
  bundle-into-clone only for whole-repo exception;
  m1 `--no-ext-diff --no-textconv` + empty/fresh
  quarantine config; m2 gitleaks absent = abort
  provisioning/import, slice/bundle transfer pinned
  `scp` as sandbox with SHA-256 verify; m3 both
  `anchor "museagent"` and `load anchor "museagent"
  from "/etc/pf.anchors/museagent"` in `pf.conf`;
  m4 D7a loopback deny breaks sandbox dev
  servers/test listeners named + executing-gate
  positive control under D7a; m5 authorized_keys
  parent dir created root-owned first, exact sshd
  Match directives pinned; m6 login-window hide
  failure = stop and return to Ben. Defaults safe on
  "continue" (D4 slice, D7a pf on, D7b defer-labelled)
- Next milestone: QA re-review of fix-round-2 diff
  only; then leader verification, merge, decision
  list (D1, D2, D4-D6, D7a, D7b, D8-D12) to Ben
- Blocker: none for design; execution blocked on Ben
  decision list (by design). Decision list must not
  go to Ben until R1-R3 text is re-reviewed (QA)
- Artefact: `docs/plans/sec-s1-sandbox.md`,
  `docs/decisions/ADR-0014-agent-sandbox-account.md`
- Last activity: 2026-12-13 09:48 +07

## Now

| Field | Value |
| --- | --- |
| Task id | SEC-S1-DESIGN |
| Owner | Architect (subagent) |
| State | running |
| Current step | QA re-review FAIL narrow fix round 2: plan + ADR-0014 amended (R1-R3, m1-m6), local gates, commit, push |
| Done | R1-R3 + m1-m6 closed in design text; D2/D7a/D8 consequences corrected |
| Last activity | 2026-12-13 09:48 +07 |
| Next milestone | QA re-review of fix-round-2 diff; leader verification; decision list to Ben |
| Checkpoint pointer | `docs/tasks/sec-s1-design.checkpoint.md` |
| Blocker | Execution blocked on Ben decisions (by design) |
| Artefact | `docs/plans/sec-s1-sandbox.md`; `docs/decisions/ADR-0014-agent-sandbox-account.md` |
