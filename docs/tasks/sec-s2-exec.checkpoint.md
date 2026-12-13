# Checkpoint — SEC-S2-EXEC

- Step: step 2 DONE (App museagent-pusher registered,
  App ID 6193760, Installation ID 192332604, Contents
  write + Metadata read only, webhook inactive, Only on
  this account, installed only sec-s2-scratch-a, no
  private key yet); paused before Ben-present step 3
  (key custody)
- Done: branch `task/sec-s2-exec` from main
  `d391738`; brief `docs/tasks/sec-s2-exec.md`
  with Ben verbatim "Continue" 2026-12-13
  15:35 +07 accepting S2-D1..S2-D13 incl.
  root-key amendment, step table 0-10 per plan
  (step 9 discrepancy noted), T-19 re-check;
  ADR-0015 Proposed to Accepted; status Now row
  blocked on Ben step 1
- Next milestone: Ben-present step 3 — generate private
  key once, Ben places it in login Keychain, custody
  criteria 6.2 tested (exact instructions in leader
  report to Ben)
- Blocker: Keychain item museagent-pusher-app-key absent from login/System keychains (hard stop;
  no key material handled by leader/Coder)
- Gates: budget PASS (status 1140/4000);
  markdownlint-cli2 0.20.0 4 files 0 errors;
  gitleaks 8.30.1 no leaks on changed docs;
  CR-001 schema PASS (0 running rows, blocked)
- Artefact: `docs/tasks/sec-s2-exec.md`
- Last activity: 2026-12-13 16:45 +07

## Now

| Field | Value |
| --- | --- |
| Task id | SEC-S2-EXEC |
| Owner | Coder (subagent) |
| State | blocked |
| Current step | Step 3 option C transfer attempt failed rc36; blocked on Ben transfer route |
| Done | Decisions verbatim; ADR-0015 Accepted; step 1 rulesets; step 2 App 6193760 inst 192332604 scratch-a only |
| Last activity | 2026-12-13 21:53 +07 |
| Next milestone | Ben chooses local-Terminal transfer or manual copy; then custody verification |
| Checkpoint pointer | `docs/tasks/sec-s2-exec.checkpoint.md` |
| Blocker | SSH security read rc36 interaction-not-allowed; no GUI Allow dialog presented |
| Artefact | `docs/tasks/sec-s2-exec.md` |

## 2026-12-13 16:50 +07 custody recheck

Ben "rồi á" after checking Keychain. Item museagent-pusher-app-key/6193760 now present in login keychain (created 09:49:59Z), no .pem remnants. Value read via SSH: rc 36 interaction-not-allowed, 0 bytes — ACL requires GUI approval; unattended mint criterion FAILS as-is. No key/token value printed or touched. Blocked on Ben S2-D2 decision: Always-Allow security tool (custody procedural KNOWN-OPEN), signed helper in ACL, 600-file fallback, or stop at S1-D9.

## 2026-12-13 21:41 +07 S2-D2 amendment: option C

Ben chose C verbatim relay: file 600 fallback for S2 key custody. Amendment to S2-D2: root key moves from login Keychain item museagent-pusher-app-key to a 600 file under a 700 directory in Ben home (leader pins path ~/.local/state/sec-s2/app-key.pem), knowing extraction is strictly worse (any Ben-uid process reads silently, no ACL/prompt, KNOWN-OPEN) and better only on unattended mint. Keychain item deleted by Ben after leader verification passes, so exactly one copy exists. Transfer is Ben-present: Ben clicks Allow once (not Always Allow) while leader script writes Keychain to file in-process, value never printed/logged/argv. Then leader verifies perms, unattended mint probe scoped sec-s2-scratch-a with immediate token revocation, sandbox/other-uid extraction probe, remnant sweep, fingerprint to inventory. Blocked on Ben-present transfer.

## 2026-12-13 21:53 +07 option C transfer attempt

Ben ready at Mac. One leader transfer attempt via SSH created
`~/.local/state/sec-s2` mode 700, then `security` read of item
`museagent-pusher-app-key`/6193760 exited rc36
interaction-not-allowed before any GUI Allow dialog could be used.
Partial temp file was removed; directory is empty, no
`app-key.pem`, Downloads/Desktop/Trash sweep clean, no key/token
value printed or handled. Mint and sandbox extraction probes did
not run because no key file exists. Keychain item was not deleted.
Leader did not retry or work around the one-attempt stop. Blocked
on Ben choosing a GUI-session transfer route (local Terminal command
run by Ben, or manual copy) before custody verification can proceed.

## 2026-12-13 22:15 +07 rotated key custody PASS

Ben local-Terminal transfer produced a single-line file: Keychain
password item had collapsed PEM newlines to spaces, JWT signing
failed. During diagnosis the old key content was printed into
leader context; value never reproduced anywhere, old key treated
as exposed and rotated. Ben generated a new App key and moved the
download directly to ~/.local/state/sec-s2/app-key.pem (never via
Keychain password item). Verification 22:15 +07, diagnostics line
count/exit codes/fingerprint only: dir 700, file 600 owner Ben,
1679 bytes, 27 lines, openssl parse rc 0, fingerprint prefix
a4384100dfcc7ce3. Unattended mint probe: JWT sign rc 0,
installation token minted 201 scoped only sec-s2-scratch-a,
contents write + metadata read, revoked immediately 204, no
dialog. Sandbox museagent read rc 1 Permission denied. Sweep
Downloads/Desktop/Trash/repo docs/logs: no other key copies.
Next: Ben deletes Keychain item museagent-pusher-app-key and
confirms old key deleted on GitHub; then step 4 mint-and-push
script + harness.

## 2026-12-13 22:30 +07 steps 4-5

Mint script + harness + inventory hash-pinned; QA review,
Majors fixed, pins updated. Adversarial suite: PASS lines
and KNOWN-OPEN (task/* force, release on existing tag,
tag force-move) recorded in brief. T-09 expiry pending
23:21 +07. Blocked on Ben-present step 6 revocation
drill + KNOWN-OPEN acceptance before step 7.

## 2026-12-13 22:55 +07 STOPPED by Ben

Ben verbatim: "Dừng S2 tại đây, giữ S1 + leader-push"
(Phase A too cumbersome versus value). Steps 0-5 done,
T-09 expiry abandoned pending, step 6+ never run, no
real repo opt-in, KNOWN-OPEN preserved unaccepted.
Nothing deleted; teardown vs freeze awaits Ben.
ADR-0015 stopped/superseded-by-decision. Measurement
row #7 written. Task closed on merge.
