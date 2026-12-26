# Gate — Verification artefact

Reviewer/QA must not conclude "ok" only because they read the code. They must run it and prove it.

## Mandatory artefacts

Each task, before the Reviewer approves, must have at least one runnable artefact:

| Artefact | When to use |
|----------|-------------|
| Test log | Every task with code/tests |
| Screenshot / video of the real app running | Every task with UI / a user flow |
| API response | Every task with an API |
| State-chart diagram | Tasks with a multi-state flow (see below) |

No artefact = no pass. QA records "Not verified" and the Reviewer does not approve.

## Runtime verification — run the real app like a user

Learned from Tan (SpaceXSI, second talk): the agent is given the running app + the Chrome DevTools Protocol (CDP), plus a feature map and a reusable CLI/driver to execute a feature.

Process:

1. **Feature map** — a user-facing feature map (a site map of features, shared vocabulary between the requester and the agent). Template: [templates/feature-map.md](../../templates/feature-map.md). The feature map lives in the project repo and is updated when a feature is added/changed.
2. **Reusable driver/CLI** — a single command to run a feature (open the app, walk the flow, capture state). The agent does not invent a new way to run it each time.
3. **Run and record** — the agent drives the app via CDP, walks the flow, takes screenshots/video, records state at each step.
4. **Check against the state chart** — if the feature has a state chart (states, transitions, guards), the artefact must show the app following those transitions, not just "the screen appeared".

An artefact is evidence, not an assertion. A screenshot/video/state-chart diagram is an artefact; the sentence "I tested it, it's ok" is not an artefact. A test log alone is not enough for a task with UI — add a screenshot/video.

## State charts and property-based tests

- For a multi-state feature, QA/Architect draws the state chart before coding (states, transitions, guards).
- The state chart is used to generate property-based tests (Bombadil-style: test properties on the UI, not just one fixed path).
- Skill note: `statechart` is a core skill (`docs/skills/statechart/SKILL.md`; toolchain on the Mac: tla2tools.jar v1.7.4, Java 21, Node 26). It is opt-in per [ADR-0011](../decisions/ADR-0011-statechart-opt-in-path.md) — no task may demand it.

## Verification order by return on investment — DECIDED 2026-11-24

Decided 2026-11-24 (see [ADR-0007](../decisions/ADR-0007-formal-verification-experimental.md)). Cheapest checks with the highest failure coverage first:

1. **Property-based tests with fast-check for pure functions** — e.g. for `sanitizeForTikTok()`: idempotence, output length limits, no banned characters, Vietnamese preserved.
2. **Schema validation for Sheet rows** (Zod / JSON Schema at every I/O boundary) — bad input fails loudly before rendering.
3. **Render smoke test 1080×1920 via sharp metadata** — the golden-master smoke test from the pilot.
4. **One lint rule per bug fixed more than once** — the correction → rule loop.

## Formal verification — DROPPED from the roadmap, kept EXPERIMENTAL

Decided 2026-11-24 (see [ADR-0007](../decisions/ADR-0007-formal-verification-experimental.md)):

- **TLA+ and Lean are dropped from the roadmap now.** They are experimental only, not required in Phase 1, and no task may demand them. Opt-in use of the adopted statechart skill follows [ADR-0011](../decisions/ADR-0011-statechart-opt-in-path.md): a feature qualifies only if it meets the checkable eligibility criteria there, and a negative trial on a non-qualifying feature is not evidence against statechart.
- Revisit formal methods only on a trigger: concurrent workers or a queue writing shared state, multi-device sync, or a repeated bug class that cannot be expressed as a property. Note: the IIoT portfolio (gateways, MQTT, multi-device state machines) may already meet the first two triggers — see ADR-0011.

## Token share for verification — a report, not a rule

Tan reports that about 70% of her team's daily tokens go into verification. This is their self-reported figure, not a rule for this repo. This repo sets no fixed token share for verification. Measure the real cost in [docs/measurement.md](../measurement.md) first, then decide.

## Rules

- Artefacts are stored with the QA report (path in the brief), with a clear link/path, not just described in words.
- Artefacts must be reproducible: record the exact command, environment, and version.
- The Reviewer checks the artefact, not just the QA report.

## Control-surface contract + feature map (spec sections 4-5)

No new gate: this section points at the contract frozen in
`docs/tasks/verification-feature-map-spec.md` sections 4-5
(Ben Approval #1 + amendment 2026-12-26; plan Approval #2
PL1-PL5). A project with a runtime surface declares its
verification control surface in its own repo:
`.agent/verify/README.md` (human contract semantics) plus
the `verification` block in `project-harness.json`
(machine fields win on conflict: `driver_command`,
`artefact_home`, `feature_map_path`, `budgets`,
`allowlist`; validated by
`scripts/check-project-harness.mjs`). The feature map
(template: [templates/feature-map.md](../../templates/feature-map.md))
carries route, selectors/keys, preconditions, expected
state, evidence, driver command, owner, updated, and
staleness check per feature; legacy rows warn, new rows
missing fields fail.

Binding rules from the spec, restated as pointers only:
one declared driver (agents do not improvise launch or
navigation); build identity read back from the running
app (SHA/build number, never marketing version alone);
before/after on the same route and seed; one artefact
home, scrubbed of secrets/PII before storage, 90-day
retention after pilot end; read-only by default — before
every run the leader classifies it read-only or
write-capable, and a run whose mutation cannot be
excluded beforehand needs write approval before it runs;
driver/selector failure fails loudly with the artefact
captured, no retry-until-green; cost bound 15 min and
2 dispatches per pilot unit. A project without a control
surface records SETUP in preflight; its UI/flow tasks
close as Not verified for runtime behaviour until it
exists or Ben waives per task.
