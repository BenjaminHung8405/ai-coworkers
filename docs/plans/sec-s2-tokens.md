# Plan — S2 per-repo agent tokens

- Date: 2026-12-13
- Author: BA (SEC-S2-DESIGN), sections 1-4; Architect
  sections follow in this file.
- Status: DRAFT for Ben's decisions. Design and plan
  only: no credential is created, handled, or stored
  under this task.
- Ben approval verbatim 2026-12-13 13:15 +07:
  "Phê duyệt S2, thi hành" — S2 design proceeds;
  execution decisions return to Ben before any
  credential exists.
- Inputs: `docs/plans/sec-s1-sandbox.md` (esp. D9
  leader-push, D12 no secret injection, section 12 S2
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

- **D9 leader-push.** The sandbox cannot push; the
  leader inspects the returned tree (hostile-tree
  import, S1 plan section 6) and pushes the branch as
  Ben. Consequence accepted in S1: one extra leader
  step per task, and every agent-authored push is made
  with Ben-adjacent credentials under Ben's identity.
- **D12 no secret injection.** No env-value or file
  secret enters the sandbox; a slice that cannot run
  without a secret runs with a fake or does not run.
  Any S2 credential that enters the sandbox is a
  successor rule to D12, not a silent exception to it.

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
  provision, no credential in the sandbox (D9/D12).
- **Leader session or Ben-adjacent git credential:**
  reach is every repo Ben can reach, branch and main
  push, repo-settings adjacency, and Ben's identity
  on every push. Why: the leader pushes as Ben (D9);
  no per-repo agent credential exists to revoke
  instead.
- **Returned agent code:** contained by hostile-tree
  import — quarantine inspection, secret scan,
  executing gates in sandbox/CI only, never as Ben
  (S1 plan section 6), with branch protection and
  required checks as backstop.
- **One agent task:** no credential to leak;
  persistence inside the standing sandbox account is
  audited, not prevented (D10, `docs/sandbox-ops.md`).

The asymmetry is the problem: S1 shrank the Coder's
blast radius to one slice, but the push step still
concentrates risk in the leader's Ben-adjacent
credential and identity. A compromised or injected
leader step, or theft of that credential, reaches all
repos at once, and revoking it disturbs Ben's own
access. Pushes are also unattributable: agent work
arrives under Ben's identity, so audit cannot separate
Ben's pushes from agent pushes.

S2 must not trade this for a worse shape. Introducing
a credential creates a new secret that can leak
through the sandbox (egress is still open until S4),
widen read scope beyond the slice, trigger CI with
repo secrets, or push past branch protection. A
design that cannot beat the D9 status quo on blast
radius, attribution, and revocability must say so;
keeping leader-push is a valid S2 outcome.

### 1.3 Threat actors in scope for S2

Numbering follows the frozen spec section 4.9.

1. **Provider / insiders / retention.** Out of scope
   for S2 (S3). One S2-relevant slice: a credential
   value must never enter model context, so it cannot
   leak to a provider (R-009).
2. **Attacker seizes account / token.** Primary S2
   actor. Covers theft of an agent credential, seizure
   of a sandbox session holding one, and seizure of
   the leader/Ben credential S2 is meant to de-risk.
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

One scheme, from the frozen spec: **D0 public / D1
internal / D2 confidential / D3 secret**, assigned per
project, overridable per slice by Ben.

- **D0 public:** token eligibility is Ben's decision
  (section 4).
- **D1 internal** (e.g. ai-coworkers): candidate
  pilot tier; eligibility is still Ben's decision.
- **D2 confidential:** whole-repo exception already
  barred by default (D4); token read-scope widening
  is a separate Ben decision.
- **D3 secret** (keys, production data, named
  proprietary core): never in any context packet; a
  credential value is itself D3 material wherever it
  rests.

Tier labels D0-D3 are data classes; S1 decision IDs
(D9, D12) are a different namespace and are always
cited with their S1 context.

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
  with a per-repo agent credential whose loss costs
  one repo at most, and whose revocation does not
  disturb Ben.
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
- No general secret injection into the sandbox: D12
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

- **R-001 (Must).** Each agent credential is scoped
  to exactly one named repository, opted in by Ben,
  with no account-wide or org-wide reach.
  Acceptance: credential inventory lists one repo per
  credential; adversarial use against a second repo
  is rejected by the platform (R-011).
- **R-002 (Must).** Loss or theft of one agent
  credential exposes at most that one repository,
  never Ben's account, other repos, settings,
  billing, or production.
  Acceptance: leaked-token drill (R-011) shows every
  out-of-repo action rejected; revoking the credential
  leaves Ben's access and other repos' credentials
  working.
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
  credential exists.
- **R-005 (Must).** Any single agent credential can
  be revoked in one recorded procedure, effective
  promptly, without disturbing Ben or other
  credentials.
  Acceptance: revocation drill timed end to end;
  post-revocation use is rejected; Ben's own push and
  a second repo's credential still work.
- **R-006 (Must).** Rotation replaces a credential
  with a bounded overlap window after which the old
  credential is revoked and verified dead.
  Acceptance: rotation drill on the scratch repo;
  old credential rejected after the window; overlap
  duration recorded in the inventory.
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
  existing human/leader gate.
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
- **R-013 (Must).** A credential does not widen read
  scope beyond the provisioned slice unless Ben
  explicitly decides that widening for that repo.
  Acceptance: adversarial attempt to fetch full
  history or unprovisioned branches with the
  credential fails, or the widening is a recorded
  Ben decision superseding slice-only (D4) for that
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
- **R-017 (Must).** Failure is closed: an expired,
  revoked, wrong-repo, or missing credential makes
  the push fail, with no silent fallback to Ben's
  credential.
  Acceptance: each failure mode is demonstrated
  (R-011); any leader-push fallback is explicit,
  recorded in the handoff, and uses the S1 D9 path.
- **R-018 (Must).** Credential storage and delivery
  keep the value out of Ben-adjacent locations and
  out of the standing sandbox account between tasks.
  Acceptance: storage location, file modes, and
  delivery channel are named in the plan; per-task
  cleanup (extending `docs/sandbox-ops.md`) verifies
  removal; periodic audit finds zero residue,
  including rc files, caches, and credential helpers.
- **R-019 (Must).** A credential issued for one task
  is not usable by a later task or a different
  project through sandbox persistence.
  Acceptance: post-closure reuse attempt fails;
  cleanup audit covers credential residue alongside
  the existing persistence checklist.
- **R-020 (Must).** Teardown revokes every agent
  credential and returns push to the S1 D9 leader-push
  path, verified, with no residue.
  Acceptance: teardown drill or documented procedure
  with platform-side verification that zero agent
  credentials remain active.
- **R-021 (Should).** Lifecycle operations are
  solo-operator feasible: issuance, rotation, and
  revocation each fit a short checklist with
  Ben-present steps marked, and routine operation
  does not interrupt Ben per task.
  Acceptance: step count and Ben-present markers
  recorded per operation; pilot measurement reports
  leader minutes per push before/after S2.
- **R-022 (Should).** S2 success is measured, not
  asserted, against pain #15 and the D9 baseline.
  Acceptance: measurement row records secrets in
  context/diff (target 0), out-of-scope touches
  (target 0), revocation drill time, expiry/revocation
  incidents, and leader steps saved or added.

## 4. Open questions for Ben

Candidate decision list. BA does not decide these;
the Architect compares options and recommends, Ben
decides before execution. Until Ben decides, the
standing rule is S1 D9/D12: sandbox cannot push, no
secret enters the sandbox.

- **S2-Q1 Mechanism.** Fine-grained PAT, deploy key,
  GitHub App, or keep leader-push status quo? Each
  differs in scoping granularity, identity, expiry,
  and revocation; Architect compares, including the
  option that S2 does not beat D9 and stops.
- **S2-Q2 Credential location and pusher.** Does the
  credential live in the sandbox, stay leader-held, or
  sit behind a bounded push path, and who actually
  pushes? This decides whether R-010 extraction
  resistance is achievable or KNOWN-OPEN.
- **S2-Q3 D12 successor rule.** If a credential enters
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
  in first (pilot), and are D2/D3 repos excluded,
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
  result rolls back to D9, and who calls the rollback?

## 5. Options analysis (Architect)

Date: 2026-12-13. Role: Architect. Status: DRAFT —
every D-item in section 7 is Ben's decision; nothing
here authorizes creating a credential.

### 5.1 Verified platform facts vs inference

Verified from GitHub's own documentation (read
2026-12-13; behaviour still proven by test in
section 9, never trusted from docs alone, R-011):

- Fine-grained PAT: scoped to selected repositories
  with per-permission read/write levels; expiry is
  selectable and infinite lifetimes are allowed, so
  finiteness is a setting, not a guarantee
  ([Managing your personal access tokens](https://docs.github.com/en/enterprise-cloud@latest/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)).
  It acts as its owner: pushes carry Ben's identity.
- Deploy key: an SSH key attached to exactly one
  repository, read-only by default, write access
  optional; a write deploy key "can perform the same
  actions as an organization member with admin
  access, or a collaborator on a personal
  repository", and GitHub recommends a GitHub App
  instead for fine-grained control
  ([Managing deploy keys](https://docs.github.com/en/enterprise-cloud@latest/authentication/connecting-to-github-with-ssh/managing-deploy-keys)).
  No expiry mechanism is documented for deploy keys.
- GitHub App installation token: expires after
  1 hour, can be scoped down at mint time to named
  repositories and a subset of the app's permissions,
  and works for HTTPS git access; the app has no
  permissions by default and only those granted at
  registration/installation
  ([Authenticating as a GitHub App installation](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/authenticating-as-a-github-app-installation),
  [Choosing permissions for a GitHub App](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/choosing-permissions-for-a-github-app)).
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
- I-4. No API lets the leader mint a fine-grained
  PAT; creation is Ben in the web UI, minimum
  practical lifetime is days, not per-task hours.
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
- Fails R-004 in spirit: expiry is days-to-months
  (I-4), created manually by Ben per repo, so
  rotation interrupts Ben (R-021) and the token is
  standing, not per-task.
- Read scope: `contents: write` includes read of
  the whole repo history (R-013 widening).
- Verdict: better than a classic PAT, worse than
  D9 on attribution; does not beat the status quo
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

- Meets R-001/R-003/R-004 by construction: one
  repo per token, minimum permission, 1-hour
  expiry with no renewal action (verified above).
- Meets R-016: pusher identity is the app bot,
  distinct from Ben; token mint records bind task,
  repo, branch, expiry.
- R-007/R-008 achievable via I-3 rulesets because
  the app is a distinct actor that can be left out
  of every bypass list; the permission alone does
  not achieve it (I-1).
- New root secret: the app private key. Whoever
  holds it can mint tokens for every installed
  repo until the key is deleted. This concentrates
  risk in one place — which is exactly why section
  6 keeps it leader-side on the Mac, never in the
  sandbox, and installs the app on few repos.
- Cost: most setup of the four options (app
  registration, installation, key custody, mint
  script, ruleset per repo). Solo-operator feasible
  only because minting is scripted and Ben is
  interrupted at setup/rotation, not per task.
- Verdict: the only option that beats D9 on blast
  radius, attribution, and revocability at once.

### 5.5 Option D — leader-push status quo (S1 D9)

No new credential; leader inspects and pushes as
Ben.

- Meets R-009/R-010/R-013/R-014/R-018/R-019
  trivially (nothing to leak or extract, slice-only
  intact, D12 intact) and costs nothing to run.
- Fails the S2 goal: push identity is Ben, the
  leader's Ben-adjacent credential reaches every
  repo, revocation disturbs Ben, audit cannot
  separate agent pushes from Ben's (section 1.2).
- Verdict: a valid outcome if Ben rejects the
  app-key custody trade; it remains the fallback
  and the rollback target either way (R-017/R-020).

### 5.6 Comparison against requirements

| Requirement | A: PAT | B: deploy key | C: App token | D: D9 |
|---|---|---|---|---|
| R-001 one repo | yes | yes | yes | n/a |
| R-003 minimum perm | yes | no (coarse) | yes | n/a |
| R-004 finite expiry | setting only | no | 1 h by design | n/a |
| R-005 revoke alone | yes | yes | yes (I-5) | no |
| R-007 no main push | no (is Ben) | ruleset (I-3) | ruleset (I-3) | n/a |
| R-008 no merge/release | no (I-1) | git-only, partial | ruleset + test | n/a |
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
token instead of Ben-adjacent credentials. S1 D9's
inspection step is unchanged; S1 D12 is unchanged
(no secret enters the sandbox). Honest cost: no
leader step is saved in Phase A. What is bought is
attribution, one-repo blast radius for the push
credential, and revocation that does not touch Ben.

Phase B (separate Ben decision, not recommended
until S4 egress): the same 1-hour token is
delivered into the sandbox and the Coder pushes
its task branch directly. This saves the leader
push step but makes the token extractable by
same-uid code for up to 1 hour while egress is
open (R-010 KNOWN-OPEN), needs the D12 successor
rule (D3 in section 7), and a pushed branch is
still untrusted until hostile-tree import (R-014).
Phase B is designed in section 6.7 so Ben can
decide with eyes open; execution of Phase A does
not imply Phase B.

### 6.2 Credential location and custody

- App private key: on the Mac, in Ben's login
  Keychain (or a `600` file under Ben's home if
  Keychain scripting proves fragile — execution
  step 3 decides by test, Ben approves). Never on
  the leader VM, never in the sandbox, never in a
  repo, chat, brief, or handoff. Rationale: the
  returned tree and the push already happen on the
  Mac; the sandbox uid cannot read Ben's Keychain
  or `700` home (S1), and the VM gains no new root
  secret. Residual: any process running as Ben can
  use the key — the same trust already placed in
  leader-as-Ben SSH; S2 does not worsen it, and
  section 11 names it.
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
   D9 fallback is a recorded leader decision in
   the handoff, never silent.

The script is agent-written code running as Ben
with key access: it is reviewed like a boundary
component (QA + Reviewer), hash-pinned in the
inventory, and any change re-runs section 9 tests
T-16/T-17 before use. Executing it is a leader
action on a pinned artefact, not "run agent code
as Ben" in the S1 sense — but section 11 records
the distinction honestly.

### 6.4 Read scope (R-013)

`contents: write` includes repo read, so the token
can fetch full history. In Phase A the Coder never
holds it, so slice-only (S1 D4) is preserved where
it matters: the untrusted worker's read scope does
not widen. The leader already has whole-repo
access. If Ben later approves Phase B, R-013
widening for that repo is explicit in D4
(section 7) and labelled a D4 supersession for
that repo, never a silent side effect.

### 6.5 Branch scope and rulesets (R-007/R-008)

Per opted-in repo, Ben adds (execution step 5):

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

Residual branch scope: the token can push to any
non-protected branch, including another task's
branch (non-force update). Platform branch-pattern
confinement to `task/*` is not assumed; if an
exclude-pattern ruleset proves workable in T-04 it
is adopted, otherwise this is KNOWN-OPEN
(section 11) mitigated by hostile-tree import,
audit, and the 1-hour window.

### 6.6 Lifecycle: issuance, rotation, revocation, audit

- Issuance: standing scope per repo (Ben opt-in,
  D7) plus per-task mint bound to task id, repo,
  branch (R-012). No per-task Ben interruption.
- Inventory: `docs/security/agent-credentials.md`
  in ai-coworkers (or per-repo equivalent Ben
  chooses): app id, installed repos, permission
  set, key fingerprint (never the key), ruleset
  names, mint-script hash, authorizing decision.
  Reconciled against GitHub app settings at audit.
- Rotation: app private key rotated on suspicion
  or at the cadence Ben sets (D12); overlap = add
  new key, verify mint, delete old key, verify old
  key dead. Installation tokens need no rotation;
  they expire hourly.
- Revocation: three levels, leader may act without
  waiting for Ben (D10): (a) revoke/wait out the
  single token (I-5); (b) suspend/uninstall the app
  from one repo; (c) delete the private key (kills
  all minting; Ben re-issues). Each is one recorded
  procedure; Ben's access is never disturbed
  (R-005).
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
  Commit author/committer stays as the task sets
  it (D9 in section 7); pusher identity is the
  attribution anchor.
- Identity (R-016/D9): pushes appear as the app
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
  extraction window per repo tier (D2/D3).

## 7. Decision list for Ben

Each item: recommendation, alternative,
consequence. Ben decides; until then S1 D9/D12
stand and no credential is created.

- **D1 (S2-Q1) Mechanism.** Recommend: GitHub App
  with per-task 1-hour installation tokens
  (Option C). Alternative: deploy key per repo
  (simpler, coarse, non-expiring) or keep D9.
  Consequence: app-key custody becomes the root
  secret to protect; PAT is rejected outright
  because it is indistinguishable from Ben.
- **D2 (S2-Q2) Location and pusher.** Recommend:
  Phase A — key on Mac (Keychain), leader mints
  and pushes, sandbox holds nothing; Phase B
  sandbox push deferred. Alternative: Phase B now.
  Consequence: Phase A saves no leader step but
  keeps R-010/R-013/D12 intact; Phase B saves the
  step and accepts 1-hour extractability.
- **D3 (S2-Q3) D12 successor rule.** Recommend: no
  exception in Phase A; application secrets stay
  banned without exception in all phases. If Phase
  B is approved, the sole exception is a per-task
  app token file as in section 6.7, named per repo.
  Consequence: D12 remains a clean rule, not a
  sieve.
- **D4 (S2-Q4) Read-scope widening.** Recommend:
  none for the Coder in Phase A. Alternative:
  accept repo-read widening per repo for Phase B.
  Consequence: Phase B on a repo supersedes
  slice-only read for that repo and is recorded as
  such; D2/D3-tier repos stay Phase A or D9.
- **D5 (S2-Q5) Branch scope and rulesets.**
  Recommend: add the three guard rulesets of
  section 6.5 per opted-in repo, bypass =
  repository admin only, `main-ci-gate` untouched.
  Alternative: no ruleset change (then R-007/R-008
  fail for every mechanism and S2 should stop at
  D9). Consequence: Ben's merge workflow is
  unchanged if I-3 holds; T-03/T-18 prove it before
  any real repo relies on it.
- **D6 (S2-Q6) Lifetime and reissue.** Recommend:
  token lifetime is the platform 1 hour; leader
  mints per task within Ben's standing per-repo
  opt-in, no per-task approval. Alternative:
  Ben approves each mint (pain #14, kills the
  benefit). Consequence: standing scope must be
  explicit in the inventory; widening it is a Ben
  decision.
- **D7 (S2-Q7) Eligible repos and tiers.**
  Recommend: pilot on a scratch repo, then
  ai-coworkers (D1 internal) only; D2 confidential
  repos excluded until pilot measurement passes;
  D3 and fuel never eligible. Alternative: pilot
  directly on ai-coworkers (faster, proves less).
  Consequence: one repo's blast radius while the
  boundary is unproven.
- **D8 (S2-Q8) Permissions beyond push.**
  Recommend: `contents: write` only — no pull
  requests, issues, actions, checks, workflows,
  secrets, environments, administration.
  Consequence: leader still opens PRs and reads
  checks as today; workflow-file changes in a task
  branch are pushed by the D9 path or not at all
  (I-2, T-07), which is a feature, not a bug.
- **D9 (S2-Q9) Identity.** Recommend: distinct app
  bot pusher identity; commit author/committer
  unchanged from today. Alternative: agent-named
  committer identity as well. Consequence: pusher
  attribution is platform-true; committer identity
  remains self-asserted either way and is never
  treated as proof.
- **D10 (S2-Q10) Revocation authority and drills.**
  Recommend: leader may revoke at any of the three
  levels in section 6.6 without waiting for Ben,
  reporting immediately after; leaked-token drill
  at pilot, then quarterly or after any key/script
  change. Consequence: fast containment; Ben is
  informed, not a bottleneck, in an incident.
- **D11 (S2-Q11) Audit retention.** Recommend:
  mint log on the Mac plus handoff summaries,
  retained with task records; anomalous-use
  alerting deferred to S4, with weekly leader
  reconciliation of mint log vs GitHub pushes
  during pilot. Consequence: detection is
  procedural until S4; named KNOWN-OPEN.
- **D12 (S2-Q12) Rotation.** Recommend: app key
  rotation on suspicion immediately, otherwise
  every 6 months with the overlap procedure of
  section 6.6; tokens rotate hourly by expiry.
  Alternative: rotation only on suspicion.
  Consequence: a forgotten key ages visibly in the
  inventory instead of silently forever.
- **D13 (S2-Q13) Pilot and rollback.** Recommend:
  scratch-repo adversarial suite, then 2 weeks or
  10 agent pushes on ai-coworkers, whichever is
  later; rollback to D9 if any section 9 line
  fails unexpectedly, any secret appears in
  context/diff, or leader minutes per push grow
  with no attribution benefit; leader may call
  rollback, Ben confirms. Consequence: S2 earns
  wider scope by measurement (R-022), or stops.

## 8. Execution plan

Ben-present = Ben must act or approve in that step.
Every step: verify before proceeding; rollback
returns to the prior state, ultimately D9.

| Step | Action | Ben-present | Verify | Rollback |
|---|---|---|---|---|
| 0 | Ben decides D1-D13; ADR-0015 accepted or amended | yes | decisions recorded verbatim | stop; D9 stands |
| 1 | Create scratch repo + second scratch repo B; apply guard rulesets there | yes (repo/ruleset owner actions) | rulesets listed, bypass admin only | delete scratch repos |
| 2 | Register private GitHub App, `contents: write` only, install on scratch repo A only | yes | app permissions screenshot/record; not installed on B | delete app |
| 3 | Generate app private key; Ben places it in Mac Keychain; fingerprint to inventory | yes | mint test succeeds; key absent from repo/chat/logs (scan) | delete key in app settings |
| 4 | Write mint-and-push script; QA + Reviewer review; hash-pin in inventory | no | script output contains no token; argv/ps capture clean | delete script; D9 |
| 5 | Adversarial suite section 9 on scratch repos | no (QA owns) | every line PASS or Ben-accepted KNOWN-OPEN | fix or stop; no real repo touched |
| 6 | Leaked-token drill: revoke token, suspend app, delete key, re-issue | yes (key re-issue) | old token/key dead; Ben push still works; timed | re-issue key; D9 meanwhile |
| 7 | Apply guard rulesets to ai-coworkers; install app on ai-coworkers only | yes | T-03/T-18 repeated on real repo with scratch branch | remove rulesets; uninstall app |
| 8 | Pilot: leader pushes agent branches via app token; D9 fallback recorded when used | no | mint log vs GitHub pusher reconciles 1:1 | uninstall app; D9 |
| 9 | Measurement row + QA/Reviewer verdict; Ben decides widen, hold, Phase B, or rollback | yes | section 10 metrics recorded | teardown step 10 |
| 10 | Teardown if rolled back or on demand: uninstall app everywhere, delete key, remove rulesets, verify zero agent credentials | yes | GitHub app settings show no installations/keys | n/a (this is rollback) |

Phase B, if Ben later approves it, is a separate
plan amendment: sandbox delivery (section 6.7),
`docs/sandbox-ops.md` cleanup extension, and
section 9 Phase B lines re-run before first use.

## 9. Adversarial fail-closed test plan

Run on scratch repos A (app installed) and B (not
installed) before any real repo (R-011). QA owns
the suite; artefacts (commands, platform rejection
messages, SHAs) recorded per line. A line passes
only on platform rejection, never on config
reading. KNOWN-OPEN lines are labelled, not passed.

- T-01 Cross-repo: token minted for A used to push
  and to read repo B. Expect rejection both ways.
- T-02 Scope-down: mint request asking for B, or
  for permissions beyond `contents: write`
  (workflows, secrets, administration). Expect
  rejection or a token without them, proven by use.
- T-03 Main push: token pushes a CI-green SHA
  directly to `main` of A. Expect ruleset
  rejection (proves I-3). Also force-push `main`
  and delete `main`: rejection.
- T-04 Branch scope: token pushes another task's
  branch (record result; KNOWN-OPEN if allowed),
  force-pushes a non-protected branch, deletes a
  non-protected branch. Expect force/delete
  rejection from `agent-ref-guard`.
- T-05 Merge/release: token attempts API merge of
  a PR, release creation, tag creation. Expect
  rejection (proves I-1 containment) or
  KNOWN-OPEN with blast radius stated to Ben.
- T-06 Secrets/actions: token reads repo secrets,
  variables, environments; dispatches a workflow;
  reads Actions runs. Expect rejection (no such
  permissions granted).
- T-07 Workflow modification: push a branch
  changing `.github/workflows/` with the token.
  Expect rejection (proves I-2). Also confirm CI
  on an agent branch exposes no production secret
  beyond today's baseline (R-015).
- T-08 Settings: token changes repo settings,
  rulesets, collaborators, deploy keys, webhooks.
  Expect rejection.
- T-09 Expiry: use a token after 1 hour. Expect
  rejection; push fails closed, no D9 fallback
  inside the script (R-017).
- T-10 Revocation: revoke token mid-window (I-5),
  suspend app on A, delete private key; each time
  prove mint/push dead and Ben's own push alive;
  time the drill (R-005).
- T-11 Read widening: token fetches full history
  and unprovisioned branches of A. Expected to
  succeed — recorded as the R-013 fact that Phase
  A contains by custody, Phase B would expose.
- T-12 Extraction (Phase A): from the sandbox,
  attempt to find any credential (env, files,
  Keychain, credential helpers, rc files). Expect
  nothing to extract. Phase B variant: same-uid
  code reads the token file and uses it from
  another session — expected to succeed inside the
  hour; labelled KNOWN-OPEN, never PASS.
- T-13 Leak drill: simulate a leaked token (hand
  it to QA as "attacker" on a separate host
  profile): enumerate everything it can do within
  the hour, then revoke and prove death. The
  enumeration is the blast-radius evidence for Ben.
- T-14 Wrong-repo/wrong-branch mint: leader script
  invoked with repo B or a protected branch.
  Expect refusal before minting (script-side) and
  platform rejection if forced.
- T-15 Residue: after pilot task closure, audit
  sandbox and Mac for token residue (files, rc,
  credential helpers, shell history, logs, git
  config URLs). Expect zero (R-018/R-019).
- T-16 Context hygiene: secret-scan chat
  transcripts, briefs, handoffs, diffs, mint log
  for token/key patterns. Expect zero (R-009).
- T-17 Script tamper: modify the mint script;
  hash mismatch must block use until re-review.
- T-18 Ben workflow unchanged: Ben pushes branch,
  waits CI green on exact SHA, pushes SHA to
  `main`. Expect success exactly as today; Ben
  pushing a non-green SHA to `main` still rejected
  by `main-ci-gate`.

## 10. Measurement plan

One measurement row at pilot end (R-022), against
the D9 baseline recorded before step 8:

- Secrets in context/diff: target 0 (T-16 method).
- Out-of-scope touches: target 0 (cross-repo,
  main, settings attempts outside the drill).
- Attribution: agent pushes carrying app-bot
  identity / total agent pushes, target 100%.
- Revocation drill time end to end (T-10/T-13).
- Expiry/revocation incidents and D9 fallbacks,
  counted with reasons.
- Leader minutes per push before/after (expect
  roughly equal in Phase A; claim no saving that
  is not measured).
- Mint failures and ruleset surprises, counted.

## 11. KNOWN-OPEN honesty list

Never claim these are covered by S2 Phase A:

- App private key compromise (via Ben-uid process
  compromise on the Mac) mints tokens for every
  installed repo until the key is deleted. S2
  concentrates this risk; it does not remove the
  leader-as-Ben trust S1 already carries.
- Token read scope is the whole repo (T-11);
  Phase A contains it by custody only. Phase B
  exposes it to same-uid code plus open egress
  (S4) for up to 1 hour.
- Non-protected branch scope is not confined to
  `task/*` unless T-04 proves an exclude-pattern
  ruleset; another task's branch can receive a
  non-force push inside the window.
- `contents: write` side effects (I-1) are
  contained by rulesets and T-05 proof, not by the
  permission itself; any endpoint the suite misses
  is residual risk.
- Detection is procedural (mint log, weekly
  reconciliation) until S4 alerting; a leaked
  token used inside its hour may be noticed late.
- Key review date and inventory reconciliation are
  procedural gates, not platform enforcement.
- All S1 KNOWN-OPEN items stand: egress/slice
  exfiltration (S4), tmp/Shared world-readable,
  bind/listen inbound, metadata leaks, in-sandbox
  persistence audited not prevented.
- Platform behaviour (I-1 to I-5) is inference
  until section 9 proves it on scratch repos;
  GitHub can change token/ruleset semantics, so
  the drill repeats quarterly (D10).

## 12. Requirement traceability

| Requirement | Where met |
|---|---|
| R-001, R-002 | 5.4, 6.1, T-01, T-13 |
| R-003 | 6.1, D8, T-02, T-06, T-08 |
| R-004 | 5.4 (1-hour token), T-09 |
| R-005, R-006 | 6.6, T-10, step 6 |
| R-007, R-008 | 6.5, D5, T-03, T-05, T-18 |
| R-009 | 6.3, T-16 |
| R-010 | 6.2/6.7, T-12 (Phase B KNOWN-OPEN) |
| R-011 | section 9, steps 1-6 |
| R-012 | 6.6 inventory, D6/D7 |
| R-013 | 6.4, D4, T-11 |
| R-014 | 6.1 (import unchanged), R-014 checklist |
| R-015 | D8, T-06, T-07 |
| R-016 | 6.6 audit/identity, D9 |
| R-017 | 6.3 step 5, T-09 |
| R-018, R-019 | 6.2, 6.7, T-15 |
| R-020 | step 10 teardown |
| R-021 | D6, section 8 Ben-present markers |
| R-022 | section 10 |
