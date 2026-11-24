# ADR-0008 — Project tooling baseline: ponytail + graphify on every project

- **Status:** Accepted 2026-11-24
- **Date:** 2026-11-24
- **Deciders:** user (solo founder), Muse (orchestrator)

## Context

Two tools were already in use on the Mac before this team was set up: ponytail (YAGNI / anti-bloat discipline, `DietrichGebert/ponytail`) and graphify (codebase knowledge graph for context compression, `safishamsi/graphify`). Their rules were already written into the global `~/.config/opencode/AGENTS.md` (Karpathy + Ponytail §2, graph-first navigation §3) and the `gmap` alias, but no repo doc stated that every project must use them — so the pilot project (techdailyvn-render) started work with neither a graph nor a `.graphifyignore`. The user decided 2026-11-24 that whenever work starts on any project, that project must use both tools.

## Decision

- **Two-tier split.** Tier 1 (global, Mac): `~/.config/opencode/AGENTS.md` + `opencode.json` + CLI tools — the rules already live there; this repo does NOT duplicate them. Tier 2 (repo): ai-coworkers shared rules ([docs/tooling.md](../tooling.md)) + per-project spec files and per-project `.graphifyignore`. Per-project spec stays in that project's repo `docs/`, not in ai-coworkers.
- **Pre-dispatch checklist is mandatory.** Before dispatching any task on a project, the orchestrator checks: fresh `graphify-out/GRAPH_REPORT.md`, committed `.graphifyignore`, `graphify-out/` ignored, ponytail YAGNI rules in force. See [docs/tooling.md](../tooling.md) and [docs/workflow.md](../workflow.md) step 5.
- **Commit/ignore policy.** `.graphifyignore` is COMMITTED per project; `graphify-out/` (including `GRAPH_REPORT.md`) is IGNORED, never committed.
- **Adopt mechanics, not whole systems.** ponytail: YAGNI rules only, no plugin install. graphify: CLI-only via the existing `gmap` alias, no skill install into Muse. Both were vetted 2026-11-24; see [docs/tooling.md](../tooling.md) and the vetting log in [docs/skills/index.md](../skills/index.md).

## Consequences

- The next task on any project starts with a graph check; a project with no graph gets one before broad work.
- The `graphify` CLI is currently NOT installed on the Mac — first onboarding must install it.
- techdailyvn-render still has no `.graphifyignore` and no graph; the baseline applies there when its next task starts.
- Bernstein, MagiC, AXME, Caliber, and rulebook-ai are explicitly NOT adopted (they contradict ADR-0001: Muse itself is the orchestrator). Any future proposal for one needs its own vetting + ADR.
