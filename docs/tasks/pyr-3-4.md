# Task

## ID

`PYR-3.4` (guardrail template for new projects)

## Goal (1 sentence)

Give a new project a copy-ready guardrail — a checker skeleton plus a
boundary checklist — built from the one shipped guardrail in the team
repos, so the project enters with its architecture enforced in CI from
day one instead of as prose.

## Input

- Plan: `docs/plans/inverted-pyramid.md` §6 Phase 3, PYR-3.4 (line
  169). Acceptance: "Template file exists; the fuel checker is cited
  as the worked example". Depends on PYR-3.1.
- The correction→rule mechanism (PYR-2.5 + PYR-3.3): a guardrail/lint
  rule is a correction rule with `Kind: lint`, same `CR-NNN` sequence,
  same runner, same CI job — `docs/gates/ci.md` + `docs/ci.md` +
  `docs/correction-rules/registry.md`.
- The Phase 6 consumer: PYR-6.1 (plan line 194) wires this template
  into the starter kit alongside the CI template, the feature-map
  template, and the prose sync checklist.
- The worked example: the render checker (PYR-3.1-render, merged
  2026-12-09) — see §2 and §8 of the template.

## Output (files)

- `docs/gates/guardrail-template.md` — the template: checker skeleton
  (§2), boundary checklist (§3), CI job shape (§4), adaptation steps
  (§5), what it does not cover (§6), relation to the
  correction→rule loop (§7), worked example (§8), Phase 6 feed (§9).
- `scripts/guardrail-template.mjs` — the runnable skeleton: a
  config-driven dependency-boundary checker (Node builtins only,
  exit 0/1, deterministic output), copied from the template into a
  new project as `scripts/check-boundaries.mjs`.
- This task file — design decisions (§1), the fuel→render adaptation
  (§2), the placement decision (§3), what was deliberately left out
  (§4), local gates (§5).

## Acceptance criteria

- [x] Template file exists: `docs/gates/guardrail-template.md`.
- [x] The worked example is cited with exact file paths + the run
      URLs — template §8 (render checker; see §2 for why render,
      not fuel).
- [x] The template aligns with the correction→rule mechanism
      (PYR-2.5 + PYR-3.3): template §7 states when a guardrail
      boundary is a project checker in its own job and when a
      repeated-mistake rule is a `CR-NNN` lint rule in the
      `correction-rules` job.
- [x] Instruction budget still PASS after this change (§5): zero
      scope-C files touched, so scope C is unchanged by construction.
- [x] Markdown lint 0 errors on the changed files (§5).
- [x] The runnable skeleton runs clean (exit 0) and fails on a seeded
      violation in scratch (exit 1); no seeded violation committed
      (§5).

## 1. Design decisions

1. **Template + runnable skeleton, not prose alone.** The plan row
   asks for a "checker skeleton + boundary checklist". A prose-only
   skeleton would be copied wrong; the runnable script
   (`scripts/guardrail-template.mjs`) is the skeleton, and the
   template document explains it. The script is a simplified,
   config-driven form of the render checker: same shape (load config,
   expand fixed scope, strip comments, match imports, allowlist per
   class, deterministic sorted output, exit 0/1), smaller surface.
   Deliberately omitted from the skeleton: cycle detection on the
   relative-import graph. The template (§2.1, §8) says so and points
   at the render checker for the full version; a new project copies
   the extra pieces only when it needs them, with the reason
   recorded.
2. **Config carries the project, not the script.** All project
   specifics (scope, rules, allowlist with reasons,
   `bannedEverywhere`, boundaries-doc path) live in
   `scripts/check-boundaries.config.json`. Adapting the template
   means editing the config, not the script. The skeleton validates
   the config loudly: every scope class needs a rule, every
   allowlist key must be a scope class, otherwise exit 1.
3. **Output prefix follows the filename.** The skeleton derives its
   output prefix from its own filename, so copying it to
   `check-boundaries.mjs` renames the output (`check-boundaries: OK
   — …`) with no edit. One less thing to get wrong on copy.
4. **Negative-demo standard copied from render.** The demo seeds one
   real violation in one real file inside the rule's scope, on a demo
   branch from the task branch; the run must fail ONLY the checker
   job, naming the rule and the seeded file:line; the demo branch is
   deleted after verification. Fixture files and temporary
   always-fail scripts are not valid demos (same bar as the PYR-3.3
   lint-rule demo, task file §4).
5. **Criterion 1.3 audit is part of the template, not an appendix.**
   Every rule in the project's brief gets a row (enforced / half
   enforced / enforced by another job / prose-only with reason).
   Zero prose-only rules without a recorded reason is the bar, taken
   from the render `docs/architecture.md` §4 audit (10/10).
6. **No new CI job in this repo.** The skeleton is a template for
   other projects, not a check of this repo: this repo has no code
   and no scope for it to scan, so no CI job runs it here. The
   template says so implicitly by placing the CI job shape in the
   new project's workflow (§4), and this record states it
   explicitly. Wiring a job that checks nothing would be theatre.

## 2. Adaptation: fuel → render as the worked example

The plan row names "the fuel checker" as the worked example. That
checker was never built, and fuel is off-limits (Ben 2026-12-03: do
not touch fuel at all — recorded in `docs/plans/inverted-pyramid.md`
and in the PYR-3.1 closeout). The worked example is therefore the
render checker (PYR-3.1-render, done 2026-12-09), the only shipped
guardrail in the team repos. This adaptation is recorded here, not
hidden: the template §8 names the substitution and its reason, and
the acceptance criterion above is met against the render checker
(exact paths + run URLs in template §8).

Render evidence, re-verified by reading the render repo at `main`
`baa0161` (not by copying the PYR-3.1 closeout from memory):

- Checker `scripts/check-boundaries.mjs` + config
  `scripts/check-boundaries.config.json` (boundaries R1–R4,
  allowlist with reasons, `bannedEverywhere`); spec
  `docs/boundaries.md`; frozen architecture `docs/architecture.md`
  (criterion 1.3 audit §4, 10/10); CI job `dependency-graph` in
  `.github/workflows/ci.yml` (`actions/checkout@v6`,
  `actions/setup-node@v6`, Node 26).
- Scope: 18 files, 65 static imports.
- Runs: branch green
  (#48319576656), negative demo red ONLY on `dependency-graph`
  (#48319964953), first `main` run green (#48321000238); ruleset
  `main-ci-gate` requires three checks (`verify`, `secret-scan`,
  `dependency-graph`). Full URLs are in template §8.

## 3. Placement decision: `docs/gates/`, not `templates/`

The instruction-budget cap is scope C max 2500 tokens; the current
max is 2492 (architect) — 8 tokens of headroom. Scope C is the role
card + `docs/workflow.md` + the three files in `templates/`
(`task.md`, `handoff.md`, `decision-memo.md`) — verified by reading
`scripts/check-instruction-budget.mjs`, which reads exactly those
paths. `docs/templates/` does not exist in this repo; the scope-C
templates live at repo-root `templates/`.

A full guardrail template (checker skeleton + checklist + worked
example) is ~2,500 tokens of prose by itself. Putting it in
`templates/` would breach the cap outright, and slimming a scope-C
file to pay for it would trade instruction budget for a template that
does not belong in the per-task loaded set. The template is therefore
placed at `docs/gates/guardrail-template.md`, next to the
correction-rules mechanism docs (`docs/gates/ci.md`) it aligns with
— outside scope C, same as the mechanism docs. The runnable skeleton
lives in `scripts/`, also outside scope C.

Consequence, verified by the local gate (§5): zero scope-C files
touched, scope C unchanged (max 2492), no slimming, no re-decision
needed from Ben. The task record itself lives at
`docs/tasks/pyr-3-4.md`, following the PYR-3.3 placement
(`docs/tasks/pyr-3-3-lint-rules.md`); `docs/tasks/` is likewise
outside scope C. (PYR-3.1 and PYR-3.2 have no task files in
`docs/tasks/` — their records are the plan closeout commits and the
status board — so PYR-3.3 is the placement precedent.)

## 4. What was deliberately left out

- **No fuel content.** No fuel file read, no fuel path cited, no
  fuel checker described. The plan row's "fuel checker" is replaced
  by render (§2); nothing else in the row changes.
- **No cycle detection in the skeleton.** The render checker asserts
  the relative-import graph has no cycles; the skeleton does not.
  Reason: the skeleton must stay small enough to copy and audit at
  a glance; cycle detection is an optional extension the template
  names. A project whose layering needs it copies the render
  implementation.
- **No full parser.** Same deliberate tradeoff as render: regex
  import matching can false-positive on a string literal containing
  import-like text. Recorded as a known limitation (§3.6 of the
  template); never build a parser to fix it.
- **No ruleset or status-board change.** The branch adds no CI job
  to this repo (§1.6), so the `main-ci-gate` ruleset is untouched,
  and `docs/status.md` is not updated by this task (parent adds the
  row after merge, per the PYR-3.3 pattern).
- **No change to the plan row.** The plan still says "the fuel
  checker is cited as the worked example". The row is the test as
  written; this record reports the adaptation against it (§2)
  rather than rewriting the plan to match what was built.

## 5. Local gates (all must pass before push)

- `node scripts/check-instruction-budget.mjs --cap 2500 --cap-d 5000`
  — PASS, exit 0. Scope C: BA 2442 / architect 2492 / reviewer 2491
  / QA 2469 (max 2492, cap 2500). Scope D max 4141 (cap 5000).
  Identical to the PYR-3.3 baseline — zero scope-C change, as
  designed (§3).
- `npx --yes markdownlint-cli2@0.24.2` on the two changed Markdown
  files — 0 errors.
- Skeleton in scratch (see below): clean run exit 0; seeded
  violation exit 1, failing only the checker output. No seeded
  violation committed.
- `.github/workflows/ci.yml` — unchanged (no diff); YAML validity
  rests on the GitHub branch run, to be verified after push.

### Skeleton scratch test

The skeleton has no scope in this repo (no config, no code to scan),
so it was tested in a scratch directory, not in the repo:

- Scratch tree: `src/lib/parse-args.mjs` (pure, no imports),
  `src/index.mjs` (imports `fs` + `./lib/parse-args.mjs`),
  `test/index.test.mjs` (imports `node:test`,
  `node:assert/strict`, `../src/lib/parse-args.mjs`), plus a config
  copied from template §2.2 with `boundariesDoc`
  `docs/boundaries.md`.
- Clean run: exit 0, `OK — 3 file(s), 5 import(s) checked, 0
  violations`.
- Seeded violation: `import fs from 'node:fs'` added to
  `src/lib/parse-args.mjs` (R1-style, lib purity). Run: exit 1, one
  `BOUNDARY VIOLATION [R1] src/lib/parse-args.mjs:1: "node:fs" is
  not allowed here — …` line plus the `FAIL` summary. The seeded
  file lived only in scratch and was never committed.

## 6. Status

Template + skeleton written on branch `pyr-3-4`, local gates passed,
pushed for CI. Not merged; QA verification pending. `docs/status.md`
not touched (parent updates it).
