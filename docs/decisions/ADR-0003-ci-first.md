# ADR-0003 — CI first

- Date: 2026-11-22
- Status: Accepted

## Context

Many plans start with the role registry and skills, and only then build CI. But CI/tests/lint are the one part every source agrees is a "real block" — it actually blocks, not just a promise in a prompt.

## Decision

Build order: Step 1 CI gate → Step 2 registry of the 4 roles → Step 3 skills for the 4 roles → Step 4 measure before considering additional roles.

CI must block on: build, lint, type-check, test, coverage, security scan. Details: [docs/gates/ci.md](../gates/ci.md).

## Consequences

- Good: every agent works under one deterministic gate; bugs are caught early and cheaply.
- Bad / risks: Step 1 costs setup effort for CI on each pilot stack before any agent is seen running. Accepted, because without CI, agent work cannot be measured for quality.
- To do: choose a pilot first, because CI is tied to the pilot's real stack/repo.
