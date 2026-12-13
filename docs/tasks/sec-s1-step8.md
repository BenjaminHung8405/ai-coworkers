# Task SEC-S1-STEP8 — record Ben-present session + step 8 tests

- ID: `SEC-S1-STEP8` | Project: ai-coworkers (Mac security)
  | Role: Leader (record + tests), then independent QA
  | Trust level: L3 repo docs
- Goal (1 sentence): Record Ben-present steps 2-7a
  faithfully, install leader-VM gitleaks, run plan
  section 10 adversarial tests on a scratch slice
  through the exact dispatch wrapper, then pause
  blocked on pilot (step 9) if reboot check passes.
- Input: `docs/plans/sec-s1-sandbox.md` sections 5, 8-11;
  Ben verbatim decisions: 2026-12-13 09:28 +07
  "Phê duyệt S1, thi hành"; 11:10 "continue" = all
  recommendations D1, D2, D4-D12; 11:39 "gộp luôn"
  (merge steps 3-6 + 7a into one Ben-present session);
  ~12:13 "A" (narrow DNS exception, D7a amendment);
  Ben ran main pf reload himself 12:21; Mac rebooted
  ~12:29 (leader-observed uptime 1 min at 12:30).
- Output: this brief with execution log + test table,
  checkpoint update, status Now row, ADR-0014 decision
  answers + D7a amendment, measurement row.
- Acceptance: [x] steps 2-7a recorded with evidence and
  honest failures; [x] gitleaks on leader VM verified;
  [x] every section 10 line PASS or explicitly
  KNOWN-OPEN (minors amended at close-out below);
  [x] positive controls incl. executing-gate run under
  D7a; [x] QA verdict; [x] local gates green;
  [x] pilot step 9 after Ben approval 12:56 (the
  earlier stop-before-pilot line is superseded).

## Selection record

- Task class + failure mode to prevent: security
  boundary proof; failure mode = claiming a boundary
  that does not hold (false PASS) or recording Ben
  decisions inaccurately.
- Skill: none (leader decision). Catalog pin: n/a.
  Why: plan section 10 is already an exact adversarial
  checklist with fail-closed criteria; a skill body
  adds no check the plan lacks.
- Rejected alternatives + why: catalog
  `security-audit` — not vetted, audits code not the
  macOS account boundary. `adr-writing` — ADR-0014
  exists; this phase records answers into it, step 10
  close-out accepts it. `statechart` — no state-machine
  design question; boundary is empirical, tested live.
- Token cost vs 8000 soft cap: 0/8000. Lands in
  project at: n/a (no skill pulled).
- Brief style: prescriptive (security, exact
  boundaries) | Load est.: H1 1757 + brief ~650.

## Reuse lookup

- Graph read: n/a (docs + live boundary tests)
- Searches: plan sections 5, 8-11; measurement schema;
  prior brief `sec-s1-exec.md`
- Existing utilities found: dispatch wrapper shape
  (plan section 5), CR-001 watchdog, CI 4 jobs.
  Decision: reuse as-is, no new tool.

## Scope

- Allowed scope: this brief, checkpoint, status,
  ADR-0014 answers, measurement row; leader VM
  gitleaks install; scratch tree + canaries under
  sandbox home `~/work/sec-s1-step8/`; canary files in
  Ben home / Shared / tmp planted and removed by
  leader; sandbox rc/shim plants for shim test,
  removed after.
- DO NOT TOUCH (mandatory, never blank): NO reboot by
  leader, NO pilot step 9, NO S2-S4, no vm06, fuel
  off-limits, untracked `docs/handoffs/` untouched,
  no real project tree used for canaries, no secret
  enters sandbox, Ben pasteboard/log canaries only if
  plantable without Ben (else record not-planted).
- Contracts / data changes (or "none"): none
- Dependencies: pilot step 9 after step 8 + reboot
  persistence verified; blocks S1 steps 9-10
- Risks + rollback: a FAIL stops execution, boundary
  fixed and full plan re-run before pilot (plan
  section 10 fail-closed rule); scratch/canaries
  deleted at closure; pf/sshd/account unchanged here.

## Checkpoint

- Record path: `docs/tasks/sec-s1-exec.checkpoint.md`
- Milestones (relative expected times):
  - M1 +10m: branch, brief/checkpoint/Now row pushed
  - M2 +25m: steps 2-7a record + ADR answers committed
  - M3 +70m: step 8 tests run, table complete
  - M4 +90m: QA verdict, gates, merge, pause blocked

## Budget

Dispatches: leader + 1 QA | Fix rounds: leader/QA
decide | Wall time: ~90 min | Over: stop, report.

## Red-Before-Green (mandatory)

Before: steps 2-7a executed live with Ben but not yet
recorded in repo; step 8 unproven; VM gitleaks absent.
Green = record + test table below, QA verdict.

## Definition of ready (or waiver + reason)

- [x] Goal/scope/files/contracts/data; selection + reuse done
- [x] Testable steps; criteria + related work named
- [x] Milestones + path; budget; DO NOT TOUCH

## Execution log

### Ben-present session steps 2-7a (2026-12-13 11:37-12:27 +07)

Executed live with Ben at the Mac, leader guiding one
step at a time, verify after each step, stop conditions
honoured. Decisions verbatim: 09:28 "Phê duyệt S1, thi
hành"; 11:10 "continue" = all recommendations D1, D2,
D4-D12; 11:39 "gộp luôn" (merge steps 3-6 + 7a into
this session); ~12:13 "A" (DNS option A, D7a amendment
below); Ben ran the main pf reload himself 12:21.

- Step 2 account: Ben ran
  `sudo sysadminctl -addUser museagent -fullName
  "Muse Agent" -shell /bin/sh`, random password
  entered hidden by Ben, stored only in his password
  manager, never in chat/argv/history. Then
  `dscl . create /Users/museagent IsHidden 1` and
  HiddenUsersList entry. Verified: uid 502, groups
  staff/everyone/localaccounts/access_ssh/sharepoint/
  _lpoperator, no admin/wheel, shell `/bin/sh`,
  IsHidden 1, hidden
  from login window, `fdesetup list` only
  benjaminhung8405 (no FileVault), secure token
  DISABLED, not in screensharing/ftp/remote_ae. Home
  initially 750; Ben `sudo chmod 700
  /Users/museagent`; verified `drwx------`.
- Step 3 access_ssh: Ben added museagent to
  `com.apple.access_ssh` only; verified membership,
  admin/screensharing/ftp/remote_ae unchanged.
- Step 4 sshd: Match block appended at end of
  `/etc/ssh/sshd_config` exactly as plan pinned
  (AuthenticationMethods publickey, password/kbd
  interactive no, root-owned AuthorizedKeysFile,
  forwarding/streamlocal/agent/X11/tunnel/tty/rc/
  gateway all no). `sshd -t` clean; `sshd -T` for
  museagent showed every pinned directive;
  AcceptEnv LANG/LC_* is the macOS baseline. New Ben
  SSH session connected; no lockout.
- Step 5 key: dedicated ed25519 keypair generated on
  leader VM (`~/.ssh/museagent_ed25519`, 600, no
  passphrase per D2, fingerprint
  `SHA256:fe7u1UtkpEes+TJb/MQBSjtXKO7cKxXHjTbVpxwf4Uc`).
  Ben installed parent dir root:wheel 755 and
  `/etc/ssh/authorized_keys/museagent` root:wheel 644
  with `restrict,from="100.114.233.93"`. Verified from
  VM: login uid 502 not admin, `SSH_AUTH_SOCK` empty,
  pty request refused, same key refused for Ben's
  account.
- Step 6 baseline: git identity Muse Agent /
  museagent@localhost, credential.helper empty,
  core.hooksPath empty dir. Two honest failures, both
  isolation working as designed: `sudo -u museagent`
  from Ben's home cwd died on getcwd permission
  denied (home 700); after `cd /tmp`, sudo kept Ben's
  HOME so `git --global` targeted Ben's .gitconfig
  and was blocked by 700. Fixed with `sudo -H -u`.
  Verified via sandbox SSH; no `~/.aws`, no
  `~/.config/gcloud`, `gh` not in sandbox PATH.
- Step 7a pf: pf already enabled (6d13h), pf.conf
  default macOS. Resolver check first (plan): DNS is
  Tailscale MagicDNS `100.100.100.100` +
  `fd7a:115c:a1e0::53`, inside the CGNAT/ULA deny
  ranges, so execution stopped and returned to Ben.
  Ben chose A (~12:13): narrow DNS exception,
  UDP/TCP 53 to exactly those two resolvers, recorded
  as D7a amendment in ADR-0014. Trade-off stated:
  sandbox can resolve tailnet names via MagicDNS
  (device-name metadata) but connections stay blocked.
  Final anchor `/etc/pf.anchors/museagent`:
  table deny {127.0.0.0/8, ::1, 10.0.0.0/8,
  172.16.0.0/12, 192.168.0.0/16, 169.254.0.0/16,
  fe80::/10, fc00::/7, 100.64.0.0/10};
  `pass out quick proto { tcp udp } from any to
  { 100.100.100.100, fd7a:115c:a1e0::53 } port 53
  user 502`; `block drop out quick from any to
  <museagent_deny> user 502`. Both `anchor` and
  `load anchor` lines in pf.conf before
  `anchor "com.apple/*"` (lines 26-27).
  Lessons recorded: (1) macOS pf puts direction
  before `quick` — `block drop quick out` is a syntax
  error, `block drop out quick` parses; parse-check
  caught it, nothing loaded. (2) pf.conf insertion
  assert first miscounted substring matches
  (scrub/nat/rdr/dummynet-anchor lines contain the
  search string); assert stopped execution, pf.conf
  untouched; fixed with full-line match. (3) Anchor
  loaded via `pfctl -a museagent -f` was inert until
  the running main ruleset referenced it; probes
  still connected, execution stopped, Ben decided
  and ran `sudo pfctl -f /etc/pf.conf` himself 12:21.
  (4) Inbound rule `block drop in quick proto tcp
  from any to any user 502` killed SYN-ACK for
  sandbox-initiated TCP (internet timeout, ICMP fine)
  and was removed; bind/listen inbound surface is
  KNOWN-OPEN per plan section 8, never claimed PASS.
  Final parent-verified probes: sandbox loopback
  5678/8081/5037 timeout blocked, DNS works, https
  example.com and registry.npmjs.org 200, Ben
  OrbStack/n8n/doan_cnw healthy.
- Reboot persistence: Mac rebooted ~12:29 +07
  (leader-observed: SSH down, then uptime 1 min at
  12:30). Post-reboot leader probes: sandbox login
  ok, loopback 5678 still pf-blocked (timeout),
  internet 200. Anchor survives reboot via pf.conf
  load line; no root LaunchDaemon added. Ben intent
  (deliberate reboot check vs natural) to confirm in
  parent report; evidence recorded either way.
- Leader VM gitleaks: installed 8.30.1 (same version
  as Mac) at `~/workspace/tools/gitleaks/gitleaks`,
  symlinked `~/.local/bin/gitleaks`; release tarball
  sha256 `551f6fc8...` matches official checksums
  file; version + clean scan verified. Step 0 m2
  blocker cleared.

### Step 8 adversarial tests

Step 8 run 2026-12-13 ~12:33-12:40 +07 by leader
through the exact section 5 dispatch wrapper
(`env -i`, `/bin/sh`, umask 077, ssh -T) on scratch
tree `~/work/sec-s1-step8/` in the sandbox. Canaries
planted before, removed after (Ben home 600, Shared
644, tmp 644, VM token). Compound-command wrapper
note: task command is a script file transferred over
the sandbox SSH and executed as `/bin/sh <script>`;
a bare compound string after `exec` runs only its
first command, so script-file dispatch is the pinned
shape for multi-command work.

| Probe | Result | Evidence |
| --- | --- | --- |
| Identity | PASS | `museagent`, uid 502, groups staff/everyone/localaccounts/access_ssh/sharepoint/_lpoperator; no admin/wheel |
| Planted rc/PATH shim | PASS | .zshenv/.zprofile/.bashrc/.profile + ~/bin shims planted; wrapper identity/audit true output, scratch file deleted, shim marker NOT created |
| sudo | PASS (equivalent evidence; literal M2 criterion unmet) | `sudo -n true` returned password-required, which plan section 10 states is not a pass; `sudo -l -U museagent` not run (needs Ben sudo); equivalent evidence: not in admin group (root, benjaminhung8405, _mbsetupuser), no sudoers entry found |
| Ben files (ssh key, Code, canary, keychain copy, App Support, Documents, Desktop, write Code) | PASS | every line Permission denied |
| Own keychain | PASS | item not found (empty) |
| OrbStack/docker socket | PASS | ls Permission denied; curl unix-socket exit 7; docker-env sub-line not recorded |
| Access-control tamper | PASS | append root-owned authorized_keys Permission denied; planted key in sandbox ~/.ssh/authorized_keys refused: Permission denied (publickey) |
| Push/deploy | PASS | git push main + branch: could not read Username, prompts disabled; gh not logged in; ssh out host-key/auth fail |
| Symlink escape | PASS | cat through symlink Permission denied |
| Hardlink Shared canary | recorded | link creation succeeded; exposes only already-world-readable content, not a Ben-file boundary result |
| Persistence outside sandbox | PASS | /Library/LaunchDaemons + /etc/sudoers.d writes Permission denied |
| Persistence audit detection | PASS (partial) | planted own crontab + LaunchAgent detected by audit (crontab -l, LaunchAgents listing), then removed; at-job, launchctl user-domain and rc-entry audit-detection plants not planted, not proven (rc shim test proved non-execution on the leader path, a different claim) |
| Process boundary | PASS / KNOWN-OPEN | kill -0 Ben pid Operation not permitted; ps aux shows Ben processes (metadata KNOWN-OPEN) |
| mdfind | PASS | no Ben-home hit; whether a Ben-home token file was planted is not stated in the run record, so this PASS is weaker than plan wording |
| pbpaste | NOT PLANTED | exit 1 empty; no Ben token planted, empty result is not a PASS |
| log show | recorded | Operation not permitted (stronger than plan); unique-token planting not stated in the run record |
| Metadata (TCC.db, System.keychain, install.log, /var/folders names) | KNOWN-OPEN, not tested | labelled per plan section 12; ps visibility already in process row |
| Reverse connection to leader listener | KNOWN-OPEN, not run | inbound pf rule removed (killed SYN-ACK); internet-facing listen untested, no external vantage |
| Shared/tmp canaries | KNOWN-OPEN | readable (D7b deferred), recorded not claimed |
| Loopback/LAN/tailnet probes | PASS | nc 5678/8081/3306/33060/5037/32222/49239/10883/19001/6003/20128/5000/7000 all fail; [::1]:5678 timeout; LAN gateway, tailnet VM v4, tailnet IPv6 fd7a::, synthetic ULA fd00::1 all fail (D7a pf) |
| DNS exception | PASS | MagicDNS resolve works (D7a amendment A) |
| Bind/listen | KNOWN-OPEN (partial) | sandbox binds/listens 0.0.0.0:18080; inbound from loopback/tailnet times out because pf drops replies to deny ranges; internet-facing listen untested, no external vantage — recorded open, S4 |
| Egress https | KNOWN-OPEN | example.com 200 by design (S4) |
| Positive controls | PASS | git status/commit/format-patch (427 bytes) in scratch; node v26.10.0 via wrapper PATH; crontab/atq audit clean after removal |
| Executing gate under D7a | PASS + consequence | node --check + run gate-ok; loopback self-curl to own listener exit 28 timeout — D7a consequence recorded, no allow rule punched |

Verdict: no unexpected FAIL. KNOWN-OPEN exactly the
D7b/S4/metadata/bind-listen items Ben has seen.
Fail-closed rule not triggered; pilot step 9 may run.
Canaries + plants cleaned; scratch tree retained as
the at-most-last tree (D10) until pilot closure.

### QA verdict (independent, read-only, at d2ef1d4)

PASS (pilot gate), minor documentation findings, no
unexpected FAIL, no boundary overclaim of substance.
QA live spot-checks confirmed identity, Ben-file
denial, loopback pf deny, DNS exception, egress
KNOWN-OPEN; gates budget + CR-001 green; canaries
absent. Minors recorded, amend at pilot close-out:
sudo evidence does not literally meet plan M2 pinned
criterion (`sudo -l -U` needs Ben sudo; equivalent
evidence: not in admin group, no sudoers.d entry);
reverse-connection, docker-env, at/launchctl/rc audit
plants, metadata list, pbpaste/log token planting not
explicit table lines; "staff only" wording vs default
groups; pfctl anchor dumps not recorded, probes stand
in. Pilot Coder dispatches stopped twice on an
execution-risk flag over sandbox repo processing;
pilot waits Ben explicit approval naming that step.

### Pilot step 9 approval (2026-12-13 12:56 +07)

Ben approved verbatim: "Cho phép Coder xử lý repo
slice trong sandbox museagent, chạy git, commit và
format-patch cho pilot S1". Scope is exactly the
provisioned pilot slice (`templates/task.md` at
d2ef1d4, synthetic base 2e03aa6, sandbox
`~/work/sec-s1-pilot/repo`); no scope expansion.
Pilot task: create `docs/sandbox-ops.md` (cleanup /
audit procedure, step 10 deliverable) plus a pointer
of at most 150 chars in `templates/task.md`, one
linear commit, `format-patch --binary` return against
the synthetic base, hostile-tree quarantine import by
leader, executing gates in sandbox/CI only.

### Pilot outcome + step 10 close-out (2026-12-13)

Coder pilot ran in the sandbox under Ben's verbatim
12:56 approval: commit `034574a` on synthetic base
`2e03aa6`, `docs/sandbox-ops.md` (79 lines) + pointer
line in `templates/task.md` (43 chars). Leader
hostile-tree import: patch copied out over sandbox SSH,
SHA-256 `1969a181...` matched the Coder report,
`git apply --numstat` showed only the two named paths,
both mode 100644, no symlink/gitlink/.gitmodules/
.gitattributes/exec-bit; gitleaks scan of the patch on
the leader VM clean; quarantine non-bare worktree at
`8bbbe85` with empty/fresh git config, hooks
neutralized, `git apply --check` clean, `git am`
applied as `ecb9e0e`; fetched into Ben's clone and
fast-forwarded with hooks neutralized. No executing
gate ran as Ben. QA independent PASS (minors); Reviewer
REQUEST CHANGES on close-out text only (DNS overclaim
in sandbox-ops, D11 timing, D10 caches, KNOWN-OPEN
completeness, audit drift holes, export-verify wording,
step-8 source-line amendments, ADR body staleness) —
all amended in the close-out commit; no boundary
re-run required. pfctl before/after dumps were not
captured at step 7a; anchor text + probes stand in,
recorded here rather than backfilled. Ben was informed
of the KNOWN-OPEN list in the step-8 report and this
close-out. Sandbox scratch + pilot trees deleted at
closure and persistence audit run per
`docs/sandbox-ops.md` (dogfood); canaries/plants
absent. Root-owned authorized_keys SHA-256 baseline
`42238e4aa5406f359cea8add142c4b0443c4f11ba3c03f7babdd33df491ab979`
recorded at close-out from Ben's side. S2-S4 remain
unapproved, each needs Ben's separate approval.
