# Correction-rules registry

Rules produced by the correction→rule loop (see [docs/gates/ci.md](../gates/ci.md) and [docs/tasks/pyr-2-5.md](../tasks/pyr-2-5.md)). Each rule is a check script plus one row here; the runner (`scripts/check-correction-rules.mjs`) enforces registry↔script correspondence in both directions. Rule ids are `CR-NNN`, sequential, assigned by the Reviewer at proposal time. A lint rule is a correction rule with Kind `lint` (see [docs/tasks/pyr-3-3-lint-rules.md](../tasks/pyr-3-3-lint-rules.md) §1); count lint rules by grepping the Kind column. The mechanism-demo id is reserved and must never be a real rule.

| Rule | Kind | Originating mistake + evidence | Check | Scope + pattern | Negative demo | Status | Landed (task) |
|------|------|-------------------------------|-------|-----------------|---------------|--------|---------------|
| awaiting next repeat | — | No rule yet — the first rule (check or lint) lands with the next repeated mistake (see [docs/tasks/pyr-2-5.md](../tasks/pyr-2-5.md) §3.6 and [docs/tasks/pyr-3-3-lint-rules.md](../tasks/pyr-3-3-lint-rules.md) §6). Backlog empty as of the 2026-12-08 hunt — no class qualified (verdicts in the Hunt verdicts section of the task file above) | — | — | — | awaiting next repeat | — |

## Rejected candidates

- Bare URLs tripping markdownlint MD034 — rejected: already enforced by MD034, no coverage gap (evidence: [docs/tasks/pyr-2-5.md](../tasks/pyr-2-5.md) §3.1).
- Status commit made on local main instead of the branch — rejected: not CI-expressible, CI sees pushed content, not the local branch (evidence: [docs/tasks/pyr-2-5.md](../tasks/pyr-2-5.md) §3.2).
- Non-interactive SSH on the Mac missing Homebrew from PATH — rejected: not CI-expressible, CI runs on `ubuntu-latest`, not on the Mac (evidence: [docs/tasks/pyr-2-5.md](../tasks/pyr-2-5.md) §3.3).
- Status-board staleness / wrongness — rejected: not CI-expressible in a form that would have caught the historical instances (evidence: [docs/tasks/pyr-2-5.md](../tasks/pyr-2-5.md) §3.4).
- 2026-12-08 hunt (PYR-3.3): the four candidates above were re-checked against the repo record since 2026-12-04 — no new evidence for any of them (no bare-URL reintroduction: markdownlint 0 errors on the branch; no new status-board correction, SSH PATH, or branch-collision instance; only four commits since — two PYR-2.5 closeout docs plus two pure doc additions — and no fix of any kind). No new candidate found: the remaining repeats in the log are single instances, not repeats (typo fix, repo drift, stale graph state, stale cross-refs — verdicts in [docs/tasks/pyr-3-3-lint-rules.md](../tasks/pyr-3-3-lint-rules.md), Hunt verdicts section).
