# ADR-0002 — Phase 1 keeps exactly 4 roles

- Date: 2026-11-22
- Status: Accepted (user confirmed 2026-11-22 12:15)

## Context

The first plan listed 8 core roles + 4 specialists = 12 roles, contradicting the user's settled goal of "minimal, avoid building something complex". A Claude review also flagged this as the most serious build flaw in the plan.

## Decision

Phase 1 keeps exactly 4 roles: BA, Architect, Reviewer, QA.

- QA = tester: writes tests + verifies.
- Muse is orchestrator and coder (dispatches OpenCode on the Mac).
- UX/UI, Security, DevOps, Data, Planner, Docs-Keeper, and a separate Coder are on-demand specialists, deferred to Step 4, only considered once measured.

## Consequences

- Good: small loop, measurable, less context rot, lower cost.
- Bad / risks: some deep specialist work (e.g. deep security audits, UX design) has no dedicated role in Phase 1 — call a specialist on demand, using the fitting skill (e.g. Cloudflare's `security-audit` skill for Security/Reviewer).
- To do: at Step 4, measure tokens, gate pass rate, review rounds, and reverts before proposing any additional role.
