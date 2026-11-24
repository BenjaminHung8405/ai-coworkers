# ADR-0007 — Formal verification stays experimental

- **Status:** Accepted 2026-11-24
- **Date:** 2026-11-24
- **Deciders:** user (solo founder), Muse (orchestrator)

## Context

Lauren Tan's Grok Bot team (SpaceXSI, talk 2 `All Code Is Slop (Except Mine)`) uses formal verification: TLA+ to model-check multi-device flows, Lean to prove algorithm properties, and Bombadil property-based UI tests. Tan calls it experimental, not a silver bullet — it has found real bugs, but it is not a complete solution. Her team also reports ~70% of daily tokens going to verification.

The question was whether formal verification belongs in this repo's roadmap after Phase 1. The user asked Gemini web and Claude.ai web on 2026-11-24 (chats: Gemini `AI Agent Design Decisions Review`, Claude `Solo founder design decisions review`). Both agreed: **drop TLA+ and Lean from the roadmap now; keep them experimental.**

Reasons:

- **High spec-to-code ratio, specialist skill, high token/time cost.** Writing a formal spec takes specialist knowledge and a large token budget; if the spec misunderstands the requirement, Lean will still prove the wrong assumption correctly.
- **Wrong failure mode for this stack.** TLA+ shines on distributed consensus, concurrent state machines and multi-node race conditions. This stack (cron jobs, a Playwright/Sharp renderer, CRUD/API pipelines) rarely fails on protocol deadlocks; it fails on schema drift, null/malformed external input, DOM/selector changes, and silent partial failure.
- **Wrong shape for the code.** Lean proofs suit core algorithms; a text sanitizer and a Playwright render pipeline are not that kind of code. Bombadil-style property-based UI testing assumes an explorable UI; a headless renderer has none.
- **Context cost.** Putting formal-spec syntax into a 4-role LLM workflow inflates the context budget on proof syntax instead of domain invariants.

## Decision

TLA+ and Lean are **dropped from the roadmap now** and kept **experimental only**. Verification for this repo is ordered by return on investment:

1. **Property-based tests with fast-check for pure functions** — e.g. for `sanitizeForTikTok()`: idempotence (`sanitize(sanitize(x)) === sanitize(x)`), output length limits, no banned characters in the output, Vietnamese text preserved. Generate ~1,000 random Unicode/emoji/RTL/zero-width strings; the sanitizer must never throw, never exceed the byte limit, and always keep valid UTF-8.
2. **Schema validation for Sheet rows** (Zod / JSON Schema at every I/O boundary) — bad input fails loudly before rendering, instead of silently producing a broken image.
3. **Render smoke test 1080×1920 via sharp metadata** — the golden-master smoke test from the pilot (see [ADR-0006](ADR-0006-pilot-task-order.md)).
4. **One lint rule per bug fixed more than once** — the correction → rule loop (see [docs/principles.md](../principles.md)).

## Consequences

- No task in Phase 1 requires TLA+, Lean, or Bombadil. No role card may demand them.
- Property-based testing is kept, but only as targeted tests for pure, high-fan-in functions — not as a UI exploration framework.
- The verification budget goes to the cheapest checks with the highest failure coverage first; measure the real cost in `docs/cost-log.md` before adding anything heavier.

## Revisit triggers

Reconsider formal methods **only** when one of these triggers occurs:

- Concurrent workers or a queue writing to shared state is added.
- Multi-device sync is built.
- A repeated bug class appears that cannot be expressed as a property.

Until one of those triggers occurs, property tests and smoke tests are the verification worth the effort.
