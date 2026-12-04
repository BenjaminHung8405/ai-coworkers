# Correction-rules registry

Rules produced by the correction→rule loop (see [docs/gates/ci.md](../gates/ci.md) and [docs/tasks/pyr-2-5.md](../tasks/pyr-2-5.md)). Each rule is a check script plus one row here; the runner (`scripts/check-correction-rules.mjs`) enforces registry↔script correspondence in both directions. Rule ids are `CR-NNN`, sequential, assigned by the Reviewer at proposal time.

| Rule | Originating mistake + evidence | Check | Negative demo | Status | Landed (task) |
|------|-------------------------------|-------|---------------|--------|---------------|
| awaiting next repeat | No rule yet — the first rule lands with the next repeated mistake (see [docs/tasks/pyr-2-5.md](../tasks/pyr-2-5.md) §3.6) | — | — | awaiting next repeat | — |

## Rejected candidates

- Bare URLs tripping markdownlint MD034 — rejected: already enforced by MD034, no coverage gap (evidence: [docs/tasks/pyr-2-5.md](../tasks/pyr-2-5.md) §3.1).
- Status commit made on local main instead of the branch — rejected: not CI-expressible, CI sees pushed content, not the local branch (evidence: [docs/tasks/pyr-2-5.md](../tasks/pyr-2-5.md) §3.2).
- Non-interactive SSH on the Mac missing Homebrew from PATH — rejected: not CI-expressible, CI runs on `ubuntu-latest`, not on the Mac (evidence: [docs/tasks/pyr-2-5.md](../tasks/pyr-2-5.md) §3.3).
- Status-board staleness / wrongness — rejected: not CI-expressible in a form that would have caught the historical instances (evidence: [docs/tasks/pyr-2-5.md](../tasks/pyr-2-5.md) §3.4).
