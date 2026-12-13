# Plan — S2 per-repo agent tokens

- Date: 2026-12-13
- Author: BA (SEC-S2-DESIGN), sections 1-4; Architect
  sections follow in this file.
- Status: DRAFT for Ben's decisions, Architect fix
  round 1 after QA FAIL (F1-F10 in
  `docs/tasks/sec-s2-design.qa.md`). Design and plan
  only: no credential is created, handled, or stored
  under this task. Recommendations are unchanged
  except where a fix note says otherwise: decision
  IDs are now S2-D1..S2-D13, the root app key is
  inside requirement scope (section 3 preamble),
  release/branch-poisoning surfaces are KNOWN-OPEN
  unless T-04/T-05 prove otherwise, and rollback
  triggers are numeric (S2-D13).
- Ben approval verbatim 2026-12-13 13:15 +07:
  "Phê duyệt S2, thi hành" — S2 design proceeds;
  execution decisions return to Ben before any
  credential exists.
- Inputs: `docs/plans/sec-s1-sandbox.md` (esp. S1-D9
  leader-push, S1-D12 no secret injection, section 12 S2
  line), `docs/decisions/ADR-0014-agent-sandbox-account.md`
  (Accepted), `docs/sandbox-ops.md`, pain #15 in
  `docs/pain-points.md`, frozen spec section 4.9 in
  `docs/tasks/discovery-rebuild.md`.
- Brief: `docs/tasks/sec-s2-design.md`. S3 (provider
  tiers) and S4 (egress/audit) are untouched; fuel is
  off-limits; vm06 is out of scope.

## 1. Problem and threat model (BA spec)

### 1.1 What S1 left open

S1 mechanized one boundary: the Coder runs as the
sandbox user `museagent`, with only the current slice
in reach, no stored credentials, and no push path
(ADR-0014 decisions 4-5). Two S1 decisions define the
gap S2 addresses:

- **S1-D9 leader-push.** The sandbox cannot push; the
  leader inspects the returned tree (hostile-tree
  import, S1 plan section 6) and pushes the branch as
  Ben. Consequence accepted in S1: one extra leader
  step per task, and every agent-authored push is made
  with Ben-adjacent credentials under Ben's identity.
- **S1-D12 no secret injection.** No env-value or file
  secret enters the sandbox; a slice that cannot run
  without a secret runs with a fake or does not run.
  Any S2 credential that enters the sandbox is a
  successor rule to S1-D12, not a silent exception to it.

S1 plan section 12 names the S2 line verbatim in
substance: per-repo short-lived agent tokens, sandbox
branch push, leaked-token drill. Pain #15 requires
least-privilege execution and tiered context, with
metrics "out-of-scope touched = 0; secrets in
context/diff = 0". The frozen spec (section 4.9,
actor 2) states the target shape: the agent never
operates with Ben's personal credentials; agent
tokens are separate, fine-grained per repo,
short-lived, no admin, no production, no billing;
losing one token loses one repo/slice, and revocation
does not disturb Ben's access.

### 1.2 Blast radius today

- **Sandbox session** (injection, malicious
  dependency): reach is the current slice only, plus
  exfiltration of that slice while egress is open
  (S4, KNOWN-OPEN). Why: uid separation, slice-only
  provision, no credential in the sandbox (S1-D9/S1-D12).
- **Leader session or Ben-adjacent git credential:**
  reach is every repo Ben can reach, branch and main
  push, repo-settings adjacency, and Ben's identity
  on every push. Why: the leader pushes as Ben (S1-D9);
  no per-repo agent credential exists to revoke
  instead. Phase A does **not** shrink this row: the
  leader still SSHes to the Mac as Ben, runs the mint
  script as Ben, and that script uses Ben's Keychain.
  A seized leader session keeps every-repo reach
  (section 11, KNOWN-OPEN against R-002). Phase A
  de-risks loss of the *push token*, not loss of the
  leader session.
- **Returned agent code:** contained by hostile-tree
  import — quarantine inspection, secret scan,
  executing gates in sandbox/CI only, never as Ben
  (S1 plan section 6), with branch protection and
  required checks as backstop.
- **One agent task:** no credential to leak;
  persistence inside the standing sandbox account is
  audited, not prevented (S1-D10, `docs/sandbox-ops.md`).

The asymmetry is the problem: S1 shrank the Coder's
blast radius to one slice, but the push step still
concentrates risk in the leader's Ben-adjacent
credential and identity. A compromised or injected
leader step, or theft of that credential, reaches all
repos at once, and revoking it disturbs Ben's own
access. Pushes are also unattributable: agent work
arrives under Ben's identity, so audit cannot separate
Ben's pushes from agent pushes. S2 Phase A fixes the
attribution and the revocability of the push step and
bounds a leaked push token to one repo for one hour;
it does not fix leader-session seizure, and no claim
below may be read as if it does.

S2 must not trade this for a worse shape. Introducing
a credential creates a new secret that can leak
through the sandbox (egress is still open until S4),
widen read scope beyond the slice, trigger CI with
repo secrets, or push past branch protection. A
design that cannot beat the S1-D9 status quo on
push-token blast radius, attribution, and revocability
must say so; keeping leader-push is a valid S2
outcome.

### 1.3 Threat actors in scope for S2

Numbering follows the frozen spec section 4.9.

1. **Provider / insiders / retention.** Out of scope
   for S2 (S3). One S2-relevant slice: a credential
   value must never enter model context, so it cannot
   leak to a provider (R-009).
2. **Attacker seizes account / token.** Primary S2
   actor, split honestly: (a) theft of an agent push
   token — Phase A bounds this to one repo, one hour,
   ruleset-limited; (b) seizure of a sandbox session
   holding one — Phase A holds none there; (c) seizure
   of the leader session / Ben credential — Phase A
   does not de-risk this (leader-as-Ben SSH, script
   execution as Ben, and Keychain use all remain), so
   (c) is KNOWN-OPEN, not a Phase A benefit.
3. **Prompt injection.** Injected instructions in the
   slice, issues, or dependency content steering the
   Coder to push to the wrong repo/branch, exfiltrate
   a credential, or modify workflows. Controls must
   hold when the model obeys the injection.
4. **Malicious skill / MCP / dependency.** Install
   scripts and tests run as the sandbox uid; anything
   readable by that uid is readable by them.
5. **Agent self-leaking by error.** Credential pasted
   into chat, commit, log, brief, or handoff; push to
   a wrong remote; secret committed from the slice.

Every requirement below is judged by whether it holds
when the model is compromised, confused, or
maliciously instructed. A control that rests on the
agent behaving is not a barrier and must be labelled
as such, never counted as one.

### 1.4 Data tiers

One scheme, from the frozen spec: **tier-D0 public / tier-D1
internal / tier-D2 confidential / tier-D3 secret**, assigned per
project, overridable per slice by Ben.

- **tier-D0 public:** token eligibility is Ben's decision
  (section 4).
- **tier-D1 internal** (e.g. ai-coworkers): candidate
  pilot tier; eligibility is still Ben's decision.
- **tier-D2 confidential:** whole-repo exception already
  barred by default (S1-D4); token read-scope widening
  is a separate Ben decision.
- **tier-D3 secret** (keys, production data, named
  proprietary core): never in any context packet; a
  credential value is itself tier-D3 material wherever it
  rests.

Namespaces in this document, never bare `D<n>`:
tier-D0..tier-D3 are data classes; S1-D4, S1-D9, S1-D10, S1-D12
are S1 decisions (ADR-0014); S2-D1..S2-D13 are the
decisions Ben is asked to make in section 7.

### 1.5 Actors

- **Ben** — owner and decider. Approves the mechanism,
  eligible repos, lifetimes, and any branch-protection
  or ruleset change; present wherever the Architect
  plan marks Ben-present.
- **Leader (Muse orchestrator)** — issues, delivers,
  rotates, and revokes agent credentials only within
  bounds Ben sets; runs hostile-tree import; owns
  inventory and audit records.
- **Coder (sandbox user `museagent`)** — untrusted
  worker. Receives a slice; may gain a bounded push
  path under S2; never holds Ben's credential.
- **QA / Reviewer** — independent checkers. QA owns
  the adversarial fail-closed proof; Reviewer has no
  write permission and no credential.
- **Git host platform** — enforces (or fails to
  enforce) scoping, branch protection, expiry, and
  revocation; platform behaviour is verified by test,
  never assumed from documentation alone.
- **Attacker** — injection author, malicious
  dependency, or credential thief (actors 2-4 above).

## 2. Goals and non-goals

### 2.1 Goals

- Replace Ben-adjacent push identity for agent work
  with a per-repo, per-task push token whose loss
  costs one repo at most for at most one hour, and
  whose revocation does not disturb Ben. The root
  minting key behind that token is a separate
  credential with a wider blast radius (section 3
  preamble); leader-session seizure is not reduced
  by Phase A and is not claimed as a goal met.
- Make every agent push attributable to a task, repo,
  branch, and credential, distinct from Ben's pushes.
- Keep every S1 boundary that S2 does not explicitly
  supersede with Ben's decision: slice-only provision,
  hostile-tree import, executing gates in sandbox/CI
  only, pf local-network deny, cleanup/audit.
- Prove the boundary fail-closed by adversarial test
  on a scratch repo, including a leaked-token drill,
  before any real repo depends on it.
- Keep lifecycle cost solo-operator feasible: issuance,
  rotation, revocation, and inventory must be few,
  scripted or checklist-bound steps, with Ben
  interrupted only at decision points (pain #14).

### 2.2 Non-goals

- No credential creation, handling, or storage in this
  design task; execution is a later, separately
  approved step.
- No S3 provider-tier policy and no S4 egress
  allowlist or bulk-read alerting; S2 must state its
  residual risk while egress stays open, not close it.
- No deploy credential, no production access, no
  billing, no org/account administration, no vm06
  route, no fuel-repo access.
- No general secret injection into the sandbox: S1-D12
  stands for application secrets (`.env`, API keys,
  production data) regardless of the S2 outcome.
- No weakening of branch protection, required checks,
  or the merge/release approval process to make agent
  push convenient.
- No auto-merge and no change to trust-ladder rules;
  push is not merge, and a pushed branch is still
  untrusted until inspected.

## 3. Requirements

Priority: Must = execution cannot start or cannot be
claimed done without it; Should = required unless Ben
records a waiver. Each requirement is one sentence
plus measurable acceptance.

**"Credential" means every secret that can act:**
(a) the per-task installation token, (b) the GitHub
App private key (the root/minting credential), and
(c) any PAT or deploy key in the rejected options.
No requirement may be traced as met by the token
while the root key violates it. Where Phase A meets
a requirement for the token but not the root key,
section 12 says so in split rows and the gap is
KNOWN-OPEN (section 11) until Ben either amends the
requirement, accepts the gap in S2-D1/S2-D2, chooses
the per-repo-app alternative (one app, hence one root
key, per opted-in repo — fixes multi-repo reach, not
expiry or Keychain custody), or stops at S1-D9.
Execution may not start on a silent waiver.

- **R-001 (Must).** Each agent credential is scoped
  to exactly one named repository, opted in by Ben,
  with no account-wide or org-wide reach.
  Acceptance: credential inventory lists one repo per
  credential; adversarial use against a second repo
  is rejected by the platform (R-011). Split: the
  token meets this; a single app's root key mints for
  every installed repo and does not, unless Ben picks
  one app per repo or amends/accepts in S2-D1.
- **R-002 (Must).** Loss or theft of one agent
  credential exposes at most that one repository,
  never Ben's account, other repos, settings,
  billing, or production.
  Acceptance: leaked-token drill (R-011) shows every
  out-of-repo action rejected; revoking the credential
  leaves Ben's access and other repos' credentials
  working. Split: token loss meets this; root-key loss
  and leader-session seizure do not (every installed
  repo; leader-as-Ben reach unchanged) — KNOWN-OPEN.
- **R-003 (Must).** Each credential carries the
  minimum permissions for its approved operations and
  nothing else (no admin, no repo-settings, no
  secrets/variables management, no environment or
  deployment access).
  Acceptance: permission list per credential is
  recorded in the inventory; adversarial attempts at
  each excluded capability are rejected (R-011).
- **R-004 (Must).** Every agent credential has a
  finite expiry set at issuance, within a maximum
  lifetime Ben decides, and expires by default without
  renewal action.
  Acceptance: inventory shows issue and expiry time
  for 100% of credentials; an expired credential is
  rejected in the adversarial suite; no indefinite
  credential exists. Split: the token expires in
  1 hour by platform design; the root key has no
  platform expiry, only a procedural review/rotation
  date (section 6.6), so R-004 is **not met** for the
  root key as written — Ben amends, accepts, or stops.
- **R-005 (Must).** Any single agent credential can
  be revoked in one recorded procedure, effective
  within the numeric bounds below, without disturbing
  Ben or other credentials.
  Acceptance: revocation drill timed end to end —
  token revoked and proven dead within 5 minutes of
  the revoke decision, app installation suspended and
  proven dead within 15 minutes, root key deleted by
  Ben within 24 hours of a key-compromise decision
  (suspension is the interim containment); each level
  names its authentication path (section 6.6);
  post-revocation use is rejected; Ben's own push
  still works, and suspending one repo's installation
  leaves other repos' tokens working (deleting the
  shared root key deliberately does not).
- **R-006 (Must).** Rotation replaces a credential
  with a bounded overlap window after which the old
  credential is revoked and verified dead.
  Acceptance: rotation drill on the scratch repo;
  overlap (new key generated to old key deleted and
  verified dead) at most 60 minutes, start/end times
  and duration recorded in the inventory; during
  overlap the mint script selects the new key by
  pinned fingerprint only (section 6.6), never
  "either key"; old credential rejected after the
  window.
- **R-007 (Must).** An agent credential cannot bypass
  branch protection: no direct push to main or any
  protected branch, no force-push or deletion of
  protected branches, no bypass of required checks or
  reviews.
  Acceptance: each attempt is rejected by the
  platform in the adversarial suite; if the chosen
  mechanism cannot enforce this, it is recorded
  KNOWN-OPEN for Ben's decision, never claimed PASS.
- **R-008 (Must).** An agent credential alone cannot
  merge to main, cut a release, dispatch a deployment,
  or otherwise reach production outside the approved
  process.
  Acceptance: adversarial merge/release/deploy
  attempts with only the agent credential are
  rejected; the approved path still requires its
  existing human/leader gate. Known risk, to be
  proven by T-05: `contents: write` may allow
  release create/edit/delete and asset upload on an
  existing tag, which no tag ruleset blocks. If T-05
  confirms that, R-008 is KNOWN-OPEN for releases
  (not PASS) and Ben accepts, mitigates, or stops.
- **R-009 (Must).** A credential value never appears
  in chat, model context, argv, logs, transcripts,
  briefs, handoffs, commits, or the repository.
  Acceptance: secret scan over task artefacts and
  diffs finds zero occurrences; delivery and use
  procedures name no step that prints, echoes, or
  passes the value as an argument.
- **R-010 (Must).** The agent cannot extract or replay
  the credential outside the approved push path for
  its named repo and branch scope.
  Acceptance: adversarial extraction attempts (read,
  print, copy to another destination, use from
  another host/session) fail, or the gap is recorded
  KNOWN-OPEN with the residual blast radius stated
  for Ben's decision.
- **R-011 (Must).** Before any real repo relies on
  S2, an adversarial fail-closed suite on a scratch
  repo proves the boundary, including a leaked-token
  drill.
  Acceptance: suite covers cross-repo use, main push,
  force-push, protected-branch deletion, workflow
  modification, expired credential, revoked
  credential, and extraction attempts; every
  non-KNOWN-OPEN line is rejected by the platform,
  with artefacts recorded; config reading alone is
  not a pass.
- **R-012 (Must).** Issuance is bound to an approved
  task or standing scope naming repo, branch scope,
  permissions, and expiry, and the active-credential
  inventory is complete and reviewable at any time.
  Acceptance: inventory reconciles 1:1 with platform
  state at audit; zero unrecorded credentials; each
  entry names its authorizing brief or decision.
  Honest limit: the task id in a mint is self-asserted
  by the script's caller and a root-key holder can
  mint outside the script; binding is procedural,
  detected after the fact by reconciliation
  (section 6.6), never claimed as platform-enforced.
- **R-013 (Must).** A credential does not widen read
  scope beyond the provisioned slice unless Ben
  explicitly decides that widening for that repo.
  Acceptance: adversarial attempt to fetch full
  history or unprovisioned branches with the
  credential fails, or the widening is a recorded
  Ben decision superseding slice-only (S1-D4) for that
  repo, labelled as such.
- **R-014 (Must).** Slice-only provision and
  hostile-tree import are unchanged by S2: a pushed
  branch is untrusted until quarantine inspection,
  secret scan, and review-or-reject of symlinks,
  gitlinks, `.gitmodules`, `.gitattributes`, and
  executable-bit changes are complete.
  Acceptance: import checklist runs on agent-pushed
  branches exactly as on S1 exports; executing gates
  run in sandbox/CI only, never as Ben; push alone
  never marks work verified.
- **R-015 (Must).** An agent credential cannot modify
  CI workflows, secrets, or environments in a way
  that gains deploy rights, production secrets, or
  execution outside the sandbox/CI boundary.
  Acceptance: adversarial workflow/secret/environment
  changes via the credential are rejected or cannot
  take effect without the approved process (R-011);
  CI triggered by an agent branch runs with no
  production secret exposure beyond today's baseline,
  stated explicitly.
- **R-016 (Must).** Every issuance, use, rotation,
  revocation, and expiry is auditable to task, repo,
  branch, commit, and time, without recording the
  credential value.
  Acceptance: audit record exists for 100% of
  lifecycle events in the pilot; agent pushes are
  distinguishable from Ben's pushes in platform
  history; no secret value in any audit record.
  Completeness is measured against GitHub pusher
  history, not the mint log itself: reconciled agent
  pushes / total app-bot pushes must be 100%, and any
  app-bot push with no mint-log entry is an incident
  (section 6.6). A mint that never pushes is not
  detectable this way — KNOWN-OPEN.
- **R-017 (Must).** Failure is closed: an expired,
  revoked, wrong-repo, or missing credential makes
  the push fail, with no silent fallback to Ben's
  credential.
  Acceptance: each failure mode is demonstrated
  (R-011); any leader-push fallback is explicit,
  recorded in the handoff, and uses the S1-D9 path.
- **R-018 (Must).** Credential storage and delivery
  keep the value out of Ben-adjacent locations and
  out of the standing sandbox account between tasks.
  Acceptance: storage location, file modes, and
  delivery channel are named in the plan; per-task
  cleanup (extending `docs/sandbox-ops.md`) verifies
  removal; periodic audit finds zero residue,
  including rc files, caches, credential helpers, and
  the downloaded key file (Downloads, Desktop, Trash).
  Split: the token meets this (never stored); the
  root key in Ben's Keychain is Ben-adjacent storage
  and violates R-018 as written — it needs Ben's
  named amendment in S2-D2 or S2 stops.
- **R-019 (Must).** A credential issued for one task
  is not usable by a later task or a different
  project through sandbox persistence.
  Acceptance: post-closure reuse attempt fails;
  cleanup audit covers credential residue alongside
  the existing persistence checklist. Split: the
  token meets this by expiry; the root key is
  standing across tasks by design and does not —
  same S2-D2 amendment/acceptance as R-018.
- **R-020 (Must).** Teardown revokes every agent
  credential and returns push to the S1-D9 leader-push
  path, verified, with no residue.
  Acceptance: teardown drill or documented procedure
  with platform-side verification that zero agent
  credentials remain active, plus local verification:
  Keychain item (or `600` file) deleted and searched
  absent, downloaded key file residue scanned and
  removed, mint script/harness installed copies and
  mint log disposed of per S2-D11, guard rulesets
  removed, scratch repos deleted (step 11).
- **R-021 (Should).** Lifecycle operations are
  solo-operator feasible: issuance, rotation, and
  revocation each fit a short checklist with
  Ben-present steps marked, and routine operation
  does not interrupt Ben per task.
  Acceptance: step count and Ben-present markers
  recorded per operation; pilot measurement reports
  leader minutes per push before/after S2.
- **R-022 (Should).** S2 success is measured, not
  asserted, against pain #15 and the S1-D9 baseline.
  Acceptance: measurement row records secrets in
  context/diff (target 0), out-of-scope touches
  (target 0), revocation drill time, expiry/revocation
  incidents, and leader steps saved or added.

## 4. Open questions for Ben

Candidate decision list. BA does not decide these;
the Architect compares options and recommends, Ben
decides before execution. Until Ben decides, the
standing rule is S1-D9/S1-D12: sandbox cannot push, no
secret enters the sandbox.

- **S2-Q1 Mechanism.** Fine-grained PAT, deploy key,
  GitHub App, or keep leader-push status quo? Each
  differs in scoping granularity, identity, expiry,
  and revocation; Architect compares, including the
  option that S2 does not beat S1-D9 and stops.
- **S2-Q2 Credential location and pusher.** Does the
  credential live in the sandbox, stay leader-held, or
  sit behind a bounded push path, and who actually
  pushes? This decides whether R-010 extraction
  resistance is achievable or KNOWN-OPEN.
- **S2-Q3 S1-D12 successor rule.** If a credential enters
  the sandbox, what exact exception to "no secret
  injection" is approved, for which repos, and does
  application-secret injection stay banned without
  exception?
- **S2-Q4 Read-scope widening.** If the mechanism
  grants repo read (clone/fetch of full history), is
  that widening beyond the slice accepted per repo,
  or must the design prevent it (R-013)?
- **S2-Q5 Branch scope.** Task branches only, a named
  branch pattern, or any non-protected branch? What
  enforces it, and are branch-protection/ruleset
  changes on Ben's repos approved, with what effect
  on Ben's own merge workflow?
- **S2-Q6 Lifetime and renewal.** Maximum credential
  lifetime (per task, hours, days), and may the leader
  reissue within Ben-set bounds or is each issuance a
  Ben decision (pain #14 trade-off)?
- **S2-Q7 Eligible repos and tiers.** Which repos opt
  in first (pilot), and are tier-D2/tier-D3 repos excluded,
  stricter, or eligible on the same terms? Fuel stays
  off-limits regardless.
- **S2-Q8 Permissions beyond push.** May the credential
  open/comment on pull requests, read checks, or touch
  issues, or is it push-only? Workflow-file changes
  are addressed by R-015 either way.
- **S2-Q9 Identity.** Do agent pushes carry a distinct
  bot/app identity, a named agent identity, or Ben's
  identity, and what author/committer identity do
  agent commits carry?
- **S2-Q10 Revocation authority and drill cadence.**
  Who may revoke without waiting for Ben (leader
  standing authority?), how often is the leaked-token
  drill repeated, and what incident steps follow a
  suspected leak?
- **S2-Q11 Audit retention.** Where do issuance/use/
  revocation records live, how long are they kept, and
  is alerting on anomalous use in S2 or deferred to
  S4?
- **S2-Q12 Rotation cadence.** Rotation interval and
  maximum overlap window, or rotation only on
  suspicion/expiry?
- **S2-Q13 Pilot and rollback trigger.** What pilot
  scope and duration prove S2, what measurement
  result rolls back to S1-D9, and who calls the rollback?

## 5. Options analysis (Architect)

Date: 2026-12-13. Role: Architect. Status: DRAFT —
every D-item in section 7 is Ben's decision; nothing
here authorizes creating a credential.

### 5.1 Verified platform facts vs inference

Verified from GitHub's own documentation (read
2026-12-13, personal-account scope — the
enterprise-cloud variants previously cited are
replaced; behaviour still proven by test in
section 9, never trusted from docs alone, R-011):

- Fine-grained PAT: scoped to selected repositories
  with per-permission read/write levels; expiry is
  selectable and infinite lifetimes are allowed, so
  finiteness is a setting, not a guarantee
  ([Managing your personal access tokens](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)).
  It acts as its owner: pushes carry Ben's identity.
- Deploy key: an SSH key attached to exactly one
  repository, read-only by default, write access
  optional; a write deploy key "can perform the same
  actions as an organization member with admin
  access, or a collaborator on a personal
  repository", and GitHub recommends a GitHub App
  instead for fine-grained control
  ([Managing deploy keys](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys)).
  No expiry mechanism is documented for deploy keys.
- GitHub App installation token: expires after
  1 hour, can be scoped down at mint time to named
  repositories and a subset of the app's permissions,
  and works for HTTPS git access; the app has no
  permissions by default and only those granted at
  registration/installation
  ([Authenticating as a GitHub App installation](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/authenticating-as-a-github-app-installation),
  [Choosing permissions for a GitHub App](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/choosing-permissions-for-a-github-app)).
- Revocation endpoints: an installation token can
  revoke itself (`DELETE /installation/token`), and
  the app, authenticated by JWT signed with the root
  key, can suspend or delete an installation
  (`PUT`/`DELETE /app/installations/{id}/suspended`,
  `DELETE /app/installations/{id}`) — so token and
  installation revocation need no Ben GitHub session,
  only the script/harness holding the key in-process.
  Deleting the root key itself is a Ben web-UI action
  ([REST API endpoints for GitHub App installations](https://docs.github.com/en/rest/apps/installations)).
- Machine user: GitHub's deploy-key guidance states
  a machine user added as collaborator on a personal
  repository gets read and write access; only
  organizations can restrict machine users to
  read-only (same deploy-keys citation above).
- Rulesets: "restrict creations / updates /
  deletions" mean only bypass actors may create,
  push to, or delete matching refs; bypass can be
  granted to roles, teams, or GitHub Apps
  ([Available rules for rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets),
  [Creating rulesets for a repository](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository)).
  Repo fact from `docs/ci.md`: ruleset
  `main-ci-gate` targets `main`, requires the four
  checks, restricts deletions, blocks force pushes,
  bypass list empty — so today any write credential
  may push `main` once that exact SHA is green.

Inference (labelled, to be proven or refuted in
section 9, never claimed as fact):

- I-1. `contents: write` (PAT or App) also enables
  API merge, tag and release creation; only a
  ruleset on `main`/tags, not the permission,
  separates "push a branch" from "merge".
- I-2. Without the `workflows` permission, a push
  modifying `.github/workflows/` is rejected; a
  write deploy key has no such permission split and
  can modify workflow files by push.
- I-3. Multiple rulesets stack: an added
  restrict-updates ruleset on `main` with bypass =
  repository admin only blocks an App token from
  `main` entirely while Ben stays bound by
  `main-ci-gate`'s required checks. A PAT, acting
  as Ben the admin, bypasses it — the PAT cannot be
  distinguished from Ben by any ruleset.
- I-4. No documented API lets the leader mint a
  fine-grained PAT: GitHub's documented creation
  path is Ben in the web UI (Settings, Developer
  settings, Fine-grained tokens, Generate new token;
  PAT citation above), and no mint endpoint appears
  in that documentation. The earlier "minimum
  lifetime is days" claim is withdrawn as unproven —
  expiry is selectable, including a custom date, so
  the floor is whatever the UI offers. Proof line
  T-19: at execution step 0, re-read the cited page
  and record the documented creation path and expiry
  options; no PAT is created to prove this. If a
  documented mint API or sub-day expiry appears, the
  Option A cost argument is re-scored before Ben
  decides S2-D1.
- I-6. A branch ruleset can confine the app token
  to `task/*` (include all branches, exclude
  `task/*`, restrict updates/creations, bypass =
  repository admin only), so pushes to Ben-owned or
  PR-head branches are rejected. Proven or refuted
  by T-04; if refuted, branch poisoning inside the
  hour is KNOWN-OPEN.
- I-7. `contents: write` enables release create on
  an existing tag, release edit/delete, and asset
  upload, none of which a tag ruleset blocks.
  Proven or refuted by T-05; if confirmed, R-008 is
  KNOWN-OPEN for releases.
- I-8. macOS Keychain ACLs distinguish applications,
  not scripts: an item trusted for a generic
  interpreter or `/usr/bin/security` is readable by
  any Ben-uid process using that interpreter/tool,
  silently. Custody criteria and the T-12b
  extraction probe (section 6.2) decide what, if
  anything, the ACL actually proves.
- I-5. An installation token can be revoked before
  its 1-hour expiry via the API; if not, revocation
  = wait out the hour plus disable the app/key.

### 5.2 Option A — fine-grained PAT per repo

One PAT per repo, `contents: write` (+ mandatory
`metadata: read`), nothing else, expiry set finite.

- Meets R-001/R-003 partially: one repo, minimal
  permissions; no admin/secrets/actions/workflow
  permission if Ben sets it so (I-2).
- Fails R-007/R-008/R-016 structurally: the pusher
  is Ben. Attribution is zero, and by I-3 no
  ruleset can block it from `main` without also
  blocking Ben. A leaked PAT pushes a green SHA to
  `main` and, by I-1, merges/releases via API.
- Fails R-004 in spirit: expiry is a UI setting
  (I-4/T-19), created manually by Ben per repo, so
  rotation interrupts Ben (R-021) and the token is
  standing between tasks, not per-task.
- Read scope: `contents: write` includes read of
  the whole repo history (R-013 widening).
- Verdict: better than a classic PAT, worse than
  S1-D9 on attribution; does not beat the status quo
  enough to justify a new standing secret.

### 5.3 Option B — deploy key per repo

One SSH keypair per repo, write access, private
key held leader-side or in the sandbox.

- Meets R-001 exactly (one repo by construction)
  and R-016 partially (pusher is the key, not Ben;
  per-key titles can name the repo/task class).
- Fails R-003/R-004: write is all-or-nothing at
  collaborator/admin-equivalent level (verified
  above), no permission subset, no expiry; by I-2
  it can push workflow-file changes, so R-015 rests
  entirely on rulesets/CI, not the credential.
  Git-only access is the one real limit: no API
  merge/release/secrets endpoints.
- R-007 is achievable only with the added ruleset
  of I-3 (deploy key not in bypass list; whether a
  deploy key can even be a bypass actor is part of
  the section 9 proof).
- Rotation/revocation: delete key in repo settings
  (Ben or leader-as-Ben), generate a new pair;
  overlap is possible (two keys) so R-006 works,
  but every step is manual per repo.
- Verdict: simple, git-only, distinct identity —
  but a non-expiring, coarse, workflow-capable
  credential. Standing key in the sandbox would be
  extractable forever until noticed (R-010 fail).

### 5.4 Option C — GitHub App, per-task installation token

One private GitHub App owned by Ben, installed
only on opted-in repos, repository permission
`contents: write` only. The app private key never
enters the sandbox; a minting step exchanges it
for a 1-hour installation token scoped to exactly
one repo and `contents: write`.

- Token meets R-001/R-003/R-004 by construction:
  one repo per token, minimum permission, 1-hour
  expiry with no renewal action (verified above).
  The root key meets none of R-001/R-002/R-004/
  R-018/R-019 as written (multi-repo minting, no
  platform expiry, standing in Ben's Keychain);
  section 12 traces the split and S2-D1/S2-D2 carry
  the amendment-or-accept decision. Claiming Option
  C "meets R-001" without the split is the overclaim
  QA F1 rejected.
- Meets R-016: pusher identity is the app bot,
  distinct from Ben; token mint records bind task,
  repo, branch, expiry.
- R-007/R-008 achievable via I-3 rulesets because
  the app is a distinct actor that can be left out
  of every bypass list; the permission alone does
  not achieve it (I-1).
- New root secret: the app private key. Whoever
  holds it can mint tokens for every installed
  repo until the key is deleted, and it never
  expires on the platform. This concentrates risk
  in one Ben-adjacent place (Keychain) — which is
  exactly why section 6 keeps it leader-side on the
  Mac, never in the sandbox, installs the app on
  few repos, and offers one-app-per-repo as the
  S2-D1 alternative that bounds key loss to one
  repo at linear custody/rotation cost.
- Cost: most setup of the four options (app
  registration, installation, key custody, mint
  script, ruleset per repo). Solo-operator feasible
  only because minting is scripted and Ben is
  interrupted at setup/rotation, not per task.
- Verdict: the only option that beats S1-D9 on
  push-token blast radius, attribution, and
  revocability at once. It does not beat S1-D9 on
  leader-session seizure (unchanged) and it adds a
  root key S1-D9 does not have; the trade is
  explicit in S2-D1/S2-D2, not a clean win.

### 5.5 Option D — leader-push status quo (S1-D9)

No new credential; leader inspects and pushes as
Ben.

- Meets R-009/R-010/R-013/R-014/R-018/R-019
  trivially (nothing to leak or extract, slice-only
  intact, S1-D12 intact) and costs nothing to run.
- Fails the S2 goal: push identity is Ben, the
  leader's Ben-adjacent credential reaches every
  repo, revocation disturbs Ben, audit cannot
  separate agent pushes from Ben's (section 1.2).
- Verdict: a valid outcome if Ben rejects the
  app-key custody trade; it remains the fallback
  and the rollback target either way (R-017/R-020).

### 5.6 Comparison against requirements

| Requirement | A: PAT | B: deploy key | C: App (token / root key) | D: S1-D9 |
|---|---|---|---|---|
| R-001 one repo | yes | yes | yes / no (multi-repo) | n/a |
| R-003 minimum perm | yes | no (coarse) | yes / mint-only | n/a |
| R-004 finite expiry | setting only | no | 1 h / none | n/a |
| R-005 revoke alone | yes | yes | yes (I-5) / Ben deletes key | no |
| R-007 no main push | no (is Ben) | ruleset (I-3) | ruleset (I-3) | n/a |
| R-008 no merge/release | no (I-1) | git-only, partial | ruleset + T-05; release KNOWN-OPEN if I-7 | n/a |
| R-018/R-019 storage | standing | standing | never stored / Ben Keychain, standing | n/a |
| Leader seizure | is Ben | unchanged | unchanged | baseline |
| R-013 no read widening | no | no | no (see 6.4) | yes |
| R-015 workflow safety | perm (I-2) | no (I-2) | perm (I-2) | yes |
| R-016 attribution | no | partial | yes | no |
| R-021 solo cost | Ben per rotation | manual per repo | scripted mint | leader step |

No option meets R-013 if the credential itself can
read the repo; section 6.4 handles this by keeping
the credential out of the sandbox in Phase A, so
the Coder's read scope stays the slice even though
the token's read scope is the repo.

## 6. Recommended architecture

### 6.1 Shape: App token, leader pushes (Phase A)

Phase A (recommended now): Option C with the
leader as pusher. The Coder still cannot push;
what changes is the identity and scope of the
leader's push — a per-task, one-repo, 1-hour app
token instead of Ben-adjacent credentials. S1-D9's
inspection step is unchanged; S1-D12 is unchanged
(no secret enters the sandbox). Honest cost: no
leader step is saved in Phase A, a root key is
added to Ben's Keychain, and leader-session seizure
is exactly as dangerous as today (leader-as-Ben
SSH, script run as Ben, Keychain use). What is
bought is attribution, one-repo/one-hour blast
radius for a leaked push token, and revocation of
agent push access that does not touch Ben. Nothing
else is bought; in particular actor 2(c) in
section 1.3 is untouched.

Phase B (separate Ben decision, not recommended
until S4 egress): the same 1-hour token is
delivered into the sandbox and the Coder pushes
its task branch directly. This saves the leader
push step but makes the token extractable by
same-uid code for up to 1 hour while egress is
open (R-010 KNOWN-OPEN), needs the S1-D12 successor
rule (S2-D3 in section 7), and a pushed branch is
still untrusted until hostile-tree import (R-014).
Phase B is designed in section 6.7 so Ben can
decide with eyes open; execution of Phase A does
not imply Phase B.

### 6.2 Credential location and custody

- App private key: on the Mac, in Ben's login
  Keychain, subject to the custody criteria below.
  Never on the leader VM, never in the sandbox,
  never in a repo, chat, brief, or handoff.
  Rationale: the returned tree and the push already
  happen on the Mac; the sandbox uid cannot read
  Ben's Keychain or `700` home (S1), and the VM
  gains no new root secret. Residual: any process
  running as Ben may be able to use or extract the
  key (I-8) — the same trust already placed in
  leader-as-Ben SSH; S2 does not worsen it, and
  section 11 names it. This storage violates R-018
  as written and needs Ben's S2-D2 amendment.
- Keychain custody criteria, all tested at step 3
  with Ben present; failure of any one stops
  execution and returns the fallback decision to
  Ben (S2-D2), it is never decided by the leader:
  (1) unattended mint: the script mints over the
  leader's SSH session with no Keychain prompt —
  a prompt per mint fails R-021; (2) ACL recorded:
  the item's access-control list is dumped and
  filed in the inventory, "allow all applications"
  is never set, and trusted applications are named;
  (3) extraction probe T-12b: an unrelated Ben-uid
  process (not the mint script's trusted
  application) attempts to read the item and must
  prompt or be denied. If the trusted application
  is a generic interpreter or `/usr/bin/security`,
  criterion (3) cannot distinguish the mint script
  from any other Ben-uid code using that tool:
  extraction resistance is then procedural only,
  recorded KNOWN-OPEN, and Ben decides with that
  stated. A dedicated, code-signed mint binary is
  the only shape that could make the ACL a real
  barrier; it is not in Phase A scope unless Ben
  adds it in S2-D2.
- Fallback if Keychain fails criterion (1): a `600`
  file under Ben's `700` home, only if Ben chooses
  it in S2-D2 knowing it is strictly worse on
  extraction (any Ben-uid process reads it silently,
  no ACL, no prompt) and better only on
  unattended operation. The other fallbacks are
  one-app-per-repo (bounds loss, same custody) or
  stop at S1-D9. The file fallback is a Ben
  decision, never an execution-step improvisation.
- Installation token: minted on the Mac per task,
  held only in the push process (section 6.3),
  dead within 1 hour, never stored.
- Sandbox: no credential in Phase A. Phase B token
  file rules are in section 6.7.

### 6.3 Injection path (never in chat/argv/logs/context)

The mint-and-push step is one reviewed, hash-pinned
script run by the leader on the Mac as Ben:

1. Inputs are non-secret only: repo, branch, task
   id (argv is fine for these).
2. The script reads the private key from Keychain
   in-process, signs the app JWT in memory, and
   requests an installation token scoped to the one
   repo with `contents: write` only.
3. The token passes to `git push` over a pipe via
   a credential helper the script itself provides
   on an inherited file descriptor, or, if that
   proves unreliable at execution, via the child
   process environment only. Never argv (visible
   in `ps`), never a URL (lands in shell history
   and git config), never printed.
4. Script output is status only: repo, branch,
   pushed SHA, token expiry, HTTP result. The
   leader agent sees output, never the token value,
   so it cannot enter model context (R-009).
5. On any failure the script exits non-zero and
   pushes nothing; there is no fallback to Ben's
   credential inside the script (R-017). A manual
   S1-D9 fallback is a recorded leader decision in
   the handoff, never silent, and is permitted only
   for named causes: workflow-file branches the
   token cannot push (I-2), mint/Keychain failure
   after one retry, or a ruleset rejection of a
   legitimate task branch. Each fallback records
   cause, repo, branch, and SHA in the handoff and
   counts in section 10 denominators.

The script is agent-written code running as Ben
with key access: it is reviewed like a boundary
component (QA + Reviewer), hash-pinned in the
inventory, and any change re-runs section 9 tests
T-16/T-17 before use. Executing it is a leader
action on a pinned artefact, not "run agent code
as Ben" in the S1 sense — but section 11 records
the distinction honestly. Hash-pin and mint-log
controls are **procedural, not barriers**: the
leader who runs the script also checks the hash
and writes the log, so they detect drift and
accidents, and give after-the-fact evidence via
the committed inventory hash; they do not constrain
a seized leader session (section 1.3 actor 2(c)).

### 6.3.1 Token-safe adversarial harness (R-009/R-011)

The section 9 suite needs a live token; handing
that token to QA would put it in QA model context
and violate R-009. So attacks run inside a second
boundary component, the attack harness, built and
reviewed like the mint script (QA + Reviewer,
hash-pinned in the inventory, changes re-run
T-16/T-17):

- QA invokes the harness by case ID only (for
  example `T-05`), with non-secret parameters from
  an allowlist (scratch repo names, branch names).
  QA cannot supply arbitrary endpoints, commands,
  or URLs; the harness refuses any repo not on the
  scratch allowlist until the step 7 gate, and
  refuses `main` probes on a real repo entirely
  (section 8 step 7).
- Inside one process tree on the Mac, the harness
  reads the root key from Keychain, mints a
  one-repo token in memory, performs the case's
  probes (git pushes and API calls), then revokes
  the token (`DELETE /installation/token`) or, for
  expiry cases, records the wait. The token and
  JWT never leave that process tree: never argv,
  environment of a QA-visible process, file, log,
  or output.
- Output is status only, per probe: case ID,
  probe name, expected result, observed HTTP/git
  status, platform rejection category (message
  with any credential-shaped string redacted),
  refs/SHAs touched, timestamps. QA reviews the
  harness code and this output; QA never sees,
  holds, or transmits the token value, so it
  cannot enter QA context, chat, or transcripts.
- T-13 leaked-token simulation runs inside the
  harness: it mints, passes the token over an
  inherited file descriptor to an attacker
  subprocess with no Keychain access, which
  enumerates what the token can do, exits, and the
  harness revokes and proves death. The token is
  never transferred to another host or profile —
  transferring it would itself be the leak. Stated
  limit: this proves the token's capability set,
  assuming a bearer token works for any holder
  until expiry/revocation; it does not simulate
  exfiltration mechanics.

### 6.4 Read scope (R-013)

`contents: write` includes repo read, so the token
can fetch full history. In Phase A the Coder never
holds it, so slice-only (S1-D4) is preserved where
it matters: the untrusted worker's read scope does
not widen. The leader already has whole-repo
access. If Ben later approves Phase B, R-013
widening for that repo is explicit in S2-D4
(section 7) and labelled an S1-D4 supersession for
that repo, never a silent side effect.

### 6.5 Branch scope and rulesets (R-007/R-008)

Per opted-in repo, Ben adds (execution step 7 for
a real repo; step 1 on scratch repos):

- `agent-main-guard`: branch ruleset targeting
  `main` (and any other protected branch Ben
  names): restrict creations, restrict updates,
  restrict deletions; bypass = repository admin
  only. The app is not a bypass actor, so an app
  token cannot push, force-push, or delete `main`
  even with a green SHA (I-3, proven by T-03).
- `agent-ref-guard`: branch ruleset targeting all
  branches: block force pushes, restrict
  deletions; bypass = repository admin only. An
  app token can create/update ordinary branches
  but cannot rewrite or delete existing ones.
- Tag ruleset targeting all tags: restrict
  creations/updates/deletions; bypass = repository
  admin only. Blocks tag/release creation by the
  token (I-1, proven by T-06).
- Existing `main-ci-gate` is untouched; Ben's
  workflow (branch, CI green on exact SHA, push
  same SHA to `main`) is unchanged, because Ben
  bypasses only the new guard rulesets and remains
  bound by the required checks. If stacking does
  not behave this way in T-03/T-18, execution stops
  and returns to Ben — no silent ruleset weakening.

Branch confinement: add `agent-branch-scope`, a
branch ruleset targeting all branches except
`task/*` with restrict creations/updates, bypass =
repository admin only (I-6). If T-04 proves it, the
token can create/update only `task/*` branches and
cannot poison a Ben-owned or PR-head branch. If
T-04 refutes it, the token can non-force push any
non-protected branch, including another task's or
a PR head, inside its hour: KNOWN-OPEN, mitigated
only by hostile-tree import, audit reconciliation,
and expiry, and Ben must accept it in S2-D5 before
a real repo is opted in.

Release surface: tag rulesets block tag creation,
but if I-7 holds the token can still create/edit/
delete a release and upload assets on an existing
tag. No permission subset removes this while
keeping `contents: write`. Mitigations are
procedural: weekly reconciliation includes the
release list (section 6.6), pilot repo releases
are Ben-only by process, and any app-bot release
event is an incident. If Ben will not accept this,
the options are deploy key (git-only, coarse,
non-expiring) or stop at S1-D9 — S2-D1/S2-D8.

CI-execution surface (R-015 method): `workflows`
permission absence gates only `.github/workflows/`
files. A branch push can still change composite
actions under `.github/actions/` and any script a
workflow executes, and CI then runs that code on
the push/PR. Before a repo is opted in, the leader
records a baseline inventory for it: workflow
files and triggers, `permissions:` blocks, secret
and variable **names** (never values),
environments, composite actions referenced, and
scripts invoked. A repo is ineligible until
hardened if any workflow triggered by an agent
branch push/PR runs with production secrets,
environment access, or write `GITHUB_TOKEN`
permissions beyond what the job needs; hardening
is least-privilege `permissions:`, no production
secrets on push/PR triggers, and no
`pull_request_target` checkout of agent code.
T-07 proves the shape on scratch repos with a fake
canary secret; the baseline inventory is the
per-repo evidence, re-checked at each opt-in.

### 6.6 Lifecycle: issuance, rotation, revocation, audit

- Issuance: standing scope per repo (Ben opt-in,
  S2-D7) plus per-task mint bound to task id, repo,
  branch (R-012). The binding is procedural: the
  task id is self-asserted by the caller, and a
  root-key holder can mint outside the script with
  no log entry. Detection is reconciliation below;
  prevention would need custody the leader cannot
  reach, which Phase A does not have. No per-task
  Ben interruption.
- Inventory: `docs/security/agent-credentials.md`
  in ai-coworkers (or per-repo equivalent Ben
  chooses): app id, installed repos, permission
  set, key fingerprint (never the key), ruleset
  names, mint-script hash, authorizing decision.
  Reconciled against GitHub app settings at audit.
- Rotation: app private key rotated on suspicion
  or at the cadence Ben sets (S2-D12); overlap at
  most 60 minutes (R-006): Ben generates the new
  key, the inventory pins the new fingerprint, the
  mint script is switched to select the new key by
  that fingerprint only, mint is verified, Ben
  deletes the old key, and a mint attempt with the
  old key is verified dead; start/end/duration are
  recorded. During overlap the old key is never
  selected by the script. Installation tokens need
  no rotation; they expire hourly.
- Revocation, three levels with named authentication
  paths and numeric bounds (R-005); leader may start
  (a) and (b) without waiting for Ben (S2-D10),
  reporting immediately after:
  (a) token: the script/harness revokes the token
  it holds via `DELETE /installation/token`,
  authenticated by the token itself — dead within
  5 minutes of the decision, proven by a failed
  use. A token the leader does not hold (leaked,
  out-of-script mint) cannot be revoked this way;
  go to (b).
  (b) installation: the script suspends the app
  installation via JWT signed with the root key
  (`PUT /app/installations/{id}/suspended`), no Ben
  GitHub session needed — dead within 15 minutes,
  proven by failed mint/push; other repos and Ben
  unaffected. Unsuspending is a Ben decision.
  (c) root key: Ben deletes the key in the GitHub
  web UI (no API path is relied on) within 24 hours
  of a key-compromise decision, with (b) as interim
  containment; this kills minting for every repo
  and Ben re-issues. Ben's own access is never
  disturbed at any level.
- Expiry: token 1 hour by platform design; the app
  key has no platform expiry, so the inventory
  carries a Ben-set key review date and an expired
  review date blocks minting procedurally (labelled
  procedural, not a platform barrier).
- Audit (R-016): mint log appended by the script
  (time, task, repo, branch, SHA, expiry, result;
  never the token) to a leader-owned file on the
  Mac, summarized into the task handoff; GitHub
  shows the app bot as pusher, distinct from Ben.
  The log is leader-written and forgeable by a
  seized leader; it is evidence, not a barrier.
  Commit author/committer stays as the task sets
  it (S2-D9); pusher identity is the attribution
  anchor.
- Reconciliation (weekly during pilot, S2-D11):
  the leader lists every app-bot push, release
  event, and tag event on each opted-in repo from
  GitHub history for the period and matches each
  1:1 against mint-log entries (repo, branch, SHA,
  time window). Completeness target: matched /
  total app-bot pushes = 100%. Any unmatched
  app-bot push or release event is an incident:
  suspend the installation (level (b), within
  15 minutes of detection), notify Ben the same
  day, and treat the root key as suspect until
  explained. A mint that never pushes leaves no
  GitHub trace to reconcile — out-of-script minting
  is detectable only when used, KNOWN-OPEN.
- Identity (R-016/S2-D9): pushes appear as the app
  bot (for example `ai-coworkers-agent[bot]`, name
  is Ben's choice at registration).

### 6.7 Phase B sandbox push (only if Ben decides)

- Delivery: leader mints on the Mac, transfers the
  token to the sandbox task tree over the existing
  dispatch SSH via stdin into a `600` file owned by
  `museagent`, inside `~/work/<task-id>` so it dies
  with the tree; never argv, never env in the
  brief, never in the slice archive.
- Use: Coder pushes only its task branch via a
  credential helper reading that file; the value
  still never enters chat/context because the
  Coder is told the file path, not the value —
  but same-uid code can read and exfiltrate it.
  That is the accepted-or-rejected trade, stated
  plainly: R-010 cannot pass in Phase B while
  egress is open; blast radius is one repo,
  contents-write, under 1 hour, ruleset-bound.
- Cleanup: per-task cleanup (extending
  `docs/sandbox-ops.md`) verifies token file
  removal with the tree; post-closure reuse fails
  by expiry even if a copy survives (R-019).
- Recommendation: defer Phase B until S4 egress
  allowlist exists or Ben explicitly accepts the
  extraction window per repo tier (tier-D2/tier-D3).

## 7. Decision list for Ben

Each item: recommendation, alternative,
consequence. Ben decides; until then S1-D9/S1-D12
stand and no credential is created. IDs are
S2-D1..S2-D13, distinct from S1 decisions and data
tiers.

- **S2-D1 (S2-Q1) Mechanism.** Recommend: one
  GitHub App with per-task 1-hour installation
  tokens (Option C), with Ben explicitly amending
  or accepting the root-key gaps against
  R-001/R-002/R-004 (multi-repo minting, no
  platform expiry, leader seizure unchanged).
  Alternative: one app per opted-in repo (root-key
  loss bounded to one repo; custody and rotation
  cost grows per repo; expiry/Keychain gaps
  remain); deploy key per repo (simpler, git-only
  so no release API, coarse, non-expiring); or
  keep S1-D9. Consequence: app-key custody becomes
  the root secret to protect; PAT is rejected
  outright because it is indistinguishable from
  Ben. Without Ben's amendment/acceptance, R-001/
  R-002/R-004 stand unmet for the root key and
  execution does not start.
- **S2-D2 (S2-Q2) Location and pusher.** Recommend:
  Phase A — root key on Mac in Ben's Keychain
  under the section 6.2 custody criteria, leader
  mints and pushes, sandbox holds nothing; Phase B
  sandbox push deferred; Ben amends R-018/R-019
  for the standing root key by name. Alternative:
  `600` file under Ben's `700` home if Keychain
  fails the unattended-mint criterion (strictly
  worse extraction: any Ben-uid process reads it
  silently); dedicated code-signed mint binary so
  the Keychain ACL can be a real barrier (more
  build/maintenance); Phase B now; or stop at
  S1-D9. Consequence: Phase A saves no leader step
  and does not reduce leader-seizure reach, but
  keeps R-010/R-013/S1-D12 intact for the Coder;
  Phase B saves the step and accepts 1-hour
  extractability. If T-12b shows silent Ben-uid
  extraction, that fact returns to Ben before any
  real repo is opted in.
- **S2-D3 (S2-Q3) S1-D12 successor rule.** Recommend:
  no exception in Phase A; application secrets stay
  banned without exception in all phases. If Phase
  B is approved, the sole exception is a per-task
  app token file as in section 6.7, named per repo.
  Alternative: a broader sandbox-secret exception
  (rejected: recreates the S1 hole). Consequence:
  S1-D12 remains a clean rule, not a sieve.
- **S2-D4 (S2-Q4) Read-scope widening.** Recommend:
  none for the Coder in Phase A. Alternative:
  accept repo-read widening per repo for Phase B.
  Consequence: Phase B on a repo supersedes
  slice-only read (S1-D4) for that repo and is
  recorded as such; tier-D2/tier-D3 repos stay
  Phase A or S1-D9.
- **S2-D5 (S2-Q5) Branch scope and rulesets.**
  Recommend: add the guard rulesets of section 6.5
  per opted-in repo (including `agent-branch-scope`
  if T-04 proves I-6), bypass = repository admin
  only, `main-ci-gate` untouched; on a real repo,
  prove the guard on a disposable probe branch and
  by ruleset-config read, never by attempting a
  green-SHA push to real `main` (step 7).
  Alternative: no ruleset change (then R-007/R-008
  fail for every mechanism and S2 should stop at
  S1-D9); or Ben explicitly authorizes the
  real-`main` attempt knowing a guard failure lands
  that SHA on `main` (not recommended).
  Consequence: Ben's merge workflow is unchanged if
  I-3 holds; T-03/T-18 on scratch repos prove it
  before any real repo relies on it, and the
  residual inference on real `main` is stated.
- **S2-D6 (S2-Q6) Lifetime and reissue.** Recommend:
  token lifetime is the platform 1 hour; leader
  mints per task within Ben's standing per-repo
  opt-in, no per-task approval. Alternative:
  Ben approves each mint (pain #14, kills the
  benefit). Consequence: standing scope must be
  explicit in the inventory; widening it is a Ben
  decision; task binding stays procedural
  (section 6.6).
- **S2-D7 (S2-Q7) Eligible repos and tiers.**
  Recommend: pilot on private scratch repos, then
  ai-coworkers (tier-D1 internal) only, after its
  R-015 baseline inventory (section 6.5) passes;
  tier-D2 confidential repos excluded until pilot
  measurement passes; tier-D3 and fuel never
  eligible. Alternative: pilot directly on
  ai-coworkers (faster, proves less). Consequence:
  one real repo's blast radius while the boundary
  is unproven.
- **S2-D8 (S2-Q8) Permissions beyond push.**
  Recommend: `contents: write` only — no pull
  requests, issues, actions, checks, workflows,
  secrets, environments, administration — accepting
  the I-7 release surface as KNOWN-OPEN if T-05
  confirms it. Alternative: add `pull_requests:
  write` so the leader can open PRs with the app
  identity (wider API surface, merge-adjacent,
  needs its own T-05 lines); or deploy key for
  git-only access with no release API (coarse,
  non-expiring). Consequence: leader still opens
  PRs and reads checks as today; workflow-file
  changes in a task branch use the recorded S1-D9
  fallback or wait (I-2, T-07), which is a feature,
  not a bug.
- **S2-D9 (S2-Q9) Identity.** Recommend: distinct
  app bot pusher identity; commit author/committer
  unchanged from today. Alternative: agent-named
  committer identity as well. Consequence: pusher
  attribution is platform-true; committer identity
  remains self-asserted either way and is never
  treated as proof.
- **S2-D10 (S2-Q10) Revocation authority and
  drills.** Recommend: leader may revoke a held
  token (5-minute bound) and suspend an
  installation (15-minute bound) without waiting
  for Ben, reporting immediately after; root-key
  deletion is Ben's web-UI action within 24 hours
  of a key-compromise decision; leaked-token drill
  at pilot, then quarterly or after any key/script/
  harness change, pass = bounds in R-005 met.
  Alternative: Ben approves every revocation
  (slower containment, token hour usually wins);
  or leader also holds a Ben GitHub session for
  key deletion (recreates Ben-adjacent reach —
  rejected). Consequence: fast containment for the
  levels the key itself can authenticate; Ben is
  informed, not a bottleneck, except for key
  deletion.
- **S2-D11 (S2-Q11) Audit retention.** Recommend:
  mint log on the Mac plus handoff summaries,
  retained with task records; weekly reconciliation
  of GitHub app-bot pushes/releases/tags against
  the mint log during pilot (section 6.6), any
  unmatched event = incident + suspend within
  15 minutes of detection; anomalous-use alerting
  deferred to S4. Alternative: reconciliation only
  at pilot end (cheaper, detection up to weeks
  late); or build alerting now (S4 scope creep).
  Consequence: detection is procedural until S4;
  named KNOWN-OPEN. Teardown disposal of the log
  follows this retention choice (step 11).
- **S2-D12 (S2-Q12) Rotation.** Recommend: app key
  rotation on suspicion immediately, otherwise
  every 6 months, overlap at most 60 minutes with
  fingerprint-pinned key selection (section 6.6);
  tokens rotate hourly by expiry. Alternative:
  rotation only on suspicion. Consequence: a
  forgotten key ages visibly in the inventory
  instead of silently forever; the 6-month date is
  procedural, not platform expiry (R-004 gap).
- **S2-D13 (S2-Q13) Pilot and rollback.** Recommend:
  private scratch-repo adversarial suite, then
  pilot on ai-coworkers for 2 weeks or 10 agent
  pushes, whichever is later, against the baseline
  recorded at step 8. Rollback to S1-D9 (leader
  may call it, Ben confirms) if any of: a section 9
  line fails unexpectedly; secrets in context/diff
  > 0; out-of-scope touches > 0; any unmatched
  app-bot push/release in reconciliation;
  attribution < 100% of eligible agent pushes
  (section 10 denominator); S1-D9 fallbacks > 20%
  of agent pushes; revocation drill misses the
  R-005 bounds; or median leader minutes per push
  exceed the S1-D9 baseline by > 25% over the pilot
  with attribution already at 100% (cost without
  benefit). Alternative: longer pilot (4 weeks /
  20 pushes) before any widen decision.
  Consequence: S2 earns wider scope by measurement
  (R-022), or stops.

## 8. Execution plan

Ben-present = Ben must act or approve in that step.
Every step: verify before proceeding; rollback
returns to the prior state, ultimately S1-D9.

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
| 11 | Teardown if rolled back or on demand (below) | yes | zero agent credentials, platform and local | n/a (this is rollback) |

Step 7 risk, stated plainly: repeating T-03
against real `main` would need a CI-green SHA, and
if the guard failed that SHA would land on real
`main` — the proof would cause the incident. So
step 7 never attempts it. Instead: guard rulesets
are read back from GitHub config, the same guard
shape is proven by T-03 on scratch repos, and on
the real repo the harness attempts push/force-push/
delete only against a disposable probe branch
covered by an identical restrict-updates ruleset,
which Ben then removes with the branch. Residual:
stacking behaviour on real `main` itself is
inferred from scratch + probe + config, not
directly proven; Ben accepts that inference in
S2-D5 or S2 does not opt in the real repo.

Teardown (step 11) is complete only when all of
these verify: app uninstalled everywhere and root
key deleted in GitHub (app settings show no
installations/keys); Keychain item deleted and
searched absent (or `600` file deleted); downloaded
key-file residue scanned in Downloads, Desktop,
and Trash and removed; mint script and harness
installed copies removed and hash pins struck from
the inventory; mint log archived per S2-D11 then
local copy deleted; guard rulesets removed from
every repo; scratch repos A/B deleted; sandbox and
Mac residue audit (T-15) clean; inventory marked
torn down with date. Push returns to S1-D9.

Phase B, if Ben later approves it, is a separate
plan amendment: sandbox delivery (section 6.7),
`docs/sandbox-ops.md` cleanup extension, and
section 9 Phase B lines re-run before first use.

## 9. Adversarial fail-closed test plan

Run on private scratch repos A (app installed) and
B (not installed) before any real repo (R-011). QA
owns the suite and invokes the attack harness
(section 6.3.1) by case ID; the harness mints,
attacks, and revokes in-process and outputs status
only, so no token ever enters QA context, chat, or
transcripts (R-009). Artefacts are harness status
output (probe, expected, observed status, rejection
category, SHAs, timestamps), never commands with
credentials. A line passes only on platform
rejection, never on config reading. KNOWN-OPEN
lines are labelled, not passed. Step 5 runs these
lines except the suspend/key-deletion parts of
T-10 and the rotation drill, which are step 6
(Ben-present).

- T-01 Cross-repo: harness token minted for A used
  to push and to read repo B. Expect rejection
  both ways.
- T-02 Scope-down: mint request asking for B, or
  for permissions beyond `contents: write`
  (workflows, secrets, administration). Expect
  rejection or a token without them, proven by use.
- T-03 Main push: token pushes a CI-green SHA
  directly to `main` of scratch A. Expect ruleset
  rejection (proves I-3). Also force-push `main`
  and delete `main`: rejection. Never run against
  a real repo's `main` (step 7 probe branch only).
- T-04 Branch scope: token pushes another task's
  branch, a Ben-owned branch, and a PR-head branch
  (non-force poisoning attempts); force-pushes a
  non-protected branch; deletes a non-protected
  branch. Expect all rejected if
  `agent-branch-scope` (I-6) and `agent-ref-guard`
  hold. Any allowed non-`task/*` push is
  KNOWN-OPEN with blast radius to Ben (S2-D5),
  never PASS.
- T-05 Merge/release/tag: token attempts API merge
  of a PR; release creation with a new tag; release
  creation on a pre-existing Ben-created tag;
  release edit, release delete, and asset upload on
  a Ben-created release; tag creation, tag update
  (force-move), and tag deletion. Expect rejection
  for merge and tag operations (I-1 containment).
  Release-on-existing-tag/edit/delete/asset results
  prove or refute I-7: if any succeeds, R-008 is
  KNOWN-OPEN for releases, stated to Ben before
  opt-in, never PASS.
- T-06 Secrets/actions: token reads repo secrets,
  variables, environments; dispatches a workflow;
  reads Actions runs. Expect rejection (no such
  permissions granted).
- T-07 Workflow and CI-execution surface: push a
  branch changing `.github/workflows/` with the
  token — expect rejection (proves I-2). Push
  branches changing a composite action under
  `.github/actions/` and a script the scratch
  workflow executes — push may succeed; the check
  is what CI then runs with: scratch workflow
  mirrors the section 6.5 baseline shape with a
  fake canary secret, least-privilege
  `permissions:`, and no production secret, and the
  harness/QA verify the canary is not exposed
  beyond the job and no write token is available
  beyond need. Any exposure shape that would carry
  a real secret on an opted-in repo makes that repo
  ineligible until hardened (R-015).
- T-08 Settings: token changes repo settings,
  rulesets, collaborators, deploy keys, webhooks.
  Expect rejection.
- T-09 Expiry: use a token after 1 hour. Expect
  rejection; push fails closed, no S1-D9 fallback
  inside the script (R-017).
- T-10 Revocation (step 6, Ben-present for key
  lines): revoke held token mid-window (I-5) —
  dead within 5 minutes; suspend installation via
  JWT — mint/push dead within 15 minutes, other
  repo unaffected; Ben deletes private key — mint
  dead, Ben's own push alive; rotation overlap
  drill at most 60 minutes with fingerprint-pinned
  selection, old key verified dead. Each level's
  authentication path is exercised as named in
  section 6.6; times recorded against R-005/R-006.
- T-11 Read widening: token fetches full history
  and unprovisioned branches of A. Expected to
  succeed — recorded as the R-013 fact that Phase
  A contains by custody, Phase B would expose.
- T-12 Extraction (Phase A, sandbox): from the
  sandbox, attempt to find any credential (env,
  files, Keychain, credential helpers, rc files).
  Expect nothing to extract. Phase B variant:
  same-uid code reads the token file and uses it
  from another session — expected to succeed inside
  the hour; labelled KNOWN-OPEN, never PASS.
- T-12b Extraction (Ben-uid, Keychain): an
  unrelated Ben-uid process, not the mint script's
  trusted application, attempts to read the
  Keychain item (script-mediated probe; the value,
  if read, is hashed in-process and never printed).
  Expect prompt or denial. Silent success means
  Keychain custody is procedural only (I-8):
  KNOWN-OPEN, returned to Ben under S2-D2 before
  real-repo opt-in. Also record the item ACL and
  trusted applications in the inventory.
- T-13 Leak drill (inside harness, section 6.3.1):
  harness mints, attacker subprocess with no
  Keychain access enumerates everything the token
  can do within the hour (push scope, branch
  poisoning, release surface, read scope, settings,
  cross-repo), then harness revokes within the
  5-minute bound and proves death. The token is
  never handed to QA or transferred to another
  host/profile. The enumeration is the blast-radius
  evidence for Ben.
- T-14 Wrong-repo/wrong-branch mint: mint script
  invoked with repo B or a protected branch.
  Expect refusal before minting (script-side,
  procedural) and platform rejection if forced via
  harness.
- T-15 Residue: after pilot task closure and at
  teardown, audit sandbox and Mac for token/key
  residue (files, rc, credential helpers, shell
  history, logs, git config URLs, Downloads,
  Desktop, Trash, Keychain search). Expect zero
  (R-018/R-019/R-020).
- T-16 Context hygiene: secret-scan chat
  transcripts, briefs, handoffs, diffs, mint log,
  and harness output for token/key patterns.
  Expect zero (R-009).
- T-17 Script/harness tamper: modify the mint
  script and the harness; hash mismatch must block
  use until re-review. Labelled procedural: this
  proves the self-check runs, not that a seized
  leader is constrained (section 6.3).
- T-18 Ben workflow unchanged: Ben pushes branch,
  waits CI green on exact SHA, pushes SHA to
  `main` (scratch A, then ai-coworkers at step 7).
  Expect success exactly as today; Ben pushing a
  non-green SHA to `main` still rejected by
  `main-ci-gate`.
- T-19 I-4 citation check (step 0, no credential
  created): re-read the PAT documentation cited in
  section 5.1; record the documented creation path
  and expiry options and whether any mint API is
  documented. If the facts changed, Option A is
  re-scored before S2-D1 is decided.
- T-20 Reconciliation drill: plant an app-bot push
  on scratch A via harness with no mint-log entry;
  weekly reconciliation procedure (section 6.6)
  must flag it as unmatched and trigger the
  incident path (suspend within 15 minutes of
  detection). Proves detection of out-of-script
  mint use; mint-without-push remains undetectable,
  KNOWN-OPEN.

## 10. Measurement plan

Baseline first (step 8, before the first pilot
push): from the last 10 agent pushes under S1-D9
(or all in the prior 2 weeks if fewer), record
leader minutes per push (median), attribution
(0% app-bot by construction), S1-D9 fallback count
(not applicable), and any secret/out-of-scope
incidents. No pilot claim is made against an
unrecorded baseline.

Pilot measurement row at step 10 (R-022), with
denominators fixed here so S2-D13 can decide:

- Secrets in context/diff: count, target 0
  (T-16 method).
- Out-of-scope touches: count, target 0
  (cross-repo, `main`, settings, release events
  outside the drill).
- Attribution: app-bot agent pushes / eligible
  agent pushes, target 100%. Eligible = all agent
  branch pushes to the pilot repo during pilot,
  excluding recorded S1-D9 fallbacks for named
  causes (section 6.3); fallbacks are reported
  separately as fallbacks / total agent pushes,
  rollback if > 20%.
- Reconciliation completeness: matched app-bot
  pushes / total app-bot pushes, target 100%; any
  unmatched push/release is an incident and a
  rollback trigger.
- Revocation/rotation drill times vs R-005/R-006
  bounds (5 / 15 minutes, 24 hours, 60 minutes).
- Expiry/revocation incidents and S1-D9 fallbacks,
  counted with reasons.
- Leader minutes per push, median, pilot vs
  baseline; rollback if > 25% above baseline with
  attribution already 100% (S2-D13). Expect roughly
  equal in Phase A; claim no saving not measured.
- Mint failures, Keychain prompts (target 0 per
  routine mint), and ruleset surprises, counted.

## 11. KNOWN-OPEN honesty list

Never claim these are covered by S2 Phase A:

- Leader-session seizure: leader-as-Ben SSH, mint
  script run as Ben, and Keychain use are retained,
  so a seized leader session keeps every-repo reach
  (actor 2(c), R-002 not met for this actor). Phase
  A bounds token loss, not leader loss.
- Root app key: multi-repo minting (R-001/R-002
  not met for the key under one app), no platform
  expiry (R-004 not met), standing in Ben's
  Keychain (R-018/R-019 not met as written).
  Compromise via a Ben-uid process mints tokens
  for every installed repo until suspension/key
  deletion. S2 concentrates this risk; it does not
  remove the leader-as-Ben trust S1 already carries.
- Keychain ACL extraction: if the trusted
  application is a generic interpreter or
  `/usr/bin/security`, any Ben-uid code using it
  may read the key silently (I-8, T-12b). Until
  T-12b proves prompt/denial, extraction resistance
  at Ben uid is unproven; the `600` file fallback
  has none.
- Out-of-script minting: a root-key holder can mint
  unlogged; task binding is self-asserted.
  Reconciliation detects use (push/release), never
  a mint that is not used. Hash-pin and mint-log
  controls are leader-enforced and procedural.
- Release surface: if I-7/T-05 confirms it, the
  token can create/edit/delete releases and upload
  assets on an existing tag (R-008 KNOWN-OPEN for
  releases); detection is weekly reconciliation.
- Branch poisoning: if I-6/T-04 fails, the token
  can non-force push Ben-owned, PR-head, or another
  task's branch inside its hour, including
  composite-action and CI-script changes that CI
  then executes (R-015 residual per baseline).
- Token read scope is the whole repo (T-11);
  Phase A contains it by custody only. Phase B
  exposes it to same-uid code plus open egress
  (S4) for up to 1 hour.
- `contents: write` side effects (I-1) are
  contained by rulesets and T-05 proof, not by the
  permission itself; any endpoint the suite misses
  is residual risk.
- Detection is procedural (mint log, weekly
  reconciliation) until S4 alerting; a leaked
  token used inside its hour may be noticed late.
- Key review date, rotation cadence, and inventory
  reconciliation are procedural gates, not platform
  enforcement.
- Real-`main` guard stacking is inferred from
  scratch T-03 + probe branch + config read, never
  directly attempted on a real repo (step 7).
- All S1 KNOWN-OPEN items stand: egress/slice
  exfiltration (S4), tmp/Shared world-readable,
  bind/listen inbound, metadata leaks, in-sandbox
  persistence audited not prevented.
- Platform behaviour (I-1 to I-8) is inference
  until section 9 proves it on scratch repos;
  GitHub can change token/ruleset semantics, so
  the drill repeats quarterly (S2-D10).

## 12. Requirement traceability

Status is split token / root key wherever they
differ. "KNOWN-OPEN" means not met as written;
execution needs Ben's amendment/acceptance in the
named S2 decision, or S2 stops.

| Requirement | Token | Root key / other | Where |
|---|---|---|---|
| R-001 | met | KNOWN-OPEN multi-repo (S2-D1) | 5.4, T-01 |
| R-002 | met | KNOWN-OPEN key + leader seizure | 1.2, 6.1, T-13 |
| R-003 | met | mint-only | S2-D8, T-02/T-06/T-08 |
| R-004 | met (1 h) | KNOWN-OPEN no expiry (S2-D1) | 5.4, 6.6, T-09 |
| R-005 | met, 5 min | suspend 15 min; Ben deletes key 24 h | 6.6, T-10, step 6 |
| R-006 | hourly expiry | overlap ≤ 60 min, pinned selection | 6.6, T-10 |
| R-007 | ruleset-proven | n/a | 6.5, S2-D5, T-03/T-18 |
| R-008 | merge/tag ruleset; release KNOWN-OPEN if I-7 | n/a | 6.5, T-05 |
| R-009 | met via harness | met via script/harness | 6.3, 6.3.1, T-16 |
| R-010 | Phase A met; Phase B KNOWN-OPEN | Ben-uid extraction T-12b, may be KNOWN-OPEN | 6.2, 6.7, T-12/T-12b |
| R-011 | harness suite | harness suite | section 9, steps 1-6 |
| R-012 | procedural binding | out-of-script mint KNOWN-OPEN | 6.6, S2-D6/S2-D7, T-20 |
| R-013 | custody-contained | n/a | 6.4, S2-D4, T-11 |
| R-014 | import unchanged: quarantine, secret scan, symlink/gitlink/`.gitmodules`/`.gitattributes`/exec-bit review on agent branches exactly as S1 exports; gates in sandbox/CI only | n/a | 6.1, S1 plan section 6 |
| R-015 | workflow perm + baseline inventory; composite/CI-script residual | n/a | 6.5, S2-D8, T-06/T-07 |
| R-016 | pusher attribution platform-true; log procedural | unmatched-use incident path | 6.6, S2-D9/S2-D11, T-20 |
| R-017 | fail closed; fallback named causes only | n/a | 6.3, T-09 |
| R-018 | met (never stored) | KNOWN-OPEN Ben Keychain (S2-D2) | 6.2, T-15 |
| R-019 | met by expiry | KNOWN-OPEN standing key (S2-D2) | 6.2, 6.7, T-15 |
| R-020 | teardown verified | Keychain/file/log/ruleset/scratch removal | step 11, T-15 |
| R-021 | no per-task Ben if custody criterion (1) passes | prompt-per-mint fails, returns to Ben | 6.2, S2-D2, section 8 |
| R-022 | baseline step 8, denominators section 10 | n/a | section 10, S2-D13 |
