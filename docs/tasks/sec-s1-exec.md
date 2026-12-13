# Task SEC-S1-EXEC — S1 sandbox execution, phase 1 (steps 0-1)

- ID: `SEC-S1-EXEC` | Project: ai-coworkers (Mac security)
  | Role: Leader + Coder, then QA | Trust level: L3 repo docs
- Goal (1 sentence): Execute plan steps 0-1 only (record +
  clean shared surfaces, tighten Ben home + Code to 700,
  verify Ben services), then pause at Ben-present step 2.
- Input: `docs/plans/sec-s1-sandbox.md` sections 9-11;
  `docs/tasks/sec-s1-design.md` (design phase record);
  Ben approval 2026-12-13 09:28 +07 verbatim
  "Phê duyệt S1, thi hành" (approve S1, execute); Ben
  2026-12-13 11:10 +07 verbatim "continue" = accepts ALL
  recommendations D1, D2, D4-D12 in plan section 11:
  D1 username `museagent`; D2 direct SSH, dedicated key,
  `restrict,from=` VM Tailscale address; D4 slice-only
  default; D5 home + Code 700; D6 dogfood ai-coworkers
  in sandbox; D7a pf deny yes; D7b defer sandbox-exec
  (labelled KNOWN-OPEN); D8 random password entered
  hidden by Ben, account hidden from login window;
  D9 leader pushes, sandbox cannot; D10 standing
  account; D11 disk floor 10 GiB procedural gate;
  D12 no secrets in sandbox.
- Output: this brief with execution log (step 0/1
  evidence), checkpoint, status Now row; Mac state:
  cleaned `/private/tmp` + `/Users/Shared/SC Info`,
  home + Code 700. No account, sshd, or pf change.
- Acceptance: [x] step 0 record complete (perms/ACLs,
  dscl, config hashes + backups, authorized_keys parent,
  gitleaks presence, LaunchAgents, listeners, pf state,
  disk, service health, tmp/Shared inventory);
  [x] tmp/Shared cleanup verified, sockets excepted;
  [x] home + Code 700 verified; [x] new Ben SSH session,
  doan_cnw, n8n, OrbStack mounts, MySQL, adb, newsBot
  render dry check verified or honestly recorded;
  [x] local gates green; [x] stop before step 2.

## Selection record

- Task class + failure mode to prevent: macOS account
  boundary execution, phase 1; failure mode = wrong-
  target permission change or breaking Ben services
  (SSH, doan_cnw, n8n, OrbStack mounts, MySQL, adb,
  newsBot render).
- Skill: none (leader decision). Catalog pin: n/a.
  Why: prevented cheaper by the plan verify + rollback
  checklist (plan section 9 steps 0-1: record first,
  named service checks, `chmod 750 ~` / `755 ~/Code`
  rollback) than by any skill body.
- Rejected alternatives + why: catalog `security-audit`
  — not vetted; vet-on-first-pull would slow execution
  and it audits code, not the macOS account boundary.
  `adr-writing` — ADR-0014 already written; acceptance
  happens at plan step 10 close-out, not phase 1.
- Token cost vs 8000 soft cap: 0/8000. Lands in project
  at: n/a (no skill pulled).
- Brief style: prescriptive (security, exact boundaries)
  | Load est.: H2 coder n/a; brief chars/4 recorded at
  closure in measurement row (leader).

## Reuse lookup

- Graph read: n/a (docs + Mac permission change, no code)
- Searches: plan sections 9-11, measurement schema,
  `templates/task.md`, prior brief `sec-s1-design.md`
- Existing utilities found: CR-001 watchdog schema, CI
  4 jobs (budget, markdownlint, gitleaks, CR-001);
  Decision: reuse process as-is, no new tool.

## Scope

- Allowed scope (files/areas): this brief, checkpoint
  `docs/tasks/sec-s1-exec.checkpoint.md`, `docs/status.md`
  Now row + S1 decisions row; Mac: chmod Ben-owned
  top-level `/private/tmp` entries (sockets excepted),
  `chmod 700 "/Users/Shared/SC Info"`, `chmod 700 ~`,
  `chmod 700 ~/Code`, backup copies of sshd/pf config
  under `~/.local/state/sec-s1/` (700, Mac-only).
- DO NOT TOUCH (mandatory, never blank): NO sudo, NO
  user creation, NO sshd/pf changes (step 2+ are
  Ben-present hard stops); no S2-S4; no vm06; fuel
  off-limits; untracked `docs/handoffs/` do not
  touch/stage; no file deletion in tmp/Shared; do not
  restart any service; do not run newsBot daily
  pipeline/publish.
- Contracts / data changes (or "none"): none
- Dependencies: blocked by Ben present for step 2 after
  steps 0-1; blocks S1 steps 2-10
- Risks + rollback: anything running as another user
  reading Ben home breaks at 700 — step 0 record +
  named checks are the proof; rollback
  `chmod 750 ~`, `chmod 755 ~/Code`, stop, report.

## Checkpoint

- Record path: `docs/tasks/sec-s1-exec.checkpoint.md`
- Milestones (relative expected times):
  - M1 +10m: branch, brief/checkpoint/Now row pushed
  - M2 +30m: step 0 record + tmp/Shared cleanup verified
  - M3 +50m: step 1 chmod 700 + service checks verified
  - M4 +60m: gates green, pushed, pause at step 2

## Budget

Dispatches: 1 (Coder phase 1) | Fix rounds: leader/QA
decide | Wall time: ~60 min | Over: stop, report.

## Red-Before-Green (mandatory)

Failing state before phase 1 (leader-verified
2026-12-13 11:11 +07): home `drwxr-x---+` staff r-x,
Code 755, 218 Ben-owned top-level `/private/tmp`
entries with world-readable artefacts, `/Users/Shared/SC Info`
world-writable. Green = step 0/1 evidence below.

## Definition of ready (or waiver + reason)

- [x] Goal/scope/files/contracts/data; selection + reuse done
- [x] Testable steps; criteria + related work named
- [x] Milestones + path; budget; DO NOT TOUCH

## Execution log

Phase 1 executed 2026-12-13 11:12-11:14 +07 by Coder.
Heartbeat commit `a26f9a0` pushed before any Mac change.
No sudo, no user creation, no sshd/pf change, no service
restart, no deletion, `docs/handoffs/` untouched.

### Step 0 — record + clean shared surfaces

- Perms/ACLs before: home `drwxr-x---+` 750
  benjaminhung8405:staff, ACL `0: group:everyone deny
  delete`; `~/Code` `drwxr-xr-x` 755; `~/.ssh` 700;
  `~/Library` 700; `/Users/Shared` 777 root:wheel
  (sticky); `/private/tmp` 777 root:wheel (sticky).
- Users/groups: only uid >= 500 is benjaminhung8405
  (501, gid 20 staff, shell `/bin/zsh`, admin member;
  133 dscl user records total). `admin` members: root,
  benjaminhung8405, `_mbsetupuser`. `staff` membership:
  root (Ben via primary gid 20). `com.apple.access_ssh`
  (399), `access_screensharing` (398), `access_ftp`
  (395), `access_remote_ae` (400) each nest the admin
  group, no direct extra members recorded.
- Config hashes + backups: `/etc/ssh/sshd_config`
  sha256
  `9cf76940a40c7b3db663d5587a48f28217d3058196c36c4eeb09765533e04cec`;
  `/etc/pf.conf` sha256
  `6fb5b260918922ca5ca4dfb296967d8edb9c12f2c043f26b64590758441d682d`.
  Backup copies Mac-only in `~/.local/state/sec-s1/`
  (dir 700, `sshd_config.bak` + `pf.conf.bak` 600,
  hashes match originals; not in repo). Full tmp/Shared
  top-level inventories saved there as JSON 600.
- `/etc/ssh/authorized_keys` parent dir: absent
  (step 5 must create it root-owned first, per plan m5).
- gitleaks: Mac present `/opt/homebrew/bin/gitleaks`
  8.30.1; leader VM absent (`gitleaks: command not
  found`). Per plan m2, provisioning/import must abort
  until leader-side gitleaks exists — recorded now,
  blocks later provisioning, not steps 0-1.
- LaunchAgents (user): `com.ben.doancnw`,
  CocCoc updater/keystone x3, Google updater/keystone
  x3, `com.omniroute.daemon`, `com.tiktok.pick`,
  `sh.brew.mysql@8.4`. System `/Library/LaunchAgents`:
  empty listing.
- Listening TCP (lsof, deduped): ControlCenter
  `*:5000`, `*:7000`; rapportd `*:49152`; OrbStack
  `127.0.0.1:32222`, `[::1]:32222`, `127.0.0.1:49239`,
  `*:10883`, `127.0.0.1:5678` (n8n), `*:19001`,
  `*:6003`; mysqld `127.0.0.1:3306`, `127.0.0.1:33060`;
  php doan_cnw `127.0.0.1:8081`; node `*:20128`,
  `127.0.0.1:20131`, `127.0.0.1:20132`,
  `127.0.0.1:7265`; Spotify `127.0.0.1:7768`,
  `*:57621`; adb `127.0.0.1:5037`.
- pf state: `pfctl -s info`, `-s Anchors`, `-s all`
  all fail without sudo: `pfctl: /dev/pf: Permission
  denied` (exit 1). Recorded, no sudo used; pf state
  must be read at Ben-present step 7a.
- Disk: 26 GiB free (228 GiB volume, Data 88% used);
  above D11 floor 10 GiB.
- Service health before: doan_cnw HTTP 200, n8n HTTP
  200, MySQL root via `/private/tmp/mysql.sock`
  `SELECT 1` ok (Ben OS user denied without password,
  baseline; no `~/.my.cnf`), adb server up, no device
  attached, OrbStack Running, containers healthy
  (aero_mosquitto/proxy/ui/backend/timescaledb,
  n8n-n8n-1 up).
- `/private/tmp` inventory: 219 top-level, 218
  Ben-owned (199 files, 17 dirs, 2 sockets), 1 root
  (`powerlog`). Ben group/other bits nonzero on 217,
  world-readable 186. In-use check (lsof): open
  tmp files were unlinked (omniroute logs, php
  `.ZendSem`) plus same-uid git fsmonitor holding
  `sched-fix-15-18` dir; chmod go-rwx does not affect
  owner access, so no in-use exception beyond sockets.
- Cleanup: `chmod go-rwx` on 215 Ben-owned top-level
  tmp entries, 1 already go-none, 0 failures, 0
  deletions. Exceptions left: sockets `mysql.sock`,
  `mysqlx.sock` (777, MySQL), root-owned `powerlog`.
  Verify after: zero Ben-owned non-socket top-level
  entries with group/other bits in `/private/tmp`.
- `/Users/Shared` inventory: 6 top-level, 2 Ben-owned:
  `SC Info` dir 777 (empty) and `.betamigrated` file
  644 (empty); 4 root-owned. Cleanup: `SC Info` to
  700, `.betamigrated` to 600 (recorded extra, same
  shared-surface purpose). Verify after: zero
  Ben-owned entries with group/other bits in Shared.
  Dispatch rule from now on: no task logs in shared tmp.

### Step 1 — home + Code 700, verify

- `chmod 700 ~ ~/Code` done. Verify: both
  `drwx------` 700 benjaminhung8405:staff; home ACL
  `everyone deny delete` unchanged.
- Fresh Ben SSH session (new mac-ssh.sh call): ok,
  user benjaminhung8405, home/Code 700.
- doan_cnw `127.0.0.1:8081` HTTP 200; n8n
  `127.0.0.1:5678` HTTP 200 (post-chmod, no restart).
- OrbStack Running; all 7 containers still up,
  aero_* healthy. Mosquitto bind mounts under
  `~/Code/aeroponics-project/mosquitto/config/`
  (acl ro, mosquitto.conf ro, passwd rw) listed by
  inspect, and in-container `ls -l` of all three
  config files succeeded post-chmod (metadata only,
  passwd contents not read); health healthy.
- MySQL: root `SELECT 1` via socket ok post-chmod,
  TCP 3306 open. adb: server responds, version
  1.0.41, `adb devices` empty — phone absent,
  recorded honestly; server did not die.
- newsBot render dry check: `~/Code/techdailyvn-render`
  present, `render.mjs` + `upload.mjs` pass
  `node --check`. Daily pipeline/publish NOT run.
- No verify failure, so no rollback. Phase 1 stops
  here; step 2 (user creation) is Ben-present.

### Gates (phase 1)

Budget PASS (status 992/4000, all caps pass);
markdownlint-cli2 0.20.0 changed 3 files 0 errors;
gitleaks 8.30.1 `--no-git` on each changed doc: no
leaks; CR-001 schema PASS (1 running row). Leader +
QA verify independently; no merge by Coder.

## Measurement (fill at closure)

Skill verdict: | Artefact link: | First-pass CI: |
Fix rounds: | Review verdict/rounds: |
Wall time/dispatches: | Tokens: | Session-drop: |
Max silence/escalations: | Row written: [ ]
