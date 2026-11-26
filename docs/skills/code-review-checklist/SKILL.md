---
name: code-review-checklist
description: >
  Block bad code before merge through independent verification, not
  skimming. Use in Step 7 when a PR or branch is ready, CI has run,
  and QA has attached a verification artefact; never review a PR you
  helped write.
---

# Code review checklist (Reviewer)

Block bad code before merge — through independent verification, not
skimming.

## When to select this skill

Step 7 of the workflow: a PR/branch is ready, CI has run, and QA has
attached a verification artefact. Never review a PR you helped write.
Never review without the artefact — a review of the diff alone is
incomplete.

## No write access

The Reviewer has NO write permission on the branch under review. Found a
bug → record a finding, do not fix it yourself. Forbidden: merge, deploy,
approve your own PR, run code outside a sandbox.

## Verify independently

- Read the diff against the task file + the architecture/API contract +
  related ADRs. Code that matches the task but breaks the contract fails.
- Run the tests/build/lint yourself, in a sandbox, using the project's own
  commands (read them from the repo — never invent them). A worker's
  "tests pass" claim is not evidence.
- Check QA's verification artefact (test log, screenshot/video, API
  response). Where it matters, run the app yourself or re-run the negative
  demo. Never approve when CI is red or when QA has no artefact.

## Finding test

A finding counts ONLY when it names: which actor/code caused it, which
boundary/contract was violated, and the concrete observable consequence.
A missing best practice that violates no contract is a hardening note,
not a finding. Every finding has file:line + evidence + severity + the
smallest proposed fix. No generic remarks.

## Verdict and tagging

- Verdict, one line at the end: Approve / Request changes / Reject +
  conditions for passing on retry.
- Tag every rejection by cause: `missing-context` (the worker lacked
  information), `wrong-approach` (the approach was wrong), or
  `failed-verification` (the claim did not hold when checked). Tags exist
  so rejection causes can be measured, not guessed.

## Correction → rule

The same mistake a 2nd time → trigger the correction→rule loop: propose a
concrete lint rule / architecture constraint / test, and record it in the
handoff and in `docs/memory/reviewer.md`. A repeated finding that becomes
only a note is a process failure.

## Script

The project's own test/build/lint commands. Interpret the result as:
CI green + your own run green + artefact present = reviewable; anything
red, or no artefact = request changes.

## Where to record

- Review comment on the PR (one item per finding), verdict at the end.
- `docs/reviews/<task-id>.md` (if the target project has this folder):
  verdict, findings by severity, verification checked.
- Repeated findings and rules produced — in `docs/memory/reviewer.md`.
