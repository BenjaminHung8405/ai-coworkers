# ADR-0014 — Separate sandbox account for agents on Ben's Mac (S1)

- **Status:** Proposed (pending Ben decisions D1-D10 in
  `docs/plans/sec-s1-sandbox.md` section 11)
- **Date:** 2026-12-13
- **Deciders:** Ben (owner), Muse (orchestrator)

## Context

Security pain 15 (frozen spec
`docs/tasks/discovery-rebuild.md` section 4.9): a cloud
agent working in plaintext cannot be made absolutely
safe, and a prompt is not a barrier; the goal is hard
exploitation, small blast radius, easy detection,
low-value exfiltrated data, via deterministic
boundaries that hold when the model is compromised or
injected. Spec section 10 Q12 (Ben, 2026-12-12) set
the execution order: separate user/sandbox for the
agent on the Mac first, then per-repo tokens, then
provider-tier policy, each step needing Ben's separate
approval. Ben approved S1 scope 2026-12-13 09:28 +07;
this ADR and the plan are the design he approves
decision-by-decision before anything changes.

Current state (verified read-only 2026-12-13): agents
SSH to the Mac as Ben's own admin account
(`benjaminhung8405`, uid 501, the only human user), so
a compromised or injected Coder session inherits Ben's
files, Keychain adjacency, browser profiles, and every
project. Ben's home is `drwxr-x---` group `staff` and
`~/Code` is `drwxr-xr-x`, so even a new standard user
could read all projects unless permissions change
first. `~/.ssh` and `~/Library` are already 700.
Localhost services (n8n, doan_cnw, MySQL, OrbStack)
accept connections from any local uid. Full evidence:
`docs/tasks/sec-s1-design.md` and
`docs/plans/sec-s1-sandbox.md`.

## Decision

Proposed, pending Ben's D1-D10 answers:

1. **Separate standard account.** Coder processes run
   as a new non-admin macOS user (recommended name
   `museagent`), no sudo, no TCC grants, empty login
   Keychain, home 700, `umask 077` in dispatch.
2. **Close the staff hole first.** Ben's home and
   `~/Code` tighten to 700 before the account is
   created. ACL-deny for the sandbox user is optional
   defence in depth, never the primary control.
3. **Dispatch by direct SSH as the sandbox user**,
   dedicated keypair held on the leader VM,
   authorized_keys restricted to the VM's Tailscale
   address with forwarding disabled, membership in
   `com.apple.access_ssh` only. The Coder never holds
   Ben's key or a Ben shell. Leader verifies uid/groups
   at every dispatch.
4. **Slice = independent clone in the sandbox home**
   at a pinned commit (tracked files only, secret
   scan before provisioning, remotes/hooks/credential
   helper neutralized), delivered by git bundle over
   the sandbox SSH connection. Results return as a
   bundle/patch the leader imports, verifies, and
   pushes as Ben. Nothing agent-writable is ever
   executed as Ben.
5. **No credentials in the sandbox.** No `.env`, no
   stored git/gh/cloud credentials, no push (branch or
   main), no deploy. Branch push waits for S2 tokens.
6. **Egress explicitly out of S1.** Internet and
   localhost reachability from the sandbox uid are
   named residual risks (S4), with an optional pf
   loopback/LAN deny by uid offered as decision D7.
   Adversarial tests record those surfaces as
   KNOWN-OPEN unless D7 is approved — never as PASS.
7. **Proof before trust.** The adversarial test plan
   (plan section 10) runs on a scratch slice and must
   fail closed on every non-KNOWN-OPEN line before a
   real pilot task uses the boundary.

## Consequences

- A compromised/injected Coder session loses Ben's
  home, `~/.ssh`, Keychain, browser profiles, other
  projects, OrbStack sockets, and any push/deploy
  path. Blast radius becomes the current slice plus
  network egress.
- The slice itself is not protected: the model still
  sees it in plaintext (S3) and injected code can
  exfiltrate it while egress is open (S4). S1 must not
  be described as making agent work "secure" without
  those qualifiers.
- Leader gains provisioning/export/cleanup steps per
  task and pushes branches the Coder used to push.
  Cold package installs per task if caches are
  per-task (D10).
- Ben's home at 700 ends other-user/File-Sharing
  access to it; Ben's own services (doan_cnw, n8n,
  newsBot) run as Ben and are unaffected, verified at
  execution step 1.
- Persistence inside the sandbox uid (LaunchAgents,
  rc files) remains possible and is handled by audit
  on cleanup plus account teardown, not prevented.
- Every execution step is reversible; full teardown is
  specified in plan section 8.

## Alternatives considered

- **Keep agents on Ben's account, rely on briefs and
  DO NOT TOUCH** — rejected: prompt-only control,
  exactly what spec section 4.9 rejects. One injection
  reaches everything.
- **`sudo -u` drop from a Ben SSH session** —
  rejected for Coder dispatch: the agent holds Ben's
  key and a Ben shell before dropping, so the boundary
  rests on agent obedience. Kept only for leader-run
  provisioning.
- **ACL-only or custom-group fix for the staff hole**
  — rejected as primary control: ACL order/inheritance
  fragility and single-uid scope; custom group leaves
  the root cause for every future account and may be
  silently reverted by account repair. Home 700 is the
  root-cause fix.
- **`sandbox-exec` profiles as the boundary** —
  rejected as sole control: the tool is DEPRECATED
  (man page, verified 2026-12-13), SBPL is
  undocumented, and toolchain allowances erode
  profiles silently. Retained as an optional hardening
  layer (D7) for `/tmp`/`/Users/Shared`/localhost.
- **Container / OrbStack VM** — rejected for S1:
  Ben's OrbStack socket is Ben-equivalent and must
  stay unreachable; a second per-user container stack
  is heavy ops for a solo operator and still shares
  localhost reachability. Revisit for
  untrusted-dependency execution.
- **Full VM guest** — rejected for S1: strongest
  isolation, but RAM/disk/image maintenance and sync
  friction on every task. Revisit trigger: a D2/D3
  project or routine untrusted-code execution.
- **Shared worktree / ACL grant / `git worktree` of
  Ben's clone** — rejected: agent-writable trees that
  Ben later executes from are a privilege-escalation
  path (planted hooks/scripts), same-repo `.env`
  becomes readable, and worktree metadata exposes the
  whole repository. Independent clone + patch return
  instead.
- **Give the sandbox a push credential now** —
  rejected: re-creates the blast radius S1 removes.
  Per-repo scoped tokens are S2, separately approved.
- **Root LaunchDaemon dispatch broker** — rejected:
  new root-running code is a larger attack surface
  than the S1 problem.
