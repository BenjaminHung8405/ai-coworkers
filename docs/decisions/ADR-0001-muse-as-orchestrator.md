# ADR-0001 — Muse as orchestrator

- Date: 2026-11-22
- Status: Accepted

## Context

The user wants to work alone with a single orchestrator: give a raw idea, the orchestrator discusses decisions, writes/updates docs, dispatches role sub-agents, and goes from docs to product. The previous pain point: the user had to write docs down to detailed tasks before an agent could start; handing too large a plan to one agent produced shallow output and left technical debt.

Alternative considered: build a separate orchestrator with LangGraph first.

## Decision

Use Muse.ai as the orchestrator. Do not build a separate LangGraph orchestrator first.

Muse uses native mechanisms: `subagent.spawn` briefs, custom skills in `~/workspace/custom-skills/`, `~/AGENTS.md`, `~/MEMORY.md`, goals/`GOAL.md`, file-based handoffs in the repo's `docs/`.

## Consequences

- Good: no new system to maintain; the user works with a single point of contact; decisions live in files.
- Bad / risks: no runtime enforcement for "the right agent reads the right role card" — the registry-read rule is only a convention (see `docs/principles.md`, section 6). Compensated with deterministic gates (CI, reviewer with no write access, diff verification) and handoff files.
- To do: role-card registry in `docs/roles/`, a registry-read rule in the instruction file Muse actually reads, a small test to verify it.
