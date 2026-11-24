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
