# Project initiation — synthesis of 2025–2026 research

- **Research date:** 2026-11-29. Source report: "Starting a Software Project from Scratch — Trends & Best Practices 2025–2026" (deep research, 29 Nov 2026).
- **Status:** reference only. The normative rules live in [docs/workflow.md](../workflow.md) and [ADR-0012](../decisions/ADR-0012-project-initiation-ai-assisted-defaults.md). This file records the evidence and the reasoning behind them.
- **Source labels:** [Official docs] = vendor/standards documentation. [Tech blog] = first-party engineering blog. [Primary research] = survey/report by the named body. [Secondary] = reputable summary/analysis of a primary source, or practitioner-forum signal; do not quote its numbers as if from the primary source.

## 1. The shift: implementation is no longer the bottleneck

In 2025–2026 the bottleneck moved upstream (deciding what is worth building, shaping it well, writing a verifiable spec) and downstream (review, testing, observability, rollback). Anthropic, GitHub, Scrum.org, DORA and Thoughtworks Radar Vol. 34 converge on this. [Tech blog / Primary research]

- DORA 2025 (Google Cloud, Sep 2025, ~5,000 professionals) [Primary research]: AI adoption 90% (76% in 2024); the throughput relationship flipped positive vs 2024, stability still negative; 30% report little/no trust in AI-generated code; "AI amplifies what is already there."
- GitHub Blog, 6 Nov 2026 [Tech blog]: over 1.2B commits in one week in Oct 2026 (>400% year over year); Faros AI: PRs spent 441% longer in review going from low to high AI adoption. The developer remains accountable for architecture, safety, test quality and whether the outcome was achieved.
- Consequence for this repo: spend the saved implementation effort on shaping, spec, review capacity and verification — that is what workflow Steps 0, 3, 5, 6–7 now encode.

## 2. Initiation checklist (before any code)

- Problem in 2 sentences + cost of doing nothing; sponsor named; one decider per major decision (DACI).
- Outcome, not output: 1–3 outcome OKRs with baseline → target + leading indicator (e.g. activation, retention, time-to-value); explicit non-goals.
- Charter / one-page brief signed: vision, mission tests, scope, budget incl. run costs, top-5 risks + owners.
- RACI + DACI published; BA / PM / PO / Tech Lead / Architect / PjM / SM named (one person may hold two hats in a small team — write down which hats, and which decisions each hat makes).
- Discovery done: BA stakeholder interviews, current-state map, future state, requirements with written approval; data sources + owners + privacy/PII identified.
- AI-use agreement written (Definition of AI Use): tools allowed, what agents may read/change, sandboxing, secrets, token budget, who reviews agent output (a named human).
- Kickoff held (Atlassian Team Playbook, Project Kickoff Play [Tech blog]: 30 min prep, 90 min meeting, 3–14 people) and written summary sent within 24h.

## 3. Roles — sequence and overlaps

Sequence: Sponsor (why + money) → BA (what is true now + what is needed) → Product Manager (which problem, in what order, to what outcome) → Architect + Tech Lead (can we build it, how, at what cost/risk) → PO (backlog order) + PjM/SM (plan + cadence) → team builds in slices, BA/PO refining as learning arrives.

- Sponsor / "Business Manager": owns the business case, funding, benefits realisation, go/no-go. Caveat: "Business Manager" has no standard definition in PMI/Scrum/IIBA; read it as Business Sponsor / Business Lead.
- BA: understands needs, current → future state, requirements; recommends, rarely makes the final product call.
- Product Manager: product direction, strategy, outcomes across releases. Product Owner: maximising value sprint by sprint (Scrum accountability, one person, never a committee). In small teams one person can hold both; read the role by its decisions, not its title.
- Tech Lead vs Architect: altitude, not competence. Lead = how for one team, weeks–sprint horizon. Architect = what/why across teams, multi-year horizon. In a single-team product, one person usually does both.
- Project Manager vs Scrum Master: PjM owns plan/budget/risk/stakeholder reporting; SM owns team process effectiveness and learning. Never merge sponsor and PjM — they must be different people.

## 4. Project management trends 2025–2026

- PMBOK 8th ed. (Nov 2025; Kindle 13 Nov 2025, paperback 13 Jan 2026; PMP exam updated 9 Jul 2026) [Official docs, via secondary summaries — book paywalled]: 6 principles (down from 12), 7 performance domains, 5 Focus Areas (Initiating, Planning, Executing, Monitoring & Controlling, Closing), ~40 non-prescriptive processes, first AI appendix; AI + data treated as "a standard member of the project team".
- PMI Pulse of the Profession 2025 [Primary research]: 81% of organisations impacted by AI; professionals expect the AI-managed share of projects to rise 23% → 37% over 3 years; only ~20% report strong practical AI skills. <https://www.pmi.org/learning/thought-leadership/pulse/ai-innovators> — verified live 2026-11-29.
- Hybrid is the norm: Digital.ai 18th State of Agile Report, Oct 2025 [Primary research] (n≈349, mostly large-enterprise Agile coaches/consultants — small, self-selected): 74% use hybrid, blended or homegrown Agile (48% blended/hybrid + 26% homegrown); AI adoption in Agile delivery 68% → 84% in one year, but only 49% have AI governance guardrails. Treat 74% as what Agile practitioners report, not a population estimate.
- Scrum Guide Nov 2020 is still the current official version as of Nov 2026. Scrum.org 2025–26 AI series [Tech blog]: the framework is not broken, the practice is. Definition of Value takes centre stage; an Adoption Increment (used by a named cohort for its intended purpose in a defined window) is the new bar; Definition of Output Done vs Definition of Outcome Done.
- Shape Up (Basecamp, Ryan Singer, 2019) [Secondary/practitioner]: 6-week build cycles + 2-week cooldown, shaping → pitch → betting table, appetite (fixed time, variable scope) instead of estimation, no backlog. 2025–26 renaissance as a response to sprint fatigue and to AI: when code is cheap, the scarce work is shaping/deciding. Not a replacement for Scrum at scale or for maintenance/infra work. Recorded in this repo as a deliberate delivery-model choice, not the default.
- Outcome-based planning: OKRs are outcomes with baseline + target + leading indicator; "ship feature X" belongs in the roadmap, not the OKR.

## 5. Architecture defaults for kickoff

- Default start = modular monolith: one codebase/deployment, modules per DDD bounded context, cross-module access only via public interfaces, own data per module. Extract a service only on measured pressure (independent scaling, independent deploy, team ownership, failure/compliance isolation), via Strangler Fig / Branch by Abstraction. [Tech blog + Fowler]
- Martin Fowler, MonolithFirst [Tech blog, via secondary]: "Almost all the successful microservice stories have started with a monolith that got too big and was broken up. Almost all cases where I've heard of a system built as a microservice system from scratch, it has ended up in serious trouble."
- DDD is a boundary-finding method, not an architecture; Clean/Hexagonal/Onion still describe inside a deployable unit; Vertical Slice Architecture (one feature = one slice through UI → logic → data) is the increasingly preferred inside organisation.
- C4 model (Simon Brown): Context → Container → Component → Code. Context + Container are sufficient for most teams. Diagrams-as-code (Structurizr DSL, PlantUML-C4, Mermaid) so diagrams live in the repo.
- ADR [Official docs, Microsoft Learn — verified live 2026-11-29]: append-only log, never edit accepted records, supersede + link; include problem/context, options, outcome + tradeoffs + confidence level; only for choices affecting structure, key quality attributes, or hard to reverse. <https://learn.microsoft.com/en-us/azure/well-architected/architect-role/architecture-decision-record>
- API-first / contract-first: contract (OpenAPI 3.1 for REST, AsyncAPI for events) designed, reviewed and locked before implementation; single source of truth for docs, SDKs, mocks, contract tests. Postman State of the API 2025 (n>5,700) [Secondary]: 83.2% report some API-first adoption. New in 2025–26: the contract is also the agent's tool surface.
- Well-Architected lens: Google Cloud WAF, last reviewed 2026-10-13 [Official docs — verified live 2026-11-29]: pillars Operational Excellence, Security/Privacy/Compliance, Reliability, Cost Optimisation, Performance Optimisation, Sustainability; principles: design for change, document your architecture, simplify + use fully managed services, decouple, stateless architecture. <https://docs.cloud.google.com/architecture/framework> — use one lens consistently, record tradeoffs in ADRs.
- Platform engineering: a golden path = project template + docs + CI/deploy/observability defaults that make the right way the easy way, and it must be optional/composable. For a new project: consume the golden path if it exists; otherwise a cookiecutter repo + reusable CI workflow is a valid first golden path. Do not fund a platform team for one product. CNCF/SlashData Q1 2026 Radar (Q4 2025, n>400) [Primary research, via secondary].
- Event-driven where it fits (async work, outbox pattern, idempotent consumers, DLQs, schema evolution); do not default to a broker/Kafka/Kubernetes for a small/MVP product.

## 6. Anthropic agentic practice (priority source)

- Building Effective Agents (Schluntz & Zhang, 19 Dec 2024) [Tech blog]: <https://www.anthropic.com/engineering/building-effective-agents> — workflows (LLM + tools on predefined code paths) vs agents (LLM dynamically directs its own process/tool use). Five workflows: prompt chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer. Rule: start with simple prompts, optimise with comprehensive evaluation, add multi-step agentic systems only when simpler solutions fall short.
- Claude Code: Best practices for agentic coding (orig. 18 Apr 2025; live page now updated as Claude Code Docs) [Tech blog → Official docs — verified live 2026-11-29]: <https://www.anthropic.com/engineering/claude-code-best-practices> — loop Explore → Plan → Code → Commit; Plan Mode; brainstorm first → SPEC.md → fresh session to build from it. CLAUDE.md short (<200 lines): only what Claude cannot infer from code. Skills (`.claude/skills/<name>/SKILL.md`) for team procedures, loaded on demand. Give Claude a check to run — "the single highest-leverage thing you can do": a test, build exit code, linter, fixture diff, or screenshot, so Claude closes its own loop; ask for evidence (command + output), not "all tests pass". Deterministic vs non-deterministic: prompt/CLAUDE.md/skill = model decides; hook/deny rule/CI/branch protection/human merge approval = harness enforces — use the deterministic form only for rules with no exceptions.
- Scaling Agentic Coding Across Your Organization (Anthropic Applied AI guide) [Official guide — index only]: <https://resources.anthropic.com/hubfs/Scaling%20agentic%20coding%20across%20your%20organization.pdf> — pilot 20–50 power users as champions, expand deliberately, security first; success is workflow/team/skill/measurement change, not tool choice.
- Adoption (context): Stack Overflow Developer Survey 2026 (published 6 Oct 2026; n=12,255) [Primary research — index only]: Claude Code 65.5%, GitHub Copilot 58.7%, OpenAI Codex 29.5%. <https://survey.stackoverflow.co/2026/ai/data/ai-code-agent>
- Thoughtworks Radar Vol. 34 (Apr 2026) / Vol. 35 (Nov 2026) [Tech blog / Radar]: headline theme — codebase cognitive debt (code generated faster than the team understands it) and "putting coding agents on a leash": feedforward controls (skills, shared instructions, specs) + feedback controls (compilers, linters, tests, mutation testing), zero trust / least privilege / sandboxing. <https://www.thoughtworks.com/insights/blog/technology-strategy/macro-trends-tech-industry-november-2026> — index only.
- Corroboration: Stripe Minions (Feb 2026) [Tech blog, via secondary summaries — Stripe URL not directly verified]: 1,300+ agent-generated PRs/week merged, all human-reviewed; Blueprints alternate deterministic nodes (lint/CI/push) and agentic nodes (implement, fix CI — max 2 attempts). Same lesson as Anthropic: deterministic verification wrapped around probabilistic generation.

## 7. SpaceX — the contrasting case

SpaceX is the counterweight to the SaaS consensus: safety-critical, hardware-coupled, vertically integrated. Transferable lessons are about ownership, verification and iteration discipline, not its stack or launch cadence.

- Stack Overflow Blog, "Testing software so it's reliable enough for space" (11 May 2021, interview with Erin Ishimoticha, Software Delivery Engineering) [Interview / first-party statements, hosted by a third party — verified live 2026-11-29]: <https://stackoverflow.blog/2021/05/11/testing-software-so-its-reliable-enough-for-space/> — Software Delivery Engineering (~15 engineers + dedicated SRE) builds and maintains its own CI; ~1 million CI builds a month (HTCondor, PostgreSQL, Docker, ~550 workers); hardware-in-the-loop testbeds (flight computers + sensors on the table); pipeline unit/functional → HITL → real vehicle hardware → flight telemetry feeds back into the test suite.
- Responsible engineer (the core concept): one engineer takes a ticket and owns it end-to-end — understand, reproduce, design, implement, test coverage, PR, find their own reviewer. After merge: "it's my responsibility to ensure the next test run on master passes in CI." Quality is tiered by criticality; process "agile in spirit, with test-driven design".
- What to take: one accountable responsible engineer per ticket end-to-end (incl. post-merge CI); tiered quality by criticality; verification on faithful hardware/simulation before the real thing; telemetry from production feeding the test suite; narrow module interfaces + isolation; delete before you automate.
- What not to take: "fly, fail, iterate" as a licence to ship untested software — SpaceX's iteration is heavily instrumented, simulated and reviewed, and its cost of failure is bounded by redundancy and testbeds most teams do not have. Its onsite, high-intensity, ITAR-constrained model is not a template for a distributed SaaS team.

## 8. Caveats

- "Business Manager" has no standard PMI/Scrum/IIBA definition; read as Business Sponsor / Business Lead. Confirm which meaning the requester intends.
- SpaceX publishes no official engineering blog and no public software-process handbook. Primary evidence is a 2021 interview + 2020/21 AMAs — old and thin. "The Algorithm" is second-hand (former head of manufacturing; Musk quotes) — cultural framing only, do not cite as policy.
- Survey figures are self-reported signals, not population estimates: Digital.ai 18th State of Agile (n≈349, self-selected); PMI Pulse (PMI community); DORA 2025 (~5,000 professionals). The 74% hybrid figure uses a broader definition than earlier editions — do not present it as a like-for-like trend.
- DORA 2025 (76% with dedicated platform teams) vs CNCF (28%) disagree because they measure different things (any dedicated team vs a specific survey population); reported as a definitional disagreement, not resolved.
- Stripe Minions, Meta figures, Shopify scale numbers are via secondary summaries; the underlying posts were not opened live in the research. Verify before quoting.
- PMBOK 8th ed. detail (exact process list, AI appendix contents) is from secondary summaries; the PMI book itself is paywalled/membership. The 6/7/5/~40 structure is corroborated by multiple independent summaries.
- The Anthropic Claude Code Best Practices live page now serves updated Docs content — the Apr 2025 original and the 2026 revision are conflated on the live page; dated claims should cite the original publication date with that caveat.
- No IEEE/ACM peer-reviewed source was found that materially changes any recommendation above.

## 9. Sources

### Verified live (opened 2026-11-29)

- Atlassian, Project Kickoff Play — <https://www.atlassian.com/team-playbook/plays/project-kickoff>
- Microsoft Learn, Maintain an architecture decision record (ADR) — <https://learn.microsoft.com/en-us/azure/well-architected/architect-role/architecture-decision-record>
- Google Cloud, Well-Architected Framework (last reviewed 2026-10-13) — <https://docs.cloud.google.com/architecture/framework>
- Anthropic, Claude Code: Best practices for agentic coding (orig. 18 Apr 2025; live page updated) — <https://www.anthropic.com/engineering/claude-code-best-practices>
- PMI, AI Innovators Cracking the Code on Project Performance (Pulse) — <https://www.pmi.org/learning/thought-leadership/pulse/ai-innovators>
- Stack Overflow Blog, Testing software so it's reliable enough for space (11 May 2021) — <https://stackoverflow.blog/2021/05/11/testing-software-so-its-reliable-enough-for-space/>

### Index / secondary (read via search results 2026-11-29; not opened live)

- Anthropic, Building Effective Agents (19 Dec 2024) — <https://www.anthropic.com/engineering/building-effective-agents>
- Anthropic, Scaling Agentic Coding Across Your Organization (PDF) — <https://resources.anthropic.com/hubfs/Scaling%20agentic%20coding%20across%20your%20organization.pdf>
- GitHub Blog, Beyond code generation (6 Nov 2026) — <https://github.blog/ai-and-ml/github-copilot/beyond-code-generation-a-developers-guide-to-agentic-engineering/>
- Scrum.org AI series — <https://www.scrum.org/resources/blog/future-ai-powered-product-development-invitation-and-warning> ; <https://www.scrum.org/node/112297>
- Thoughtworks Radar Vol. 34/35 — <https://www.thoughtworks.com/insights/blog/technology-strategy/macro-trends-tech-industry-november-2026>
- Stack Overflow Developer Survey 2026, AI coding agents — <https://survey.stackoverflow.co/2026/ai/data/ai-code-agent>
- Digital.ai 18th State of Agile 2025 — <https://digital.ai/press-releases/digital-ais-18th-state-of-agile-report-marks-the-start-of-the-fourth-wave-of-software-delivery/>
- DORA 2025 summaries — <https://www.devopswow.com/dora-report/> ; <https://www.tartlabs.com/blog/top-devops-trends-to-watch-in-2026>
- Stripe Minions (secondary) — <https://ona.com/files/background_agents_white_paper.pdf>
- SpaceX / Defense Science Board (secondary) — <https://spacenews.com/pentagon-advisory-panel-dod-could-take-a-page-from-spacex-on-software-development/>
- SpaceX careers (official) — <https://www.spacex.com/careers/jobs>
