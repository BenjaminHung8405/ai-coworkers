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

1. **Feature map** — a user-facing feature map (a site map of features, shared vocabulary between the requester and the agent). Template: [docs/feature-map.md](../feature-map.md). The feature map lives in the project repo and is updated when a feature is added/changed.
2. **Reusable driver/CLI** — a single command to run a feature (open the app, walk the flow, capture state). The agent does not invent a new way to run it each time.
3. **Run and record** — the agent drives the app via CDP, walks the flow, takes screenshots/video, records state at each step.
4. **Check against the state chart** — if the feature has a state chart (states, transitions, guards), the artefact must show the app following those transitions, not just "the screen appeared".

An artefact is evidence, not an assertion. A screenshot/video/state-chart diagram is an artefact; the sentence "I tested it, it's ok" is not an artefact. A test log alone is not enough for a task with UI — add a screenshot/video.

## State charts and property-based tests

- For a multi-state feature, QA/Architect draws the state chart before coding (states, transitions, guards).
- The state chart is used to generate property-based tests (Bombadil-style: test properties on the UI, not just one fixed path).
- Skill note: see the pstack state-chart skill in [docs/skills/index.md](../skills/index.md) — not vetted in detail, not mandatory.

## Formal verification — EXPERIMENTAL, not required in Phase 1

- TLA+ for multi-device / multi-actor flows.
- Lean for algorithm proofs.
- Bombadil-style property-based UI tests for complex UI.
- Status: experimental. Not required in Phase 1. Use only when the Architect judges a flow complex enough and records it in the task file.

## Token share for verification — a report, not a rule

Tan reports that about 70% of her team's daily tokens go into verification. This is their self-reported figure, not a rule for this repo. This repo sets no fixed token share for verification. Measure the real cost in [docs/cost-log.md](../cost-log.md) first, then decide.

## Rules

- Artefacts are stored with the QA report (`docs/qa/<task-id>.md`), with a clear link/path, not just described in words.
- Artefacts must be reproducible: record the exact command, environment, and version.
- The Reviewer checks the artefact, not just the QA report.
