# Feature map — template

A feature map is a user-facing feature map: a site map of the features in an app, using shared vocabulary between the requester and the agent. The agent uses the feature map to know where a feature lives, which screens/states it goes through, and how to verify it by running the real app.

This file is a template. Copy it into the target project repo (e.g. that project's `docs/feature-map.md`) and fill it in for the real project. Do not fill fake features into this template.

## How to fill it in

- Each feature: one row in the table, with ID, name (the vocabulary the user uses), entry point, main steps, end state.
- State chart: if a feature has many states, draw the state chart (states, transitions, guards) in its own section, or link to the state-chart file.
- Update the feature map when a feature is added/changed/removed. An outdated feature map sends verification down the wrong path.

## Feature table

| ID | Feature (user's words) | Entry point | Main steps | End state | State chart |
|----|-------------------|-------------|----------------|---------------------|-------------|
| F-001 | _example: Login_ | _example: Login screen_ | _1. Enter email/pass → 2. Submit → 3. Enter Home_ | _Logged in / Error shown_ | _link or "none"_ |
| F-002 | | | | | |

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

Record a reusable command to run a feature (open the app, walk the flow, capture state). One single command; the agent does not invent a new way to run it each time.

| Feature | Command | Notes |
|---------|-----------|---------|
| F-001 | _example: `npm run e2e -- login`_ | _environment, version_ |

## Rules

- The feature map uses the user's words, not internal component/code names as feature names.
- A feature not in the map has not been verified by runtime verification — state that explicitly in the QA report.
