# Reference — Software Fundamentals (Matt Pocock)

Matt Pocock, "Software Fundamentals Matter More Than Ever" (AI Engineer,
published 2026-04-23). After 18 months of teaching developers to build with
AI agents, Pocock argues the opposite of the usual pitch: AI coding tools do
not make software fundamentals obsolete — they make them more important,
because code generation is now cheap and design degradation is the
bottleneck.

- Video: <https://www.youtube.com/watch?v=v4F1gFy-hqg>
- Talk page: <https://ai.engineer/talks/v4F1gFy-hqg-software-fundamentals-matter-more-than-ever>

## Core claim: generated code is not a maintainable system

- The **specs-to-code** approach promises that developers can describe an
  application, generate its implementation, and resolve future problems by
  revising the specification instead of examining the code. Pocock found that
  repeated generation produced **progressively worse implementations**.
- Drawing on John Ousterhout's *A Philosophy of Software Design* and *The
  Pragmatic Programmer*, he frames the problem as **complexity and software
  entropy**: a poor codebase is difficult to understand or change without
  introducing bugs, while a good one remains adaptable. Each change made
  without considering the overall system degrades the design incrementally —
  even if individual requests appear fulfilled.
- That degradation is particularly costly with AI, because **the quality of
  the existing codebase determines how effectively AI can contribute to it**.
  Quickly producing code does not make code cheap: difficult-to-change
  software prevents teams from realising the benefits of AI-assisted
  development.

## Grill Me — shared understanding before any plan

- When an AI builds something different from what its user intended, Pocock
  reads it as a familiar **requirements-gathering** problem: the developer
  and the model do not yet share the same understanding of the intended
  outcome.
- Borrowing from Frederick P. Brooks's *The Design of Design*, he describes
  a **design concept** as the evolving, intangible understanding held between
  collaborators — not a document that can simply be written once and treated
  as complete.
- His proposed response is a skill called **Grill Me**: the AI repeatedly
  interviews the developer about the plan, explores branches of the design,
  and resolves dependencies among decisions. The process can involve dozens
  of questions, sometimes as many as 100. Only then is the discussion
  converted into a product requirements document — or, for smaller changes,
  directly into issues for an agent to implement.
- Flow: **Interview** (question every aspect of the plan) → **Resolve
  decisions** (explore design branches and dependencies) → **Shared
  understanding** (align on the intended design concept) → **PRD or issues**
  → **Agent implementation**.
- Contrast: Pocock considers the default plan mode in Claude Code too eager
  to create a planning artifact and begin implementation. The distinction is
  not that plans are unnecessary; it is that a durable plan becomes more
  useful **after** the human and the AI have developed a shared
  understanding of what the work is supposed to accomplish.

## Ubiquitous language (domain-driven design)

- Excessively verbose or misaligned AI responses can reflect a **language
  gap** rather than a purely stylistic problem. If two parties use different
  terminology, the developer may translate requirements into code that
  neither side fully understands.
- Pocock turns to domain-driven design (DDD) and its **ubiquitous language**:
  a documented, shared vocabulary so the developer, the AI system, and the
  codebase refer to domain concepts consistently throughout planning and
  implementation.
- His ubiquitous-language skill scans a codebase for terminology and produces
  a Markdown document containing tables of shared terms. Both the developer
  and the AI can consult that vocabulary during planning and implementation.
  He reports (from reading the model's thinking traces) that shared
  terminology improves planning, makes the model's reasoning less verbose,
  and helps implementations stay closer to the intended design.

## Feedback loops and TDD

- Even when the AI understands the intended feature, the implementation may
  still fail. Pocock recommends feedback loops that include **static types,
  browser access** for front-end development, and **automated tests** — so
  the model receives feedback in small increments instead of validating a
  large implementation only afterwards.
- His discipline is **TDD**: write a test, make it pass, then refactor while
  considering the design. This constrains the model to smaller steps.
  Testing remains difficult because decisions about unit size, mocking, and
  which behaviours to verify are interconnected: broad tests can become
  flaky, narrower tests introduce their own dependency and mocking decisions.

## Deep modules, selective delegation, strategic ownership

- **Deep modules** (Ousterhout) provide substantial functionality behind
  simple interfaces; **shallow modules** offer comparatively little
  functionality through more complicated or fragmented boundaries. A
  codebase filled with small, interconnected modules is difficult for an AI
  system to navigate and understand; clear, deeper boundaries make it easier
  to locate relevant behaviour and test it through a stable interface.
- Division of responsibility: **humans should exercise substantial control
  over interface design, while AI takes on more of the implementation inside
  those boundaries.** Improve an existing architecture by identifying related
  pieces of code and gathering them behind deep-module boundaries; the
  resulting modules can be tested through their interfaces, creating an
  architecture that supports TDD instead of fighting it.
- **Gray boxes:** treat some deep modules as gray boxes — understand their
  purpose, design, and verify the external interface, without scrutinising
  every implementation detail. That delegation has limits: more critical
  areas, such as financial functionality, require greater attention than less
  critical application modules.
- **Strategic ownership:** the developer must maintain an accurate mental map
  of the system. Modules and interfaces should become part of the team's
  ubiquitous language and appear explicitly in product requirements
  documents, **including descriptions of how those boundaries will change**.
  Drawing on Kent Beck, ongoing investment in system design is the essential
  counterweight to a specs-to-code process that ignores architecture: AI can
  act as a capable tactical programmer, but **the human must retain strategic
  ownership of the system**.

## What transfers to this repo

- **Grill Me → the BA/Discovery phase.** This repo's workflow already
  requires the orchestrator to discuss unclear points and decisions with the
  user before writing the spec (see [docs/workflow.md](../workflow.md)). The
  Grill Me lesson is to make that discussion a real interview — dozens of
  questions, exploring design branches and dependencies — instead of a short
  clarification round followed by a plan. A plan written before shared
  understanding exists is the failure mode Pocock describes.
- **Ubiquitous language → the feature map + glossary.** The feature map
  ([docs/feature-map.md](../feature-map.md)) is the shared vocabulary
  between the requester and the agent. Keep domain terms identical in the
  spec, the code, and the tests; when a term is ambiguous, define it once in
  the feature map instead of letting each agent invent its own wording.
- **Deep modules → the Architect's job.** The Architect role card should
  prefer deep modules with simple, testable interfaces over many small,
  interconnected modules — the latter are exactly what agents generate when
  left to their own devices, and they make the next agent's job harder.
- **Strategic ownership → the user stays the architect of record.** This is
  the same line as the trust ladder: agents implement inside boundaries the
  human (with the orchestrator) defined; interface and boundary changes go
  through human approval, not through an agent's initiative.
- **TDD in small steps → the QA role.** Already in this repo (test-first by
  a separate agent); Pocock's warning about mocking and unit-size decisions
  is a reminder that the QA role card should say *what* to test and *how
  big* a unit is, not just "write tests".
