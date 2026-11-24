# ADR-0005 — L3 auto-merge threshold

- **Status:** Accepted 2026-11-24
- **Date:** 2026-11-24
- **Deciders:** user (solo founder), Muse (orchestrator)

## Context

The trust ladder (see [docs/trust-ladder.md](../trust-ladder.md)) allows auto-merge of small maintenance PRs at L3, but only when measured. The draft plan proposed "≥20 consecutive PRs with green CI, 0 reverts" as the promotion threshold. That proposal was never decided and was marked TBD.

Before deciding, the user asked for objective second opinions on Gemini web and Claude.ai web (chats: Gemini `AI Agent Design Decisions Review`, Claude `Solo founder design decisions review`, Haiku 5.5, 2026-11-24). Both agreed the 20-streak is too weak:

- **Rule of three:** 0 failures in n trials only bounds the true failure rate below ~3/n at 95% confidence. 20 clean PRs only bounds the true error rate below ~15% — far too high for PRs merged without human review.
- **Weak evidence:** at a true 5% error rate, a 20-clean streak still happens ~36% of the time.
- **Fragile and gameable:** a streak resets entirely on one revert; early PRs are the most closely supervised, so the sample is biased; an agent can produce 20 trivial PRs (comments/formatting) to unlock auto-merge, then merge a risky dependency bump as PR #21.
- **Scale does not transfer:** SpaceXSI's ~0.5% revert rate (self-reported, 11,000 PRs/month) comes with large-scale rollback infrastructure, deep static analysis and high coverage. A small repo with low coverage gets almost no evidence from a green CI run.

Both reviewers also agreed promotion must be **per scope, in a rolling window** — never a global streak and never a global promotion.

## Decision

Promotion to L3 is per scope, in a rolling window. All of the following must hold in the same narrow scope (e.g. lint-fix, unit-test-addition, patch-dependency):

- 40 merged L2 PRs in that scope.
- CI green on the first try.
- 100% with verification artefacts.
- 0 revert or hotfix in 7 days.
- 0 escaped defect in 14 days.
- Coverage ≥70% line/branch on the touched files; below 70%, L3 is structurally disabled for that scope.

"Small maintenance" is hard-coded, not prompt-only: ≤50 lines changed, ≤3 files; allowlist `tests/**`, `docs/**`, non-runtime config; denylist always at L2: `package.json`/lockfile major/minor bumps, deployment/cron scripts, auth/secrets/env, database migrations, public API/schema, no new runtime dependency, no exported-function signature change, no cron/credentials/Sheet access, no `upload.mjs`. The change must be covered by tests that would fail on a regression.

Demotion: 1 revert of an auto-merged PR → that scope back to L2, counter reset; 2 reverts in 30 days → that scope to L1. Re-promotion needs 15 clean L2 PRs in that scope plus one new lint rule or regression test recording exactly the failure. Sample-review 1 in 5 auto-merged PRs during the first 60 days.

## Consequences

- No auto-merge exists until a scope accumulates 40 measured, artefact-backed L2 PRs. For a solo founder this will take months, which is intended: L3 is a late privilege, not a starting point.
- Every scope must be measured separately; good behaviour in one scope never unlocks another.
- The 40 number is adopted from Claude's proposal (Claude called it a placeholder); Gemini proposed 30. The count matters less than the scope limit, the artefact requirement, and rollback speed. If the count proves wrong in practice, change it by ADR with measurement, not by editing the number silently.

## Alternatives considered

- **20 consecutive clean PRs (rejected):** too weak statistically (bounds error only below ~15%), fragile streak, gameable.
- **30 merged PRs in the same type (Gemini):** considered; the user adopted 40 instead, the stricter of the two proposals, with the same per-scope/rolling-window structure.
- **No numeric threshold, judgement only (rejected):** not measurable; the trust ladder requires numbers recorded in `docs/cost-log.md` and `docs/status.md`.
