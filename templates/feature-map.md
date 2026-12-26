# Feature map — template

A feature map is a user-facing feature map: a site map of the features in an app, using shared vocabulary between the requester and the agent. The agent uses the feature map to know where a feature lives, which screens/states it goes through, and how to verify it by running the real app.

This file is a template. Copy it into the target project repo (one canonical home per project, named in preflight and in `project-harness.json` `verification.feature_map_path`) and fill it in for the real project. Do not fill fake features into this template. Schema: spec section 5 (`docs/tasks/verification-feature-map-spec.md` in ai-coworkers). Machine fields (driver command, budgets, allowlist) live in `project-harness.json` and win on conflict; this map holds routes, selectors, and evidence.

## How to fill it in

- Each feature: one row in the table, with every column filled. A row missing a required field fails the checker (`scripts/check-project-harness.mjs`) once the project declares a `verification` block.
- Legacy rows: rows written under the old schema (ID, Feature, Entry point, Main steps, End state, State chart) stay valid until their feature is next touched; the checker warns on them (`legacy`) and the touching task upgrades the row in the same PR. `legacy` alone never satisfies a staleness check.
- Growth is per touched feature: a task that adds/changes a feature updates its row in the same PR. No bulk backfill project.
- State chart: if a feature has many states, draw the state chart (states, transitions, guards) in its own section, or link to the state-chart file.
- Selectors/keys: stable test keys/accessibility ids preferred; text selectors only with locale noted; brittle selectors flagged as brittle.
- Updated: date + commit/PR that last verified the route. A route not re-verified within 45 days is stale, not silently trusted (budget: `verification.budgets.stale_after_days`).
- Staleness check is read-only on every surface: route smoke never actuates or mutates.

## Feature table

| ID | Feature (user's words) | Route | Selectors/keys | Preconditions | Expected state | Evidence | Driver command | Owner | Updated | Staleness check | State chart |
|----|-------------------|-------------|----------------|---------------|----------------|----------|----------------|-------|---------|-----------------|-------------|
| F-001 | _example: Login_ | _example: launch → Login screen → enter email/pass → submit → Home_ | _example: `login.email`, `login.submit` (ValueKey)_ | _example: seeded test account, logged out_ | _Logged in / Error shown_ | _screenshot + state dump_ | _example: route id `F-001` via declared driver_ | _task owner_ | _2026-01-01, PR #0_ | _route smoke in verify; selector miss fails loudly_ | _link or "none"_ |
| F-002 | | | | | | | | | | | |

Column mapping from the legacy schema (backward compatible): Route = Entry point + Main steps; Expected state = End state; State chart unchanged. New columns: Selectors/keys, Preconditions, Evidence, Driver command, Owner, Updated, Staleness check.

## State chart (example for one feature)

```text
Feature: F-001 Login

States: LoggedOut -> LoggingIn -> LoggedIn
                     LoggingIn -> LoginFailed -> LoggedOut

Transitions:
  LoggedOut -- submit(valid) --> LoggingIn
  LoggingIn -- success --> LoggedIn
  LoggingIn -- failure --> LoginFailed
  LoginFailed -- retry --> LoggingIn
  LoginFailed -- cancel --> LoggedOut

Guards:
  - submit is only valid when email + password are non-empty
  - LoggedIn is only reached after a success response, not after clicking the button
```

## Driver/CLI to run a feature

The project declares exactly one driver in `project-harness.json` (`verification.driver_command`); agents do not invent a new way to run the app per task. The per-row Driver command cell names the route id or exact invocation for that feature. Before every run the leader classifies it read-only or write-capable (spec D5): a run whose mutation cannot be excluded beforehand needs write approval before it runs. Artefacts go to the one declared home (`verification.artefact_home`), scrubbed of secrets/PII before storage.

## Rules

- The feature map uses the user's words (Vietnamese where the user is Vietnamese), not internal component/code names as feature names.
- A feature not in the map has not been verified by runtime verification — state that explicitly in the QA report.
- IDs are stable and never reused (`F-###` per project).
- Selector additions are code changes under normal review; adding a test key must not change user-visible behaviour.
