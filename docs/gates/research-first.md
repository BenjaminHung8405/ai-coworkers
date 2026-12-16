# Gate — Research-first

No agent self-infers code or process for a technology domain
without a standard reference. Before the Coder implements,
the brief/ADR names the authoritative source for the domain
and carries a sourced standard-process checklist derived
from it. Origin: TFT incident, 2026-12-16 — firmware lacked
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
error/recovery. The brief names the technology domain
(framework, SDK, API provider, protocol standard, vendor
platform) and its authoritative source, plus the checklist
path. Only a task with no technology domain at all (pure
prose/admin) may record explicit `N/A` + reason in the
brief. Silent skip is a bounce, never a waiver.

## Owner and timing

BA names the domain + authoritative source at Discovery
(workflow Step 1). Architect completes the sourced
checklist in the brief/ADR before Coder dispatch (Step 3).
Leader ready-check bounces a brief with no source/checklist
or an unexplained N/A. Coder follows the checklist
(Step 6); QA verifies against it (Step 7).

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

## Deviation, conflict, missing source

Coder deviation from the checklist stops work: record it
in an ADR or get leader approval before continuing, never
improvise silently. Sources that conflict, or no primary
source found, escalate to leader/Ben; a spike or bench
test may settle it, labelled `inference` + test until a
source confirms. Discovering mid-task that the domain was
misnamed re-runs this gate for the real domain.

## QA and Reviewer

QA maps every checklist item to a case/artefact; an
unmapped item is uncovered, not passed. A triggered task
without a checklist is `Not verified` by definition,
however green the tests. Reviewer bounces a missing,
unsourced, or unmapped checklist.

Cost: read by BA/Architect/QA when triggered (every IT
task), detailed text here outside the H1/H2 caps like
preflight; workflow/template/role pointers stay lean and
inside caps — recorded here, not hidden by them.
