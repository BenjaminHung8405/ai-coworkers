# Factory PR-C — project harness one-command (F1-03)

- Branch: `feat/factory-pr-c-project-harness` from
  `origin/main` @ `8146a2b`, separate worktree; main clone
  branch + untracked handoffs untouched (DO NOT TOUCH).
- Lane: standard (contract/new gate). Coder slice only;
  leader verifies, pushes, merges. No fuel/deploy/flash/
  production/Docker.

## Preflight

structure: PASS — ai-coworkers worktree from origin/main,
official dir named in brief | charter/SRS/ADR: PASS —
existing gates read (preflight/ci/verification/lanes),
ADR-0013 lean harness binds | ponytail+graphify: PASS —
ponytail minimal diff; no broad search needed, graph not
regenerated for docs+checker slice | superpowers: SKIP —
catalog entries only, no pack install (preflight item 4) |
skills: PASS — selection below | dirty/DO NOT TOUCH: PASS —
main clone dirty state listed, untouched; worktree clean |
harness: SETUP — this task creates the gate/manifest/
checker; ai-coworkers itself has CI commands but no
manifest yet (follow-up, not claimed PASS).

Sandbox: S1 slice not run. `docs/sandbox-ops.md` covers
leader cleanup/audit, not a provisioning dispatch this
Coder can execute; work stayed in the new worktree only.
Disk free ~15GiB, above the 10GiB floor.

## Research-first + selection record

- Domain: harness design. Sources are internal gates
  (preflight, CI, verification, lanes) cited in the gate
  doc; no external claims invented. N/A external research
  with that reason.
- Task class + failure mode: projects with no declared
  setup/verify pair; agents invent commands per task.
- Catalog checked: verification-skill entries
  (`create-verification-skill`, `maintain-verification-skill`)
  author skills, not a manifest contract; superpowers
  verification entries already rejected as duplicates.
  No skill pull: a no-deps checker is cheaper and
  CI-expressible. Rejected: skill pull (wrong artefact),
  JSON-Schema dependency (checker covers it, zero deps).

## Red-before-green

Before implementation:
`node scripts/check-project-harness.mjs --demo` →
`Error: Cannot find module .../scripts/check-project-harness.mjs`,
exit 1. H1 baseline 1799/1800 before edits.

## Budget trades (H1 1799/1800)

- `templates/task.md`: harness field added to preflight line,
  traded by `(mandatory, never blank)` → `(never blank)`;
  net 0 chars.
- `docs/workflow.md` Step 0: harness pointer added, traded
  by compressing Step 0/Step 7/closure wording; net -15
  chars. H1 1799 → 1796/1800.
- Gate doc, template JSON, checker, checkpoint outside H1.
  README repo-map lines updated, same line count.

## Milestones

- M1 preflight + red-before-green recorded. Done.
- M2 gate doc + manifest template + checker with demo.
  Done.
- M3 preflight item 7, task/workflow pointers, CI demo
  step, README map, full verification, commit. Done
  (evidence below).

## Pilot gap

Aeroponics: component commands exist, no root setup/verify
or manifest = SETUP gap, separate project-repo task. No
clean-state proof claimed; no Docker on Mac, no production.

## Verification

Local run in the worktree (Node v26.10.0), all exit 0
unless noted:

- `node scripts/check-project-harness.mjs --demo` →
  `PASS demo: 1 valid + 22 negative + 7 usage cases`
  (missing/empty setup+verify, both/neither
  command+na_reason, bad budgets, fail_before_fix false,
  unknown/missing fields, usage exit 2).
- `--file templates/project-harness.json` → PASS.
  `--bogus` → exit 2. Missing file → FAIL naming fix, exit 1.
- `node scripts/check-instruction-budget.mjs
  --expect-descriptions 7` → H1 1796/1800, H2 max
  3393/3400, catalog 5983/6000, status 1276/4000,
  descriptions 331/350, 7 counted. PASS.
- `node scripts/check-lane.mjs --demo` → PASS.
- `node scripts/extract-metrics.mjs --demo` and real run
  → exit 0.
- `node scripts/check-correction-rules.mjs --mode=schema`
  → CR-001/CR-002 PASS.
- Markdown lint (cached markdownlint-cli2 v0.24.2, nothing
  installed): changed Markdown files 0 issues, except
  pre-existing MD018 x2 in `docs/workflow.md` lines 10/14,
  also present on `origin/main` with this newer linter
  (CI pins an older one); untouched by this diff.
- `git diff --check` → clean.

Not verified: CI on the pushed branch (leader pushes);
clean-state setup/verify of any real project (pilot gap
above); S1 sandbox slice (limitation above).

## Fix round 1 (QA PASS minors; Reviewer REQUEST CHANGES)

- M1 false-pass: checker rejects placeholder/example
  values, floating runtimes (latest/range/x-version, no
  pin named), denylisted na_reasons (not needed/n/a/tbd/
  todo/example/placeholder, case-insensitive), trivial
  true/echo-only commands (setup/verify and every declared
  command), absurd budgets (duration ≤120 min, flaky
  ≤20%, justified in gate), smoke na_reason (command
  required all types), hil na_reason for embedded/mobile,
  empty lockfiles except docs. Template is now all REPLACE
  placeholders and must fail; CI demo holds the valid
  fixture + expected-fail template step (grep REPLACE).
- M2 PASS = manifest validates + clean-state evidence or
  citation, in gate and preflight item 7. SETUP gap:
  docs/research/spec may proceed recorded; blocks Coder
  dispatch for code tasks until manifest+evidence or
  recorded waiver (owner/reason/scope/expiry ≤30d).
  Closure only on manifest + evidence.
- M3 verify scope = build/lint/type/test+coverage/
  security per CI gate + smoke/negative/architecture
  inside verify; preview artefact alongside verify; HIL
  separate evidence with approval/hardware, never inside
  verify/flash; mobile emulator smoke inside verify if
  deterministic, else preview artefact + reason.
- m1 docs/ci.md job table + run-locally synced. m2
  workflow "no checklist" antecedent restored, traded by
  "real-app"→"app" + "One update"→"Update": H1 1796→1795.
  m3 cross-repo invocation (ai-coworkers checkout,
  --file project manifest, leader provides path) in gate,
  preflight, docs/ci.md, checker header. m4 env_example
  {path|na_reason} checked; duration/flaky actuals to
  measurement row/CI artefact, 10-task review. m5 pilot
  cites backend/UI package test/build scripts + root
  check-boundaries. m6 demo temp-file invalid-JSON/
  unreadable cases; PASS project name sanitized.

Pilot gap (updated): aeroponics backend package
test/build scripts, UI package test/build scripts, root
check-boundaries script exist; no root setup/verify or
manifest = SETUP gap, blocks code-task Coder dispatch
until closed/waived, docs/research may proceed recorded.

Verification (fix round 1, local worktree):

- `node scripts/check-project-harness.mjs --demo` →
  `PASS demo: 1 valid + 3 variant + 47 negative`,
  7 usage + 3 file cases, exit 0.
- `--file templates/project-harness.json` → exit 1,
  14 REPLACE failure lines (expected-fail). `--bogus` →
  exit 2.
- Budget: H1 1795/1800, H2 max 3392/3400, catalog
  5983/6000, status 1276/4000, descriptions 331/350,
  7 counted. PASS.
- check-lane demo, extract-metrics demo + real,
  correction-rules schema (CR-001/CR-002): PASS.
- Markdown lint (cached v0.24.2): changed Markdown 0 new
  issues; pre-existing MD018 x2 in workflow lines 10/14
  (newer linter than CI pin), untouched.
- ci.yml parses as YAML; correction-rules steps end with
  harness demo + template-must-not-validate.
- `git diff --check` clean.

Not verified: CI on the pushed branch (leader pushes);
clean-state setup/verify of any real project (pilot gap);
S1 sandbox slice (limitation above).

## Fix round 2 (QA B1; Reviewer R1-R3 + minors)

- B1/R1 failure-masking rejected in every declared
  command: `|| true`/`|| :`/`|| exit 0`/`|| echo`,
  `; true`/`; exit 0`/`; echo`, any trivial pipeline
  segment, `/bin/true` basename, `bash/sh -c` trivial or
  masking inside, `exit 0 # comment`. Quote-aware split,
  so a quoted `"a || true"` argument still passes; a
  trivial segment that cannot hide failure (`echo start;
  <cmd>`, `<cmd> && echo ok`) is allowed.
- R2 runtime exact: `x.y`/`x.y.z` version or version-file
  reference required; major-only (`Node 26`, `banana 1`),
  `26.10+`, `or later`/`or higher`, and ranges rejected.
- R3 na_reason denylist adds case-insensitive phrases
  `not required`, `unnecessary`, `not applicable to/for`,
  `no need`, `optional` (plus `not necessary`,
  `no requirement`).
- Minors: template failure count corrected to 14 FAIL
  lines above; preflight intro clarifies SETUP = gap
  found (done now with evidence, or recorded gap with
  owner/task + proceed/block rule), never closed until
  evidence exists; preflight item 7 adds SKIP only for
  no-project-repo tasks (cited PASS is PASS; a project
  repo without harness is SETUP, never SKIP).

Verification (fix round 2, local worktree):

- `node scripts/check-project-harness.mjs --demo` ->
  `PASS demo: 1 valid + 6 variant + 78 negative`,
  7 usage + 3 file cases, exit 0. New negatives cover
  each masking shape, each inexact-runtime shape, and
  each new na_reason phrase; new variants cover `x.y`,
  version-file-only runtime, and echo-before-command.
- `--file templates/project-harness.json` -> exit 1,
  14 FAIL lines (13 naming REPLACE + 1 denylisted
  na_reason), expected-fail.
- Budget: H1 1795/1800, H2 max 3392/3400, catalog
  5983/6000, status 1276/4000, descriptions 331/350,
  7 counted. PASS (unchanged; edits outside H1).
- check-lane demo, extract-metrics demo + real,
  correction-rules schema (CR-001/CR-002): PASS.
- Markdown lint (cached v0.24.2): the 3 changed
  Markdown files, 0 issues.
- `git diff --check` clean.

Not verified: CI on the pushed branch (leader pushes);
clean-state setup/verify of any real project (pilot
gap); S1 sandbox slice (limitation above).

## Fix round 3 (QA blocker: trivial before `||`)

- Trivial segment before `||` rejected in every declared
  command (`true || <cmd>`, `echo ok || <cmd>`: `||`
  short-circuits, the real command never runs). Also
  rejected: leading `! <cmd>` status inversion, trailing
  `&` backgrounding (`<cmd> &`), and `|| $(true)` /
  backtick-true empty-success substitution, including
  inside `bash/sh -c`.
- Still allowed: `echo start; <cmd>`, `<cmd> && echo ok`,
  quoted shell syntax as an argument, `2>&1` redirection,
  mid-command `&` (background server pattern).
- Verification (fix round 3, local worktree):
  `--demo` -> `PASS demo: 1 valid + 10 variant + 90
  negative + 7 usage + 3 file cases`, exit 0 (12 new
  negatives, 4 new variants); template `--file` -> exit
  1, 14 FAIL lines (13 REPLACE), expected-fail; budget
  PASS unchanged (H1 1795/1800, H2 max 3392/3400,
  catalog 5983/6000, status 1276/4000, descriptions
  331/350, 7 counted).
