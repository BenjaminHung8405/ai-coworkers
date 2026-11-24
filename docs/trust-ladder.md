# Trust ladder

An agent's permissions rise by level, only when measured. No level is skipped on a promise.

## 3 levels

| Level | Permission | Constraint |
|-------|-----------|------------|
| L1 — Read-only | Read the repo, read docs, analyse, propose | No writing code, no creating files, no running state-changing commands |
| L2 — Branch/PR only | Write a branch, create a PR, run tests in a sandbox | No merge, no deploy, no direct edits to main |
| L3 — Auto-merge small maintenance tasks | Auto-merge a small maintenance PR when CI is green + verification artefact is sufficient | Only small, pre-defined maintenance tasks; does not apply to new features or architecture changes |

## Promotion criteria (must be measurable)

A level is only reached when all its criteria are met, with numbers recorded in `docs/cost-log.md` and `docs/status.md`:

- L1 → L2: completed at least one read-only task whose output was accepted (analysis / SRS / review), with no boundary violations.
- L2 → L3: see below — the current threshold is a proposal, not decided.

## L3 threshold — PROPOSAL, NOT DECIDED (TBD)

The threshold below is a **proposal from the draft plan, not a user decision**. It must not be used as an official rule until the user decides:

- Proposal: ≥20 consecutive PRs with green CI, 0 reverts.
- Status: TBD — waiting for the user to decide the exact number.
- Until decided: no auto-merge. Every PR needs human approval.

## Demotion

- A revert, or merged code that breaks production, or a boundary violation → immediate demotion, recorded in `docs/status.md` and `docs/cost-log.md`.
- Demotion needs no minimum number of mistakes. One serious mistake is enough.
- Re-promotion requires measuring from scratch; it is not automatic.

## Applying it to the pilot

- The first pilot runs at L1 → L2, not L3.
- See [pilots/README.md](../pilots/README.md).
