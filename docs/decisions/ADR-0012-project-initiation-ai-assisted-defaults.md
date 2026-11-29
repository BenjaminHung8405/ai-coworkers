# ADR-0012 — Project initiation + AI-assisted defaults

- **Status:** Accepted 2026-11-29
- **Date:** 2026-11-29
- **Deciders:** user (solo founder), Muse (orchestrator)

## Context

The user is preparing a new project and asked ai-coworkers to support it end to end. The orchestrator workflow ([docs/workflow.md](../workflow.md)) started at "raw idea" and jumped to BA discovery: it had no initiation phase (no named sponsor, no outcome charter, no RACI/DACI, no kickoff record), no architecture default (so each project re-decided monolith vs microservices), no AI-use agreement, and no rule for the review bottleneck.

Research dated 2026-11-29 ("Starting a Software Project from Scratch — Trends & Best Practices 2025–2026", synthesised in [docs/references/project-initiation-2026.md](../references/project-initiation-2026.md)) found the bottleneck has moved: implementation is no longer the bottleneck; deciding what is worth building (upstream) and review/testing/rollback (downstream) are. Sources converge — Anthropic (Building Effective Agents, 19 Dec 2024; Claude Code Best Practices, orig. 18 Apr 2025), GitHub Blog (6 Nov 2026), Scrum.org AI series, DORA 2025 (Sep 2025, ~5,000 professionals), Thoughtworks Radar Vol. 34/35, PMI PMBOK 8th ed. (Nov 2025) and Pulse 2025, Digital.ai 18th State of Agile (Oct 2025). SpaceX (Stack Overflow interview, 11 May 2021) supplies the contrasting, safety-critical case for ownership and verification.

## Decision

Adopt the following defaults for every new project. They are recorded in [docs/workflow.md](../workflow.md) Steps 0, 3, 5, 6–7.

1. **Outcome-first charter.** Before BA discovery, name the sponsor and one decider per major decision (DACI); write 1–3 outcome OKRs with baseline → target (not a feature list); sign a one-page charter (vision, in/out scope, measurable success, budget incl. run costs, top-5 risks + owners); publish RACI + DACI; hold a kickoff and send the written summary within 24h.
2. **Modular monolith default.** One codebase/deployment, modules per DDD bounded context, cross-module access only via public interfaces, own data per module; vertical slices inside. Extract a service only on measured pressure, via Strangler Fig.
3. **Anthropic agentic loop.** Explore → Plan (SPEC.md, fresh session to build from it) → Code → Commit. CLAUDE.md short (<200 lines); team procedures in skills (.claude/skills/), not in CLAUDE.md. Give the agent a check to run; deterministic enforcement only for no-exception rules; fresh-context review; human merge approval mandatory.
4. **Definition of AI Use.** Written at kickoff: which tools/agents, what they may read/change, sandboxing, secrets they may access, token budget, the named human who reviews agent output.
5. **Responsible-engineer rule (SpaceX lesson).** Whoever merges owns the next master CI run and the verification that follows.
6. **DORA + adoption metrics.** Measure deployment frequency, lead time, change-failure rate, time-to-restore and rework rate, plus adoption (was the increment used by a named cohort for its intended purpose?) — not velocity alone.

## Consequences

- Step 0 of the workflow is now Initiation, not a bare "raw idea"; Steps 1–2 (Discovery, spec freeze) are unchanged, and the three mandatory human approvals (#1 spec freeze, #2 plan approval, #3 release) are unchanged.
- Architecture decisions get a default answer (modular monolith) that the Architect must argue against with measured evidence, instead of re-deciding from scratch per project.
- Review capacity becomes a planned resource: generation must not outrun review (DORA 2025: throughput up, stability down; GitHub 2026: PR review time up sharply with AI adoption).
- Instruction budget: the user decided 2026-11-29 to slim workflow.md to pointers and keep the caps (scope C 2500, scope D 5000; D6 unchanged). The slimming pass was done the same day: scope C architect 2477, scope D architect 4126 — PASS on both caps.
- The "Business Manager" title is read as Business Sponsor / Business Lead (no standard PMI/Scrum definition); confirm per project if the requester means a line manager instead.

## Alternatives considered

- **Microservices-first — rejected.** Fowler, MonolithFirst: almost all successful microservice stories started with a monolith that got too big and was broken up; almost all systems built as microservices from scratch ended up in serious trouble. Extraction stays available on measured pressure.
- **Shape Up as the default delivery model — recorded, not adopted as default.** 6-week bets + cooldown fit senior autonomous teams with shaping capacity and are a legitimate deliberate choice per project; Scrum (2-week sprints) and hybrid remain equally available. The delivery model is chosen deliberately and recorded with why, not by default.
- **No AI-use agreement — rejected.** Governance gap: Digital.ai 2025 found only 49% of organisations have AI governance guardrails while AI adoption in Agile delivery rose 68% → 84% in one year. An unwritten agreement is not an agreement.
- **Leave initiation out of the workflow (keep it in the reference doc only) — rejected.** Guidance that is not in the workflow is not followed; principles.md §6 already states product judgment is the bottleneck, and this ADR makes it a step instead of a slogan.
