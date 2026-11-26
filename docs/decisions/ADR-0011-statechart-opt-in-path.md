# ADR-0011 — Statechart opt-in path (amendment to ADR-0007)

- **Status:** Accepted 2026-11-26
- **Date:** 2026-11-26
- **Deciders:** user (solo founder), Muse (orchestrator)
- **Amends:** [ADR-0007](ADR-0007-formal-verification-experimental.md) — option C of decision D4 in [docs/plans/inverted-pyramid.md](../plans/inverted-pyramid.md) §8, decided 2026-11-26. Written by PYR-1.3.

## Context

ADR-0007 (2026-11-24) dropped TLA+ and Lean from the roadmap and kept formal verification experimental only, with three revisit triggers: concurrent workers or a queue writing shared state, multi-device sync, and a repeated bug class that cannot be expressed as a property.

Since then the pstack statechart skill — a TLA+ model-checking harness — was vetted and adopted 2026-11-26 (commit `bba4d88`; toolchain on the Mac: tla2tools.jar v1.7.4, system Java 21, Node 26.10.0; Counter example test run byte-identical to the skill's shipped expected outputs). The adoption reintroduces a TLA+ tool the ADR dropped. That is the tension D4 records.

The trial pool has also widened since ADR-0007: it now includes IIoT multi-device state machines (gateways, MQTT) alongside the one multi-state fuel feature in PYR-4.4. ADR-0007's first two revisit triggers — concurrent writers on shared state, multi-device sync — may already exist in the IIoT portfolio, so the trial does not wait for a trigger that may never come; it tests the skill on features that meet the criteria below.

## Decision

**ADR-0007 stands. It is not superseded.** TLA+ and Lean stay off the roadmap; formal verification stays experimental; no task may demand it; no role card may demand it. This ADR adds only a defined opt-in path for the adopted statechart skill.

### Eligibility — checkable criteria

A feature qualifies for statechart use (TLA+ model + TLC check + diagram as QA artefact) if and only if it meets **at least one** of these criteria. Each criterion is checkable from the feature map / task spec before any modelling starts — count the writers, name the sync boundary, cite the bug class. There is no "Architect decides" catch-all.

1. **Concurrent writers on shared state.** Two or more actors/devices write one shared state (e.g. two gateways and the cloud writing the same device state; concurrent workers or a queue writing shared state).
2. **Multi-device sync.** The feature's correctness depends on state agreement across two or more devices/nodes (e.g. gateway, cloud, and device; MQTT retained state that must converge).
3. **Bug class beyond properties.** A repeated bug class in that feature that cannot be expressed as a property-based test (ADR-0007's third revisit trigger, restated as eligibility).

Before modelling, the Architect or QA records in the task's QA file which criterion the feature meets and the evidence for it (the writers, the sync boundary, or the bug class and why no property expresses it). Eligibility is judged from that record, not from hindsight after the check.

### How opt-in works

- Statechart use is proposed by the Architect or QA for a qualifying feature, never demanded by a task, a role card, or a gate.
- The model, the TLC result, and the diagram go into the task's QA report as artefacts ([docs/gates/verification.md](../gates/verification.md)).
- The skill is the adopted copy in [docs/skills/statechart/](../skills/statechart/SKILL.md); the Mac toolchain is tla2tools.jar v1.7.4, Java 21, Node 26.10.0.

### Negative trials on non-qualifying features do not count (recorded in advance)

A negative trial result — the check finds nothing useful, the cost exceeds the value, or the trial is abandoned — on a feature that does **not** meet the eligibility criteria does **not** count as evidence against statechart and must not be cited in any later decision about the skill. Only trials on qualifying features count as evidence, positive or negative. Judging the tool on a problem it was never meant for proves nothing; this rule is recorded now so a later bad trial on the wrong feature cannot be used to kill the skill.

### Trial-report deadline

The trial report deadline is set when PYR-4.4 is scheduled: whoever schedules PYR-4.4 records a calendar date for the trial report in [docs/status.md](../status.md) at scheduling time. The report covers the feature and the criterion it met, the model and TLC result, the diagram as QA artefact, the cost (time/tokens), and a verdict (use for qualifying features / keep experimental / drop). Until PYR-4.4 is scheduled, no deadline exists and none is invented here. If the recorded date passes with no report, the skill stays opt-in experimental — no silent promotion, no silent drop.

## Consequences

- ADR-0007's verification order is unchanged: property tests, schema validation, render smoke test, one lint rule per repeated bug — in that order, before any formal method.
- Lean has no adopted tool and no opt-in path here. This ADR covers the statechart (TLA+) skill only; do not read it as adopting Lean.
- The gate doc ([docs/gates/verification.md](../gates/verification.md)) now points at this ADR instead of calling the skill unvetted; the stale cross-reference is fixed by PYR-1.3 (audit list in the appendix).
- The trial pool is PYR-4.4 (one multi-state fuel feature) plus IIoT multi-device state machines.

## Alternatives considered

- **Supersede ADR-0007 — rejected.** Its reasons still hold: high spec-to-code ratio and specialist skill, the wrong failure mode for most of this stack (schema drift, malformed input, selector changes, silent partial failure — not protocol deadlocks), and context cost on proof syntax.
- **No amendment, leave the tension unrecorded — rejected.** The gate doc already went stale once because the adoption had no written home; an unrecorded tension becomes the next stale cross-reference.
- **Eligibility by Architect judgement — rejected by the user.** "Architect decides" is not checkable; a later reviewer cannot tell whether a feature qualified. The criteria above are checkable from the task spec.

## Appendix — PYR-1.3 audit list (2026-11-26)

Stale items found and fixed (zero left):

- A1. `docs/gates/verification.md:35` — called the pstack state-chart skill "not vetted in detail, not mandatory". Stale since the skill was adopted 2026-11-26 (commit `bba4d88`). Fixed: states the adopted status, toolchain, and opt-in path per this ADR. (Found under the hyphenated spelling "state-chart" — that is why a grep for "statechart" missed it.)
- A2. `docs/gates/verification.md:46–51` — "Formal verification — DROPPED..." section was substantively true (ADR-0007 stands) but had no opt-in path and no pointer to this amendment. Fixed: points at this ADR; notes the IIoT portfolio may already meet the revisit triggers.
- A3. `docs/plans/inverted-pyramid.md:79` (criterion 4.3) — named verification.md as still calling statechart "not vetted in detail, not mandatory". Fixed: past tense, points at this appendix.
- A4. `docs/plans/inverted-pyramid.md:112` (§4, Layer 3) — "[verification.md] still calls the statechart skill ... — stale since 2026-11-26". Fixed: past tense, points at this ADR.

Checked and current, no change: `docs/principles.md:11,49` (experimental / dropped from the roadmap, citing ADR-0007 — still true under option C); `docs/references/grok-bot.md:19,33` (notes on Tan's practice, not repo status); `docs/memory/architect.md:12` (dated 2026-11-24 log row); `docs/skills/index.md` statechart rows and `docs/skills/statechart/SKILL.md` (already record the adoption); "not vetted in detail" rows for socratic-tutor and Quest VR (accurate — parked, never vetted, not statechart); plan §3 criterion 3.4, §6 PYR-1.3 row, PYR-4.4 row, and §8 D4 (task spec / decided record, not prose claims).
