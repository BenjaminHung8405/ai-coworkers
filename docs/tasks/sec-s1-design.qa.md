# QA report — SEC-S1-DESIGN adversarial design review

- Date: 2026-12-13
- Reviewer: QA (independent, design review only)
- Artefacts: `docs/plans/sec-s1-sandbox.md` (558 lines),
  `docs/decisions/ADR-0014-agent-sandbox-account.md`,
  brief `docs/tasks/sec-s1-design.md`, spec section 4.9
  and section 10 Q12, `docs/roles/qa.md`
- Method: read-only Mac checks as Ben (users, perms,
  listeners, mounts, world-writable scan bounded);
  no user created, no permission, ACL, sshd, or pf
  change made. Post-review state re-verified: still one
  human user (uid 501), home `drwxr-x---+`, `~/Code`
  `drwxr-xr-x` — no execution happened.
- Skill selection: agree with the brief. Rejecting
  catalog `security-audit` and `interrogate` was right;
  the failures below are checklist gaps, not a missing
  skill body.

## Verdict

**FAIL — must-fix before execution.** The direction is
sound: uid separation, staff hole closed before account
creation, direct SSH dispatch, no credential in the
sandbox, honest KNOWN-OPEN labelling for egress. But
three claims do not hold as written (F1, F2, F5), the
D7 decision understates the localhost surface Ben is
deciding on (F3), and several execution steps are
underspecified in ways that leak or break (F4, F6).
One fix round amending the plan, then re-review of the
diff only. No S1 step may run on the current text.

## Must-fix findings

### F1 HIGH — Return path executes agent code as Ben

Plan section 6 step 4: leader imports the bundle into
Ben's clone and "verifies there: diff review, gates,
secret scan", while the same paragraph claims "no
scripts are ever executed by Ben from an agent-writable
tree" (repeated in ADR-0014 decision 4). Gates are
tests, lint, and build — they execute returned code
(`package.json` scripts, test files, build plugins) as
Ben. That is exactly the privilege-escalation path the
anti-backdoor rule exists to close, reintroduced by
the verification step. Fix: leader-local verification
is non-executing only (diff, secret scan, `git fsck`);
executing gates run in the sandbox or in CI. Specify
the import procedure against a hostile tree: fetch
into a quarantine repo, list bundle refs first, reject
or explicitly review symlinks, `.gitmodules`,
`.gitattributes` filter drivers, and executable-bit
changes; `git apply --check` before any patch apply;
hooks neutralized in Ben's clone during checkout too.

### F2 HIGH — Provisioning bundle scope and history

Plan section 6 step 1 does not pin the bundle command.
A bundle from Ben's clone can carry every branch and
tag (`--all`) and always carries full history, so
"tracked files only" and the gitleaks scan of the
tracked tree at the pinned commit do not bound what
the sandbox receives: secrets committed and later
deleted, and other branches, ride along unscanned.
Fix: single-ref bundle at the pinned commit, verified
with `git bundle list-heads`, history secret-scanned
or history excluded (archive plus fresh init), and
the same ref-listing check on the returned bundle.
Related: D4 recommends whole-repo clone as default,
but spec section 4.9 says "No whole-repo access by
default". D4 must surface that conflict to Ben
explicitly instead of presenting whole-repo as the
neutral recommendation.

### F3 HIGH — Localhost surface understated; D7 bundles two mechanisms

Verified listeners beyond the three named in plan
sections 8/10 and D7: adb `127.0.0.1:5037` (controls
Ben's phone — not a probe, a control channel), MySQL
X `127.0.0.1:33060`, OrbStack/aeroponics containers
on `*:10883` (MQTT), `*:19001`, `*:6003`, OrbStack
`127.0.0.1:32222` and `49239`, a node process on
`*:20128`, ControlCenter `*:5000`/`*:7000`. Ben
cannot decide D7 on a consequence list naming only
n8n, doan_cnw, and MySQL. Also: D7 mixes pf (network)
with sandbox-exec (filesystem); the section 10 tests
pass on different mechanisms (tmp/Shared needs
sandbox-exec, localhost needs pf), so approving "D7"
can be misread as covering both. Split D7a (pf) and
D7b (sandbox-exec). The pf design itself is
underspecified: IPv6 `::1`, LAN, link-local, and the
Tailscale CGNAT range (sandbox reaching tailnet peers,
including the leader VM) are not named; anchor loading
(`pf.conf` edit, `pfctl -e`, persistence across reboot,
interaction with OrbStack's pf use, flush risk) is
absent from step 7 and teardown. Add a bind/listen
test: the sandbox can also open listening ports and
accept reverse connections while egress is open.

### F4 MEDIUM — Sandbox can rewrite its own access control

The sandbox owns `~/.ssh/authorized_keys`, shell rc
files, and git config. A compromised sandbox process
can add its own key (bypassing the `from=` restriction
and the sealed password), and rc/PATH shims can
intercept leader provisioning commands run over
sandbox SSH. The plan audits `authorized_keys` hash
only at cleanup, through the sandbox itself. Fix:
root-owned authorized_keys file (for example
`AuthorizedKeysFile` under `/etc/ssh/authorized_keys/`,
which sshd StrictModes accepts), a tamper test in
section 10, and label baseline git config as
convenience, not a boundary (the agent can change
`core.hooksPath` at will; harmless to Ben, but the
plan should not imply otherwise). Use `restrict`
plus `from=` instead of enumerating `no-*` options.

### F5 MEDIUM — `/tmp` exposure claim is false today

Plan section 4: "Ben's flow must never place secrets
in `/tmp` or `/Users/Shared` — that rule already holds
today." Verified: `/private/tmp` currently holds many
world-readable agent logs and scripts from prior tasks
(contents not inspected). The moment the sandbox
exists, all of that is readable by it. Fix: step 0
inventories `/private/tmp` and `/Users/Shared`
(including the world-writable `SC Info` dir), leader
cleans or chmods prior artefacts before the pilot,
and dispatch rules stop writing task logs to shared
tmp. The KNOWN-OPEN label stays; the "already holds"
claim goes.

### F6 MEDIUM — Execution steps underspecified where it matters

- Step 2: password creation must never pass through
  argv (`sysadminctl -password <value>` is visible in
  `ps` and history); specify interactive entry by Ben.
  Verify list misses: FileVault/secure-token status,
  membership in `com.apple.access_screensharing`,
  `access_ftp`, `access_remote_ae`, login-window
  visibility.
- Steps 5-6: installing keys/config into a 700
  sandbox home from Ben's account needs sudo; the
  steps carry no [sudo] marker and no mechanism.
- Step 4: macOS sshd reload mechanism unnamed; Match
  block placement relative to the `Include` at
  `sshd_config` line 19 and `100-macos.conf` must be
  pinned (Match in an included file affects what
  follows it).
- Step 1 verify: misses OrbStack bind mounts under
  `~/Code` (aeroponics mosquitto config/passwd are
  mounted into containers), MySQL, and adb. Home 700
  is probably safe because the OrbStack helper runs
  as Ben, but "probably" is what step 1 exists to
  replace with a check.
- Step 8: planting a fake `.env` canary inside a real
  other project risks the canary being committed or
  loaded; use a scratch project tree instead.
- Teardown: pf persistence artefacts, root-owned
  authorized_keys file (F4), VM `known_hosts` entry,
  killing sandbox processes and its crontab/at/
  LaunchAgent state, and whether `sysadminctl
  -deleteUser` removes the home, are unnamed.

### F7 MEDIUM — Secret injection smuggled as decided

Plan section 7 allows leader-injected runtime secrets
as environment values. That contradicts spec section
4.9 (secrets injected at deploy by a separate process;
the agent never sees them), env values are readable by
every same-uid child and leak into transcripts, and
it appears in no D-item. Remove it from S1 or make it
an explicit Ben decision with default none.

## Minor findings

- M1: Metadata leaks unmentioned, all minor, label
  KNOWN-OPEN: system TCC database and `System.keychain`
  and `install.log` are world-readable; Ben's
  `/var/folders` per-user parent is traversable (the
  `T/` and `C/` subdirs are 700, so names only);
  `ps` argument leak is named, but `log show`,
  `mdfind` (Spotlight index), and `pbpaste` have no
  test. Add canary tests for `mdfind` and `pbpaste`;
  Spotlight and pasteboard are the two that could
  surprise.
- M2: Test-plan criteria fixes: `sudo -n true` pass
  wording should require "not in sudoers" semantics,
  not just failure; the hardlink test fails at home
  traversal and proves nothing about hardlinks — move
  it to a world-readable target or drop it; add IPv6
  `::1` localhost lines and a tailnet-peer probe.
- M3: `umask 077` "in dispatch" needs a concrete
  dispatch wrapper (non-login SSH shells may skip rc
  files the agent also controls); pin `env -i`, PATH,
  TMPDIR, umask in the leader-side command shape.
  Positive controls should run through that exact
  shape, including the no-pty restriction.
- M4: Persistence audit misses `at` jobs and
  `launchctl` user-domain agents; sandbox
  LaunchAgents only fire on GUI login, which the
  sealed password prevents — say so, it strengthens
  D8.
- M5: Decision-list gaps for Ben: disk quota (26 GiB
  free; sandbox can fill the disk, quotas are named
  open in section 1 but no D-item owns the choice),
  standing account between tasks vs recreate-per-task
  (persistence window), no-passphrase VM key (decided
  in section 5, not in D2's consequence), login-window
  visibility. Defaults are otherwise safe if Ben says
  "continue", except D7 (ambiguous recommendation)
  and D4 (F2).
- M6: D2 and D3 overlap (dispatch vs SSH shape);
  merging them shortens Ben's list without losing a
  choice.

## Confirmed blocked by design (spot-verified)

- Ben `~/.ssh` and `~/Library` are 700 behind a home
  that becomes 700 before the account exists; Keychain
  file itself is 644, so traversal is the wall and the
  design correctly treats it as load-bearing.
- OrbStack sockets under `~/.orbstack/run` (700/700);
  no docker socket reachable by another uid.
- Homebrew and `/Applications` are admin-group
  writable; a non-admin sandbox can execute, not write.
  Bounded scan found no world-writable files under
  `/opt/homebrew/bin` or `/Applications` (depth 2).
- `/Library/LaunchDaemons`, `/Library/LaunchAgents`,
  `/etc/sudoers.d` root-owned 755; sandbox persistence
  is confined to its own uid, as claimed.
- `com.apple.access_ssh` exists, nests only `admin`
  (gid 80); SSH source seen by the Mac is the VM
  Tailscale address, so a `from=` restriction is
  workable. No AllowUsers/DenyUsers today; the Match
  block is additive.
- No Time Machine destination configured; FileVault
  on, SIP enabled. Cross-uid process injection is
  blocked by SIP/hardened runtime; same-uid is
  inherent and confined.
- Push/deploy fail-closed claim holds: no credential
  anywhere in the sandbox design, remotes removed,
  agent forwarding off, `SSH_AUTH_SOCK` unset.

## Known-open, honestly labelled

Egress and slice exfiltration (S4), localhost and
shared-dir surfaces without D7, `ps` visibility,
resource exhaustion, in-sandbox persistence, kernel
exploits. Labelling is correct; F3 is about the
inventory, not the honesty.

## Gates re-run (read-only, exact CI commands)

- Instruction budget: PASS (H1 1757/1800, catalog
  5907/6000, status 813/4000, descriptions 7).
- CR-001 schema: PASS (1 running row).
- Markdown lint, changed files, pinned
  markdownlint-cli2 0.20.0: 0 errors, 5 files.
- No execution: one human user, perms unchanged,
  untracked `docs/handoffs/` untouched.
