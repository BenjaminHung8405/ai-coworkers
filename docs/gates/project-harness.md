# Gate — Project harness (one setup, one verify)

Every project declares, in its own repo, one setup command
and one verify command. An agent starting cold runs setup,
then verify, and knows the project state without inventing
commands. This gate extends [preflight.md](preflight.md)
item 7; it does not replace the [CI gate](ci.md),
[verification gate](verification.md), or
[lanes](lanes.md). Declaration lives in
`project-harness.json` at the project repo root, validated
by `scripts/check-project-harness.mjs` in this repo
(template: `templates/project-harness.json`).

Cross-repo invocation: the checker lives in ai-coworkers,
the manifest in the project repo. Run from an ai-coworkers
checkout with the project manifest path the leader provides
in the brief/preflight:
`node scripts/check-project-harness.mjs --file <project-repo>/project-harness.json`.
The checker only reads that file; setup/verify themselves
run in the project repo root. The template is all REPLACE
placeholders and must fail the checker — a copied template
can never false-pass. CI runs the checker demo (which holds
the valid example fixture) plus an expected-fail step on
the template.

## The two commands

- **Setup** (`setup_command`): exact, copy-paste, run from
  the repo root on a clean checkout. Idempotent: running it
  twice, or on an already-set-up tree, succeeds and changes
  nothing the second time. It installs from lockfiles with
  the frozen/ci install mode, never a floating resolve.
- **Verify** (`verify_command`): exact, copy-paste, run
  after setup. Deterministic: same tree, same verdict.
  No network, no secrets, no production mutation, no
  deploy/flash. Scope is the full local gate, not a subset:
  build, lint, type-check, tests with the project's
  coverage threshold, and security scan (dependency +
  secret) per the [CI gate](ci.md), plus the declared
  `checks.smoke`, `test_quality.negative_case`, and
  `architecture` commands where declared — those run
  inside verify, not as optional extras. Exits non-zero
  on any failure, and is timed: record duration against
  `ci.duration_budget_min` (local target may differ, but
  the recorded budget is the CI one).
- **Preview** (`checks.preview`): an artefact produced
  alongside the verify run (build/preview a reviewer can
  open, rendered output, recorded flow), recorded by
  path/link in the task or QA artefact. It is evidence
  next to verify, not a hidden pass/fail inside it.
- **HIL** (`checks.hil`): separate evidence, never inside
  verify and never a flash/deploy step. A HIL run records
  date, hardware/device, approver, and result; flashing
  or any production touch stays its own approval per
  lanes, done before HIL if the bench needs it.
- Neither setup nor verify may hide a manual step. A step
  only a human can do (approval, hardware touch,
  credential entry) is named as a blocker in the task,
  never folded silently into setup or verify.

## Manifest contract

| Field | Rule |
| --- | --- |
| `project`, `type` | Name; type one of web/api/mobile/embedded/docs/mixed |
| `setup_command`, `verify_command` | One exact non-empty, non-trivial, non-masking command each |
| `environment.runtime` | Exact `x.y`/`x.y.z` version or version-file reference; never major-only, floating, range, `or later`, or `+` |
| `environment.lockfiles` | Every lockfile setup installs from; non-empty except docs type |
| `env_example` | `path` xor `na_reason` |
| `seed_fixture` | `command` xor `na_reason` |
| `checks.smoke` | `command` required for every type |
| `checks.preview` | `command` xor `na_reason` |
| `checks.hil` | `command` required for embedded/mobile; else `command` xor `na_reason` |
| `ci.duration_budget_min` | Number > 0 and ≤ 120: CI wall-time budget |
| `ci.flaky_budget` | Number 0–20: max % of CI runs failing from flake per rolling month |
| `test_quality.fail_before_fix` | Must be `true` |
| `test_quality.negative_case` | `command` xor `na_reason` |
| `architecture` | `command` xor `na_reason` |

Unknown or missing fields fail validation. The checker
also rejects false-pass shapes in every declared command
(setup, verify, seed, smoke, preview, hil, negative_case,
architecture): placeholder/example values (REPLACE,
example, todo, tbd, `<...>`); inexact runtimes (latest,
ranges, `26.x`, major-only `Node 26`, `26.10+`,
`or later`/`or higher` — exact `x.y`/`x.y.z` or a
version-file reference only); trivial commands (`true`,
`/bin/true`, echo-only, `bash -c true`, `exit 0 # comment`,
chained or not); failure-masking segments that can hide a
real command's failure or keep it from running
(`true || <cmd>`/`echo ok || <cmd>`, `|| true`/`|| :`/
`|| exit 0`/`|| echo`/`|| $(true)`, `; true`/`; exit 0`,
any trivial segment of a pipeline, leading `! <cmd>`
inverting its status, trailing `&` backgrounding it);
and denylisted `na_reason` values ("not
needed", "not required", "unnecessary", "not applicable
to/for", "no need", "optional", "n/a", "tbd", "todo",
"example", "placeholder", case-insensitive). An
`na_reason` is a specific, reviewable reason ("no
hardware in this project"), never convenience. A trivial
segment that cannot hide a failure (`echo start; <cmd>`,
`<cmd> && echo ok`) is allowed, as is quoted shell syntax
passed as an argument; piping verify output
still needs `pipefail` (or equivalent) in the command
itself, which the checker cannot prove. The checker validates
structure only; whether commands truly pass from a clean
state is proven by running them, recorded with date and
duration in the task or QA artefact.

## Reproducible environment and seed

- Runtime versions are pinned where the toolchain reads
  them (version file, manifest engines field, container or
  toolchain file in the project repo); `environment.runtime`
  names that pin, not "latest".
- Dependencies install frozen from the declared lockfiles.
  Changing a lockfile is a reviewed diff, not setup output.
- `env_example.path` names the env example file: variable
  names with dummy values only. No secret values in the
  repo, the manifest, or setup output; verify must pass
  with no secrets present (features needing them are
  stubbed or explicitly skipped with the skip printed).
  A project reading no environment variables declares
  `env_example.na_reason` saying so.
- Seed/fixture is deterministic: fixed seed and clock,
  resettable to the same state, synthetic data only, never
  production data. If the project has no state to seed,
  `na_reason` says why.

## Checks by project type

- **web**: smoke (inside verify) = app boots and one core
  flow renders; preview artefact alongside verify =
  build/preview a reviewer can open; hil = N/A with reason
  unless hardware is involved.
- **api**: smoke = service boots, health + one core
  endpoint against seeded state; preview = contract/schema
  artefact or local instance record; hil as web.
- **mobile**: smoke command required, hil command required
  (real-device check). Emulator/simulator smoke runs
  inside verify when it is deterministic there; when it
  is not, the smoke command covers the deterministic part
  (build + installability) inside verify and the emulator
  flow is recorded as the preview artefact with the reason
  it cannot run in verify.
- **embedded**: smoke = firmware builds clean; preview =
  simulator/host test artefact where one exists; hil
  command required = bench check on real hardware, as
  separate HIL evidence. Flashing and production touches
  stay separate approvals per lanes; verify itself never
  flashes.
- **docs**: smoke = docs build; preview = rendered output;
  hil = N/A with reason; lockfiles may be empty.
  Link/reference check belongs in verify where the
  toolchain supports it.
- **mixed**: union of the component types; one root setup
  and one root verify still wrap the components.

## CI duration and flaky budget

- CI runs the same verify command (plus CI-only gates from
  the CI gate) and produces the preview artefact alongside
  it; HIL never runs inside CI verify.
- Caps are checker-enforced so budgets cannot be absurd:
  duration ≤ 120 min (a verify gate slower than that is
  not a per-change gate — split it or move the slow part
  to a recorded nightly decision), flaky ≤ 20% (above one
  red run in five the CI signal is already lost; the fix
  is quarantine/fix, not a bigger budget). Raising a cap
  is a gate change with a recorded decision, never a
  silent manifest edit.
- Actual duration and flake rate are recorded per task in
  the measurement row ([measurement.md](../measurement.md))
  or the CI artefact it cites, and reviewed against the
  budgets at the 10-task measurement review. Breaching
  `duration_budget_min` fails or needs a recorded decision
  with reason and expiry — never a silent budget raise.
- Flaky tests are measured against `flaky_budget`.
  Quarantine requires an owner, an expiry date, and a
  tracking reference in the project repo; expired
  quarantine = fix, delete by decision, or CI fails.
- Never silent retry-to-green: a retry may run for
  diagnosis, but the first failure stays in the record and
  counts against the flaky budget.

## Test quality

- Fail-before-fix: a regression test fails on the pre-fix
  code and passes after; the failing run is recorded
  before the fix lands (task template Red-Before-Green).
- Assertions are meaningful: they check behaviour/output,
  not merely that code ran or a mock was called.
- A seeded/negative case (invalid input, fault injection,
  boundary) is declared where risk warrants and runs
  inside verify; otherwise `na_reason` names why the risk
  does not warrant one.
- Architecture/dependency checks (boundary, import, or
  layer rules) run inside verify where boundaries are
  clear; where they are not, `na_reason` says so instead
  of inventing a check that proves nothing.

## Failure output names the fix

Every failure — checker, setup, verify, CI — prints what
failed, the field/command involved, expected vs actual
where known, and the next action. "Tests failed" alone is
not a failure report. The checker follows this:
`FAIL <field>: <problem>; fix: <action>`, exit 1; usage
errors exit 2.

## Preflight verdicts

- **PASS**: the manifest validates (checker exit 0) AND
  clean-state evidence exists: setup then verify run from
  a clean checkout, recorded with date, duration, and
  result in the task/QA artefact — or a valid preflight
  citation (≤30 days, project and scope unchanged) to
  such evidence. Declared-but-unproven is not PASS.
- **SETUP gap**: manifest missing/invalid, commands
  missing/wrong, or no clean-state evidence. Fix now if
  within standing authority and this task's scope;
  otherwise record the gap with owner and follow-up task.
  Missing harness is never a silent SKIP. Proceed rules:
  - Docs/research/spec work (no Coder dispatch) may
    proceed with the gap recorded.
  - A SETUP gap **blocks Coder dispatch for code tasks**
    until the manifest validates with clean-state
    evidence, or a recorded waiver covers that dispatch:
    waiver names owner, reason, scope, and expiry at most
    30 days out, approved by the leader (Ben for
    high-risk/production scope). A waiver does not waive
    the preflight report — the gap stays recorded as
    SETUP — and an expired waiver blocks dispatch again.
  - **Closure**: the gap closes only when the manifest
    validates AND clean-state setup/verify evidence is
    recorded. Creating the follow-up task, granting a
    waiver, or letting a waiver expire does not close it.
- **SKIP**: only when the task touches no project repo
  (pure discussion/harness-only work). Reason always
  recorded. A cited PASS is PASS, not SKIP.
- If proving setup/verify would need production, secrets,
  flashing, or another approval the task does not hold,
  record SETUP-blocked with the exact approval needed;
  do not claim PASS.

## Pilot: aeroponics (pointer, not proof)

Component commands exist in that project repo — the
backend package `test`/`build` scripts, the UI package
`test`/`build` scripts, and a root `check-boundaries`
script — but there is no root setup/verify pair and no
manifest yet. That is a SETUP gap for a separate task in
the project repo: it blocks Coder dispatch for aeroponics
code tasks until closed or waived per above, while
docs/research work may proceed with the gap recorded. No
clean-state proof is claimed here, and proving it must not
use Docker on the Mac or touch production.
