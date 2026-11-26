---
name: tdd-test-writing
description: >
  Prove a feature works with runnable tests and proof from running
  the real app. Use in Step 6 when the task file and acceptance
  criteria exist; QA both writes tests and verifies by running the
  real app.
---

# TDD and test writing (QA)

Prove the feature works as required, with runnable tests and proof from
running the real app — before the Reviewer approves.

## When to select this skill

Step 6 of the workflow: the task file + acceptance criteria exist. QA both
writes tests and verifies by running the real app. There is no separate
tester role.

## Red-Before-Green (mandatory)

Write the failing test FIRST. Record the failing command + the exact
failure output BEFORE any implementation code is written. No
implementation without a failing test that proves the gap. The failing
output goes in the task's QA file (`docs/qa/<task-id>.md`).

## Characterization tests for existing code

Record current behaviour BEFORE changing it: golden outputs (byte-identical
where possible), tables of input → output. Record quirks, never silently
fix them — a quirk fix is a separate decision. If the code runs `main()` on
import, test it spawn-only: never import it.

## Property-based tests

For pure, high-fan-in functions, use fast-check properties (100 runs each):
idempotence, determinism, no mutation of the input, well-formed error paths.
Boundary cases (leap days, impossible dates, empty inputs) are FIXED
literals — never generate the oracle from the code under test, or the test
is circular with the implementation.
If a property in the brief is FALSE on a real input: STOP, report the
counterexample, do NOT weaken the property. A worker that stops at a false
property is working correctly.

## Mutation demo (mandatory)

Prove the suite is not vacuous: break one thing, watch exactly the
expected tests fail, revert byte-identical (prove it with `cmp`). A suite
that cannot fail proves nothing. Record the demo (what was broken, which
tests failed, revert proof) in the QA file.

## Verification artefact

A test log alone is not enough. Attach proof from running the real app:
screenshot/video, API response, or the rendered output. No artefact = not
verified. Do not approve your own work to the Reviewer without it.

## Scripts

- The project's verify command (for example `npm run verify`,
  `node --test`). All green + mutation demo failed-then-green = done.
- `fast-check` for property-based tests (devDependency only, never a
  runtime dependency).

## Where to record

- Test code, in the project's test layout.
- `docs/qa/<task-id>.md`: Red-Before-Green output, mutation demo, artefact
  links.
- Repeated bugs, flaky tests, lessons — in `docs/memory/qa.md`
  (conclusions + file links only).
