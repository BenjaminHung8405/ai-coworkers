# ADR-0004 — File-based handoffs

- Date: 2026-11-22
- Status: Accepted

## Context

Short-term chat memory makes each generation produce a different result, with no consistency. Sub-agents in Muse are ephemeral — not always-on bots with their own computers/logins like Grok Bot. Without files, nothing survives after an agent finishes.

## Decision

All handoffs between agents go through files in the repo:

- Spec, architecture, tasks: in the target project's `docs/`.
- Decisions: ADRs in `docs/decisions/`.
- Shared status: `docs/status.md`.
- Per-role memory: `docs/memory/<role>.md`.
- Per-task handoff: following [templates/handoff.md](../../templates/handoff.md).
- Cost: `docs/cost-log.md`.

The codebase is memory. Chat is for discussing and settling decisions with the user, not for storing state.

## Consequences

- Good: the next agent can read what the previous agent did; decisions have versions, diffs, and are reviewable; this simulates persistence for ephemeral agents.
- Bad / risks: extra overhead writing files; files go stale if not updated. Compensated by the rule: a task is not done until the status/handoff is updated, and the Reviewer checks the handoff files.
- To do: handoff/task/decision-memo templates in `templates/`; status board updated on every task.
