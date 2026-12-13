# ADR-0015 — Per-repo agent tokens via GitHub App (S2)

- **Status:** Proposed 2026-12-13 (Architect design;
  Ben decides D1-D13 in the plan before any
  credential is created)
- **Date:** 2026-12-13
- **Deciders:** Ben (owner), Muse (orchestrator)

## Context

S1 (ADR-0014) put the Coder in a sandbox account
with slice-only provision, no credentials, and no
push path: decision D9 has the leader inspect the
returned tree and push as Ben, and D12 bans secret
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
outcome if no mechanism beats it.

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
once that exact SHA is green. Inferences I-1..I-5
in the plan (contents-write side effects, workflow
permission, ruleset stacking, PAT minting limits,
token revocation) are labelled inference and must
be proven by the adversarial suite, not assumed.

## Decision

Proposed, pending Ben's D1-D13 answers:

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
   key stays on the Mac in Ben's Keychain (or a
   `600` file under Ben's `700` home if Keychain
   scripting fails its execution test); never on
   the leader VM, never in the sandbox. The leader
   mints and pushes after hostile-tree import,
   exactly where D9 pushes today, but with the app
   token instead of Ben-adjacent credentials. S1
   D12 is unchanged; application secrets stay
   banned from the sandbox without exception.
4. **Injection path:** one reviewed, hash-pinned
   mint-and-push script; non-secret inputs only in
   argv; key read and JWT signed in-process; token
   passed to git over a pipe/credential helper or
   child environment only — never argv, URL, logs,
   chat, briefs, or model context; output is status
   only; failure pushes nothing and never falls
   back silently to Ben's credential.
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
   script hash; leader may revoke (token, app
   installation, or private key) without waiting
   for Ben, reporting immediately; key rotation on
   suspicion or every 6 months with verified
   overlap; mint log binds task, repo, branch, SHA,
   expiry — never the token value. Pusher identity
   is the app bot, distinct from Ben.
7. **Phase B deferred:** delivering the 1-hour
   token into the sandbox for Coder push is a
   separate Ben decision with a named D12 successor
   rule, recommended only after S4 egress control
   or explicit per-repo acceptance of the
   extraction window. Phase A does not imply it.
8. **Proof before trust:** adversarial suite on
   scratch repos (cross-repo, main push, force,
   deletion, workflow change, secrets/actions,
   expiry, revocation, extraction, leaked-token
   drill) passes or is Ben-accepted KNOWN-OPEN
   before ai-coworkers is opted in; pilot is
   measured against the D9 baseline with a rollback
   trigger to D9.

## Consequences

- Agent pushes become attributable to the app bot,
  one repo, one task, one hour; revoking agent
  access no longer disturbs Ben; a leaked token
  costs at most one repo's contents-write inside
  its hour, ruleset-bound away from `main`, tags,
  force pushes, workflows, and settings — as proven
  by the suite, not asserted.
- No leader step is saved in Phase A; the benefit
  is blast radius, attribution, and revocability,
  bought with app setup, key custody, a mint
  script, and rulesets per repo. If Ben values the
  saved step over extraction resistance, that is
  the Phase B decision, taken explicitly.
- The app private key is a new root secret:
  compromise of a Ben-uid process on the Mac can
  mint tokens for every installed repo until the
  key is deleted. Installing on few repos and
  keeping the key off the VM and out of the sandbox
  bounds, but does not remove, this concentration.
  S2 does not worsen the existing leader-as-Ben
  trust; it also does not fix it.
- Token read scope is the whole repo; Phase A
  contains that by custody so the Coder's
  slice-only read scope is preserved. Phase B
  would widen Coder read scope per repo and must
  be recorded as superseding slice-only there.
- Workflow-file changes cannot be pushed with the
  app token (no `workflows` permission); such
  branches use the recorded D9 fallback or wait.
  This friction is accepted as a safety property.
- Detection remains procedural (mint log, weekly
  reconciliation) until S4; all S1 KNOWN-OPEN items
  (egress, tmp/Shared, bind/listen, metadata,
  persistence) stand unchanged.

## Alternatives considered

- **Fine-grained PAT per repo** — rejected: it
  acts as Ben, so attribution is zero and no
  ruleset can block it from `main` without blocking
  Ben; expiry is a setting measured in days, created
  manually by Ben per repo, making rotation a
  Ben-interrupting standing secret. It does not
  beat D9 enough to justify itself.
- **Deploy key per repo** — rejected: single-repo
  and git-only with a distinct identity, but write
  access is collaborator/admin-equivalent, with no
  permission subset, no expiry, and (inference I-2)
  workflow-file push capability. A standing,
  coarse, non-expiring key is the wrong shape for
  R-003/R-004/R-015.
- **Leader-push status quo (S1 D9) forever** —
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
  as collaborator) — rejected: personal-repo
  collaborators always get read/write, the account
  is another standing identity to secure, and
  per-repo/per-hour scoping is weaker than an app
  installation token.
- **Classic PAT or Ben's SSH key in the sandbox**
  — rejected outright: account-wide reach,
  recreates exactly the blast radius S1 removed.

## Decision answers

Pending. Ben's answers to D1-D13 in
`docs/plans/sec-s2-tokens.md` section 7 will be
recorded here when given; until then this ADR is
Proposed and no credential may be created under it.
