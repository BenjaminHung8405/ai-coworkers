# ADR-0015 — Per-repo agent tokens via GitHub App (S2)

- **Status:** STOPPED by Ben decision 2026-12-13
  22:55 +07, verbatim: "Dừng S2 tại đây, giữ S1 + leader-push" (Phase A too cumbersome versus its
  value). Superseded-by-decision, not active: S1
  (ADR-0014) + leader-push (S1-D9) remains the
  operating model. Previously Accepted 2026-12-13
  (Ben verbatim "Continue" 15:35 +07, S2-D1..S2-D13
  incl. root-key amendment); execution steps 0-5
  done, step 6+ never run, no real repo opted in.
  Ben then chose teardown verbatim "Dọn sạch S2"
  22:55 +07; teardown done 2026-12-13 ~23:00 +07:
  GitHub App museagent-pusher deleted (deletion
  queued, installation removed with it), scratch
  repos sec-s2-scratch-a/-b deleted, key dir
  ~/.local/state/sec-s2 deleted on Mac; read-back
  No GitHub Apps, repo search 0. Nothing live
  remains. Scripts/inventory in this repo retained
  as record only; they reference the deleted App.
- **Date:** 2026-12-13
- **Deciders:** Ben (owner), Muse (orchestrator)

## Context

S1 (ADR-0014) put the Coder in a sandbox account
with slice-only provision, no credentials, and no
push path: decision S1-D9 has the leader inspect the
returned tree and push as Ben, and S1-D12 bans secret
injection into the sandbox. That shrank the
Coder's blast radius to one slice but concentrated
push risk in the leader's Ben-adjacent credential:
every agent push carries Ben's identity, reaches
every repo Ben can reach, and cannot be revoked
without disturbing Ben. Audit cannot separate
agent pushes from Ben's.

The BA spec (`docs/plans/sec-s2-tokens.md`
sections 1-4, R-001..R-022) requires a per-repo
agent credential whose loss costs one repo at
most, with finite expiry, minimum permissions, no
branch-protection bypass, no merge/release path,
attribution, and an adversarial fail-closed proof
on a scratch repo before any real repo depends on
it. Keeping leader-push is an explicitly valid
outcome if no mechanism beats it. "Credential" in
that spec includes the root minting key, not only
the push token; QA fix round 1 (F1-F10) required
the split traced in plan section 12, and this ADR
carries it: the token meets R-001/R-002/R-004/
R-018/R-019, the root key does not as written.

Verified platform facts (GitHub documentation,
2026-12-13; full citations in the plan section
5.1): a fine-grained PAT is repo-scoped with
per-permission levels but acts as its owner; a
write deploy key is single-repo but
collaborator/admin-equivalent with no documented
expiry; a GitHub App installation token expires
after 1 hour and can be scoped down at mint time
to named repositories and a permission subset;
rulesets can restrict ref creation/update/deletion
to bypass actors, who may be roles, teams, or
apps. Repo fact: ruleset `main-ci-gate` requires
four checks on `main` with an empty bypass list,
so today any write credential may push `main`
once that exact SHA is green. Inferences I-1..I-8
in the plan (contents-write side effects, workflow
permission, ruleset stacking, PAT minting limits,
token revocation, branch-pattern confinement,
release endpoints, Keychain ACL shape) are
labelled inference and must be proven by the
adversarial suite, not assumed.

## Decision

Accepted by Ben 2026-12-13 15:35 +07 (verbatim
"Continue", accepting the S2-D1..S2-D13
recommendations in plan section 7):

1. **Mechanism: one private GitHub App** owned by
   Ben, installed only on repos Ben opts in,
   repository permission `contents: write` only —
   no pull requests, issues, actions, workflows,
   secrets, environments, or administration.
2. **Per-task installation token:** minted per
   task, scoped to exactly one repo and
   `contents: write`, expiring within 1 hour by
   platform design. No standing agent token exists
   between tasks.
3. **Phase A custody and pusher:** the app private
   key stays on the Mac in Ben's Keychain under the
   plan section 6.2 custody criteria (unattended
   mint, ACL recorded, Ben-uid extraction probe
   T-12b); a `600` file under Ben's `700` home is
   only a Ben-chosen S2-D2 fallback if Keychain
   fails unattended mint, knowing extraction is
   then silent for any Ben-uid process. Never on
   the leader VM, never in the sandbox. The leader
   mints and pushes after hostile-tree import,
   exactly where S1-D9 pushes today, but with the
   app token instead of Ben-adjacent credentials.
   S1-D12 is unchanged; application secrets stay
   banned from the sandbox without exception.
   Leader-session seizure is not reduced: the
   leader still SSHes as Ben and runs the mint
   script as Ben with Keychain access.
4. **Injection path:** one reviewed, hash-pinned
   mint-and-push script plus a reviewed, hash-pinned
   attack harness for the adversarial suite (plan
   section 6.3.1); non-secret inputs only in argv;
   key read and JWT signed in-process; token passed
   to git over a pipe/credential helper or child
   environment only — never argv, URL, logs, chat,
   briefs, or model context, including QA context;
   output is status only; failure pushes nothing
   and never falls back silently to Ben's
   credential. Hash-pin and mint-log controls are
   procedural, not barriers against a seized
   leader.
5. **Rulesets per opted-in repo:** guard rulesets
   restrict creation/update/deletion on `main` and
   tags and block force pushes/deletions on all
   branches, bypass = repository admin only; the
   app is never a bypass actor. `main-ci-gate` is
   untouched, so Ben's branch → CI-green-SHA →
   `main` workflow and its required checks are
   unchanged. If ruleset stacking does not behave
   this way in testing, execution stops and returns
   to Ben.
6. **Lifecycle:** inventory of app, installations,
   permissions, key fingerprint, rulesets, and
   script/harness hashes; leader may revoke a held
   token (token-authenticated, dead within
   5 minutes) and suspend an installation
   (JWT-authenticated, dead within 15 minutes)
   without waiting for Ben, reporting immediately;
   root-key deletion is Ben's web-UI action within
   24 hours of a key-compromise decision; key
   rotation on suspicion or every 6 months, overlap
   at most 60 minutes with fingerprint-pinned key
   selection; mint log binds task, repo, branch,
   SHA, expiry — never the token value, and task
   binding is self-asserted/procedural, detected by
   weekly reconciliation of GitHub app-bot pushes
   and releases against the log (unmatched =
   incident, then suspend). Pusher identity is the app bot,
   distinct from Ben.
7. **Phase B deferred:** delivering the 1-hour
   token into the sandbox for Coder push is a
   separate Ben decision with a named S1-D12
   successor rule, recommended only after S4 egress
   control or explicit per-repo acceptance of the
   extraction window. Phase A does not imply it.
8. **Proof before trust:** adversarial suite on
   private scratch repos, run inside the token-safe
   harness (cross-repo, main push, force, deletion,
   branch poisoning, merge/release/tag, workflow
   and composite-action/CI-script change, secrets/
   actions, expiry, revocation, sandbox and Ben-uid
   extraction, leaked-token drill, reconciliation
   drill) passes or is Ben-accepted KNOWN-OPEN
   before ai-coworkers is opted in; the real repo's
   guard is proven on a probe branch, never by a
   green-SHA attempt on real `main`; pilot is
   measured against the S1-D9 baseline recorded
   before it starts, with numeric rollback triggers
   (S2-D13) to S1-D9.

## Consequences

- Agent pushes become attributable to the app bot,
  one repo, one task, one hour; revoking agent
  access no longer disturbs Ben; a leaked token
  costs at most one repo's contents-write inside
  its hour, ruleset-bound away from `main`, tags,
  force pushes, workflows, and settings — as proven
  by the suite, not asserted. Release create/edit/
  delete on an existing tag and non-`task/*` branch
  poisoning may remain possible (I-6/I-7, T-04/T-05);
  if proven, they are KNOWN-OPEN, not covered.
- No leader step is saved in Phase A; the benefit
  is push-token blast radius, attribution, and
  revocability, bought with app setup, key custody,
  a mint script and harness, and rulesets per repo.
  Leader-session seizure is unchanged. If Ben
  values the saved step over extraction resistance,
  that is the Phase B decision, taken explicitly.
- The app private key is a new root secret and is
  inside requirement scope: it mints for every
  installed repo (R-001/R-002 not met for the key),
  has no platform expiry (R-004 not met), and stands
  in Ben's Keychain across tasks (R-018/R-019 not
  met as written). Compromise of a Ben-uid process
  on the Mac can mint tokens for every installed
  repo until suspension/key deletion; Keychain ACL
  extraction resistance is unproven until T-12b.
  Installing on few repos (or one app per repo,
  S2-D1 alternative) and keeping the key off the VM
  and out of the sandbox bounds, but does not
  remove, this concentration. S2 does not worsen
  the existing leader-as-Ben trust; it also does
  not fix it. Execution needs Ben's explicit
  amendment/acceptance of these gaps.
- Token read scope is the whole repo; Phase A
  contains that by custody so the Coder's
  slice-only read scope is preserved. Phase B
  would widen Coder read scope per repo and must
  be recorded as superseding slice-only there.
- Workflow-file changes cannot be pushed with the
  app token (no `workflows` permission); such
  branches use the recorded S1-D9 fallback or wait.
  Composite-action and CI-script changes can be
  pushed and executed by CI, so opt-in requires the
  per-repo R-015 baseline inventory (plan 6.5).
  This friction is accepted as a safety property.
- Detection remains procedural (mint log, weekly
  reconciliation) until S4; out-of-script minting
  is detectable only when used; all S1 KNOWN-OPEN
  items (egress, tmp/Shared, bind/listen, metadata,
  persistence) stand unchanged.

## Alternatives considered

- **Fine-grained PAT per repo** — rejected: it
  acts as Ben, so attribution is zero and no
  ruleset can block it from `main` without blocking
  Ben; expiry is a setting measured in days, created
  manually by Ben per repo, making rotation a
  Ben-interrupting standing secret. It does not
  beat S1-D9 enough to justify itself.
- **Deploy key per repo** — rejected: single-repo
  and git-only with a distinct identity, but write
  access is collaborator/admin-equivalent, with no
  permission subset, no expiry, and (inference I-2)
  workflow-file push capability. A standing,
  coarse, non-expiring key is the wrong shape for
  R-003/R-004/R-015.
- **Leader-push status quo (S1-D9) forever** —
  retained as fallback and rollback target, not
  chosen as the end state: nothing to leak and zero
  running cost, but push identity, blast radius,
  and revocation all remain Ben's.
- **Sandbox push immediately (Phase B first)** —
  rejected for now: with egress open until S4, a
  token in the sandbox is extractable by same-uid
  code for its full hour and widens read scope
  beyond the slice. It may be adopted later per
  repo tier with eyes open.
- **Machine user account** (separate GitHub user
  as collaborator) — rejected: GitHub's deploy-key
  guidance states a machine user on a personal
  repository gets read and write access and only
  organizations can restrict machine users to
  read-only
  ([Managing deploy keys](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys));
  the account is another standing identity to
  secure, and per-repo/per-hour scoping is weaker
  than an app installation token.
- **One app per opted-in repo** — retained as the
  S2-D1 alternative, not the recommendation: it
  bounds root-key loss to one repo (meeting R-001/
  R-002 for the key) at linear custody/rotation
  cost, but does not fix key expiry or Keychain
  custody.
- **Classic PAT or Ben's SSH key in the sandbox**
  — rejected outright: account-wide reach,
  recreates exactly the blast radius S1 removed.

## Decision answers

Ben verbatim 2026-12-13 15:35 +07: "Continue" —
recorded as accepting all 13 recommendations
S2-D1..S2-D13 in `docs/plans/sec-s2-tokens.md`
section 7, including the root-key amendment.
Wording is not upgraded: this acceptance does
not approve S3, S4, Phase B, or any credential
creation outside the plan section 8 steps with
their Ben-present markers. Each recommendation
exactly as written in the plan (line-wrapping
only):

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

Root-key amendment (S2-D1/S2-D2), explicit: Ben
amends/accepts that the app private key does not
meet R-001/R-002/R-004 (multi-repo minting, no
platform expiry, leader seizure unchanged) and
amends R-018/R-019 for the standing root key by
name. Those requirements remain unmet for the
root key and stay KNOWN-OPEN (plan sections
11-12); acceptance authorizes execution under
the plan, it does not convert the gaps into
met requirements. If T-12b shows silent Ben-uid
extraction, that fact returns to Ben before any
real repo is opted in (S2-D2).
