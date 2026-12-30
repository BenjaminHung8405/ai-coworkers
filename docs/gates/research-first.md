# Gate — Research-first

No agent self-infers code or process for a technology domain
without a standard reference. Before the Coder implements,
the Architect freezes in the plan/ADR the authoritative
source for the domain plus a sourced standard-process
checklist derived from it; the Coder only executes it. Origin: TFT incident, 2026-12-16 — firmware lacked
periodic full refresh, SPI ran too fast for the breadboard,
stripes persisted; only an audit against ESP-IDF/LVGL/
TFT_eSPI sources produced the standard checklist that
should have existed before coding. Ben, 2026-12-16 18:32:
any task implementation must consult docs/authoritative
sources/libraries/internet-Google for the complete process,
logic, flow, and standard handling. Ben, 18:34: this gate
applies to ALL IT tasks, not only hardware/library/
protocol/component work — e.g. ESP32 work consults ESP-IDF,
TFT work consults LVGL.

## Trigger

Every IT task triggers this gate. It always triggers when a
feature touches hardware, a library, framework, protocol,
external component/service, or vendor platform behaviour,
or when correctness depends on externally documented
behaviour: init, timing, refresh, bus/rate, lifecycle,
error/recovery. BA flags the technology domain (framework,
SDK, API provider, protocol standard, vendor platform) in
the SRS; the Architect names its authoritative source plus
the checklist path, frozen in the plan/ADR. Only a task with no technology domain at all (pure
prose/admin) may record explicit `N/A` + reason in the
brief. Silent skip is a bounce, never a waiver.

## Owner and timing

Research-first sits at Architect/plan, not Coder (Ben,
2026-12-16 18:39). BA only flags the technology domain in
the SRS at Discovery (workflow Step 1) — no source
selection, no checklist. Architect owns the research at
Step 3: authoritative source selection plus the sourced
checklist, frozen in the plan/ADR before Coder dispatch.
Leader ready-check bounces a brief with no frozen
source/checklist or an unexplained N/A. Coder executes
the frozen checklist (Step 6); any deviation stops work
(see Deviation below). QA maps every item to a
case/artefact (Step 7).

## Placement rationale

Why Architect/plan, not BA or Coder. Dogfood research by
the leader, 2026-12-16; primary sources relied on:

- NIST SP 800-218, Secure Software Development Framework
  (SSDF) v1.1 (2022): PW.1 (design software to meet
  security requirements) and PW.2 (review the design) come
  before the implementation practices PW.4 onward —
  design-time source/checklist work precedes coding.
  <https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-218.pdf>
- ISO/IEC/IEEE 12207:2017, Design Definition process
  (6.4.5): design must provide sufficient detailed data to
  enable implementation consistent with the architecture —
  architecture/design definition before construction.
- Anthropic, Building effective agents (2024):
  orchestrator-workers — a central agent breaks down,
  delegates, and synthesizes; its multi-agent research
  system has the lead plan first, then spawn search
  subagents. Research is planned and owned above the
  worker, not improvised by it.
  <https://www.anthropic.com/research/building-effective-agents>
  <https://www.anthropic.com/research/multi-agent-research-system>

YouTube was searched; only secondary talks were found,
labelled secondary and not relied on for this placement.

Conclusion (inference from the above, per Ben 18:39): BA
flags the domain only; Architect owns research, source
selection, and the checklist frozen in the plan/ADR;
leader ready-checks it; Coder executes the frozen
checklist, deviation stops; QA maps verification to it.

## Source hierarchy

Use internet/Google to find primary sources; cite them,
do not cite search results themselves.

1. Vendor documentation, datasheet, and errata.
2. Official library/framework/SDK docs, plus pinned-version
   source and examples for the version actually used.
3. Protocol specification / RFC / API provider reference.
4. Official release notes and issue tracker.
5. Secondary sources (blogs, forums, AI answers) only when
   primary sources are silent, and labelled as secondary.

Every citation: title, version, section, URL, access date.
Label each checklist item `sourced` (with citation) or
`inference` (agent reasoning, with the test that proves
it). Unlabelled claims are treated as inference without a
test: bounce.

## Checklist

In the brief/ADR, one row per applicable item; an item
that does not apply says why, it is not deleted.

1. Init/config: required setup order, defaults to override.
2. Process/flow sequence: standard steps, state order.
3. Timing/refresh/rate: clocks, periods, bus speed, limits.
4. Wiring/electrical/environment: pins, levels, power,
   physical constraints (or runtime/host environment).
5. Error/recovery: failure modes, retries, safe state.
6. Lifecycle/teardown: start/stop, cleanup, persistence.
7. Errata/pitfalls: known bugs, version-specific traps.
8. Acceptance test per item: how QA proves each row.

## Attestation and citation spot-check

Same gate, no new gate (Ben 2026-12-22). Architect
attests in the brief: docs actually read (title,
version, section, URL, access date — not a copied
source list), checklist items that apply, and points
rejected with reasons. Before the checklist is frozen
or the Coder dispatched, QA — not the Architect —
selects the sample and spot-checks 1-2 citations: each
must be real (resolves to the cited source and
section) and in-context (supports the item/claim it is
cited for). A failed spot-check (missing, fabricated,
or out-of-context) returns the brief to the Architect;
the checklist is not frozen and there is no dispatch
until it is fixed. Relabelling an item `inference` is
not a pass-through: it requires re-freeze plus rework
of every decision that relied on the citation, and its
proving test. Mobile UI: attestation cites
[mobile-development §Mobile UI loop](../references/mobile-development.md#mobile-ui-loop--mandatory)
and names design-system patterns + mock/sample; missing
either blocks checklist freeze/dispatch. Firmware/IIoT: attestation cites
[firmware gate](firmware-iiot.md) and [skill](../skills/firmware-iiot/SKILL.md)
and names the applicable lifecycle, SIL/HIL, release, and
rollback items; missing citation blocks freeze/dispatch. A failure surfacing after implementation
stops work; QA re-verifies every affected checklist
item and decision before any of them can pass. Zero
citations, or all items `inference`, is vacuous: the
checklist is not frozen unless the Architect attests
no applicable official source exists and every item
carries a proving test.

## UI/design catalog check

UI/design tasks check catalog design skills at
Architect/plan, alongside research-first — e.g.
`ui-ux-pro-max`, `hallmark`, `design-taste-frontend`,
`modern-web-guidance`, `astryx`, `antialgorithm` in
[catalog.md](../catalog.md). A UI task is a pull trigger:
leader selects from catalog, vets on first pull,
implements into the project, records choice + rejected
alternatives in the brief; or records explicit rejection
with reason. "No skill" describes core/mirror only —
absence there never skips the catalog check. Origin: Ben
correction 2026-12-16 18:46, after the TFT framing error
treated a catalog skill as no skill.

## Deviation, conflict, missing source

Coder deviation from the checklist stops work: record it
in an ADR or get leader approval before continuing, never
improvise silently. Sources that conflict, or no primary
source found, escalate to leader/Ben; a spike or bench
test may settle it, labelled `inference` + test until a
source confirms. Discovering mid-task that the domain was
misnamed re-runs this gate for the real domain.

## QA and Reviewer

QA maps every checklist item to a case/artefact; in fast
lane with an existing frozen checklist, deterministic
checks may map items, and any item needing judgement
opens QA. An unmapped item is uncovered, not passed. A triggered task
without a checklist is `Not verified` by definition,
however green the tests. Reviewer bounces a missing,
unsourced, or unmapped checklist.

Cost: read by BA/Architect/QA when triggered (every IT
task), detailed text here outside the H1/H2 caps like
preflight; workflow/template/role pointers stay lean and
inside caps — recorded here, not hidden by them.
