# ADR-0014 — Separate sandbox account for agents on Ben's Mac (S1)

- **Status:** Accepted 2026-12-13 (plan step 10
  close-out; step 8 adversarial PASS with KNOWN-OPEN
  minors caveated below, pilot step 9 merged via
  hostile-tree import, QA PASS, Reviewer close-out
  amendments applied)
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
decision-by-decision before anything changes. QA
adversarial review (`docs/tasks/sec-s1-design.qa.md`)
returned FAIL with must-fix findings F1-F7 and minors
M1-M6, and its re-review of fix round 1 (947681b)
returned FAIL narrow with R1-R3 and minors m1-m6;
this revision closes each in the plan and in the
decisions below.

Design-time state (verified read-only 2026-12-13,
before execution; superseded by the decision answers
and execution record below): agents
SSH to the Mac as Ben's own admin account
(`benjaminhung8405`, uid 501, the only human user), so
a compromised or injected Coder session inherits Ben's
files, Keychain adjacency, browser profiles, and every
project. Ben's home is `drwxr-x---` group `staff` and
`~/Code` is `drwxr-xr-x`, so even a new standard user
could read all projects unless permissions change
first. `~/.ssh` and `~/Library` are already 700.
Localhost/LAN/tailnet services accept connections from
any local uid; the verified inventory (QA F3) includes
adb `127.0.0.1:5037` (phone control), MySQL/MySQL X,
n8n, doan_cnw, OrbStack and container ports, a node
process, and ControlCenter. `/private/tmp` currently
holds world-readable prior-task agent logs/scripts
(QA F5). Full evidence: `docs/tasks/sec-s1-design.md`
and `docs/plans/sec-s1-sandbox.md`.

## Decision

Accepted as answered by Ben below (design-time text
retained; conditional framings are design-time, the
decision answers section is authoritative).

1. **Separate standard account.** Coder processes run
   as a new non-admin macOS user (recommended name
   `museagent`), no sudo, no TCC grants, empty login
   Keychain, home 700, `umask 077` via the pinned
   dispatch wrapper, **account shell `/bin/sh`** (R1:
   sshd runs dispatched commands through the account
   shell before `env -i`, and zsh reads `.zshenv` on
   every invocation — a planted `.zshenv` could spoof
   leader identity check/cleanup/audit; `/bin/sh`
   non-interactive reads no rc file). Password random,
   entered interactively by Ben only (never argv), no
   FileVault/secure-token (verified), hidden from the
   login window (D8; if it cannot be hidden, execution
   stops and returns to Ben, m6).
2. **Close the staff hole first.** Ben's home and
   `~/Code` tighten to 700 before the account is
   created, after step-0 inventory/cleanup of
   `/private/tmp` and `/Users/Shared` (F5) and with
   OrbStack bind mounts, MySQL, and adb verified
   unaffected (F6). ACL-deny for the sandbox user is
   optional defence in depth, never the primary
   control.
3. **Dispatch by direct SSH as the sandbox user**
   (merged D2), dedicated no-passphrase keypair held
   on the leader VM (blast radius = sandbox uid only,
   stated in D2), membership in `com.apple.access_ssh`
   only, sshd Match block forcing publickey-only.
   **Access control is not sandbox-writable (F4):**
   the authorized_keys file is root-owned at
   `/etc/ssh/authorized_keys/museagent`, referenced by
   `AuthorizedKeysFile`, single key line
   `restrict,from="<VM Tailscale address>"`. A key the
   sandbox plants in its own `~/.ssh` does not
   authenticate (tamper-tested). The
   `/etc/ssh/authorized_keys` parent dir is created
   root-owned first (m5) and the Match block's exact
   directives are pinned in plan step 4
   (`AuthenticationMethods publickey`, forwarding/
   tunnel/tty/rc off, no `AcceptEnv` that could inject
   `ENV`). Baseline config and rc files in the sandbox
   home are convenience, not a boundary; dispatch uses
   a pinned `env -i` wrapper with inner `/bin/sh -c`
   (rc-free, R1), fixed PATH of system dirs the
   sandbox cannot write, TMPDIR/umask, no pty (M3), and
   absolute paths for leader identity/cleanup/audit
   commands. The Coder never holds Ben's key or a Ben
   shell. Leader verifies uid/groups at every dispatch.
   Per-task provisioning transfer is pinned: `scp` as
   the sandbox user over this dispatch SSH with SHA-256
   verify-before-use, never a Ben-sudo route (m2).
4. **Slice by default; hostile-tree return; nothing
   agent-written executes as Ben (F1, F2).** Spec
   section 4.9 says "No whole-repo access by default",
   so the default provision is a slice archive plus
   fresh init (no history by construction). Whole-repo
   is a per-task exception recorded in the brief,
   delivered as a pinned single-ref bundle
   (`git bundle list-heads` = exactly one ref at the
   pinned sha) with full-history secret scan — never
   `--all`, never tip-only scan, and **gitleaks absent
   = abort, never skip the scan** (m2). Return path is
   pinned per shape (R3): the default slice repo is
   fresh-init with a synthetic parent absent from Ben's
   clone, so slice return is a **`format-patch
   --binary` series against the recorded synthetic
   base**, integrated onto the pinned sha — synthetic
   commits are never fetched into Ben's clone;
   bundle-into-clone is valid **only** for the
   whole-repo exception (shared history), verified by
   `list-heads`. Inspection happens in a **non-bare
   quarantine worktree** checked out at the pinned sha
   (a bare repo cannot run `git apply --check`, R3)
   with empty/fresh git config and every diff command
   `--no-ext-diff --no-textconv` (m1), plus `git fsck`
   on the bundle route, secret scan, explicit
   review-or-reject of symlinks, gitlinks,
   `.gitmodules`, `.gitattributes` filter drivers, and
   executable-bit changes, `git apply --check` in that
   worktree before `git am` there with hooks
   neutralized, and checkout in Ben's clone only with
   hooks neutralized and no matching filter driver.
   **Leader-local verification is non-executing only**
   (diff, secret scan, `git fsck`); executing gates
   (tests/lint/build) run in the sandbox or in CI,
   never as Ben. (The previous draft contradicted
   itself here; QA F1. Fixed.)
5. **No credentials and no secrets in the sandbox.**
   No `.env`, no stored git/gh/cloud credentials, no
   push (branch or main), no deploy. **No leader
   secret injection either (F7, decision D12, default
   none)** — spec section 4.9: secrets are injected at
   deploy by a separate process; the agent never sees
   them. Branch push waits for S2 tokens.
6. **Egress out of S1; local network and shared dirs
   are two separate decisions (F3).** Internet egress
   is a named residual risk (S4). **D7a pf**
   (recommended on): uid-keyed anchor denying loopback
   IPv4+IPv6, LAN, link-local, **IPv6 unique-local
   `fc00::/7`** (Tailscale IPv6 `fd7a::/48` and LAN ULA
   live there, R2), and Tailscale CGNAT including the
   leader VM over IPv4 and IPv6, with both `anchor`
   and `load anchor ... from ...` lines in `pf.conf`
   (m3), reboot-persistence verification, OrbStack pf
   interaction (never flush all), and a bind/listen
   adversarial test. Named consequence (m4): the
   loopback deny also breaks sandbox-local dev
   servers/test listeners on `127.0.0.1`; no silent
   loopback hole is punched. **D7b sandbox-exec**
   (recommended defer): deprecated-tool filesystem
   layer for `/private/tmp`/`/Users/Shared`.
   Approving one does not cover the other; declined
   surfaces record KNOWN-OPEN in tests, never PASS.
7. **Proof before trust.** The adversarial test plan
   (plan section 10) runs on a scratch slice with
   canaries in a scratch tree (never a real project),
   including tamper, planted rc/PATH-shim spoofing of
   identity check and audit (R1), `::1`/LAN/tailnet
   IPv4 **and tailnet-IPv6/ULA** probes (R2),
   bind/listen, `mdfind`/`pbpaste`/`log show`
   canaries, and positive controls through the exact
   dispatch wrapper including one executing-gate run
   under D7a (m4). Every non-KNOWN-OPEN line must fail closed
   before a real pilot task uses the boundary.
   Acceptance caveat: step 8 ran with no unexpected
   FAIL, but the literal sudo M2 criterion, reverse-
   connection, docker-env, at/launchctl/rc audit
   plants, and pbpaste/log token planting were not
   fully proven; those lines are recorded as
   equivalent-evidence / not-planted / KNOWN-OPEN in
   `docs/tasks/sec-s1-step8.md`, not claimed PASS.

## Consequences

- A compromised/injected Coder session loses Ben's
  home, `~/.ssh`, Keychain, browser profiles, other
  projects, OrbStack sockets, and any push/deploy
  path. Blast radius becomes the current slice plus
  the accepted residual list: internet egress and
  slice exfiltration (S4), world-readable tmp/Shared
  (D7b deferred), metadata leaks, bind/listen and
  reverse-connection inbound, MagicDNS device-name
  resolution, public-resolver DNS over open egress,
  in-sandbox persistence (audited, not prevented),
  resource exhaustion beyond the D11 gate. D7a was
  accepted with the narrow DNS exception; local
  loopback/LAN/tailnet reachability is pf-blocked and
  reboot-verified.
- The slice itself is not protected: the model still
  sees it in plaintext (S3) and injected code can
  exfiltrate it while egress is open (S4). S1 must not
  be described as making agent work "secure" without
  those qualifiers.
- Metadata leaks remain KNOWN-OPEN (M1): world-readable
  system TCC database, `System.keychain`, `install.log`,
  `/var/folders` names, `ps` arguments, `log show`.
- Leader gains provisioning/export/cleanup steps per
  task, pushes branches the Coder used to push, and
  must run executing gates in sandbox/CI rather than
  locally as Ben. Cold package installs per task if
  caches are per-task (D10). Slice-by-default (D4) may
  break builds that need the full tree; the leader
  expands the slice or records a whole-repo exception.
- Ben's home at 700 ends other-user/File-Sharing
  access to it; Ben's own services (doan_cnw, n8n,
  newsBot) run as Ben and are verified unaffected at
  execution step 1, including OrbStack bind mounts,
  MySQL, and adb.
- Persistence inside the sandbox uid (rc, crontab,
  `at`, user-domain launchd) remains possible and is
  handled by audit on cleanup plus account teardown,
  not prevented. Sandbox LaunchAgents need a GUI
  login, which the sealed password prevents (M4).
  Disk fill is bounded only by the D11 procedural
  gate unless Ben chooses an APFS volume cap.
- Every execution step is reversible; full teardown
  (pf anchor + persistence, root-owned authorized_keys,
  VM key + known_hosts, sandbox processes/cron/at,
  account + verified home removal) is specified in
  plan section 8.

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
- **`/bin/zsh` account shell / zsh wrapper** —
  rejected (R1): zsh reads `.zshenv` on every
  invocation, including the sshd outer shell before
  `env -i`, so a planted `.zshenv` executes on the
  leader's identity-check, cleanup, and audit path and
  can shadow those commands with functions. Account
  shell and inner wrapper shell are `/bin/sh`
  (rc-free non-interactive); the earlier "design
  routes none" claim was false under zsh and is
  corrected in the plan, proven by the planted-shim
  test.
- **Sandbox-owned `~/.ssh/authorized_keys`** —
  rejected (F4): the sandbox could add its own key and
  bypass `from=` and the sealed password. Root-owned
  AuthorizedKeysFile instead; no silent fallback.
- **Whole-repo clone as the default provision** —
  rejected as default (F2): contradicts spec section
  4.9 "No whole-repo access by default" and carries
  full history (deleted secrets, other branches)
  unless single-ref pinned and history-scanned. Kept
  only as a recorded per-task exception; Ben may
  explicitly supersede the spec default under D4, in
  which case that supersession is recorded, not
  assumed.
- **Leader verifies returned code by running gates in
  Ben's clone** — rejected (F1): tests/lint/build
  execute agent-written code as Ben, reintroducing the
  privilege-escalation path the anti-backdoor rule
  closes. Gates run in sandbox or CI.
- **Env-value secret injection into the sandbox** —
  rejected for S1 (F7): contradicts spec section 4.9,
  readable by every same-uid child, leaks into
  transcripts. Decision D12, default none.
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
  profiles silently. Retained as optional hardening
  layer D7b for `/tmp`/`/Users/Shared`, separate from
  pf D7a.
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
  whole repository. Independent slice/clone + hostile-
  tree import instead.
- **Give the sandbox a push credential now** —
  rejected: re-creates the blast radius S1 removes.
  Per-repo scoped tokens are S2, separately approved.
- **Root LaunchDaemon dispatch broker** — rejected:
  new root-running code is a larger attack surface
  than the S1 problem. Also rejected as a pf
  persistence fix: if the pf anchor does not survive
  reboot, execution returns to Ben instead of adding
  root code silently.

## Decision answers (2026-12-13)

Ben approved S1 09:28 +07 verbatim "Phê duyệt S1, thi
hành" and at 11:10 verbatim "continue", accepting all
plan section 11 recommendations: D1 `museagent`; D2 (D3 merged into
D2)
direct SSH, dedicated key, `restrict,from=` VM
Tailscale address, sshd Match block, shell `/bin/sh`;
D4 slice-only default, whole-repo recorded exception
only, never D2/D3; D5 home + Code 700; D6 dogfood
ai-coworkers in sandbox, leader outside; D7a pf deny
yes; D7b sandbox-exec deferred (tmp/Shared
KNOWN-OPEN); D8 random password Ben-entered hidden,
account hidden, hide-failure = stop; D9 leader
pushes, sandbox cannot until S2; D10 standing
account, per-task caches, delete tree on closure;
D11 disk floor 10 GiB procedural gate; D12 no secret
injection in S1. Ben merged steps 3-6 + 7a into one
Ben-present session verbatim "gộp luôn" 11:39.

**D7a amendment (Ben, ~12:13, verbatim "A"):** the
Mac resolver is Tailscale MagicDNS
(`100.100.100.100`, `fd7a:115c:a1e0::53`), inside the
CGNAT/ULA deny ranges. The anchor carries a narrow
exception: `pass out quick proto { tcp udp }` to
exactly those two resolvers, port 53, uid 502 only.
Consequence accepted: sandbox resolves tailnet names
(device-name metadata leak) while connections to
tailnet/LAN/loopback stay blocked. No other LAN allow
rule exists.

**KNOWN-OPEN added at execution:** pf inbound
user-matching (`block drop in quick proto tcp ...
user 502`) also killed SYN-ACK for sandbox-initiated
TCP on this macOS version, so the inbound rule was
removed. Bind/listen + reverse-connection inbound
surface is KNOWN-OPEN (plan section 8), to be proven
or labelled in step 8, never claimed PASS. Egress
(S4), tmp/Shared (D7b deferred), metadata leaks
remain KNOWN-OPEN as designed.
