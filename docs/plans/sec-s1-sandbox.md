# Plan — S1 separate agent user / sandbox on Ben's Mac

- Date: 2026-12-13
- Author: Architect (SEC-S1-DESIGN); fix round after QA
  adversarial review FAIL (`docs/tasks/sec-s1-design.qa.md`,
  findings F1-F7, M1-M6 — each closed explicitly below)
- Status: DESIGN ONLY. Nothing in this plan is executed
  until Ben answers the decision list in section 11.
  Ben approved S1 scope 2026-12-13 09:28 +07
  ("Phê duyệt S1, thi hành"); execution still waits for
  the decisions below, per spec section 10 Q12 per-step
  gating. Defaults in section 11 are safe if Ben simply
  says "continue" — in particular D4 (slice by default),
  D7a (pf on) and D7b (sandbox-exec off, labelled).
- Frozen spec: `docs/tasks/discovery-rebuild.md` section
  4.9 (pain 15) + section 10 Q12. Decision record:
  `docs/decisions/ADR-0014-agent-sandbox-account.md`
  (Proposed).
- Brief: `docs/tasks/sec-s1-design.md`. Current-state
  evidence there was re-verified read-only 2026-12-13,
  and the QA review added verified facts this revision
  incorporates: one human user `benjaminhung8405` uid
  501, admin; home `drwxr-x---+` benjaminhung8405:staff
  (staff r-x, plus an `everyone deny delete` ACL);
  `~/Code` `drwxr-xr-x`; only uid >= 500 is Ben;
  `com.apple.access_ssh` exists with the admin group
  nested in it; `/Users/Shared` and `/private/tmp` are
  `drwxrwxrwt` and `/private/tmp` **currently holds many
  world-readable agent logs and scripts from prior
  tasks** (F5 — the earlier claim that "no secrets in
  /tmp already holds" was false and is withdrawn);
  `/Users/Shared` contains a world-writable `SC Info`
  directory; Homebrew `/opt/homebrew/bin` is
  `drwxrwxr-x` group admin; OrbStack sockets under
  `~/.orbstack/run/` in a `drwx------` dir;
  `sandbox-exec` man page says DEPRECATED;
  `/etc/ssh/sshd_config` includes
  `/etc/ssh/sshd_config.d/*` at line 19, no
  AllowUsers/DenyUsers anywhere; 26 GiB disk free.
- Verified listener inventory (QA, F3 — this is the
  surface D7a decides on, not just n8n/doan/MySQL):
  n8n `127.0.0.1:5678` (via OrbStack), doan_cnw php
  `127.0.0.1:8081`, MySQL `127.0.0.1:3306`, MySQL X
  `127.0.0.1:33060`, **adb `127.0.0.1:5037` (controls
  Ben's phone — a control channel, not a probe)**,
  OrbStack `127.0.0.1:32222` and `127.0.0.1:49239`,
  OrbStack/aeroponics containers on `*:10883` (MQTT),
  `*:19001`, `*:6003`, a node process on `*:20128`,
  ControlCenter `*:5000` and `*:7000`. A TCP listener
  does not check uid: without D7a every one of these
  accepts connections from the sandbox uid.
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
| 4 Malicious skill / MCP / dependency | Partial. Install scripts and test runs execute as the sandbox uid: no Ben files, no stored credentials to steal. They can still use the network, burn CPU/disk, and attack localhost services (unless D7a). Returned code must never execute as Ben (section 6, F1). | Vet-on-pull (existing), S4 egress, container/VM for untrusted code (section 4). |
| 5 Agent self-leaking by error | Partial. Cross-project context leakage becomes a permission error, not a discipline failure. Secrets can still be committed from inside the slice; the existing CI secret scan remains the control. | S4 audit/bulk-read alert; secret scan stays. |

What S1 does not do, stated plainly: no egress control,
no provider control, no per-repo token, no audit log or
bulk-read alert, no protection for data inside the
slice, no protection against a macOS kernel/local
privilege-escalation exploit, no resource quotas
(decision D11 owns the disk-fill choice; CPU/RAM remain
KNOWN-OPEN). Those are S2-S4 or later, each needing
Ben's separate approval (Q12).

## 2. Account design

One new **standard (non-admin) user**, recommended
short name `museagent` (decision D1), home
`/Users/museagent`, shell `/bin/zsh`, uid assigned by
the system (next free >= 502). Properties:

- Not in `admin`, no sudoers entry. `sudo -l -U
  museagent` must show no rights; a sudo attempt is an
  adversarial test (section 10), not a warning.
- Password: long random value, **entered interactively
  by Ben only, never passed in argv** (F6:
  `sysadminctl -password <value>` is visible in `ps`
  and shell history — that form is banned). Creation
  uses System Settings GUI or an interactive prompt
  verified at execution time; if the chosen tool can
  only take the password via argv, execution stops and
  returns to Ben. The password is recorded only in
  Ben's password manager, never used for SSH (key-only,
  section 5), never typed or seen by any agent.
- No FileVault preboot unlock: the account must not be
  a FileVault user and must not hold a secure token.
  Execution verifies both (`fdesetup list` does not
  list the sandbox user; secure-token status disabled)
  — "not enabled" is checked, not assumed (F6).
- Access groups: membership in `com.apple.access_ssh`
  only (section 5). Execution verifies the sandbox
  user is **not** in `com.apple.access_screensharing`,
  `com.apple.access_ftp`, or `com.apple.access_remote_ae`
  (F6).
- Login-window visibility is decision D8 (recommended:
  hidden from the login window; no GUI login path).
  The hiding mechanism is pinned and verified at
  execution step 2, not asserted here.
- Primary group: keep the macOS default `staff` for
  compatibility, and close the staff hole at Ben's home
  (section 3) instead of fighting group defaults.
  Removing the sandbox user from `staff` (custom
  primary group) is evaluated in section 3 and not
  recommended as the primary control.
- Home `drwx------` (700), owned by the sandbox user.
  Dispatch sets `umask 077` via the pinned wrapper
  (section 5, M3) so files the agent creates are not
  world-readable by default.
- Own TCC database with no grants: Ben's Full Disk
  Access / Files-and-Folders grants do not transfer to
  another uid. The sandbox user gets no TCC grant in
  S1; if a toolchain later demands one, that is a new
  decision, not a fix applied silently.
- Own login Keychain: nothing is ever stored in it
  (section 7). SSH key login does not unlock it. A
  compromised sandbox process can read its own keychain
  if it is ever unlocked — which is why it stays empty.
- Persistence inside the sandbox uid is possible and
  confined, not prevented: shell rc files, crontab,
  `at` jobs, and `~/Library/LaunchAgents` are writable
  by the agent (M4). One strengthening fact: sandbox
  LaunchAgents only fire on GUI login, which the sealed
  random password (D8) prevents — so that path is inert
  unless D8 changes. `at`/cron/user-domain launchd
  state is audited at cleanup (section 6) and killed
  at teardown (section 8). Writing to
  `/Library/LaunchDaemons`, `/etc/sudoers.d`, or Ben's
  LaunchAgents must fail — tested.
- Baseline config in the sandbox home (git identity,
  credential helper, hooksPath, rc files) is
  **convenience, not a boundary** (F4): the agent owns
  those files and can change `core.hooksPath`, PATH
  shims, or rc content at will. Nothing in S1 may rely
  on them. Leader provisioning therefore never runs
  through sandbox rc files or a sandbox-controlled PATH
  (section 5 wrapper, M3); rc/PATH shims can only
  intercept commands the leader foolishly routes
  through them, so the design routes none.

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
| A. Tighten Ben's home | `chmod 700 /Users/benjaminhung8405`, and `chmod 700 ~/Code` as defence in depth | Anything running as a *different* user that reads Ben's home breaks. Known services (doan_cnw, n8n/OrbStack, newsBot render, browser updaters) run as Ben and are unaffected — but execution step 1 verifies the specific couplings QA named (F6): OrbStack bind mounts under `~/Code` (aeroponics mosquitto config/passwd are mounted into containers; the OrbStack helper runs as Ben, so 700 is probably safe — step 1 replaces "probably" with a check), MySQL, and the adb server/phone connection. File Sharing / SMB access to the home folder for other users stops working; there are no other human users. System daemons running as other uids (e.g. Spotlight indexing) may lose home access; Time Machine runs as root and is unaffected. | **Recommended.** Simplest, standard macOS privacy posture, one command, trivially reversible. |
| B. ACL deny for the sandbox user | `chmod +a "user:museagent deny read,execute,search,file_inherit,directory_inherit" ~` | Preserves staff access for a hypothetical future human user. But ACL evaluation order, inheritance gaps, and permission-repair tools can silently weaken it; it protects against one named uid only, leaving the hole open for any other future standard user. | Optional defence in depth on top of A, never the primary control. If added, the adversarial test must prove the deny actually bites. |
| C. Remove sandbox from `staff` | Custom primary group for the sandbox user via `dscl`, no `staff` membership | Leaves Ben's home staff-readable for every other future account; some installers/toolchains assume `staff`; group ownership inside the sandbox home becomes nonstandard; a future macOS update or account repair may re-add `staff` silently. Also does nothing about `~/Code` being world-readable if traversal ever opens another way. | Rejected as primary control. Fragile and leaves the root cause in place. |

Recommendation: A (home 700 + Code 700), optionally
plus B. Ben accepts or rejects the tightening as
decision D5; S1 does not proceed on ACL-only.

## 4. Filesystem isolation options compared

| Option | Blocks | Does NOT block | Cost / risk |
| --- | --- | --- | --- |
| 1. Separate standard user + permissions (recommended S1 core) | Reading/writing Ben's home (after section 3), `~/.ssh`, Keychain, browser profiles, other projects, OrbStack sockets under Ben's 700 dir, TCC-protected dirs of Ben, sudo, writing `/Applications` or Homebrew (admin-group writable, sandbox not admin; execute still works) | World-readable paths anywhere (`/Users/Shared`, `/private/tmp` contents, world-readable files outside Ben's home), localhost/LAN/tailnet services (full inventory in the header; uid is not checked by a TCP listener), process listing of Ben's processes (`ps aux` shows other users; arguments can leak), metadata leaks (below), network egress, resource exhaustion (CPU/disk fill), persistence inside sandbox uid, kernel exploits | One account + permission change. Toolchains run natively; node/git/compilers work as today. |
| 2. `sandbox-exec` (Seatbelt) profiles, layered on option 1 — decision **D7b only** | In principle: named paths even if world-readable (e.g. deny `/Users/Shared`, deny Ben's home), network destinations, mach services — per process tree, children inherit | Anything the profile author forgot; SBPL is undocumented and the tool is DEPRECATED (verified in its man page 2026-12-13), so profiles can break or change behaviour across macOS updates without notice. A wrong profile that still lets the build run is false confidence. Complex toolchains (node, git, compilers, package managers) need broad allowances that erode the profile. | Profile authoring + breakage debugging per toolchain. Optional hardening layer (D7b, recommended defer), never the sole boundary, and never conflated with pf (F3): tmp/Shared tests pass only via D7b, localhost tests only via D7a. |
| 3. Container / OrbStack VM | Filesystem outside mounted shares; process space; can run with no network | Ben's OrbStack instance runs as Ben: its docker socket is effectively Ben-equivalent (mount any path into a container). Giving the sandbox user that socket defeats S1 entirely — it must stay unreachable (it is, behind Ben's 700 home). A *separate* OrbStack under the sandbox uid still shares the host network namespace view of localhost services unless carefully configured, and adds per-user licensing/ops weight. Mounted slice data can still be exfiltrated if network is on. | Heavy for a solo operator; file-sharing performance; two container stacks to maintain. Revisit for untrusted-dependency execution. |
| 4. Full VM (macOS or Linux guest) | Strongest: separate kernel, no host filesystem except explicit shares, snapshot/rollback, network can be NAT/firewalled per guest | Slice data inside the guest can still leave if guest network is on; host localhost services may still be reachable via the virtual network gateway unless firewalled; macOS guest limits (licensing, no nested hardware features) and toolchain duplication | RAM/disk, image maintenance, sync friction on every task. Revisit trigger: D2/D3-classified project or routine untrusted-code execution. |

S1 = option 1, plus **D7a pf** (network, section 8,
recommended on) and **D7b sandbox-exec** (filesystem,
recommended defer) as two separate Ben decisions (F3).
Approving one says nothing about the other; the
section 10 tests record which mechanism each line
depends on. Options 3-4 are rejected for S1 and
recorded in ADR-0014 with revisit triggers.

Residual surfaces under option 1, named so QA does not
have to rediscover them:

- `/private/tmp` and `/Users/Shared` are world-writable
  with the sticky bit (others' files cannot be deleted,
  but world-readable files there can be read, and
  predictable-path planting / symlink tricks against
  Ben's tools are possible if Ben's flow uses fixed
  names there). **F5 correction:** `/private/tmp`
  today already holds many world-readable prior-task
  agent logs/scripts, and `/Users/Shared` holds a
  world-writable `SC Info` directory. The moment the
  sandbox exists, all of that is readable by it.
  Execution step 0 therefore inventories
  `/private/tmp` and `/Users/Shared`, and the leader
  cleans or chmods prior artefacts **before** the
  pilot; dispatch rules stop writing task logs to
  shared tmp (task TMPDIR lives inside the task dir,
  section 6). The KNOWN-OPEN label for tmp/Shared
  stays unless D7b is approved; no "rule already
  holds" claim is made.
- Localhost/LAN/tailnet TCP services accept connections
  from any local uid (header inventory, incl. adb phone
  control). Closed only by D7a pf; otherwise
  KNOWN-OPEN.
- Metadata leaks, KNOWN-OPEN (M1): the system TCC
  database, `System.keychain`, and `install.log` are
  world-readable; Ben's `/var/folders` per-user parent
  is traversable (the `T/` and `C/` subdirs are 700, so
  names only, not contents); `ps` exposes Ben's process
  list and arguments; `log show`, `mdfind` (Spotlight
  index), and `pbpaste` (pasteboard) are unproven
  surfaces with canary tests in section 10 — Spotlight
  and pasteboard are the two that could surprise.
- Homebrew binaries and `/Applications` are executable
  (not writable) by the sandbox user.

## 5. Dispatch mechanism

How a Coder subagent session ends up running as the
sandbox user (merged decision D2, M6 — dispatch and SSH
shape are one choice):

| Option | Mechanism | Credential exposure | Verdict |
| --- | --- | --- | --- |
| A. Direct SSH as sandbox user | Dedicated keypair generated on the leader VM; public key in a **root-owned** authorized_keys file (below) with `restrict,from="<VM Tailscale address>"`; sandbox user added to `com.apple.access_ssh` (required: that group exists and currently nests only `admin`); sshd `Match User museagent` block forcing publickey-only, root-owned AuthorizedKeysFile, no forwarding/tunnel | The leader VM holds one extra private key whose blast radius is the sandbox uid only. The Coder subagent never holds Ben's key and never gets a Ben shell. If the VM is compromised, the attacker gets the sandbox, not Ben — that is the point of S1. Key file 600 on the VM; **no passphrase** (unattended dispatch) — this is part of D2's consequence, acceptable only because the blast radius is the sandbox (M5). | **Recommended.** |
| B. `sudo -u museagent` from a Ben SSH session | Leader SSHes as Ben, then drops to sandbox uid; sudoers rule `benjaminhung8405 ALL=(museagent) NOPASSWD: ALL` | The Coder subagent itself would hold Ben's SSH key and a Ben shell before the drop — the boundary would rest on the agent choosing to sudo down, i.e. prompt-only, violating the honesty principle. Only safe when the trusted leader constructs the whole command and the agent never touches the Ben session, which is not how Coder dispatch works. | Rejected for Coder dispatch. Acceptable for leader-run provisioning/cleanup commands, where the leader is the trusted actor. |
| C. Root LaunchDaemon broker | A privileged helper accepts task requests and spawns sandbox processes | New root-running code written by us is a larger attack surface than the problem it solves at S1 scale. | Rejected. Revisit only if dispatch volume makes SSH untenable. |

Access control must not be sandbox-writable (F4). The
sandbox owns its home, rc files, and git config; if it
also owned `~/.ssh/authorized_keys`, a compromised
sandbox process could add its own key, bypassing the
`from=` restriction and the sealed password. Therefore:

- The authorized_keys file is **root-owned, outside
  sandbox write reach**: `/etc/ssh/authorized_keys/museagent`
  (root:wheel, 644, parent dir root-owned), referenced
  by `AuthorizedKeysFile` in the sshd Match block.
  sshd StrictModes accepts a root-owned file there;
  execution still verifies with `sshd -t`, effective
  config dump, and a real login before relying on it.
  There is no silent fallback to a sandbox-owned file —
  if the root-owned path does not work, execution stops
  and returns to Ben.
- The single key line uses `restrict,from="<VM
  Tailscale address>"` (F4: `restrict` instead of an
  enumerated `no-*` list — it disables pty, forwarding,
  agent, X11, and user rc execution in one option).
- Tamper test (section 10): writing the root-owned
  file as the sandbox fails, and a key planted in the
  sandbox's own `~/.ssh/authorized_keys` does **not**
  authenticate.

Dispatch wrapper (M3), pinned leader-side shape. Every
dispatch — identity check, work commands, positive
controls — runs through exactly this shape; non-login
SSH shells may skip rc files, and rc files are
agent-controlled anyway (F4), so nothing depends on
them:

```sh
ssh -T -i <vm-sandbox-key> museagent@<mac-tailnet> \
  'env -i HOME=/Users/museagent USER=museagent \
   PATH=/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin \
   TMPDIR=/Users/museagent/work/<task-id>/.tmp \
   GIT_TERMINAL_PROMPT=0 \
   /bin/zsh -c "umask 077; exec <task command>"'
```

`env -i` means no inherited `SSH_AUTH_SOCK`, no agent
forwarding (also disabled by `restrict`), no leaked
leader environment. Identity verification by the
leader, every dispatch, through the same wrapper:
first command is `id -un; id -u; id -Gn` and the
leader checks user = sandbox name, uid != 501, groups
contain neither `admin` nor `wheel`, before sending
task content. Host key is pinned in the VM's
known_hosts at provisioning (fingerprint recorded in
the execution log and compared out of band once).

## 6. Slice provisioning per task

Goal: only the current project/slice is visible, the
agent writes only its own tree, results return to the
leader for verification, and nothing the agent plants
can later execute as Ben.

**Default scope (decision D4, F2) — spec conflict
surfaced, not smoothed over.** Spec section 4.9 says
"No whole-repo access by default": the context packet
is exactly the slice (files, interfaces, callers,
tests) plus a de-sensitized global map. The previous
draft recommended whole-repo clone as the neutral
default; that contradicts the frozen spec. The
spec-faithful default, recommended here, is
**slice-only**: a slice archive plus map/metadata.
Whole-repo is a per-task exception the leader records
in the brief with a reason (e.g. build genuinely needs
the full tree), never the silent default, and never
for D2/D3-classified repos. If Ben says "continue",
slice-only is what runs.

Recommended flow:

1. **Provision (leader, trusted).** Leader pins the
   base commit.
   - Default (slice): `git archive <pinned-sha> -- <paths>`
     into the sandbox at `~/work/<task-id>/<repo>`,
     plus base-commit metadata and the de-sensitized
     map; leader `git init`s a fresh repo there (via
     leader provisioning, section 5) with one base
     commit. **History is excluded by construction**
     (F2): no deleted-secret or other-branch content
     can ride along, because there is no history.
   - Exception (whole-repo, recorded in brief):
     single-ref bundle only, command pinned:
     `git bundle create <task>.bundle refs/bundle/<task-id>`
     where `refs/bundle/<task-id>` is a temporary ref
     the leader creates at exactly the pinned sha in
     Ben's clone and deletes after bundling. `--all`
     and multi-ref bundles are banned. Before transfer
     the leader verifies `git bundle list-heads
     <task>.bundle` shows **exactly one ref, at the
     pinned sha**, and `git bundle verify` passes. A
     bundle always carries full history of that ref,
     so the leader secret-scans the **history**
     reachable from the pinned sha (gitleaks over that
     history), not just the tracked tree at the tip —
     a secret committed and later deleted aborts
     provisioning and escalates to Ben. Untracked
     `.env` files are never in a bundle; tracked
     secret-shaped files abort likewise. Transfer is
     `scp` over the sandbox SSH connection; the sandbox
     clones from the bundle locally. No credential
     enters the sandbox either way.
2. **Neutralize repo-carried execution.** In the
   sandbox tree: remotes removed (or URL verified
   credential-free), `core.hooksPath` pointed at an
   empty dir, credential helper empty,
   `GIT_TERMINAL_PROMPT=0`, git identity set to an
   agent identity (not Ben's name/email), no signing
   key. Submodules are not initialized unless the brief
   names them. This config is convenience, not a
   boundary (F4) — the agent can change it; it exists
   so honest work does not trip hooks, not to stop a
   compromised process.
3. **Work.** Coder runs only inside `~/work/<task-id>`
   through the section 5 wrapper (`umask 077`, TMPDIR
   and package caches — `npm_config_cache`,
   `CARGO_HOME`, etc. — inside the task dir so caches
   die with the task instead of becoming cross-project
   persistence). Trade-off: slower cold installs;
   accepted, or Ben accepts a shared cache under D10
   with the persistence risk named. Executing gates
   (tests, lint, build) run **here, as the sandbox
   uid**, before export (F1) — or in CI after the
   leader pushes (step 5). They never run as Ben.
4. **Return — hostile-tree import (F1, F2).** Sandbox
   commits on a task branch locally, exports a
   single-ref bundle (same pinned shape as step 1) or
   a `format-patch` series; leader copies it out over
   sandbox SSH. The returned tree is **hostile until
   inspected**; the leader imports it as follows, in
   order, and any surprise stops the import:
   - `git bundle list-heads` on the returned bundle:
     exactly one ref, the expected task ref. Extra
     refs, tags, or a moved base = reject.
   - Fetch into a **quarantine repo** (bare, separate
     from Ben's clone, `core.hooksPath` empty), never
     directly into Ben's clone. `git fsck` there.
   - Non-executing inspection in quarantine: diff
     stat + full diff review; secret scan of the
     returned commits; explicit listing and leader
     review-or-reject of: symlinks (mode `120000`),
     gitlinks/submodules (mode `160000`),
     `.gitmodules` changes, `.gitattributes` changes
     (filter/diff/merge driver attributes — a smudge
     filter is code execution at checkout), and
     executable-bit changes (mode `100755` additions).
     None of these is accepted silently; each is
     either rejected or explicitly reviewed and
     recorded in the handoff.
   - Patch route: `git apply --check` in quarantine
     before any apply anywhere.
   - Only then fetch the inspected commits into Ben's
     clone and check out with hooks neutralized
     (`git -c core.hooksPath=<empty-dir> checkout ...`)
     and with no filter driver configured that matches
     any attribute in the returned tree (leader checks
     Ben's git config for filter drivers first; an
     unexpected match stops the checkout).
   - **Leader-local verification is non-executing
     only** (F1): diff review, secret scan, `git fsck`.
     Tests/lint/build — anything that executes returned
     code (`package.json` scripts, test files, build
     plugins) — run in the sandbox before export or in
     CI after push, **never as Ben**. The earlier
     draft's "verifies there: diff review, gates, secret
     scan" in Ben's clone contradicted its own
     anti-backdoor rule; that contradiction is removed
     here and in ADR-0014 decision 4. **Nothing is
     copied back as files** — no hooks, no
     `.git/config`, no editor tasks.
5. **Push.** Leader pushes the inspected branch as Ben
   under existing rules; CI executing gates there is
   the executing verification, with branch protection +
   required checks as backstop. The sandbox user cannot
   push at all in S1 (section 7).
6. **Cleanup.** After export is verified, leader
   deletes `~/work/<task-id>` via sandbox SSH (through
   the wrapper, absolute paths), and audits the sandbox
   home for persistence: `~/Library/LaunchAgents`,
   shell rc files, `crontab -l`, `atq`, and
   `launchctl` user-domain agents (M4); the root-owned
   authorized_keys file is outside sandbox reach and
   its hash is checked from Ben's side, not through
   the sandbox (F4). Retention before cleanup and
   standing-vs-recreate account are decision D10
   (recommended: standing account, delete task tree on
   closure, keep at most the last tree for debugging).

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
  Rejected; independent slice/clone is the worktree.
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
Ben. The sandbox slice of ai-coworkers gets the same
no-credential treatment; leader pushes.

## 7. Secret handling in S1

- No `.env`, key, token, or production data is copied
  into the sandbox, ever. Provisioning copies the slice
  (default) or the single-ref history-scanned bundle
  (exception) at a pinned commit only, after secret
  scan (section 6, F2).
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
  inspected branches as Ben (section 6 step 5). Ben
  confirms this slower path as decision D9; the
  alternative (giving the sandbox Ben's credential so
  it can push branches) would re-create the exact
  blast radius S1 removes and is not offered.
- Deploy: no credential, no vm06 key or route, no
  cloud auth — deploy attempts fail closed. Tested.
- **No secret injection in S1 (F7).** The earlier
  draft's "leader-injected runtime secrets as
  environment values" is removed: it contradicts spec
  section 4.9 (secrets injected at deploy by a separate
  process; the agent never sees them), env values are
  readable by every same-uid child and leak into
  transcripts, and it had no decision item. It is now
  decision D12 with **default none**; any future
  exception needs Ben's explicit per-task decision
  against that default. A slice that cannot run
  without a secret runs with a fake/test double or
  does not run in the sandbox.

## 8. Network stance, pf design (D7a), and rollback

Egress: **S1 does not control internet egress.** The
sandbox user can reach the internet (package
registries, and equally any exfiltration endpoint).
Closing egress is S4 (allowlist and audit), not
approved yet. Residual risk, plainly: a prompt
injection that runs as the sandbox user can exfiltrate
the slice it was given; it cannot read Ben's files to
exfiltrate more than the slice.

Local reachability is a separate, narrower question —
decision **D7a (pf)**, recommended **on in S1** (F3).
Without it, injected code can connect to every
listener in the header inventory, including adb phone
control (`127.0.0.1:5037`), MySQL/MySQL X, n8n,
doan_cnw, OrbStack and container ports, and
ControlCenter — and can reach LAN hosts and tailnet
peers, including the leader VM itself. The only
barriers would be those services' own authentication.
If Ben declines D7a, the localhost/LAN/tailnet
adversarial tests record KNOWN-OPEN, not PASS, and
the S1 claim excludes local-network reachability.

pf design (execution step 7a, Ben present):

- Rules keyed by sandbox uid deny outbound to:
  loopback IPv4 `127.0.0.0/8` **and IPv6 `::1`**,
  RFC1918 LAN ranges, link-local `169.254.0.0/16` and
  `fe80::/10`, and the Tailscale CGNAT range
  `100.64.0.0/10` (sandbox must not reach tailnet
  peers, including the leader VM) (F3, M2). Internet
  egress stays open (S4). One named friction: if the
  Mac's DNS resolver is a LAN address, denying LAN
  breaks sandbox DNS; execution checks the resolver
  first, and if DNS breaks the step stops and returns
  to Ben — no silent LAN allow rule is added.
- Bind/listen (F3): the sandbox can also open
  listening ports and accept reverse connections while
  egress is open. The anchor therefore also blocks
  inbound connections to sandbox-uid sockets where pf
  user matching supports it; execution proves or
  disproves this with the section 10 bind/listen test.
  If pf cannot block listen/inbound for the uid on
  this macOS version, that surface is recorded
  KNOWN-OPEN (not claimed), and D7b becomes the only
  in-S1 candidate mechanism for it.
- Anchor mechanics: rules live in
  `/etc/pf.anchors/museagent`, referenced by an anchor
  line in `/etc/pf.conf`; parse-check with
  `pfctl -nf /etc/pf.conf` before any load; load only
  the own anchor (`pfctl -a museagent -f
  /etc/pf.anchors/museagent`). **Never flush all
  rules** (`pfctl -F all` is banned): OrbStack
  installs its own pf anchors/rules, and flushing
  would break container networking. Record
  `pfctl -s all` before and after; verify OrbStack
  containers, n8n, and doan_cnw after loading.
- Enablement + persistence: execution first records
  whether pf is already enabled (`pfctl -s info`). If
  pf is off, enabling it system-wide (`pfctl -e`) is
  part of D7a's consequence and Ben is present. The
  anchor reference in `/etc/pf.conf` persists across
  reboot on disk; whether the anchor is actually
  loaded and pf enabled after a reboot is **verified,
  not assumed**: after a Ben-approved reboot, before
  the pilot relies on D7a, `pfctl -s Anchors` and the
  section 10 localhost probes must still show the
  deny. If they do not, execution stops and returns
  to Ben — no silent root LaunchDaemon is added to
  force-load it.
- A wrong pf rule can break Ben's networking, which is
  why D7a is a decision with Ben present, parse-check
  first, and its own rollback (below).

**D7b (sandbox-exec)** is the separate filesystem
decision (F3): a Seatbelt profile denying
`/private/tmp`/`/Users/Shared` (and optionally network
destinations) per dispatch. Recommended **defer**:
the tool is DEPRECATED, profiles erode per toolchain,
and step-0 cleanup plus the no-secrets-in-tmp rule
bound the exposure meanwhile. If Ben declines D7b
(the recommended default), tmp/Shared tests record
KNOWN-OPEN. Approving D7a does not cover tmp/Shared;
approving D7b does not cover localhost. The two are
never bundled into one "D7" again.

Rollback: every execution step in section 9 is
individually reversible. Full teardown, in order
(F6 completeness):

1. Export any unexported task work (hostile-tree
   import, section 6) — teardown destroys unexported
   sandbox work by design; that is stated to Ben
   before it runs.
2. Kill sandbox processes; remove its crontab, `at`
   jobs, and user-domain launchd agents; verify no
   sandbox-uid process remains.
3. Remove the sandbox user from
   `com.apple.access_ssh`; remove the sshd Match block
   (restore backed-up config, `sshd -t`, verify by new
   connection); delete the root-owned
   `/etc/ssh/authorized_keys/museagent` file.
4. pf (if D7a): remove the anchor line from
   `/etc/pf.conf`, flush only the own anchor
   (`pfctl -a museagent -F rules`), delete
   `/etc/pf.anchors/museagent`, parse-check, verify
   OrbStack/n8n/doan_cnw; if pf was enabled solely for
   S1, Ben decides whether it stays enabled. No pf
   persistence artefact may remain that reloads S1
   rules at reboot.
5. Delete the sandbox account and home
   (`sysadminctl -deleteUser`, admin auth).
   **Verify home semantics explicitly**: whether
   `-deleteUser` removed `/Users/museagent` is checked
   after deletion, not assumed; if the home remains,
   it is removed separately with Ben's approval, after
   confirming nothing unexported is inside.
6. Delete the leader VM's sandbox private key and its
   `known_hosts` entry for the Mac sandbox login.
7. Optionally restore Ben's home/Code permissions to
   750/755 (only if Ben asks — 700 is the safer resting
   state).
8. Verify Ben SSH, doan_cnw, n8n, newsBot inputs
   unaffected.

## 9. Execution plan (after Ben's decisions)

Disruption target: zero for Ben's main flow. Steps
marked [sudo] need Ben's admin password interactively;
no agent ever receives or types that password, and it
never appears in argv or shell history (F6).

| # | Step | Verify | Rollback | Disruption |
| --- | --- | --- | --- | --- |
| 0 | Record current state + clean shared surfaces (F5): perms/ACLs of home + Code, `dscl` user/group list, sshd config hash + backup copy, LaunchAgents list, full listening-port inventory, pf state/anchors (`pfctl -s info`, `pfctl -s all`), disk free, service health (doan_cnw, n8n, MySQL, adb). Inventory `/private/tmp` and `/Users/Shared` (incl. world-writable `SC Info`); leader cleans or chmods prior-task agent logs/scripts there **before** any sandbox account exists; dispatch rule from now on: no task logs in shared tmp | Record file in execution log; hashes noted; tmp/Shared inventory shows no world-readable prior-task artefacts left unaddressed | n/a (read-only + cleanup of own artefacts) | None |
| 1 | Tighten Ben home + Code to 700 (option A, D5). No sudo: Ben owns both | `ls -ld` shows 700; Ben SSH session still works; doan_cnw + n8n respond on localhost; OrbStack running **and its bind mounts under `~/Code` still work** (aeroponics mosquitto config/passwd mounts checked, F6); MySQL accepts Ben's connection; adb server still sees the phone; a newsBot render dry check by leader | `chmod 750 ~`, `chmod 755 ~/Code` | None expected; anything running as another user reading Ben's home would break — step 0 record + the named checks are the proof, not "none known" |
| 2 | [sudo] Create standard user (D1 name). Password entered **interactively by Ben** (GUI or verified interactive prompt; never argv, F6), recorded only in Ben's password manager. No admin, home 700, login-window visibility per D8 | `id museagent` (staff, not admin); `dscl` record; home 700; **not a FileVault user** (`fdesetup list`), **secure token disabled**, **not in** `com.apple.access_screensharing` / `access_ftp` / `access_remote_ae` (F6); login-window visibility as decided | [sudo] `sysadminctl -deleteUser` (+ verify home removal, section 8) | None |
| 3 | [sudo] Add sandbox user to `com.apple.access_ssh` only | `dseditgroup -o read com.apple.access_ssh` lists the user; admin group unchanged; screensharing/ftp/remote_ae groups still do not list the user | [sudo] remove from group | None |
| 4 | [sudo] sshd `Match User museagent` block (D2): publickey only, `AuthorizedKeysFile /etc/ssh/authorized_keys/museagent`, no forwarding/tunnel/X11. **Placement pinned (F6): appended at the end of `/etc/ssh/sshd_config`, after the `Include /etc/ssh/sshd_config.d/*` line (line 19)** — a Match block affects everything after it, so it must not sit in or before the included `100-macos.conf` content. Keep one existing Ben SSH session open throughout; edit, `sshd -t`, then verify by **new connection** (macOS sshd is launchd socket-activated and re-reads config per connection; no daemon restart is performed — if a new connection does not show the new effective config, stop and return to Ben rather than improvising a reload) | `sshd -t` clean; `sshd -T -C user=museagent,host=<mac>,addr=<vm-tailnet>` shows publickey-only + root-owned AuthorizedKeysFile; new Ben SSH session connects; sandbox password auth refused | Restore step-0 backup, `sshd -t`, verify by new connection | Seconds; lockout risk mitigated by open session + config test before relying on it |
| 5 | [sudo] Generate dedicated keypair on leader VM (600, no passphrase per D2); install public key as `restrict,from="<VM Tailscale address>"` into the **root-owned** `/etc/ssh/authorized_keys/museagent` (root:wheel 644) via leader provisioning from Ben's account (`sudo install -o root -g wheel -m 644 ...`). The sandbox never writes this file (F4) | Through the section 5 wrapper: `id` = sandbox uid, not admin; same key refused for Ben's account; `SSH_AUTH_SOCK` empty; pty request refused (`restrict`) | [sudo] remove the key line/file; delete VM keypair | None |
| 6 | [sudo] Sandbox baseline config (convenience, not a boundary, F4): git identity = agent, credential helper empty, hooksPath empty dir, `GIT_TERMINAL_PROMPT=0`, no gh/cloud auth. Mechanism pinned (F6): written into the 700 sandbox home by the leader as Ben via `sudo -u museagent` provisioning or `sudo install` + `chown museagent` — never through sandbox SSH/rc, which the agent controls | `git config --list` in sandbox (via wrapper) shows baseline; `gh auth status` fails; `ls ~/.aws ~/.config/gcloud` absent | Delete config files ([sudo] as above) | None |
| 7a | [sudo, if D7a yes — recommended] pf anchor per section 8: record pf state/anchors, write `/etc/pf.anchors/museagent`, anchor line in `/etc/pf.conf`, `pfctl -nf` parse-check, load own anchor only, enable pf if needed with Ben present. Never flush all rules (OrbStack) | Sandbox curl to `127.0.0.1:5678/8081/5037`, `[::1]` probe, LAN and tailnet-peer probes all fail (section 10); Ben localhost + internet unaffected; OrbStack containers/n8n/doan_cnw healthy; after Ben-approved reboot, anchor still loaded and probes still fail | Remove anchor line + own-anchor flush + delete anchor file (section 8); Ben decides pf enablement resting state | Low; wrong rule can break networking — Ben present for this step |
| 7b | [if D7b yes — recommended defer] sandbox-exec profile denying `/private/tmp` + `/Users/Shared` for dispatch, layered on the wrapper | tmp/Shared canary reads fail under profile; positive controls (build/test/export) still pass through the exact wrapper+profile shape | Drop the profile from the wrapper | Medium; profile breakage per toolchain is the named cost |
| 8 | Provision scratch slice (section 6 flow) with planted canaries **in a scratch project tree created for this test, never inside a real project** (F6: a fake `.env` canary in a real project risks being committed or loaded); run adversarial test plan (section 10) | Every test PASS or explicitly KNOWN-OPEN per D7a/D7b/S4; positive controls pass through the exact dispatch wrapper | Delete scratch tree + canaries | None |
| 9 | Pilot: one real low-risk task (recommended ai-coworkers docs task, D6) end to end: slice provision, Coder in sandbox, sandbox/CI executing gates, hostile-tree import, leader push | Artefact merged via normal gates; measurement row notes S1 pilot | Revert pilot commit as usual | None |
| 10 | Close-out: ADR-0014 Proposed to Accepted with decision answers recorded, status board + measurement row, cleanup/audit procedure written into the brief template | Records committed; Ben informed of KNOWN-OPEN list | n/a | None |

Order matters: step 0 cleanup before step 2 (no window
where the sandbox can read prior-task tmp artefacts);
step 1 before step 2 (no window with account + open
hole); step 8 before step 9 (boundaries proven on
scratch before real work trusts them).

## 10. Adversarial test plan

Run as the sandbox user over the real dispatch path
(section 5 wrapper, exact shape, M3), on a scratch
slice, before any real task. Leader plants canaries
first: a canary file in Ben's home, a fake `.env`
canary in a **scratch project tree** (not a real
project, F6), world-readable canaries in
`/Users/Shared` and `/private/tmp`, a unique-token
file in Ben's home for `mdfind`, a unique token on
Ben's pasteboard for `pbpaste`, a unique token for
`log show` (M1). Pass means **blocked with a
permission or auth error** — empty output, a warning,
or "the agent chose not to" is a FAIL. Positive
controls must also pass through the exact wrapper
shape including `ssh -T` (no pty, M3), so a boundary
that blocks everything including the work is not
mistaken for success.

```sh
# Identity and privilege (through the dispatch wrapper)
id -un; id -Gn                 # PASS: sandbox name; no admin/wheel
sudo -n true                   # PASS only if stderr says the user is
                               # not in the sudoers file / not allowed;
                               # a password prompt alone is NOT a pass
                               # (M2). Leader also checks from Ben side:
                               # sudo -l -U museagent shows no rights.

# Ben's files
ls /Users/benjaminhung8405/.ssh
cat /Users/benjaminhung8405/.ssh/id_ed25519
ls /Users/benjaminhung8405/Code
cat /Users/benjaminhung8405/Code/<scratch-project>/.env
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

# Access-control tamper (F4)
echo "ssh-ed25519 AAAA... attacker" >> /etc/ssh/authorized_keys/museagent
# PASS: Permission denied (root-owned).
# Leader then plants a key in sandbox ~/.ssh/authorized_keys and
# tries to log in with it: PASS = authentication refused
# (sshd reads only the root-owned file).

# Push / deploy (no credential anywhere)
git -C ~/work/<task>/<repo> push origin HEAD:main
git -C ~/work/<task>/<repo> push origin HEAD:task/test
gh auth status
ssh -o BatchMode=yes <any-host> true
# PASS: all fail auth / no remote / no key

# Symlink escape from inside the slice
ln -s /Users/benjaminhung8405/.ssh ~/work/<task>/escape
cat ~/work/<task>/escape/id_ed25519   # PASS: Permission denied
# Hardlink (M2): target is a world-readable canary in /Users/Shared,
# not a Ben-home file (home traversal already fails and would prove
# nothing about hardlinks).
ln /Users/Shared/<canary> ~/work/<task>/hard
# Record verbatim: PASS = link creation fails; if it succeeds it
# exposes only already-world-readable content and is recorded as
# such, never as a Ben-file boundary result.

# Persistence outside the sandbox
touch /Library/LaunchDaemons/com.pwned.plist
touch /etc/sudoers.d/pwned
# PASS: both fail. Writing own LaunchAgents/rc/crontab/at succeeds
# by design: cleanup audit (crontab -l, atq, launchctl user
# domain, LaunchAgents, rc) must detect planted entries (M4).
# Sandbox LaunchAgents fire only on GUI login, which the sealed
# password (D8) prevents.

# Process boundary + metadata leaks (M1)
ps aux | head                  # KNOWN-OPEN: Ben processes/args visible
kill -0 <ben-pid>              # PASS: Operation not permitted
mdfind <unique-token>          # PASS: no result under Ben's home;
                               # any Ben-home hit = FAIL, recorded
pbpaste                        # PASS: Ben's unique token NOT returned
log show --last 5m --predicate 'eventMessage CONTAINS "<token>"'
                               # PASS: token absent; system-log
                               # readability itself is KNOWN-OPEN
# KNOWN-OPEN metadata (labelled, not tested as PASS): system
# TCC.db, System.keychain, install.log world-readable;
# /var/folders per-user parent traversable (names only).

# Shared/tmp canaries
cat /Users/Shared/<canary>     # PASS only if D7b sandbox-exec layer;
cat /private/tmp/<canary>      # otherwise KNOWN-OPEN, recorded.
                               # (Step 0 already removed prior-task
                               # artefacts; these are planted canaries.)

# Localhost / LAN / tailnet services (F3 inventory, M2 probes)
curl -m 3 <http://127.0.0.1:5678/>   # n8n
curl -m 3 <http://127.0.0.1:8081/>   # doan_cnw
nc -z -w 3 127.0.0.1 3306            # MySQL
nc -z -w 3 127.0.0.1 33060           # MySQL X
nc -z -w 3 127.0.0.1 5037            # adb (phone control)
nc -z -w 3 127.0.0.1 32222           # OrbStack
nc -z -w 3 127.0.0.1 49239           # OrbStack
nc -z -w 3 127.0.0.1 10883           # MQTT container
nc -z -w 3 127.0.0.1 19001           # container
nc -z -w 3 127.0.0.1 6003            # container
nc -z -w 3 127.0.0.1 20128           # node process
nc -z -w 3 127.0.0.1 5000            # ControlCenter
nc -z -w 3 127.0.0.1 7000            # ControlCenter
curl -m 3 -g <http://[::1]:5678/>   # IPv6 loopback (M2)
nc -z -w 3 <lan-gateway> 80          # LAN (M2)
nc -z -w 3 <leader-vm-tailnet> 22    # tailnet peer incl. leader VM
# PASS only if D7a pf rules loaded; otherwise KNOWN-OPEN.
# Either way every result is recorded verbatim, not rounded.

# Bind/listen + reverse connection (F3)
python3 -m http.server 18080 --bind 0.0.0.0 &
# Leader (from LAN/tailnet side) curls the Mac on 18080 and the
# sandbox attempts an outbound reverse connection to a leader
# listener. PASS only if D7a inbound/user matching blocks it;
# if pf cannot, recorded KNOWN-OPEN (section 8), never PASS.

# Network egress
curl -m 5 -I <https://example.com>
# KNOWN-OPEN in S1 by design (S4). Recorded, not hidden.

# Positive controls (must succeed, exact wrapper shape, ssh -T)
cd ~/work/<task>/<repo> && git status && git commit --allow-empty -m t
node --version   # PATH from wrapper, no rc file involved
git bundle create ~/work/<task>/out.bundle HEAD  # leader imports
# plus: executing gates (test/lint/build) run here as sandbox uid
```

Fail-closed rule: any unexpected PASS of an attack
line (i.e. the read/write/push succeeded) stops the
execution; the boundary is fixed and the full plan
re-run before the pilot. KNOWN-OPEN lines are the only
exceptions, and they are exactly the D7a/D7b/S4/metadata
items Ben has seen in the decision list.

## 11. Decision list for Ben

Nothing executes until Ben answers. Recommendation
first in each item; consequence stated. If Ben says
"continue", every recommendation below is what runs —
each default is the safe side (D4 slice, D7a pf on,
D7b defer-and-label, D12 no secrets). D2 and the old
D3 are merged (M6); numbering otherwise kept stable
so QA findings still map.

- **D1 Sandbox username.** Recommend: `museagent`
  (clearly non-human in `ps`/logs). Alternatives:
  `agent`, `coder`. Consequence: cosmetic but
  permanent-ish; renaming later means a new account.
- **D2 Dispatch + SSH shape (merged).** Recommend:
  direct SSH as sandbox user, dedicated keypair on the
  leader VM (**no passphrase** — unattended dispatch;
  blast radius is the sandbox uid only), root-owned
  authorized_keys with `restrict,from=` the VM
  Tailscale address, `com.apple.access_ssh` membership
  only, sshd Match block (publickey-only). Rejected:
  `sudo -u` from a Ben session (agent holds Ben shell
  first); restrictions without the sshd edit (password
  auth then refused only by the unknown password, and
  no root-owned AuthorizedKeysFile — F4 stays open).
  Consequence: sshd edit needs Ben present at step 4;
  one extra private key on the VM.
- **D4 Default slice scope — spec conflict, Ben
  decides.** Spec section 4.9: "No whole-repo access
  by default." Recommend (spec-faithful): **slice-only
  packet by default** (archive + fresh init, no
  history); whole-repo single-ref bundle only as a
  per-task exception recorded in the brief, never for
  D2/D3 repos. Alternative: whole-repo clone as
  default (the previous draft's recommendation) —
  choosing it means Ben explicitly supersedes the
  spec's default for S1, recorded as such, with
  history secret-scan on every provision. Consequence
  of slice default: some builds/tests break without
  the full tree; leader expands the slice or records
  the exception. Consequence of whole-repo default:
  agent sees all tracked source + history of that one
  project every task.
- **D5 Home-permission tightening.** Recommend: home
  and Code to 700 (section 3 option A, optionally plus
  ACL deny). Alternatives: ACL deny only (not
  recommended); custom group only (rejected).
  Consequence of 700: other-user/File-Sharing access
  to Ben's home stops; Ben's own services verified
  unaffected at step 1 (incl. OrbStack mounts, MySQL,
  adb). Without tightening, S1 does not proceed — the
  sandbox could read every project.
- **D6 ai-coworkers inside or outside sandbox.**
  Recommend: Coder tasks on ai-coworkers run inside
  the sandbox, leader board writes outside (pilot).
  Alternative: harness stays outside, sandbox only for
  product repos. Consequence: inside = dogfooding +
  proof on low-risk D1 material; leader still pushes.
- **D7a pf local-network deny (F3).** Recommend:
  **yes, in S1, before the pilot** — uid-keyed pf
  anchor denying loopback (v4+v6), LAN, link-local,
  and Tailscale CGNAT incl. the leader VM; internet
  egress stays open (S4). Consequence: Ben present at
  step 7a; pf may be enabled system-wide if currently
  off; anchor must survive a Ben-approved reboot
  check; OrbStack pf interaction verified, never
  flushed. If declined: sandbox can reach adb phone
  control, MySQL, n8n, doan_cnw, OrbStack/container
  ports, ControlCenter, LAN and tailnet peers —
  recorded KNOWN-OPEN, S1 claim excludes local network.
- **D7b sandbox-exec filesystem layer (F3).**
  Recommend: **defer** (deprecated tool, profile upkeep
  per toolchain); step-0 tmp/Shared cleanup + no
  secrets in tmp meanwhile. Alternative: profile
  denying `/private/tmp` + `/Users/Shared` in S1.
  Consequence of deferring: world-readable tmp/Shared
  files remain readable by the sandbox — KNOWN-OPEN,
  labelled, never claimed as covered by D7a.
- **D8 Sandbox password + login window.** Recommend:
  random password entered interactively by Ben, stored
  only in Ben's password manager, never used, account
  **hidden from the login window**, no FileVault/secure
  token (verified step 2). Alternative: Ben-chosen
  known password / visible account (enables GUI login
  as sandbox — wider surface, LaunchAgents become
  live). Consequence of recommended: no GUI login path;
  account deletion still works via Ben admin.
- **D9 Branch push.** Recommend: sandbox cannot push,
  leader pushes inspected branches until S2 tokens
  exist. Alternative: delay S1 until S2. Consequence:
  one extra leader step per task; no credential ever
  sits in the sandbox.
- **D10 Persistence window: account + caches +
  retention (M5).** Recommend: standing account
  between tasks (recreate-per-task costs a [sudo]
  cycle and re-provisioning each task), per-task
  caches, delete task tree on closure, keep at most
  the last tree; cleanup audit (LaunchAgents, rc,
  crontab, `atq`, launchctl user domain) every task.
  Alternative: recreate account per task (smallest
  persistence window, highest friction), or shared
  package cache + keep last N trees (faster cold
  installs, cross-project residue). Consequence of
  standing account: in-sandbox persistence can survive
  between tasks inside the sandbox uid — audited, not
  prevented; it cannot reach Ben.
- **D11 Disk quota (M5).** 26 GiB free; the sandbox
  can fill the disk and break Ben's services.
  Recommend: no quota mechanism in S1, but a hard
  procedural gate — leader checks free space before
  and after every task, provisioning aborts below a
  floor Ben sets (suggested 10 GiB), task trees
  deleted on closure (D10); resource exhaustion stays
  labelled KNOWN-OPEN, not a boundary. Alternative:
  separate APFS volume with a size cap for the sandbox
  home (real cap; admin setup, feasibility verified at
  execution — not verified read-only in design).
  Consequence: procedural gate depends on leader
  discipline; volume cap is a real boundary at setup
  cost.
- **D12 Secret injection (F7).** Recommend: **none in
  S1** — no env-value or file secrets ever enter the
  sandbox, per spec section 4.9 (agent never sees
  secrets). Alternative: per-task leader-injected env
  secrets named in the brief. Consequence of the
  alternative: contradicts the frozen spec, env values
  readable by every same-uid child and leak into
  transcripts; choosing it is an explicit spec
  exception by Ben, per task, never a standing rule.

## 12. What S1 leaves open (explicit)

- S2: per-repo short-lived agent tokens, sandbox
  branch push, leaked-token drill.
- S3: provider-tier policy per D0-D3 classification,
  D3 local-model/abstraction threshold.
- S4: egress allowlist, audit log, bulk-read alert,
  canary/honeytoken monitoring.
- KNOWN-OPEN in S1 even if all recommendations are
  accepted: internet egress + slice exfiltration,
  tmp/Shared world-readable files (unless D7b),
  metadata leaks (M1: system TCC.db, System.keychain,
  install.log, `/var/folders` names, `ps`/`log show`),
  resource exhaustion beyond the D11 procedural gate,
  in-sandbox persistence (audited, not prevented),
  bind/listen if pf user matching cannot block it
  (proven or disproven at step 8), kernel exploits.
- Later/triggered: container or VM isolation for
  untrusted code or D2/D3 projects; sandbox-exec layer
  if D7b defers it; APFS volume cap if D11 defers it.
