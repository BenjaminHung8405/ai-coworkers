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

## Re-review — fix round 947681b (2026-12-13 09:44 +07)

Scope: diff `6932402..947681b` only (plan, ADR-0014,
checkpoint). Design review only; read-only Mac checks;
nothing executed, no permission/user/sshd/pf change.

### Re-review verdict

**FAIL — must-fix, narrow (3 items).** The fix round
closes the substance of F1-F7 and M1-M6 as claimed,
and the decision defaults are the safe side. But three
closure claims do not hold as written (R1-R3 below),
two of them in the exact mechanisms F3/F4/M3 were
about. One short text fix round, then re-review of
that diff. No execution on the current text; the
decision list should not go to Ben until R1-R3 are in,
because D2 and D7a consequences would be misstated.

### Closure verification (text, not claims)

- F1 CLOSED in substance: leader-local verification
  non-executing only (plan:416-428, ADR decision 4);
  gates in sandbox/CI (plan:378-381, 429-431);
  hostile import: list-heads exactly one ref
  (plan:389-391), quarantine bare repo + `git fsck`
  (392-394), symlink/gitlink/`.gitmodules`/
  `.gitattributes`/exec-bit review-or-reject
  (395-406), `git apply --check` (407-408), hooks
  neutralized + filter-driver check at checkout
  (409-415). Residual: R3, minor m1.
- F2 CLOSED: slice archive + fresh init is the
  default, history excluded by construction
  (plan:320-338); whole-repo exception is pinned
  single-ref bundle, `list-heads` = one ref at pinned
  sha, `bundle verify`, full-history gitleaks, abort
  on deleted secret (339-358); spec 4.9 conflict
  surfaced in D4 with supersession recorded if Ben
  chooses otherwise (plan:839-854, ADR alternatives).
- F3 CLOSED in substance: full listener inventory
  incl. adb phone control (plan:40-52); D7 split
  D7a pf / D7b sandbox-exec, never bundled
  (plan:870-889, section 8); pf ranges 127/8 + `::1`,
  RFC1918, link-local v4/v6, CGNAT 100.64/10, DNS
  friction stop, anchor load own-anchor-only, never
  flush all, OrbStack check, reboot-persistence
  verify-or-stop, no silent root daemon
  (plan:536-598); bind/listen test + KNOWN-OPEN if pf
  user matching cannot block (plan:548-556, section
  10). Residual: R2, minors m3-m4.
- F4 CLOSED in substance: root-owned
  `/etc/ssh/authorized_keys/museagent`,
  `restrict,from=` (plan:259-276), no silent fallback
  (267-268), tamper test both directions (section
  10), baseline config labelled convenience not
  boundary (plan:150-159, step 6). Residual: R1,
  minor m5.
- F5 CLOSED: false claim withdrawn (plan:29-32,
  210-227); step 0 inventories and cleans/chmods
  `/private/tmp` + `/Users/Shared` incl. `SC Info`
  before the account exists (section 9 step 0,
  order note plan:660-664); dispatch TMPDIR inside
  task dir (plan:287-291).
- F6 CLOSED: password interactive only, never argv,
  stop if tool is argv-only (plan:96-105, step 2);
  FileVault/secure-token/access-group/login-window
  verifies (106-120, step 2); [sudo] markers +
  mechanisms steps 5-6 (`sudo install`, `sudo -u`
  provisioning, never sandbox SSH/rc); sshd Match at
  end of `sshd_config` after the line-19 Include,
  `sshd -t` + `sshd -T -C`, new-connection verify,
  stop rather than improvise reload (step 4); step 1
  OrbStack bind mounts/MySQL/adb checks; scratch-tree
  canaries (step 8, section 10); teardown complete:
  processes/cron/at/launchd, access_ssh, Match block,
  root-owned key file, pf anchor + persistence, VM
  key + known_hosts, `deleteUser` home semantics
  verified (plan:600-640). Residual: minor m6.
- F7 CLOSED: secret injection removed, D12 default
  none, spec 4.9 cited, alternative labelled explicit
  spec exception (plan:499-509, 932-941; ADR
  decision 5). No residual env-secret text found.
- M1 CLOSED: metadata KNOWN-OPEN (plan:229-237) +
  `mdfind`/`pbpaste`/`log show` canaries (section 10).
- M2 CLOSED: sudo PASS requires not-in-sudoers
  semantics + `sudo -l -U` (section 10); hardlink
  target world-readable canary, result recorded
  verbatim; `::1`, LAN, tailnet probes present.
  Residual: R2 (no IPv6 ULA/tailnet probe).
- M3 PARTIAL: wrapper pinned `env -i`, PATH, TMPDIR,
  umask, `ssh -T`, positive controls through exact
  shape (plan:278-305, section 10) — but R1: the
  wrapper does not actually avoid agent rc files.
- M4 CLOSED: `at`/`launchctl` user-domain audit
  (plan:141-149, 433-440, section 10); LaunchAgents
  inert without GUI login stated.
- M5 CLOSED: D10 standing-vs-recreate + retention,
  D11 disk quota with procedural floor / APFS
  alternative, D2 no-passphrase consequence, D8
  login-window (plan:822-941).
- M6 CLOSED: D2/D3 merged, numbering otherwise
  stable, ADR status line matches.
- Decisions D1, D2, D4, D5, D6, D7a, D7b, D8-D12:
  defaults genuinely safe on Ben "continue" (slice,
  pf on, sandbox-exec defer-labelled, no push, no
  secrets, standing account audited, disk floor),
  except D2/D7a consequence text inherits R1/R2.
- Steps ordered and reversible: step 0/1 before
  account creation, 7a/7b split, scratch tests (8)
  before pilot (9), per-step rollback, full teardown.
  Nothing smuggled: diff touches only plan, ADR,
  checkpoint; no new credential, route, or daemon.

### Must-fix (re-review)

- R1 HIGH-ish (F4/M3 residual): the dispatch wrapper
  still executes agent rc. Account shell is
  `/bin/zsh` (plan:90) and the wrapper runs
  `/bin/zsh -c` (plan:291); zsh reads
  `$ZDOTDIR/.zshenv` on every invocation unless `-f`,
  and sshd itself runs the command through the user's
  zsh, which reads `~/.zshenv` before `env -i` even
  starts. `restrict` disables `~/.ssh/rc`, not shell
  rc. So a planted `.zshenv` (functions shadowing
  `id`, `rm`, `crontab`, `atq`, `launchctl`) intercepts
  the identity check (plan:296-300), cleanup deletion
  and persistence audit (plan:433-440) — contradicting
  "the design routes none" (plan:155-159). Confined
  to the sandbox uid, so no Ben escalation, but
  leader verification/audit integrity is the claim
  being made. Fix: account shell `/bin/sh` (or
  `/bin/bash` with inner `--noprofile --norc`), wrapper
  inner shell likewise rc-free; add a section 10 test:
  planted `.zshenv`/rc shim does not affect identity
  check or audit output.
- R2 MEDIUM (F3 residual): pf ranges (plan:538-545)
  omit IPv6 unique-local `fc00::/7`. Tailscale IPv6
  addresses live in `fd7a::/48` (inside ULA) and LAN
  IPv6 is commonly ULA, so "must not reach tailnet
  peers, including the leader VM" is false over IPv6
  as written; section 10 probes only `::1` + IPv4
  LAN/tailnet. Fix: add `fc00::/7` to the deny set
  and a tailnet-IPv6/ULA probe line; state the D7a
  consequence accordingly.
- R3 MEDIUM (F1/F2 residual, default path): slice
  return integration is undefined. The default slice
  repo is fresh-init (plan:331-338), so returned
  commits have a synthetic parent absent from Ben's
  clone; plan:409-415 then says fetch the inspected
  commits into Ben's clone and check out, which for
  the default path means an unrelated-history checkout,
  not integration onto the pinned sha. The patch route
  is mentioned (plan:407-408) but `git apply --check`
  "in quarantine" is specified against a bare repo
  (392), where apply has no work tree. Fix: pin the
  slice return as format-patch or cherry-pick onto
  the pinned sha, `apply --check` in a non-bare
  quarantine worktree at that sha; bundle-into-clone
  only for the whole-repo exception (shared history).

### Minors (fix in same round, non-blocking alone)

- m1: quarantine diff review should pin
  `--no-ext-diff --no-textconv` and an empty/fresh
  quarantine git config, so no diff driver can
  execute during "non-executing" inspection.
- m2: history scan names gitleaks; state tool absent
  = abort provisioning, never skip the scan. Same
  for slice archive transfer mechanism into the 700
  home (scp as sandbox vs leader provisioning).
- m3: pf persistence: specify `load anchor
  "museagent" from "/etc/pf.anchors/museagent"` in
  `pf.conf` (a bare anchor line does not reload rules
  at reboot); the verify-or-stop condition stays.
- m4: D7a consequence should name that denying
  loopback also breaks sandbox-local dev servers /
  test listeners on 127.0.0.1, not only Ben's
  services; positive controls should include one
  executing-gate run under D7a.
- m5: step 5 `sudo install` needs the parent dir
  created root-owned first; step 4 should pin the
  exact Match directives (e.g. `AuthenticationMethods
  publickey`, forwarding/tunnel off), not only the
  `sshd -T` outcome.
- m6: login-window hiding mechanism is deferred to
  execution (plan:117-120); add stop-and-return if
  the account cannot be hidden, matching the
  password/FileVault pattern.

### Gates re-run (read-only, PATH /opt/homebrew/bin)

- Instruction budget: PASS (H1 1757/1800, catalog
  5907/6000, status 813/4000, descriptions 7).
- CR-001 schema: PASS (1 running row).
- Markdown lint, changed files + this report, pinned
  markdownlint-cli2 0.20.0: 0 errors, 4 files.
- No execution confirmed 2026-12-13 09:44 +07: one
  human user (uid 501), `museagent` does not exist,
  home `drwxr-x---+`, `~/Code` `drwxr-xr-x`,
  `/etc/ssh/authorized_keys` and
  `/etc/pf.anchors/museagent` absent, no `museagent`
  in `sshd_config`/`pf.conf`. Untracked
  `docs/handoffs/` untouched.

## Re-review 2 — fix round 7728422 (2026-12-13 09:50 +07)

Scope: diff `9f04917..7728422` only (plan, ADR-0014,
checkpoint), against R1-R3 and minors m1-m6 plus new
contradictions. Design review only; read-only Mac
checks; nothing executed, no user/permission/sshd/pf
change.

### Re-review 2 verdict

**PASS with minors (non-blocking).** R1-R3 and m1-m6
are closed in the text, not only in the commit
message; D2/D7a/D8 consequences now match the
mechanisms. The decision list may go to Ben. The two
minors below are wording/test-line gaps to fix
opportunistically or at execution; neither reopens a
boundary claim. Execution still requires Ben's
decision answers.

### Closure verification, re-review 2 (text)

- R1 CLOSED: account shell `/bin/sh`, never zsh
  (plan:92, 119-134; step 2 verifies `UserShell`);
  inner wrapper `/bin/sh -c` under
  `/usr/bin/env -i` with fixed system PATH
  (plan:316-337); `restrict` blocks `environment=`,
  step 4 verifies no `AcceptEnv` reopens `ENV`
  injection into the outer shell (plan:127-129,
  327-329, step 4); leader identity/cleanup/audit
  commands absolute-pathed (`/usr/bin/id`,
  `/bin/rm`, `/usr/bin/crontab`, `/usr/bin/atq`,
  `/bin/launchctl`, plan:345-356, 576-585; all five
  paths verified present on the Mac, `/bin/sh` in
  `/etc/shells`); false "routes none" claim
  corrected explicitly (plan:179-192); planted-shim
  adversarial test plants `.zshenv`/`.zprofile`/
  `.bashrc`/`.profile` functions plus `~/bin` shims
  and requires true identity/audit output, real
  deletion, and no shim marker (plan:870-880);
  D2 consequence updated (plan:1038-1050), ADR
  decisions 1/3 and rejected-alternative entry
  match.
- R2 CLOSED: pf deny set adds IPv6 unique-local
  `fc00::/7` covering Tailscale `fd7a::/48` and LAN
  ULA, tailnet unreachable over IPv4 and IPv6
  (plan:686-695); probes for tailnet IPv6 and LAN
  ULA, with synthetic `fd00::/8` fallback if no LAN
  ULA exists (plan:977-983); step 7a/8 verifies and
  D7a consequence updated (plan:1086-1102); ADR
  decision 6/7 match.
- R3 CLOSED: slice return pinned as
  `git format-patch --binary --stdout
  <synthetic-base-sha>..HEAD` against the synthetic
  base recorded at provisioning, linear/no-empty
  history or reject, patch paths outside the slice
  rejected via `git apply --numstat`, synthetic
  commits never fetched into Ben's clone
  (plan:464-489); bundle return only for the
  whole-repo exception with exactly one ref
  (plan:490-496); quarantine is a non-bare worktree
  at the pinned sha, `git apply --check` there,
  then `git -c core.hooksPath=<empty-dir> am`
  hooks-neutralized, parent chain starts at the
  pinned sha (plan:497-519, 534-545); only
  quarantine-applied commits fetched into Ben's
  clone, checkout hooks-neutralized with filter
  check (plan:546-555). ADR decision 4 matches.
- m1 CLOSED: quarantine config empty/fresh
  (`GIT_CONFIG_NOSYSTEM=1`, empty
  `GIT_CONFIG_GLOBAL`, repo config hooksPath +
  recorded leader identity only, no filter/diff/
  merge drivers, aliases, credential helper,
  fsmonitor) and inspection diffs
  `--no-ext-diff --no-textconv` (plan:504-516,
  520-522). Residual wording minor n1 below.
- m2 CLOSED: gitleaks absent/unavailable aborts
  slice provisioning, whole-repo history scan, and
  return import, never skips, no substitute claimed
  (plan:410-415, 431-434, 522-524, 625-627; step 0
  records presence up front); transfer pinned `scp`
  as sandbox over dispatch SSH with SHA-256
  recorded before and verified in-sandbox via
  `/usr/bin/shasum -a 256` before unpack, mismatch
  aborts; same route for bundle and return patch
  (plan:391-406, 433-440, 482-483).
- m3 CLOSED: both `anchor "museagent"` and
  `load anchor "museagent" from
  "/etc/pf.anchors/museagent"` in `pf.conf`,
  evaluation point before `com.apple/*`, parse-check
  and own-anchor load, never flush all; teardown
  removes both lines (plan:723-745, section 8
  teardown step 4, step 7a, D7a).
- m4 CLOSED: loopback deny breaking sandbox-local
  dev servers/test listeners named with
  unix-socket/in-process workarounds and
  D7a-incompatible return-to-Ben, no silent hole
  (plan:703-714); executing-gate positive control
  under D7a in section 10, step 7a verify, step 8,
  D7a consequence, ADR decisions 6/7.
- m5 CLOSED: parent dir created first root-owned
  (`sudo install -d -o root -g wheel -m 755
  /etc/ssh/authorized_keys`) in section 5 and
  step 5, step 0 records prior existence, teardown
  removes it only if S1 created it and it is empty;
  exact Match directives pinned in step 4
  (`AuthenticationMethods publickey`, pubkey-only,
  password/kbd-interactive off, root-owned
  `AuthorizedKeysFile`, TCP/stream-local/agent/X11
  forwarding, tunnel, TTY, user-rc, gateway ports
  all off, no added `AcceptEnv`), verified via
  `sshd -t` + `sshd -T -C` + new connection.
- m6 CLOSED: login-window hide failure is
  stop-and-return-to-Ben in section 2, step 2
  verify, D8, and ADR decision 1 — never a silently
  visible account.
- No new contradiction found: no remaining zsh
  account/wrapper shell, bare-quarantine, or
  slice-bundle text outside explicit
  rejected/corrected-claim context; diff touches
  only plan, ADR, checkpoint; defaults remain the
  safe side on Ben "continue".

### Minors (non-blocking)

- n1: plan:515 writes inspection commands as
  `git --no-pager ... --no-ext-diff --no-textconv`;
  the diff flags belong after the `diff`/`log`
  subcommand, not as git globals. Literal use fails
  closed (unknown option), so no boundary risk;
  fix wording when next touched.
- n2: planted-shim test (plan:870-880) names the
  `launchctl` audit in its comment but its command
  lines run only `id`/`crontab`/`atq`/`rm`; add the
  `/bin/launchctl` audit line at execution so every
  absolute-pathed leader command is shim-proven.

### Gates re-run, re-review 2 (PATH /opt/homebrew/bin)

- Instruction budget: PASS (H1 1757/1800, catalog
  5907/6000, status 813/4000, descriptions 7).
- CR-001 schema: PASS (1 running row).
- Markdown lint, changed files + this report, pinned
  markdownlint-cli2 0.20.0: 0 errors, 4 files
  (re-run after this append before commit).
- No execution confirmed 2026-12-13 09:50 +07: one
  human user (uid 501), `museagent` does not exist,
  home `drwxr-x---+`, `~/Code` `drwxr-xr-x`,
  `/etc/ssh/authorized_keys` and
  `/etc/pf.anchors/museagent` absent, no `museagent`
  in `sshd_config`/`pf.conf`. Untracked
  `docs/handoffs/` untouched.
