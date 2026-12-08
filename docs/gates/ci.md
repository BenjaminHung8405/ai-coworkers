# Gate — CI

The CI gate is Step 1. Without CI that actually blocks, there is no point talking about agents.

## What CI must block

| Check | Minimum requirement |
|-------|---------------------|
| Build | Build passes |
| Lint | Lint passes, no warnings silently ignored |
| Type-check | Type-check passes |
| Test | Tests pass, coverage meets the threshold set for the project |
| Security scan | Dependency + secret scan passes, no unhandled critical findings |

Coverage thresholds and the exact scan list are set by the Architect for each project, recorded in that project's `docs/architecture.md`. There is no single threshold for all projects in this repo.

## Rules

- CI fails → no merge, no review pass, no release.
- Do not bypass CI by hand unless there is a recorded decision (ADR or decision memo) with a reason + approver + expiry date for the bypass.
- An agent must not disable a check, lower a threshold, or add an exception on its own to make CI pass.
- A new lint rule produced by the correction→rule loop goes into CI immediately; it does not stay in a note.

## Build order (decided)

1. Step 1: CI gate (this file).
2. Step 2: Registry of the 4 roles (`docs/roles/`).
3. Step 3: Skills for the 4 roles (`docs/skills/`).
4. Step 4: Measure (tokens, gate pass rate, review rounds, reverts) before considering additional roles.

Reversing the order — e.g. building the registry/skills before CI runs — is the wrong order.

## Correction→rule loop in CI

When the same mistake repeats a 2nd time, the Reviewer triggers the correction→rule loop (principle: [docs/principles.md](../principles.md) §2): the mistake becomes a check in CI in the same task that fixes it — never a note, never deferred.

### What counts as a rule

A rule is all three of the following, landed together in the same task that creates it. Any one alone is not a rule.

1. **The check.** A deterministic, repo-owned script at `scripts/correction-rules/CR-NNN-<slug>.mjs` (Node, no dependencies, no network, no writes, runs in seconds). Exit 0 = pass; non-zero = fail, printing `CR-NNN: FAIL — <what is wrong> <file:line>`. Runnable locally with one command (`node scripts/correction-rules/CR-NNN-<slug>.mjs`) and in CI via the runner. It checks repo content at the pushed SHA only.
2. **The registry entry.** One row in [docs/correction-rules/registry.md](../correction-rules/registry.md): rule id (`CR-NNN`, sequential, assigned by the Reviewer at proposal time); the originating mistake (2nd occurrence) with evidence (commit SHAs and/or file:line and/or cost-log row); the check script path; the negative demo (which seeded violation fails it, and the demo branch + run that proved it). The runner enforces registry↔script correspondence both ways: a script without a registry row fails the job, and a registry row without a script fails the job.
3. **The same-task landing.** The check + registry entry + the fix for the originating mistake land in the same branch as the task that created them. The demo branch is deleted after verification (PYR-2.2 pattern).

### Roles

- **Reviewer proposes** — in the review comment + handoff, with file:line + evidence. The proposal names the rule id, the repeat evidence, and the seeded violation for the demo.
- **Coder implements** the check in the same task (same branch as the fix).
- **QA verifies** the negative demo: the seeded violation fails the `correction-rules` job locally and on the demo branch, and fails ONLY that job (other jobs green). Then the demo branch is deleted.
- **Reviewer verifies** the registry entry is complete before approving. No artefact = no pass ([docs/gates/verification.md](verification.md)).

### What is NOT a rule

- A repeat that is **not CI-expressible**: agent environment (e.g. the Mac SSH PATH), local branch state (CI sees pushed content, not which local branch a commit was made on), or prose meaning that needs human judgment about the true state (e.g. status-board staleness). For these, the Reviewer records the verdict ("not CI-expressible, reason") in the registry's rejected-candidates section and in `docs/memory/reviewer.md`, and the fix is a process/API change ([docs/principles.md](../principles.md) §2 option 1), not a check.
- A check for a mistake that never repeated. One occurrence is fixed + recorded in the handoff/cost-log; the loop triggers on the 2nd.
- A weakened or scoped-down proxy that would not have caught the historical instances it claims to fix.

### Retirement

A rule is removed only by a recorded decision (ADR or decision memo) with reason + approver, with script + registry row removed in the same task. Never remove a rule just to make CI pass.

### Lint rules

A lint rule is a correction rule with `Kind: lint` in the registry ([docs/correction-rules/registry.md](../correction-rules/registry.md)): same id sequence, same script location, same runner, same `correction-rules` job — no new file type, no new job, no new linter (see [docs/tasks/pyr-3-3-lint-rules.md](../tasks/pyr-3-3-lint-rules.md) §1–§2, §5). A lint rule differs from a check-kind rule only in what it scans: a repeated code/prose pattern instead of a repeated process mistake.

It qualifies only if it meets all five tests in the task file §6: repeated (2nd occurrence, both evidenced); CI-expressible as repo content at the pushed SHA; not already enforced (tested by running the existing checks the way CI runs them); pattern-precise (fails on reconstructed pre-fix content of both historical occurrences, passes on current main with zero false positives); scoped, one class = one rule, excluding `docs/skills/**`.

Its negative demo seeds a real violation in one real file inside the rule's Scope (copied from the 2nd occurrence's offending lines) on a demo branch from the task branch; the run must fail ONLY the `correction-rules` job, naming the rule and the seeded file:line. Fixture files and temporary always-fail scripts are not valid demos for a lint rule (task file §4).
