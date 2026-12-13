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
