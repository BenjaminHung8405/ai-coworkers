# Trust ladder

An agent's permissions rise by level, only when measured. No level is skipped on a promise.

## 3 levels

| Level | Permission | Constraint |
|-------|-----------|------------|
| L1 — Read-only | Read the repo, read docs, analyse, propose | No writing code, no creating files, no running state-changing commands |
| L2 — Branch/PR only | Write a branch, create a PR, run tests in a sandbox | No merge, no deploy, no direct edits to main |
| L3 — Auto-merge small maintenance tasks | Auto-merge a small maintenance PR when CI is green + verification artefact is sufficient | Only small, pre-defined maintenance tasks in one promoted scope; does not apply to new features or architecture changes |

## Promotion criteria (must be measurable)

A level is only reached when all its criteria are met, with numbers recorded in `docs/measurement.md` and `docs/status.md`:

- L1 → L2: completed at least one read-only task whose output was accepted (analysis / SRS / review), with no boundary violations.
- L2 → L3: see below. Promotion is **per scope, in a rolling window** — never a global streak and never a global promotion.

## L3 threshold — DECIDED 2026-11-24

This threshold was **decided by the user on 2026-11-24** (see [ADR-0005](../docs/decisions/ADR-0005-l3-threshold.md)). It replaces the earlier TBD proposal of ≥20 consecutive PRs with green CI and 0 reverts, which is rejected.

### Promotion to L3 in one scope

All of the following must hold **in the same scope** (for example lint-fix, unit-test-addition, or patch-dependency — a narrow task type, not the whole repo):

- **40 merged L2 PRs in that scope.**
- **CI green on the first try** for those PRs (no repeated CI retries to get green).
- **100% with verification artefacts** (see [docs/gates/verification.md](../docs/gates/verification.md)).
- **0 revert or hotfix in 7 days** after the merge.
- **0 escaped defect in 14 days** (a defect found in real use, e.g. a wrong carousel in the daily cron output).
- **Coverage ≥70% line/branch on the touched files.** If coverage on the touched files is below 70%, L3 is structurally disabled for that scope.

Sources: Gemini proposed ≥30 merged PRs in the same type; Claude proposed ≥40 merged L2 PRs in scope, calling 40 a placeholder. The user adopted 40. The count matters less than the scope limit, the artefact requirement, and rollback speed.

### Why the 20-streak was rejected

- Rule of three: 0 failures in n trials only bounds the true failure rate below ~3/n at 95% confidence. 20 clean PRs only bounds the true error rate below ~15%.
- A 20-streak still happens ~36% of the time even at a true 5% error rate — weak evidence.
- A streak is fragile and gameable: an agent can produce 20 trivial PRs (comments/formatting) to unlock auto-merge, then merge a risky dependency bump as PR #21. Early PRs are also the most closely supervised, so the sample is biased.

### "Small maintenance" — hard-coded, not prompt-only

A PR only qualifies for L3 auto-merge when all of the following hold:

- **≤50 lines changed, ≤3 files.**
- **Allowlist paths:** `tests/**`, `docs/**`, non-runtime config.
- **Denylist — always stays at L2:** `package.json`/lockfile major/minor bumps, deployment/cron scripts, auth/secrets/env, database migrations, public API/schema, any new runtime dependency, any exported-function signature change, cron/credentials/Sheet access, `upload.mjs`.
- **Test coverage:** the change must be covered by tests such that a regression would fail a test.
- Typical qualifying work: adding tests, lint/format fixes, comments/docs, behaviour-preserving extraction.
- Anything with an external side effect (upload, posting, scheduling) stays at L2 indefinitely, regardless of how long the streak is.

These limits must be enforced in CI/branch rules where possible, not only written in a prompt.

## Demotion

- **1 revert of an auto-merged PR** → that scope goes back to L2 and its counter resets.
- **2 reverts in 30 days** → that scope goes down to L1.
- A revert, a merged change that breaks production, an alert/cron failure traced to that commit, or 2 consecutive CI retries to get green also demotes.
- Demotion is recorded in `docs/status.md` and `docs/measurement.md`. Re-promotion requires measuring from scratch; it is not automatic.
- To re-promote after a demotion: 15 clean L2 PRs in that scope **plus** one new lint rule or regression test that records exactly the failure that happened (correction → rule, per the inverted pyramid).

## Sample review

During the first 60 days of L3 auto-merge, the founder (or Reviewer) sample-reviews **1 in 5 auto-merged PRs**, to measure quality — not only the absence of complaints.

## Applying it to the pilot

- The first pilot runs at L1 → L2, not L3.
- Pilot baseline (9 tasks, 0 reverts, 0 escaped defects) is recorded in [measurement.md](measurement.md); trust-ladder counters start at the first measured task.
