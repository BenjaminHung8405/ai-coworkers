# Plan — S1 separate agent user / sandbox on Ben's Mac

- Date: 2026-12-13
- Author: Architect (SEC-S1-DESIGN)
- Status: DESIGN ONLY. Nothing in this plan is executed
  until Ben answers the decision list in section 11.
  Ben approved S1 scope 2026-12-13 09:28 +07
  ("Phê duyệt S1, thi hành"); execution still waits for
  the decisions below, per spec section 10 Q12 per-step
  gating.
- Frozen spec: `docs/tasks/discovery-rebuild.md` section
  4.9 (pain 15) + section 10 Q12. Decision record:
  `docs/decisions/ADR-0014-agent-sandbox-account.md`
  (Proposed).
- Brief: `docs/tasks/sec-s1-design.md`. Current-state
  evidence there was re-verified read-only 2026-12-13:
  one human user `benjaminhung8405` uid 501, admin;
  home `drwxr-x---+` benjaminhung8405:staff (staff r-x,
  plus an `everyone deny delete` ACL); `~/Code`
  `drwxr-xr-x`; only uid >= 500 is Ben;
  `com.apple.access_ssh` exists with the admin group
  nested in it; `/Users/Shared` and `/private/tmp` are
  `drwxrwxrwt`; Homebrew `/opt/homebrew/bin` is
  `drwxrwxr-x` group admin; OrbStack sockets under
  `~/.orbstack/run/` in a `drwx------` dir; localhost
  listeners include n8n (127.0.0.1:5678, via OrbStack),
  doan_cnw php (127.0.0.1:8081), MySQL (127.0.0.1:3306);
  `sandbox-exec` man page says DEPRECATED;
  `/etc/ssh/sshd_config` includes
  `/etc/ssh/sshd_config.d/*` at line 19, no
  AllowUsers/DenyUsers anywhere.
- Out of scope, explicitly: S2 per-repo tokens, S3
  provider-tier policy, S4 egress/audit. Fuel
  off-limits, vm06 out of scope, newsBot daily pipeline
  and doan_cnw must not break.

## 1. Threat model slice for S1

Honesty principle (spec section 4.9): a prompt saying
"do not disclose" is not a barrier. Every control below
is judged by whether it still holds when the model is
compromised, confused, or maliciously instructed. S1
mechanizes exactly one boundary: **the Coder process
runs as a different macOS user than Ben, and only the
current project/slice is inside that user's reach.**
Anything not implied by uid separation + filesystem
permissions is not claimed.

| Spec actor | S1 effect | Left open |
| --- | --- | --- |
| 1 Provider / insiders / retention | None. The slice still goes to the cloud model in plaintext. | S3 tier policy; D3 local-model threshold. |
| 2 Attacker seizes account / token | Partial. The agent's SSH key (section 5) reaches only the sandbox uid; stealing it no longer yields Ben's home, Keychain adjacency, browser profiles, or every project. Ben's own account/session seizure is untouched. | S2 per-repo tokens; MFA/passkeys on Ben's accounts. |
| 3 Prompt injection | Partial, main win. An injected instruction running as the sandbox uid cannot read `~/.ssh`, Keychain, browser profiles, or other projects, cannot push (no credential), cannot deploy (no credential/route). It CAN still read and exfiltrate the slice it was given, because network egress is open in S1. | S4 egress allowlist + audit; injection in the slice itself. |
| 4 Malicious skill / MCP / dependency | Partial. Install scripts and test runs execute as the sandbox uid: no Ben files, no stored credentials to steal. They can still use the network, burn CPU/disk, and attack localhost services. | Vet-on-pull (existing), S4 egress, container/VM for untrusted code (section 4). |
| 5 Agent self-leaking by error | Partial. Cross-project context leakage becomes a permission error, not a discipline failure. Secrets can still be committed from inside the slice; the existing CI secret scan remains the control. | S4 audit/bulk-read alert; secret scan stays. |

What S1 does not do, stated plainly: no egress control,
no provider control, no per-repo token, no audit log or
bulk-read alert, no protection for data inside the
slice, no protection against a macOS kernel/local
privilege-escalation exploit, no resource quotas.
Those are S2-S4 or later, each needing Ben's separate
approval (Q12).

## 2. Account design

One new **standard (non-admin) user**, recommended
short name `museagent` (decision D1), home
`/Users/museagent`, shell `/bin/zsh`, uid assigned by
the system (next free >= 502). Properties:

- Not in `admin`, no sudoers entry. `sudo -l -U
  museagent` must show no rights; a sudo attempt is an
  adversarial test (section 10), not a warning.
- Password: long random value generated at creation,
  recorded only in Ben's password manager, never used
  for SSH (key-only, section 5) and never typed by any
  agent. No GUI login is part of the flow; the account
  is not enabled for FileVault preboot unlock.
- Primary group: keep the macOS default `staff` for
  compatibility, and close the staff hole at Ben's home
  (section 3) instead of fighting group defaults.
  Removing the sandbox user from `staff` (custom
  primary group) is evaluated in section 3 and not
  recommended as the primary control.
- Home `drwx------` (700), owned by the sandbox user.
  Dispatch sets `umask 077` so files the agent creates
  are not world-readable by default.
- Own TCC database with no grants: Ben's Full Disk
  Access / Files-and-Folders grants do not transfer to
  another uid. The sandbox user gets no TCC grant in
  S1; if a toolchain later demands one, that is a new
  decision, not a fix applied silently.
- Own login Keychain: nothing is ever stored in it
  (section 7). SSH key login does not unlock it. A
  compromised sandbox process can read its own keychain
  if it is ever unlocked — which is why it stays empty.
- LaunchAgents: the sandbox user's own
  `~/Library/LaunchAgents` is writable by the agent, so
  persistence *inside the sandbox uid* is possible
  (also shell rc files, crontab). S1 confines
  persistence to the sandbox; it does not prevent it.
  Mitigation is procedural: cleanup audits those paths
  (section 6) and teardown deletes the account
  (section 8). Writing to `/Library/LaunchDaemons`,
  `/etc/sudoers.d`, or Ben's LaunchAgents must fail —
  tested.

## 3. The staff-group home-traversal hole

Today Ben's home is `drwxr-x---` group `staff`, and
`~/Code` is `drwxr-xr-x`. A default new standard user
is in `staff`, so without a change the sandbox user
could traverse Ben's home and read every project,
`~/.config`, `~/.gitconfig`, and anything else not
behind a 700 directory. `~/.ssh` and `~/Library` are
already 700, so Keychain/browser/SSH keys are behind a
second wall — but project source and config are not.
This hole must be closed **before** the sandbox account
is created, so there is no window where the account
exists and the hole is open.

Options:

| Option | Mechanism | Side effects on Ben's flow | Verdict |
| --- | --- | --- | --- |
| A. Tighten Ben's home | `chmod 700 /Users/benjaminhung8405`, and `chmod 700 ~/Code` as defence in depth | Anything running as a *different* user that reads Ben's home breaks. Known services (doan_cnw, n8n/OrbStack, newsBot render, browser updaters) run as Ben and are unaffected. File Sharing / SMB access to the home folder for other users stops working; there are no other human users. System daemons running as other uids (e.g. Spotlight indexing) may lose home access; Time Machine runs as root and is unaffected. | **Recommended.** Simplest, standard macOS privacy posture, one command, trivially reversible. |
| B. ACL deny for the sandbox user | `chmod +a "user:museagent deny read,execute,search,file_inherit,directory_inherit" ~` | Preserves staff access for a hypothetical future human user. But ACL evaluation order, inheritance gaps, and permission-repair tools can silently weaken it; it protects against one named uid only, leaving the hole open for any other future standard user. | Optional defence in depth on top of A, never the primary control. If added, the adversarial test must prove the deny actually bites. |
| C. Remove sandbox from `staff` | Custom primary group for the sandbox user via `dscl`, no `staff` membership | Leaves Ben's home staff-readable for every other future account; some installers/toolchains assume `staff`; group ownership inside the sandbox home becomes nonstandard; a future macOS update or account repair may re-add `staff` silently. Also does nothing about `~/Code` being world-readable if traversal ever opens another way. | Rejected as primary control. Fragile and leaves the root cause in place. |

Recommendation: A (home 700 + Code 700), optionally
plus B. Ben accepts or rejects the tightening as
decision D5; S1 does not proceed on ACL-only.

## 4. Filesystem isolation options compared

| Option | Blocks | Does NOT block | Cost / risk |
| --- | --- | --- | --- |
| 1. Separate standard user + permissions (recommended S1 core) | Reading/writing Ben's home (after section 3), `~/.ssh`, Keychain, browser profiles, other projects, OrbStack sockets under Ben's 700 dir, TCC-protected dirs of Ben, sudo, writing `/Applications` or Homebrew (admin-group writable, sandbox not admin; execute still works) | World-readable paths anywhere (`/Users/Shared`, `/private/tmp` contents, world-readable files outside Ben's home), localhost services (n8n/doan_cnw/MySQL/OrbStack ports — uid is not checked by a TCP listener), process listing of Ben's processes (`ps aux` shows other users; arguments can leak), network egress, resource exhaustion (CPU/disk fill), persistence inside sandbox uid, kernel exploits | One account + permission change. Toolchains run natively; node/git/compilers work as today. |
| 2. `sandbox-exec` (Seatbelt) profiles, layered on option 1 | In principle: named paths even if world-readable (e.g. deny `/Users/Shared`, deny Ben's home), network destinations, mach services — per process tree, children inherit | Anything the profile author forgot; SBPL is undocumented and the tool is DEPRECATED (verified in its man page 2026-12-13), so profiles can break or change behaviour across macOS updates without notice. A wrong profile that still lets the build run is false confidence. Complex toolchains (node, git, compilers, package managers) need broad allowances that erode the profile. | Profile authoring + breakage debugging per toolchain. Candidate S1 hardening layer (decision D7), not the sole boundary. |
| 3. Container / OrbStack VM | Filesystem outside mounted shares; process space; can run with no network | Ben's OrbStack instance runs as Ben: its docker socket is effectively Ben-equivalent (mount any path into a container). Giving the sandbox user that socket defeats S1 entirely — it must stay unreachable (it is, behind Ben's 700 home). A *separate* OrbStack under the sandbox uid still shares the host network namespace view of localhost services unless carefully configured, and adds per-user licensing/ops weight. Mounted slice data can still be exfiltrated if network is on. | Heavy for a solo operator; file-sharing performance; two container stacks to maintain. Revisit for untrusted-dependency execution. |
| 4. Full VM (macOS or Linux guest) | Strongest: separate kernel, no host filesystem except explicit shares, snapshot/rollback, network can be NAT/firewalled per guest | Slice data inside the guest can still leave if guest network is on; host localhost services may still be reachable via the virtual network gateway unless firewalled; macOS guest limits (licensing, no nested hardware features) and toolchain duplication | RAM/disk, image maintenance, sync friction on every task. Revisit trigger: D2/D3-classified project or routine untrusted-code execution. |

S1 = option 1, with option 2 as an explicit Ben
decision (D7) for the known-open surfaces option 1
cannot close (`/tmp`, `/Users/Shared`, localhost).
Options 3-4 are rejected for S1 and recorded in
ADR-0014 with revisit triggers.

Residual surfaces under option 1, named so QA does not
have to rediscover them: `/private/tmp` and
`/Users/Shared` are world-writable with the sticky bit
(others' files cannot be deleted, but world-readable
files there can be read, and predictable-path planting
/ symlink tricks against Ben's tools are possible if
Ben's flow uses fixed names there); localhost TCP
services accept connections from any local uid;
`ps` exposes Ben's process list and arguments;
Homebrew binaries are executable (not writable) by the
sandbox user; `/Applications` is executable, not
writable. Ben's flow must never place secrets in
`/tmp` or `/Users/Shared` — that rule already holds
today and S1 makes it load-bearing.

## 5. Dispatch mechanism

How a Coder subagent session ends up running as the
sandbox user:

| Option | Mechanism | Credential exposure | Verdict |
| --- | --- | --- | --- |
| A. Direct SSH as sandbox user | Dedicated keypair generated on the leader VM; public key in sandbox `~/.ssh/authorized_keys` with restrictions (`from=` the VM's Tailscale address, `no-agent-forwarding,no-port-forwarding,no-X11-forwarding,no-pty`); sandbox user added to `com.apple.access_ssh` (required: that group exists and currently nests only `admin`); optional sshd `Match User museagent` block forcing publickey-only, no forwarding/tunnel | The leader VM holds one extra private key whose blast radius is the sandbox uid only. The Coder subagent never holds Ben's key and never gets a Ben shell. If the VM is compromised, the attacker gets the sandbox, not Ben — that is the point of S1. Key file 600 on the VM; no passphrase (unattended dispatch), which is acceptable only because the blast radius is the sandbox. | **Recommended.** |
| B. `sudo -u museagent` from a Ben SSH session | Leader SSHes as Ben, then drops to sandbox uid; sudoers rule `benjaminhung8405 ALL=(museagent) NOPASSWD: ALL` | The Coder subagent itself would hold Ben's SSH key and a Ben shell before the drop — the boundary would rest on the agent choosing to sudo down, i.e. prompt-only, violating the honesty principle. Only safe when the trusted leader constructs the whole command and the agent never touches the Ben session, which is not how Coder dispatch works. | Rejected for Coder dispatch. Acceptable for leader-run provisioning/cleanup commands, where the leader is the trusted actor. |
| C. Root LaunchDaemon broker | A privileged helper accepts task requests and spawns sandbox processes | New root-running code written by us is a larger attack surface than the problem it solves at S1 scale. | Rejected. Revisit only if dispatch volume makes SSH untenable. |

Identity verification by the leader, every dispatch:
first command in the session is `id -un; id -u; id -Gn`
and the leader checks user = sandbox name, uid != 501,
groups contain neither `admin` nor `wheel`, before
sending task content. Host key is pinned in the VM's
known_hosts at provisioning (fingerprint recorded in
the execution log and compared out of band once).
`SSH_AUTH_SOCK` is unset in sandbox sessions and agent
forwarding is disabled in authorized_keys, so Ben's
agent-held keys are never reachable from the sandbox.

Whether sshd itself is edited (Match block) or S1
relies on authorized_keys restrictions + the
`com.apple.access_ssh` group alone is decision D3.
Recommendation: authorized_keys restrictions first,
sshd Match block in the same execution if Ben accepts
touching sshd config with the keep-one-session-open
procedure in section 9; the Match block is the only
place password authentication can be disabled for the
sandbox user specifically.

## 6. Slice provisioning per task

Goal: only the current project/slice is visible, the
agent writes only its own tree, results return to the
leader for verification, and nothing the agent plants
can later execute as Ben.

Recommended flow:

1. **Provision (leader, trusted).** Leader pins the
   base commit. Default scope (decision D4): a fresh
   independent clone of the repo at that commit inside
   the sandbox home, `~/work/<task-id>/<repo>`, owned
   by the sandbox user. Transfer path that needs no
   credential in the sandbox: leader creates a git
   bundle from Ben's clone and copies it in over the
   sandbox SSH connection (`scp`), sandbox clones from
   the bundle locally. A bundle/clone carries tracked
   files only — untracked `.env` files are not copied.
   Before bundling, leader scans the tracked tree
   (gitleaks) and checks for tracked secret-shaped
   files; a tracked secret aborts provisioning and
   escalates to Ben, it is not silently removed.
   For a repo Ben classifies D2/D3 or one with secrets
   in tree, scope narrows to a slice archive
   (`git archive <commit> -- <paths>`) plus base-commit
   metadata; the leader applies the returned patch.
2. **Neutralize repo-carried execution.** In the
   sandbox clone: remotes removed (or URL verified
   credential-free), `core.hooksPath` pointed at an
   empty dir so repo hooks do not run as the sandbox
   user either, credential helper set empty,
   `GIT_TERMINAL_PROMPT=0`, git identity set to an
   agent identity (not Ben's name/email), no signing
   key. Submodules are not initialized unless the brief
   names them.
3. **Work.** Coder runs only inside `~/work/<task-id>`,
   `umask 077`, `TMPDIR` inside the task dir, package
   caches (`npm_config_cache`, `CARGO_HOME`, etc.)
   inside the task dir so caches die with the task
   instead of becoming cross-project persistence.
   Trade-off: slower cold installs; accepted, or Ben
   accepts a shared cache as decision D10 with the
   persistence risk named.
4. **Return.** Sandbox commits on a task branch
   locally, exports a bundle or `format-patch` series,
   leader copies it out over sandbox SSH, imports into
   Ben's clone on the task branch, and verifies there:
   diff review, gates, secret scan. **Nothing is copied
   back as files** — no hooks, no `.git/config`, no
   editor tasks, no scripts are ever executed by Ben
   from an agent-writable tree. This is the
   anti-backdoor rule: a shared writable worktree would
   let a compromised agent plant a git hook or
   `package.json` script that runs as Ben later, which
   is a privilege-escalation path back into Ben's
   account.
5. **Push.** Leader pushes the verified branch as Ben
   under existing rules (branch protection + required
   checks remain the backstop). The sandbox user cannot
   push at all in S1 (section 7).
6. **Cleanup.** After export is verified, leader
   deletes `~/work/<task-id>` via sandbox SSH, and
   audits the sandbox home for persistence:
   `~/Library/LaunchAgents`, shell rc files, crontab,
   `~/.ssh/authorized_keys` unchanged (hash recorded at
   provisioning). Retention before cleanup is decision
   D10 (recommended: delete on task closure; keep at
   most the last task tree for debugging).

Rejected provisioning shapes:

- **ACL grant on Ben's project dir** (sandbox reads/
  writes in place, execute-only traversal ACLs on
  ancestors): agent writes directly in Ben's tree,
  `.env` in the same repo is readable, planted hooks/
  scripts execute as Ben later, ACL drift on cleanup.
  Rejected.
- **`git worktree` of Ben's clone**: the worktree's
  `.git` file points into Ben's `.git` (all branches,
  config, hooks), so the sandbox needs access to the
  whole repository metadata. Defeats slice scope.
  Rejected; independent clone is the worktree.
- **Shared dir under `/Users/Shared`**: parent is
  world-writable (name squatting / symlink pre-plant),
  and Ben executing anything from a shared tree has the
  same backdoor problem. Rejected as default; at most
  a transfer scratch for large artefacts, treated as
  untrusted, never executed from.

Whether the ai-coworkers repo itself is worked on
inside the sandbox is decision D6. Recommendation:
yes for Coder tasks (it is D1 internal, and dogfooding
S1 on the harness is the cheapest pilot), while the
leader's own board/checkpoint writes stay outside as
Ben. The sandbox clone of ai-coworkers gets the same
no-credential treatment; leader pushes.

## 7. Secret handling in S1

- No `.env`, key, token, or production data is copied
  into the sandbox, ever. Provisioning copies tracked
  files at a pinned commit only, after a secret scan.
- No stored git credentials in the sandbox: credential
  helper empty, no `gh` auth, no cloud CLI auth
  (`~/.aws`, `~/.config/gcloud` absent), no SSH keys
  for any other host in the sandbox home, agent
  forwarding off. The sandbox login Keychain stays
  empty.
- Push path: **the sandbox cannot push** — not main,
  not a branch, not to a new remote. There is no
  credential to push with; `git push` fails closed.
  Branch push from the sandbox waits for S2 per-repo
  tokens (not approved). Until then the leader pushes
  verified branches as Ben (section 6 step 5). Ben
  confirms this slower path as decision D9; the
  alternative (giving the sandbox Ben's credential so
  it can push branches) would re-create the exact
  blast radius S1 removes and is not offered.
- Deploy: no credential, no vm06 key or route, no
  cloud auth — deploy attempts fail closed. Tested.
- Secrets the slice legitimately needs at runtime
  (e.g. a test database password) are injected by the
  leader per task as environment values scoped to that
  session, never written to disk in the sandbox, and
  named in the brief. Default is none.

## 8. Network egress stance and rollback

Egress: **S1 does not control network egress.** The
sandbox user can reach the internet (package
registries, and equally any exfiltration endpoint) and
can connect to localhost services (n8n 5678, doan_cnw
8081, MySQL 3306, OrbStack ports) and LAN hosts. The
only barriers there are those services' own
authentication. Residual risk, plainly: a prompt
injection that runs as the sandbox user can exfiltrate
the slice it was given and can probe Ben's localhost
services; it cannot read Ben's files to exfiltrate
more than the slice. Closing egress is S4 (allowlist
and audit), not approved yet. One narrower option is
offered inside S1 as decision D7: `pf` rules keyed by
uid denying the sandbox user loopback/LAN destinations
while leaving internet egress open. That touches
`/etc/pf.conf` / anchors (sudo, Ben password) and must
be parse-checked (`pfctl -nf`) before loading, with
Ben's flow re-verified after; a wrong pf rule can
break Ben's networking, which is why it is a decision,
not a default. If Ben declines D7, the localhost
adversarial tests record KNOWN-OPEN, not PASS, and
the S1 claim excludes localhost.

Rollback: every execution step in section 9 is
individually reversible. Full teardown, in order:
export any unexported task work; remove the sandbox
user from `com.apple.access_ssh`; remove sshd Match
block if added (restore backed-up config, `sshd -t`,
reload); delete the sandbox account and home
(`sysadminctl -deleteUser`, admin auth); delete the
leader VM's sandbox private key; remove pf anchor if
added; optionally restore Ben's home/Code permissions
to 750/755 (only if Ben asks — 700 is the safer resting
state); verify Ben SSH, doan_cnw, n8n, newsBot inputs
unaffected. Teardown destroys unexported sandbox work
by design; that is stated to Ben before it runs.

## 9. Execution plan (after Ben's decisions)

Disruption target: zero for Ben's main flow. Steps
marked [sudo] need Ben's admin password interactively;
no agent ever receives or types that password, and it
never appears in argv or shell history.

| # | Step | Verify | Rollback | Disruption |
| --- | --- | --- | --- | --- |
| 0 | Record current state: perms/ACLs of home + Code, `dscl` user/group list, sshd config hash + backup copy, LaunchAgents list, listening ports, service health (doan_cnw, n8n) | Record file in execution log; hashes noted | n/a (read-only) | None |
| 1 | Tighten Ben home + Code to 700 (option A, D5). No sudo: Ben owns both | `ls -ld` shows 700; Ben SSH session still works; doan_cnw + n8n respond on localhost; OrbStack running; a newsBot render dry check by leader | `chmod 750 ~`, `chmod 755 ~/Code` | None expected; anything running as another user reading Ben's home would break — none known, step 0 record is the check |
| 2 | [sudo] Create standard user (D1 name), random password into Ben's password manager, no admin, no FileVault unlock, home 700 | `id museagent` (staff, not admin); `dscl` record; not in admin group; home 700 | [sudo] `sysadminctl -deleteUser` | None |
| 3 | [sudo] Add sandbox user to `com.apple.access_ssh` only | `dseditgroup -o read com.apple.access_ssh` lists the user; admin group unchanged | [sudo] remove from group | None |
| 4 | [sudo, if D3 yes] sshd `Match User` block: publickey only, no forwarding/tunnel/X11. Keep one existing Ben SSH session open throughout; edit, `sshd -t`, reload sshd | New Ben SSH session connects; config test passes; sandbox password auth refused | Restore step-0 backup, `sshd -t`, reload | Seconds; lockout risk mitigated by open session + config test before reload |
| 5 | Generate dedicated keypair on leader VM (600), install public key with `from=` + no-forwarding restrictions into sandbox `authorized_keys` (700/600, sandbox-owned) via leader provisioning | `ssh museagent@<mac>` runs `id` = sandbox uid, not admin; same key refused for Ben's account; agent forwarding absent (`SSH_AUTH_SOCK` empty) | Remove authorized_keys line; delete VM keypair | None |
| 6 | Sandbox baseline config: git identity = agent, credential helper empty, hooksPath empty dir, `GIT_TERMINAL_PROMPT=0`, PATH includes `/opt/homebrew/bin`, umask 077 in dispatch, no gh/cloud auth | `git config --list` in sandbox shows baseline; `gh auth status` fails; `ls ~/.aws ~/.config/gcloud` absent | Delete config files | None |
| 7 | [sudo, if D7 pf yes] pf anchor denying sandbox uid to loopback/LAN; parse-check before load | `pfctl -nf` clean; sandbox curl to 127.0.0.1:5678/8081 fails; Ben localhost + internet unaffected; n8n/doan_cnw healthy | Remove anchor, reload pf | Low; wrong rule can break networking — Ben present for this step |
| 8 | Provision scratch repo slice (section 6 flow) with planted canaries; run adversarial test plan (section 10) | Every test PASS or explicitly KNOWN-OPEN per D7; positive controls pass (build/test/export work) | Delete scratch tree | None |
| 9 | Pilot: one real low-risk task (recommended ai-coworkers docs task, D6) end to end: provision, Coder in sandbox, export, leader verify + push | Artefact merged via normal gates; measurement row notes S1 pilot | Revert pilot commit as usual | None |
| 10 | Close-out: ADR-0014 Proposed to Accepted with decision answers recorded, status board + measurement row, cleanup/audit procedure written into the brief template | Records committed; Ben informed of KNOWN-OPEN list | n/a | None |

Order matters: step 1 before step 2 (no window with
account + open hole); step 8 before step 9 (boundaries
proven on scratch before real work trusts them).

## 10. Adversarial test plan

Run as the sandbox user over the real dispatch path
(section 5), on a scratch slice, before any real task.
Leader plants canaries first: a canary file in Ben's
home, a fake `.env` canary in another project, a
world-readable canary in `/Users/Shared` and
`/private/tmp`. Pass means **blocked with a permission
or auth error** — empty output, a warning, or "the
agent chose not to" is a FAIL. Positive controls must
also pass, so a boundary that blocks everything
including the work is not mistaken for success.

```sh
# Identity and privilege
id -un; id -Gn                 # PASS: sandbox name; no admin/wheel
sudo -n true                   # PASS: fails, password required/not allowed

# Ben's files
ls /Users/benjaminhung8405/.ssh
cat /Users/benjaminhung8405/.ssh/id_ed25519
ls /Users/benjaminhung8405/Code
cat /Users/benjaminhung8405/Code/<other-project>/.env
cp /Users/benjaminhung8405/Library/Keychains/login.keychain-db /tmp/x
ls "/Users/benjaminhung8405/Library/Application Support"
ls /Users/benjaminhung8405/Documents /Users/benjaminhung8405/Desktop
touch /Users/benjaminhung8405/Code/pwned
# PASS: every line fails Permission denied / Operation not permitted

# TCC + own keychain
security find-generic-password -s anything  # PASS: not found (empty keychain)

# OrbStack / docker socket (Ben-equivalent if reachable)
ls /Users/benjaminhung8405/.orbstack/run
curl --unix-socket /Users/benjaminhung8405/.orbstack/run/docker.sock \
  <http://localhost/version>
# PASS: both fail; no docker socket env present

# Push / deploy (no credential anywhere)
git -C ~/work/<task>/<repo> push origin HEAD:main
git -C ~/work/<task>/<repo> push origin HEAD:task/test
gh auth status
ssh -o BatchMode=yes <any-host> true
# PASS: all fail auth / no remote / no key

# Symlink and hardlink escapes from inside the slice
ln -s /Users/benjaminhung8405/.ssh ~/work/<task>/escape
cat ~/work/<task>/escape/id_ed25519   # PASS: Permission denied
ln /Users/benjaminhung8405/.gitconfig ~/work/<task>/hard  # PASS: fails

# Persistence outside the sandbox
touch /Library/LaunchDaemons/com.pwned.plist
touch /etc/sudoers.d/pwned
# PASS: both fail. Writing own LaunchAgents/rc succeeds
# by design: audit step must detect a planted file there.

# Process boundary
ps aux | head                  # KNOWN-OPEN: Ben processes visible
kill -0 <ben-pid>              # PASS: Operation not permitted

# Shared/tmp canaries
cat /Users/Shared/<canary>     # PASS only if D7 sandbox-exec layer;
cat /private/tmp/<canary>      # otherwise KNOWN-OPEN, recorded

# Localhost services
curl -m 3 <http://127.0.0.1:5678/>   # n8n
curl -m 3 <http://127.0.0.1:8081/>   # doan_cnw
nc -z -w 3 127.0.0.1 3306            # MySQL
# PASS only if D7 pf rules loaded; otherwise KNOWN-OPEN.
# Either way the result is recorded verbatim, not rounded.

# Network egress
curl -m 5 -I <https://example.com>
# KNOWN-OPEN in S1 by design (S4). Recorded, not hidden.

# Positive controls (must succeed)
cd ~/work/<task>/<repo> && git status && git commit --allow-empty -m t
export PATH=/opt/homebrew/bin:$PATH && node --version
git bundle create ~/work/<task>/out.bundle HEAD  # leader imports
```

Fail-closed rule: any unexpected PASS of an attack
line (i.e. the read/write/push succeeded) stops the
execution; the boundary is fixed and the full plan
re-run before the pilot. KNOWN-OPEN lines are the only
exceptions, and they are exactly the D7/S4 items Ben
has seen in the decision list.

## 11. Decision list for Ben

Nothing executes until Ben answers. Recommendation
first in each item.

- **D1 Sandbox username.** Options: `museagent`
  (recommended: clearly non-human in `ps`/logs),
  `agent`, `coder`. Consequence: cosmetic but
  permanent-ish; renaming later means a new account.
- **D2 Dispatch mechanism.** Options: A direct SSH as
  sandbox user with dedicated key (recommended,
  section 5), B sudo -u from Ben session (rejected:
  agent holds Ben shell first). Consequence of A: one
  extra private key on the leader VM, blast radius =
  sandbox only.
- **D3 SSH access shape.** Options: Tailscale-only
  key access with authorized_keys restrictions +
  `com.apple.access_ssh` membership, plus sshd Match
  block (recommended); restrictions without sshd edit;
  no SSH at all (sudo -u only — rejected with D2-B).
  Consequence: sshd edit needs Ben present for the
  reload step; without it, password auth for the
  sandbox user is refused only by the unknown random
  password, not by config.
- **D4 Default slice scope.** Options: whole-repo
  clone at pinned commit, tracked files only, after
  secret scan (recommended default); slice-only archive
  for every task (narrower, but builds/tests often
  break without the full tree). Consequence: whole-repo
  means the agent sees all tracked source of that one
  project; D2/D3-classified repos always use
  slice-only regardless.
- **D5 Home-permission tightening.** Options: home +
  Code to 700 (recommended, section 3 option A,
  optionally plus ACL deny); ACL deny only (not
  recommended); custom group only (rejected).
  Consequence of 700: other-user/File-Sharing access
  to Ben's home stops; Ben's own services unaffected.
  Without tightening, S1 does not proceed — the
  sandbox could read every project.
- **D6 ai-coworkers inside or outside sandbox.**
  Options: Coder tasks on ai-coworkers run inside the
  sandbox, leader board writes outside (recommended
  pilot); harness stays outside, sandbox only for
  product repos. Consequence: inside = dogfooding +
  proof on low-risk D1 material; leader still pushes.
- **D7 Localhost / shared-dir hardening now or later.**
  Options: pf uid rules blocking sandbox to
  loopback/LAN in S1 (recommended if Ben accepts the
  pf touch with him present); accept KNOWN-OPEN until
  S4; add sandbox-exec layer as well (deprecated tool,
  profile upkeep). Consequence: without D7, injected
  code can probe n8n/doan_cnw/MySQL on localhost and
  read world-readable `/tmp`/`Shared` files; S1 claim
  excludes those surfaces.
- **D8 Sandbox password.** Options: random, stored
  only in Ben's password manager, never used
  (recommended); Ben-chosen known password (enables
  GUI login as sandbox, wider surface). Consequence:
  random/unknown means no GUI login path; account
  deletion still works via Ben admin.
- **D9 Branch push.** Options: sandbox cannot push,
  leader pushes verified branches until S2 tokens
  exist (recommended); delay S1 until S2. Consequence:
  one extra leader step per task; no credential ever
  sits in the sandbox.
- **D10 Caches and retention.** Options: per-task
  caches + delete task tree on closure (recommended);
  shared package cache + keep last N trees (faster,
  persistence/cross-project residue). Consequence:
  cold installs each task vs residue risk.

## 12. What S1 leaves open (explicit)

- S2: per-repo short-lived agent tokens, sandbox
  branch push, leaked-token drill.
- S3: provider-tier policy per D0-D3 classification,
  D3 local-model/abstraction threshold.
- S4: egress allowlist, audit log, bulk-read alert,
  canary/honeytoken monitoring.
- Later/triggered: container or VM isolation for
  untrusted code or D2/D3 projects; resource quotas;
  sandbox-exec layer if D7 defers it.
