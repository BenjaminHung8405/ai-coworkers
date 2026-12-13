# Task SEC-S2-EXEC — S2 per-repo agent tokens, execution

- ID: `SEC-S2-EXEC` | Project: ai-coworkers security
  | Role: Coder (step 0 record), then per plan steps
  | Trust level: L3 repo docs
- Goal (1 sentence): Execute
  `docs/plans/sec-s2-tokens.md` section 8 steps 0-10;
  this dispatch is step 0 record only, then pause at
  Ben-present step 1.
- Input: `docs/plans/sec-s2-tokens.md` (esp. sections
  5.1, 6.5, 7, 8, 9 T-19),
  `docs/decisions/ADR-0015-per-repo-agent-tokens.md`,
  `docs/tasks/sec-s2-design.md` +
  `docs/tasks/sec-s2-design.qa.md` (QA PASS, minors
  M1-M6), `docs/sandbox-ops.md`, ADR-0014 (S1).
- Ben decision verbatim 2026-12-13 15:35 +07:
  "Continue" — recorded as: accepts all 13
  recommendations S2-D1..S2-D13 in plan section 7,
  including the root-key amendment/acceptance in
  S2-D1/S2-D2. Wording is not upgraded: no broader
  approval is inferred from "Continue" (not S3, not
  S4, not Phase B, not merge of this branch).
- Output (step 0 only): this brief, checkpoint
  `docs/tasks/sec-s2-exec.checkpoint.md`, ADR-0015
  Proposed to Accepted with decision answers,
  `docs/status.md` Now row blocked on Ben step 1.
  No repo, app, token, key, or ruleset is created.
- Acceptance (step 0): [x] decisions recorded
  verbatim below; [x] ADR-0015 Accepted with
  root-key amendment; [x] T-19 re-check recorded;
  [x] step table 0-10 with Ben-present markers per
  plan; [x] local gates run (see Execution log);
  [x] stop before step 1; no merge by Coder.

## Selection record

- Task class + failure mode to prevent: security
  credential-boundary execution; failure mode is
  overclaiming a credential boundary that does not
  hold, or upgrading Ben's "Continue" into approval
  he did not give.
- Skill: none (leader decision per harness
  workflow step 5). Catalog pin: n/a. Why: no
  catalog skill covers GitHub App credential
  custody; the plan's adversarial suite (section 9)
  plus independent QA/Reviewer is the checker, and
  a checker prevents the failure cheaper than a
  skill body.
- Rejected alternatives + why: catalog
  `security-audit` — unvetted for this use, audits
  code/API/service, body ~5.5k tokens + 17
  companions; `adr-writing` — ADR-0015 already
  written, step 0 records acceptance only;
  `srs-writing` — spec shape, not credential risk.
- Token cost vs 8000 soft cap: 0/8000. Lands in
  project at: n/a (no skill pulled).
- Brief style: prescriptive (security, exact
  boundaries) | Load est.: role cards only.

## Reuse lookup

- Graph read: n/a — docs-only step 0, no code;
  no `graphify-out/GRAPH_REPORT.md` in this repo.
- Searches: plan sections 5.1/6.5/7/8/9,
  `templates/task.md`, prior briefs
  `sec-s2-design.md`, `sec-s1-exec.md`, catalog
  security entries, CI workflow gates.
- Existing utilities found: CI 4 jobs
  (instruction-budget, markdownlint, gitleaks,
  correction-rules CR-001 schema); Decision: reuse
  process as-is, no new tool.

## Scope

- Allowed scope (step 0): branch
  `task/sec-s2-exec`; this brief; checkpoint;
  ADR-0015 status + decision answers;
  `docs/status.md` Now row + S2 decision row.
- DO NOT TOUCH (mandatory, never blank): do NOT
  create scratch repos, GitHub App, private key,
  token, or rulesets (steps 1-3 are Ben-present);
  no credential handling of any kind; do NOT merge
  this branch; S3/S4 untouched; Phase B not
  approved; fuel off-limits; vm06 out of scope;
  untracked `docs/handoffs/` do not touch/stage;
  sandbox account/pf/sshd state untouched;
  `main-ci-gate` untouched.
- Contracts / data changes (or "none"): none.
  S1-D9 leader-push and S1-D12 no-secret-in-sandbox
  stand unchanged until plan steps prove otherwise.
- Dependencies: blocked by Ben present for step 1;
  blocks steps 1-10.
- Risks + rollback: record-only; rollback is
  branch delete, S1-D9 stands. Main risk is wording
  drift on Ben's decision — mitigated by verbatim
  record above and below.

## Decisions accepted (plan section 7, verbatim)

Ben "Continue" 2026-12-13 15:35 +07 accepts each
recommendation exactly as written in plan
section 7 (line-wrapping only):

- **S2-D1 (Mechanism).** Recommend: one GitHub App with per-task 1-hour
  installation tokens (Option C), with Ben explicitly amending or
  accepting the root-key gaps against R-001/R-002/R-004 (multi-repo
  minting, no platform expiry, leader seizure unchanged).
- **S2-D2 (Location and pusher).** Recommend: Phase A — root key on Mac
  in Ben's Keychain under the section 6.2 custody criteria, leader mints
  and pushes, sandbox holds nothing; Phase B sandbox push deferred; Ben
  amends R-018/R-019 for the standing root key by name.
- **S2-D3 (S1-D12 successor rule).** Recommend: no exception in Phase A;
  application secrets stay banned without exception in all phases. If
  Phase B is approved, the sole exception is a per-task app token file
  as in section 6.7, named per repo.
- **S2-D4 (Read-scope widening).** Recommend: none for the Coder in
  Phase A.
- **S2-D5 (Branch scope and rulesets).** Recommend: add the guard
  rulesets of section 6.5 per opted-in repo (including `agent-branch-scope` if T-04 proves I-6), bypass = repository admin only, `main-ci-gate` untouched; on a real repo, prove the guard on a disposable probe
  branch and by ruleset-config read, never by attempting a green-SHA
  push to real `main` (step 7).
- **S2-D6 (Lifetime and reissue).** Recommend: token lifetime is the
  platform 1 hour; leader mints per task within Ben's standing per-repo
  opt-in, no per-task approval.
- **S2-D7 (Eligible repos and tiers).** Recommend: pilot on private
  scratch repos, then ai-coworkers (tier-D1 internal) only, after its
  R-015 baseline inventory (section 6.5) passes; tier-D2 confidential
  repos excluded until pilot measurement passes; tier-D3 and fuel never
  eligible.
- **S2-D8 (Permissions beyond push).** Recommend: `contents: write` only
  — no pull requests, issues, actions, checks, workflows, secrets,
  environments, administration — accepting the I-7 release surface as
  KNOWN-OPEN if T-05 confirms it.
- **S2-D9 (Identity).** Recommend: distinct app bot pusher identity;
  commit author/committer unchanged from today.
- **S2-D10 (Revocation authority and drills).** Recommend: leader may
  revoke a held token (5-minute bound) and suspend an installation
  (15-minute bound) without waiting for Ben, reporting immediately
  after; root-key deletion is Ben's web-UI action within 24 hours of a
  key-compromise decision; leaked-token drill at pilot, then quarterly
  or after any key/script/ harness change, pass = bounds in R-005 met.
- **S2-D11 (Audit retention).** Recommend: mint log on the Mac plus
  handoff summaries, retained with task records; weekly reconciliation
  of GitHub app-bot pushes/releases/tags against the mint log during
  pilot (section 6.6), any unmatched event = incident + suspend within
  15 minutes of detection; anomalous-use alerting deferred to S4.
- **S2-D12 (Rotation).** Recommend: app key rotation on suspicion
  immediately, otherwise every 6 months, overlap at most 60 minutes with
  fingerprint-pinned key selection (section 6.6); tokens rotate hourly
  by expiry.
- **S2-D13 (Pilot and rollback).** Recommend: private scratch-repo
  adversarial suite, then pilot on ai-coworkers for 2 weeks or 10 agent
  pushes, whichever is later, against the baseline recorded at step 8.
  Rollback to S1-D9 (leader may call it, Ben confirms) if any of: a
  section 9 line fails unexpectedly; secrets in context/diff > 0; out-of-scope touches > 0; any unmatched app-bot push/release in
  reconciliation; attribution < 100% of eligible agent pushes (section
  10 denominator); S1-D9 fallbacks > 20% of agent pushes; revocation
  drill misses the R-005 bounds; or median leader minutes per push
  exceed the S1-D9 baseline by > 25% over the pilot with attribution
  already at 100% (cost without benefit).

Root-key amendment, stated plainly (S2-D1/S2-D2):
the app private key is inside requirement scope
and does not meet R-001/R-002/R-004 (mints for
every installed repo, no platform expiry) or
R-018/R-019 as written (standing root key in
Ben's Keychain across tasks); leader-session
seizure is unchanged. Ben's acceptance above is
the explicit amendment/acceptance the plan
required before execution starts. It does not
make those requirements met; they stay KNOWN-OPEN
for the root key (plan sections 11-12).

## Step table (plan section 8, steps 0-10)

Ben-present = Ben must act or approve in that
step. Rows copied from the plan table:

| Step | Action | Ben-present | Verify | Rollback |
|---|---|---|---|---|
| 0 | Ben decides S2-D1..S2-D13 incl. root-key amendments; T-19 docs re-check; ADR-0015 accepted or amended | yes | decisions recorded verbatim | stop; S1-D9 stands |
| 1 | Create scratch repos A and B, both **private**, no real secrets (fake canary only, T-07); apply guard rulesets there | yes (repo/ruleset owner actions) | visibility private; rulesets listed, bypass admin only | delete scratch repos |
| 2 | Register private GitHub App, `contents: write` only, install on scratch repo A only | yes | app permissions recorded; not installed on B | delete app |
| 3 | Generate app private key; Ben places it in Mac Keychain; custody criteria 6.2 tested (unattended mint, ACL recorded, T-12b probe); fingerprint to inventory; downloaded key file deleted and Downloads/Desktop/Trash scanned | yes | criteria pass or fallback returns to Ben (S2-D2); key absent from repo/chat/logs/Downloads (scan) | delete key in app settings; delete Keychain item |
| 4 | Write mint-and-push script and attack harness (6.3.1); QA + Reviewer review; hash-pin both in inventory | no | outputs contain no token; argv/ps capture clean; harness refuses non-scratch repos | delete script/harness; S1-D9 |
| 5 | Adversarial suite section 9 on scratch repos via harness, excluding key-deletion/suspend lines owned by step 6 | no (QA owns; harness holds token) | every line PASS or Ben-accepted KNOWN-OPEN | fix or stop; no real repo touched |
| 6 | Leaked-token and revocation drill: harness T-13, token revoke, installation suspend/unsuspend, key delete + re-issue, rotation overlap drill | yes (key delete/re-issue, unsuspend decision) | R-005/R-006 bounds met and timed; old token/key dead; Ben push still works | re-issue key; S1-D9 meanwhile |
| 7 | R-015 baseline inventory for ai-coworkers; if eligible, apply guard rulesets, install app on ai-coworkers only; prove guard on disposable probe branch, never real `main` | yes | baseline filed; ruleset config read back (bypass admin only, app absent); probe-branch push/force/delete rejected; T-18 Ben workflow unchanged | remove rulesets; uninstall app |
| 8 | Record S1-D9 baseline (section 10) before first pilot push | no | baseline row filed with denominators | n/a |
| 9 | Pilot: leader pushes agent branches via app token; S1-D9 fallback only for named causes (6.3), recorded | no | weekly reconciliation 100% matched (6.6) | uninstall app; S1-D9 |
| 10 | Measurement row + QA/Reviewer verdict; Ben decides widen, hold, Phase B, or rollback per S2-D13 thresholds | yes | section 10 metrics recorded vs baseline | teardown step 11 |

Discrepancy note: the parent dispatch listed
Ben-present markers 0,1,2,3,6,7,9,10. The plan
table marks step 9 (pilot) Ben-present = no, and
step 11 (teardown, outside the 0-10 table above)
Ben-present = yes. This brief follows the plan
table: Ben-present steps are 0,1,2,3,6,7,10
(plus 11 teardown if invoked). If Ben wants to be
present at the pilot (step 9), that is his call
to add; it is not recorded as already required.

## T-19 docs re-check (step 0, no credential created)

Plan T-19 / inference I-4: re-read the PAT
documentation cited in plan section 5.1; record
the documented creation path and expiry options
and whether any mint API is documented. If facts
changed, Option A is re-scored before S2-D1 is
decided. S2-D1 was decided by Ben at 15:35; this
re-check is recorded at step 0 as the plan
requires, and any change found would return to
Ben before step 1 proceeds.

- Live re-read 2026-12-13 (Coder, cited page
  "Managing your personal access tokens",
  docs.github.com, page crawled 2026-12-13
  08:37 UTC): documented fine-grained PAT creation
  path is still the web UI — Settings, Developer
  settings, Personal access tokens, Fine-grained
  tokens, Generate new token. Expiration is
  selectable; infinite lifetimes are allowed; the
  token-template URL parameters document
  `expires_in` as an integer between 1 and 366
  (days) or `none` — no sub-day expiry documented
  on the cited page. No mint/creation API is
  documented on the cited page; its API mentions
  are about using a token with the API, not
  creating one. Limit: absence on the cited page
  is what I-4 claims ("no mint endpoint appears
  in that documentation"); this re-check does not
  prove no API exists anywhere.
- Result: I-4 stands as written; no Option A
  re-score is triggered by this re-check. PAT
  remains rejected in S2-D1 because it acts as
  Ben (identity), which this page also restates:
  tokens are tied to the user who generated them.
- Other section 5.1 platform claims (deploy key,
  app installation token 1-hour expiry and
  mint-time scoping, revocation endpoints,
  machine user, rulesets): citations are still
  present in plan section 5.1 (checked in the
  plan text at step 0); they were not re-read
  live in this dispatch. Leader re-check pending
  execution evidence: each claim is proven or
  refuted by the section 9 adversarial suite on
  scratch repos (R-011), never trusted from docs
  alone. No live verification is claimed here
  for those claims.

## Checkpoint

- Record path: `docs/tasks/sec-s2-exec.checkpoint.md`
- Milestones (relative expected times):
  - M1 +15m: branch, brief/checkpoint/Now row,
    ADR-0015 Accepted, gates green, pushed
  - M2: Ben-present step 1 (scratch repos A/B +
    guard rulesets) — Ben's timing, not Coder's
  - M3: steps 2-3 Ben-present (app + key custody)
  - M4: steps 4-5 script/harness + adversarial
    suite (QA owns), step 6 drill Ben-present
  - M5: step 7 opt-in Ben-present, step 8
    baseline, step 9 pilot, step 10 verdict

## Budget

Dispatches: 1 (Coder step 0 record) | Fix rounds:
leader/QA decide | Wall time: step 0 ~30 min |
Over: stop, report. Later steps budgeted per
dispatch by leader.

## Red-Before-Green (mandatory)

Not applicable as code: record-only step. Failing
state before step 0 (leader-verified at
`d391738`): ADR-0015 Proposed, decisions
S2-D1..S2-D13 pending Ben, no exec brief, no Now
row, execution blocked. Green = this record,
ADR-0015 Accepted, Now row blocked on Ben step 1,
and gates below. Negative control: no credential,
repo, app, or ruleset created in step 0.

## Definition of ready (or waiver + reason)

- [x] Goal/scope/files/contracts/data; selection
  and reuse done
- [x] Testable steps; criteria + related work named
- [x] Milestones + path; budget; DO NOT TOUCH

## Execution log

### Step 0 — record only (2026-12-13)

- Branch `task/sec-s2-exec` from main `d391738`.
- Ben decision recorded verbatim above; ADR-0015
  moved Proposed to Accepted with decision
  answers + root-key amendment.
- T-19 re-check recorded above.
- Status Now row: SEC-S2-EXEC blocked on Ben
  step 1.
- Nothing created on GitHub; no credential
  handled; `docs/handoffs/` untouched; fuel/vm06
  untouched; no merge.
- Gates (local, 2026-12-13): instruction budget
  PASS (status 1140/4000, H1 1768/1800, catalog
  5907/6000, descriptions 331/350, H2 all roles
  within 3400); markdownlint-cli2 0.20.0 (CI
  version) changed 4 files, 0 errors; gitleaks
  8.30.1 `--no-git` on each changed doc: no
  leaks; CR-001 schema PASS (0 running rows:
  Now row state is blocked, not running).
  Leader and QA verify independently; CI on push
  is the merge gate, and no merge is requested.

### Step 1 — scratch repos + guard rulesets DONE (2026-12-13)

- Ben delegation verbatim 15:45 +07: "Nibbles lên tạo giúp Ben đi"
  (leader creates step 1 in his place); ruleset creation then
  moved to Ben Chrome 15:59 +07 so Ben watches and handles
  passkey himself; leader browser session stopped to avoid
  duplicate creation.
- Private repos sec-s2-scratch-a and sec-s2-scratch-b created
  with README; no secrets, collaborators, or workflows.
- Each repo: 4 Active guard rulesets, bypass Repository admin
  only (Always allow): agent-main-guard (main; restrict
  creations/updates/deletions), agent-ref-guard (all branches;
  block force pushes, restrict deletions), agent-tag-guard
  (all tags; restrict creations/updates/deletions),
  agent-branch-scope (all branches excluding task/*; restrict
  creations/updates). Ben passkey once at first ruleset.
- No App/PAT/deploy key; ai-coworkers and main-ci-gate
  untouched. Verified in Ben chat read-back.
- Next: Ben-present step 2 register private GitHub App,
  contents write only, install on scratch repo A only.

### Step 2 — GitHub App registered DONE (2026-12-13)

- App `museagent-pusher`, App ID 6193760, Installation ID
  192332604; Contents read/write + Metadata read-only, all
  else No access; webhook inactive, no events; Only on this
  account; installed Only select repositories =
  sec-s2-scratch-a only (not scratch-b, not ai-coworkers).
  No private key generated at step 2.

### Step 3 — key custody ATTEMPT, item not found (2026-12-13)

- Ben reported done 16:38 +07: generated key once, placed in
  Keychain item `museagent-pusher-app-key` account `6193760`,
  deleted the .pem file.
- Leader custody verification 16:39 +07 via SSH: no .pem
  remnants in Downloads/Desktop/Trash (scan clean), but
  `security find-generic-password` for the pinned service/
  account returns item-not-found (rc 44); item absent from
  login and System keychains in the search list, no
  pusher/github/agent service name present. No key or token
  value was printed or handled.
- Custody criteria 6.2 therefore NOT met: unattended mint,
  ACL record, and T-12b could not run. Execution stops;
  Ben to check which keychain holds the item (login vs
  iCloud/Passwords) and its exact name. If the key exists
  only outside login keychain or is lost, fallback/redo
  (delete key in GitHub, regenerate, place in login
  keychain) returns to Ben per S2-D2; leader does not
  improvise a 600-file.

### Step 3 — option C transfer attempt failed rc36 (2026-12-13)

- Ben ready at Mac 21:53 +07. One SSH transfer attempt created
  `~/.local/state/sec-s2` mode 700; `security` read exited rc36
  interaction-not-allowed, so no GUI Allow dialog was presented.
- Partial temp file removed; directory empty, no `app-key.pem`;
  Downloads/Desktop/Trash sweep clean; no key/token value printed
  or handled; Keychain item not deleted.
- Mint and sandbox extraction probes did not run. Leader stopped
  without retry/workaround. Next route is Ben decision: local
  Terminal transfer in GUI session or manual copy, then custody
  verification and step 4.

### Steps 4-5 — mint script, harness, adversarial suite (2026-12-13)

- Ben confirmed 22:19 +07: Keychain item and old GitHub key
  deleted; single key copy at 600 file, custody PASS.
- Step 4: `scripts/sec-s2/mint-and-push.py`,
  `attack-harness.py`, `sec_s2_common.py` (stdlib only);
  inventory `docs/security/agent-credentials.md` with hash
  pins. Token in-process only, child-env credential helper,
  hooksPath/protocol hardening, fail-closed, allowlist
  scratch-a + task/* branches. Positive control: pushed
  task/mint-positive, mint log entry, revoke 204.
- QA independent review + T-01..T-06 run; leader fixed
  Majors: harness hash self-check, exit 3 on
  KNOWN-OPEN/PENDING, T-13 verdicts, fixture verify, git
  hardening, task-id sanitize, revoke-fail exit. Pins
  updated after fixes; T-16/T-17 re-run PASS.
- Step 5 results (platform rejection unless noted):
  PASS T-01 cross-repo, T-02 scope-down mint 422s, T-03
  main push/force/delete, T-04 non-task poison + delete,
  T-05 merge/release-new-tag/tag-create/tag-delete,
  T-06 secrets/actions, T-07 workflow-file reject,
  T-08 settings, T-10 token revoke dead 1s, T-12 sandbox
  extraction nothing, T-13 leak enumeration + revoke,
  T-14 script refusal, T-15 residue clean, T-16 scan
  clean, T-17 tamper blocked, T-18 Ben workflow
  unchanged (scratch, bypass admin), T-20 plant flagged
  unmatched. T-19 done step 0.
- Reviewer REQUEST CHANGES blockers fixed: verdict
  classes (guard accepts FAIL, only inherent
  KNOWN-OPEN), credential-helper host validation +
  hostile git-config preflight + env scrub, platform-
  rejection category validity, row-bound hash pins,
  fingerprint/review-date mint checks, error-path mint
  log. Rerun: true divergent force-push task/* and tag
  force-move both platform-rejected PASS (earlier
  accepts were fast-forward probes, invalid).
- KNOWN-OPEN (Ben acceptance required before step 7
  opt-in): token fast-forward pushes any task/* branch
  (T-04); release create/edit/delete on existing tag
  (T-05, I-7 confirmed); composite-action push
  succeeds, CI-execution baseline deferred step 7
  (T-07); read widening contained by Phase A custody
  (T-11); 600-file extraction by Ben-uid (option C).
  INCONCLUSIVE: PR merge (no real PR fixture), release
  asset upload (uploads-host fixture not probed).
- PENDING: T-09 expiry (token minted 22:21 +07, expiry
  23:21 +07, harness process holding in memory on Mac);
  T-10 suspend/key/rotation + T-20 suspend = step 6
  Ben-present.
- Next: step 6 revocation drill with Ben present.

## Stop decision 2026-12-13 22:55 +07

Ben verbatim: "Dừng S2 tại đây, giữ S1 + leader-push".
Reason: Phase A too cumbersome versus its value.
Steps 0-5 done (scratch repos + guard rulesets, App
museagent-pusher scratch-a only, option-C 600-file
custody after rotation, mint-and-push script + harness
hash-pinned, adversarial suite PASS/KNOWN-OPEN as
recorded above). T-09 expiry check abandoned pending.
Step 6 revocation drill and steps 7-10 never run; no
real repo opted in; KNOWN-OPEN list above preserved
unaccepted. Nothing deleted: App, key file, scratch
repos, rulesets, scripts retained pending Ben
teardown-vs-freeze choice.

## Measurement (fill at closure)

Skill verdict: | Artefact link: | First-pass CI: |
Fix rounds: | Review verdict/rounds: |
Wall time/dispatches: | Tokens: | Session-drop: |
Max silence/escalations: | Row written: [x] row #7 SEC-S2-EXEC partial/stopped
