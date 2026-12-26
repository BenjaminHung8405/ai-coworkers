# Brief — Slice 1 schema, templates, checker

Under Ben Approval #2 (PL1-PL5, 2026-12-26; plan PR #25
merged `e6f75df`, slice 0 baseline PR #28 merged
`d792db5`, baseline inconclusive). Spec sections 4, 5, 9.
Plan slice 1. No new gate (D4). No project runtime change.

## Step 0 preflight

- Structure: PASS — ai-coworkers clean worktree
  `~/Code/ai-coworkers-wt-verify-s1`, branch
  `task/verification-slice1-schema` from `origin/main`
  `d792db5`. Main clone dirty state DO NOT TOUCH.
- Charter/SRS/ADR: PASS by citation — spec section 0
  (2026-12-26, same repo/scope); ADR-0009, ADR-0013,
  ADR-0014 unchanged.
- Ponytail/graphify: SETUP recorded in spec section 0;
  this slice extends existing template/checker/gate
  (ponytail: no new checker file, no new gate). Graphify
  report still absent; recorded, not silently claimed.
- Superpowers/skills: PASS by citation; no skill pulled
  for schema work; catalog candidates for driver tooling
  are slice 2 trigger (mobile skills), none installed.
- Harness: SETUP — ai-coworkers root has no
  `project-harness.json`; this slice ships the template
  block + checker that a project manifest will declare.
- Dirty state: clean worktree; unrelated work untouched.

## Research-first attestation (driver tooling)

Read (official docs, 2026-12-26):

- Flutter integration tests,
  <https://docs.flutter.dev/testing/integration-tests> —
  `integration_test` package, `ValueKey` on widgets,
  `find.byKey(const ValueKey(...))`, tap + pumpAndSettle.
- Android Debug Bridge,
  <https://developer.android.com/tools/adb> — adb is the
  official device communication tool, Unix shell access,
  USB/Wi-Fi connection, `adb devices` verification.

Applicable: PL1 default stands — no new dependency; adb +
existing Flutter test keys + screenshot/state capture
scripts. Stable keys are the selector rule in the
feature-map schema. Rejected with reason: Patrol/Maestro/
Appium for slice 1/2 unless the slice 2 brief proves adb
cannot reach a required route (PL1; pin + license would
be recorded then); text-only selectors as primary
(locale-fragile, spec section 5); a shared cross-project
driver framework (spec section 11, rejected).

QA citation spot-check: both URLs above resolve to the
official Flutter/Android docs named; claims used are
only that ValueKey/find.byKey and adb shell exist as
documented. No version-specific behaviour is relied on.

## Scope (files)

- `templates/feature-map.md`: spec section 5 columns,
  backward-compatible legacy mapping, legacy warn rule.
- `templates/project-harness.json`: `verification` block
  (driver_command, artefact_home, feature_map_path,
  budgets 15/2/45/90, allowlist).
- `docs/gates/verification.md`: pointer to contract,
  no new gate.
- `scripts/check-project-harness.mjs`: validate
  verification block strictly when present, legacy
  manifest warns; feature-map check (valid / legacy-warn /
  new-missing-fail / stale-warn / duplicate-fail);
  shipped template must not validate. Demo fixtures are
  in-script (existing demo pattern), no fixture files.
- `scripts/extract-metrics.mjs` + `docs/measurement.md`:
  pilot fields as optional all-or-none trailing token
  group (extractor change is required or pilot rows
  would fail CI as unknown keys; labelled here as the
  one file beyond the plan list, same intent).
- `docs/status.md`: board sync (Now row + baseline
  decision). Measurement row #23 at closure.

## Verify

- `node scripts/check-project-harness.mjs --demo`:
  valid, variants, negatives, feature-map cases,
  template rejection.
- `node scripts/extract-metrics.mjs --demo` + real rows.
- Instruction-budget caps unchanged and PASS.
- CI green on exact SHA before merge; QA/Reviewer
  sequential single-agent checklist recorded on the PR.

Rollback: revert the slice PR; templates are additive,
legacy manifests keep passing with a warning.

## Now

| Field | Value |
| --- | --- |
| Task id | VERIFY-SLICE1 |
| Owner | Leader |
| State | blocked |
| Current step | Closed: slice 1 PR #29 merged 78deef3; slice 2 fuel merged/pushed ffdc5a0f; pilot slice 3 not started |
| Done | Plan PR #25 + baseline PR #28 merged; schema/templates/checker merged PR #29; fuel control surface merged/pushed ffdc5a0f |
| Next milestone | Pilot slice 3 starts at first eligible real fuel task; checkpoint docs/tasks/verification-pilot.checkpoint.md |
| Checkpoint pointer | `docs/tasks/verification-slice1-brief.md` |
| Blocker | Pilot only: no eligible real task yet; baseline inconclusive (0/10 eligible) |
| Last activity | 2026-12-26 12:52 +07 |
