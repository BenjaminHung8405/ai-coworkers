---
name: srs-writing
description: >
  Turn a raw idea into a frozen, verifiable SRS before the Architect
  starts. Use in Step 1 (Discovery) when the user gave a raw idea and
  no SRS exists yet; do not use after spec freeze.
---

# SRS writing (BA — Discovery)

Turn a raw idea into a frozen, verifiable SRS — before the Architect starts.

## When to select this skill

Step 1 (Discovery) of the workflow: the user gave a raw idea, and no SRS
exists yet for it. Do NOT use it after spec freeze: once the user has
approved the SRS (approval #1), scope is frozen. A scope change goes back
to Step 1 with a new decision memo and a new approval — never edit a frozen
SRS silently.

## Interview before writing

- Ask every unclear point. Never guess. Keep asking (Grill-Me style)
  until each requirement is verifiable — if you cannot write a measurable
  acceptance criterion for it, you do not understand it yet.
- One term means one thing (ubiquitous language). Record each domain term
  in `docs/memory/ba.md` (Domain vocabulary) the first time it is defined.
- Ambiguity, contradictions between sources, missing data → ask the
  orchestrator/user. Do not decide on the user's behalf.

## SRS structure

`docs/srs.md` of the target project:

- Goals, users, problem, scope, **non-goals** (stated explicitly).
- Functional requirements, numbered `R-001…`. Every requirement has: ID,
  one-sentence description, **measurable acceptance criteria**, priority.
  A requirement without acceptance criteria is not done.
- Non-functional requirements (performance, security, constraints).
- Acceptance criteria for the SRS itself (see the BA role card): every
  unclear point asked, scope/non-goals unambiguous, every decision dated
  with its decider, and reading the SRS is enough for the Architect to
  design without going back with business questions.

## Decisions

- One decision memo per decision (`templates/decision-memo.md`): problem,
  options, the user's decision, date decided. Every decision records its
  date + the person who decided it.
- Business decisions that shape the product also get an ADR
  (`docs/decisions/ADR-*.md`): context, rejected alternatives, reasons.

## Script

None — this is document work. The check is the BA role card's acceptance
criteria plus human approval #1 (spec freeze). If any acceptance criterion
fails, the SRS is not frozen.

## Where to record

- `docs/srs.md`, `docs/decisions/ADR-*.md`, filled decision memos — in the
  target project's repo, in Vietnamese (BA deliverables to the user stay
  Vietnamese: short sentences, clear subjects, no filler, no emoji).
- Vocabulary, decisions, ambiguity asked about, lessons — in
  `docs/memory/ba.md` (conclusions + file links only, never long chat).
