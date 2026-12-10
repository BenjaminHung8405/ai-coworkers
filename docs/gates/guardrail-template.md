# Guardrail template for new projects

A guardrail is a deterministic, repo-owned checker that enforces a
project's module boundaries in CI, plus the short documents that define
those boundaries. Copy this template into a new project, fill in the
project's real classes and imports, and prove it with a negative demo
before relying on it.

This template is the PYR-3.4 deliverable of the inverted-pyramid plan
(`docs/plans/inverted-pyramid.md` §6 Phase 3). It feeds Phase 6: the
PYR-6.1 starter kit wires this file in as the guardrail template.

## 1. What a guardrail is

A guardrail has three parts, landed together in one task:

1. **The checker.** A deterministic Node script, builtins only, no
   dependencies, no network, no writes, runs in seconds. Exit 0 =
   pass, exit 1 = fail, printing one `BOUNDARY VIOLATION [RULE]
   file:line: ...` line per violation plus a summary line. The
   runnable skeleton is `scripts/guardrail-template.mjs` in this repo;
   copy it into the new project and rename it (see §2).
2. **The boundaries document.** `docs/boundaries.md` in the new
   project: the rules table, the layer diagram, the allowlist with
   reasons, the known limitations, and the criterion 1.3 audit (§3).
   The checker config is the machine-readable form of the same rules;
   the two must agree, and the Reviewer checks that before approving.
3. **The CI job.** One job that runs the checker on every push and PR
   (§4). A violation fails that job only; the other jobs stay green.

One boundary is one enforceable rule. A rule the checker cannot
express is not silently dropped: it is recorded as prose-only with its
reason in the criterion 1.3 audit (§3.5). Zero prose-only rules without
a recorded reason is the bar (criterion 1.3, plan §3).

## 2. Checker skeleton

### 2.1 The script

`scripts/guardrail-template.mjs` in this repo is the runnable
skeleton. It is a simplified, config-driven form of the worked-example
checker (§8): same shape, smaller surface. Copy it to the new project
as `scripts/check-boundaries.mjs` and its config as
`scripts/check-boundaries.config.json`, then edit the config — not the
script — to describe the new project.

What the skeleton does, in order:

1. Load the config. A missing config is exit 1 (`config missing`).
2. Expand the fixed scope: exact files plus single-`*` globs
   (`dir/*.mjs`, `dir/*.test.mjs`). A missing scope file or directory
   is exit 1. The scope is fixed, never recursive: the checker and its
   config are tooling and stay outside the scope.
3. For each file, strip `//` and `/* */` comments (line numbers
   preserved), then match static imports, dynamic `import()`, and
   `require()` with regexes.
4. Normalize specifiers by stripping the `node:` prefix
   (`node:fs` is `fs`). Resolve relative specifiers to repo-relative
   paths and check each against the allowlist of the file's class.
5. Report violations sorted by file:line. Deterministic output: files
   sorted, no timestamps, nothing else on stdout/stderr.

What the skeleton deliberately leaves out (add only with a recorded
reason): cycle detection on the relative-import graph, and full
parsing. The regex approach can false-positive on a string literal
containing import-like text; the worked example records that as a
known limitation and does not build a parser to fix it (§8).

The output prefix is derived from the script's own filename, so
renaming the copy renames the output (`check-boundaries: OK — ...`).

### 2.2 The config

One JSON file, `scripts/check-boundaries.config.json`:

```json
{
  "version": 1,
  "scope": [
    "src/index.mjs",
    "src/lib/*.mjs",
    "test/*.test.mjs"
  ],
  "rules": [
    {
      "id": "R1",
      "name": "lib-purity",
      "appliesTo": "src/lib/*.mjs",
      "description": "lib/ modules must not import anything (pure functions only)"
    },
    {
      "id": "R2",
      "name": "entry-separation",
      "appliesTo": ["src/index.mjs"],
      "description": "Entry points may import only lib/ plus their own declared deps"
    },
    {
      "id": "R3",
      "name": "test-isolation",
      "appliesTo": "test/*.test.mjs",
      "description": "Tests may import lib/ plus Node builtins plus declared devDeps only"
    },
    {
      "id": "R4",
      "name": "frozen-reference-and-data",
      "appliesTo": "scope",
      "description": "Nothing in scope imports reference/ or any .json; no dynamic import() and no require() anywhere in scope"
    }
  ],
  "allowlist": {
    "src/lib/*.mjs": [],
    "src/index.mjs": [
      { "specifier": "fs", "reason": "reads input, writes output" },
      { "specifier": "./lib/parse-args.mjs", "reason": "pure parseArgs" }
    ],
    "test/*.test.mjs": [
      { "specifier": "node:test", "reason": "test runner" },
      { "specifier": "node:assert/strict", "reason": "assertions" },
      { "specifier": "../src/lib/*.mjs", "reason": "the module under test" }
    ]
  },
  "bannedEverywhere": [
    "reference/",
    "scripts/",
    "*.json",
    "import()",
    "require()"
  ],
  "boundariesDoc": "docs/boundaries.md"
}
```

Rules:

- `scope` lists every file class the checker scans. A class is one
  scope entry (an exact file or one glob). Keep the scope small and
  explicit; do not scan recursively.
- `rules` give each boundary an id (`R1`, `R2`, …), a name, the class
  or classes it applies to (`appliesTo`), and one plain-language
  description. The description is printed in the violation line, so
  write it for the person who will read the failure. Exactly one rule
  has `appliesTo` `"scope"`: the banned-everywhere rule.
- `allowlist` maps each class to its permitted specifiers. Every entry
  carries a `reason`: an allowlist entry without a reason is not
  permission, it is an unexplained exception. The allowlist is
  permission, not requirement — an unused entry does not fail the
  check. A `*` inside a specifier is a single wildcard
  (`../src/lib/*.mjs`). A `files` array restricts an entry to named
  files in the class (for example a test-only dependency).
- `bannedEverywhere` lists specifiers banned in every class:
  directory prefixes (`reference/`, `scripts/`), the `*.json`
  suffix, and the `import()` / `require()` markers, which ban dynamic
  imports anywhere in scope.
- `boundariesDoc` is the path printed in violation lines as the
  reference for the rule. Default: `docs/boundaries.md`.

### 2.3 Output format

Fail, one line per violation:

```text
BOUNDARY VIOLATION [R1] src/lib/parse-args.mjs:1: "node:fs" is not allowed here — lib/ modules must not import anything (pure functions only; see docs/boundaries.md R1)
```

Then a summary line, exit 1:

```text
check-boundaries: FAIL — 1 violation(s) in 12 file(s), 40 import(s) checked
```

Pass, exit 0, nothing else:

```text
check-boundaries: OK — 12 file(s), 40 import(s) checked, 0 violations
```

Exit 1 also covers a missing config, a missing scope file, an
unresolved relative import, and a malformed config. The checker never
modifies a file and never auto-fixes.

### 2.4 Local commands

```sh
# Same command CI runs
node scripts/check-boundaries.mjs

# Or through an npm script (add it to package.json)
npm run check-boundaries
```

## 3. Boundary checklist

Work through this list in order. Do not write a rule before reading
the code it governs.

### 3.1 Derive boundaries from the project's real code

- [ ] List the project's real modules and entry points from the code,
      not from the plan. Group files into classes by what they do
      (pure library, entry point, test, frozen reference, data).
- [ ] For each class, write down what it may import today, from the
      imports actually present. A boundary that does not match the
      code on day one fails on day one.
- [ ] Name the direction of each dependency (who may import whom).
      Draw the layer diagram for `docs/boundaries.md`: one line per
      class, arrows from importer to imported, frozen directories with
      no arrows pointing at them.
- [ ] Decide the frozen set: directories and file types nothing in
      scope may import (reference material, tooling, generated output,
      data files). Record each in `bannedEverywhere` with its reason
      in the boundaries document.

### 3.2 Write the rules

- [ ] One rule per boundary, ids `R1`, `R2`, … in the order the
      boundaries document lists them. Each rule names its class(es)
      and states the ban in one sentence.
- [ ] The banned-everywhere rule (`appliesTo: "scope"`) covers the
      frozen set plus `import()` and `require()`. Do not scatter bans
      across rules.
- [ ] Every allowlist entry has a `reason`. An entry whose reason is
      "needed" or "used by X" is not a reason: say what the import
      does (`launches browser, chromium.launch`).
- [ ] The checker config and `docs/boundaries.md` list the same
      rules, the same scope, and the same allowlist. If they disagree,
      the config is wrong until proven otherwise — the config is what
      CI enforces.

### 3.3 Prove it with a negative demo

- [ ] Run the checker on the clean tree: exit 0. Record the file and
      import counts from the summary line.
- [ ] Seed one real violation in one real file inside the rule's
      scope, on a demo branch from the task branch: for example an
      import of a banned specifier in a lib module (R1-style), or an
      entry point importing the other entry point (R2-style). Copy
      the offending line from a real mistake if one exists; do not
      invent a fixture file.
- [ ] Push the demo branch. The run must fail ONLY the checker job,
      naming the rule and the seeded file:line. Every other job stays
      green. Record the run URL in the task record.
- [ ] Delete the demo branch after verification. Never merge a seeded
      violation, and never leave the demo branch behind.

### 3.4 Freeze the architecture

- [ ] Write `docs/architecture.md` (or extend it) with the frozen
      boundaries and the checker as the enforcement: each boundary
      cites its rule id and its checker. A boundary with no checker
      is prose until its audit row says why (§3.5).
- [ ] Record the CI job, the pins, and the ruleset change in the
      project's `docs/ci.md`: the checker job becomes a required
      check on `main` before the merge, not after.

### 3.5 Criterion 1.3 audit

Every rule in the project's brief or architecture document gets one
row. No rule is left unclassified, and no prose-only row is left
without a reason.

| # | Rule (source) | Status | Covered by |
| --- | --- | --- | --- |
| 1 | lib is pure (brief §…) | Enforced | R1 |
| 2 | Do not use X (brief §…) | Prose-only | Reason the checker cannot see it + what does cover it (test, review, another job) |
| 3 | Do not store secrets (brief §…) | Enforced by another job | secret-scan |

Statuses: `Enforced` (a rule id), `Half enforced` (the checker
covers part; say which part it does not), `Enforced by another job`
(secret-scan, tests), `Prose-only` (reason + covering mechanism, or
"out of scope — process rule for agents, not enforceable by any
checker or test in this repo"). The audit is re-verified, not copied:
re-check each row against the current code and checker before
recording it.

### 3.6 Known limitations

Record, in `docs/boundaries.md`, what the checker cannot see: string
literals that look like imports (regex false positives), data flow,
runtime behaviour, copy-paste (an import ban does not detect copied
code). For each limitation, record what does cover it, or state
explicitly that nothing does. Never build a full parser to fix a
regex false positive: adjust the literal or record the exception.

## 4. CI job shape

One job, named after what it checks (`dependency-graph` in the worked
example). It runs on every push and PR, like the other jobs. Pins
follow the ai-coworkers standard (`docs/ci.md`): every action pinned
to a major version, never `@latest`; Node major `26`.

```yaml
  dependency-graph:
    name: dependency-graph
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: 26
      - name: Check dependency boundaries
        run: npm run check-boundaries
```

- The job runs the npm script, not the script path directly, so the
  local command and the CI command are the same command.
- The job needs no `package.json` dependencies of its own: the
  checker uses Node builtins only. The project's own dependencies are
  unaffected; `npm run` works without `npm install` for a script that
  only runs `node`.
- Bump a pin only with a recorded reason; a bump is itself a CI
  change and must go green first.
- Add the job to the branch-protection ruleset as a required check on
  `main` (in the worked example, ruleset `main-ci-gate`). A checker
  job that is advisory-only does not guard anything.

## 5. Steps to adapt this template to a new project

1. Copy `scripts/guardrail-template.mjs` to
   `scripts/check-boundaries.mjs` and write
   `scripts/check-boundaries.config.json` from §2.2, filled from the
   real code (§3.1). Add `"check-boundaries": "node
   scripts/check-boundaries.mjs"` to `package.json` scripts.
2. Write `docs/boundaries.md` from §3.2–§3.3 and §3.6: rules table,
   layer diagram, allowlist with reasons, known limitations.
3. Run the checker locally until it passes on the clean tree. If it
   fails on the clean tree, the config is wrong, not the code —
   unless the code genuinely violates a boundary the project wants,
   in which case fix the code first and record the fix.
4. Add the CI job from §4. Push the task branch; all jobs green.
5. Run the negative demo (§3.3) on a demo branch from the task
   branch: the run fails ONLY the checker job. Record the run URL.
   Delete the demo branch.
6. Freeze the architecture (§3.4): `docs/architecture.md` lists each
   boundary with its rule id and checker; `docs/ci.md` records the
   job, the pins, and the ruleset change.
7. Run the criterion 1.3 audit (§3.5) against the current code and
   checker. Every rule classified; every prose-only rule has its
   reason. Record the audit in `docs/architecture.md`.
8. Add the checker job to the ruleset as a required check on `main`.
   Merge only after the branch run is green on all jobs.

## 6. What the template does NOT cover

- **Prose-only rules.** Any rule the checker cannot express stays
  prose, with a recorded reason (§3.5). The template does not turn
  behaviour, data flow, environment, or process rules into checks.
  Each such rule needs its own covering mechanism (a test, another
  CI job, Reviewer gate) or an explicit "out of scope" verdict.
- **Repeated-mistake rules.** A checker for a mistake class that
  repeats across tasks is a correction rule, not a guardrail: it
  belongs in the correction→rule loop (§7), with a `CR-NNN` id and a
  registry row — not in this template's config.
- **Build, lint, type-check, test, coverage.** The guardrail job
  checks import boundaries only. It does not replace the CI gate's
  other checks (`docs/gates/ci.md`).
- **Device or environment verification.** Hosted CI cannot do device
  QA and cannot verify Mac-only behaviour; the template claims
  nothing about either.
- **Bypasses.** A bypass needs a recorded decision (ADR or decision
  memo) with reason + approver + expiry (`docs/gates/ci.md`). The
  template provides no bypass mechanism, and no agent may disable
  the check, lower a threshold, or add an exception on its own to
  make CI pass.

## 7. Relation to the correction→rule loop

The correction→rule loop (PYR-2.5, `docs/gates/ci.md` +
`docs/correction-rules/registry.md`) turns a repeated mistake into a
check in CI in the same task that fixes it. A guardrail template and
that loop are adjacent, not the same thing:

- A **guardrail checker** (this template) enforces a project's
  architecture boundaries from day one, before any mistake repeats.
  It lives in the project's own repo, in its own CI job (the
  `dependency-graph` shape in §4).
- A **correction rule** is created by a repeat (2nd occurrence),
  carries a `CR-NNN` id from the registry, and runs in the
  `correction-rules` job via the runner
  (`scripts/check-correction-rules.mjs`). A lint rule is a correction
  rule with `Kind: lint` in the registry (PYR-3.3,
  `docs/tasks/pyr-3-3-lint-rules.md`): same id sequence, same runner,
  same job — no new file type, no new job, no new linter.
- If a guardrail boundary is later found to be the wrong enforcement
  for a repeated mistake class, the fix goes through the loop: the
  Reviewer proposes the rule, the Coder implements it in the same
  task as the fix, QA proves the negative demo (seeded violation
  fails ONLY the `correction-rules` job), and the Reviewer verifies
  the registry entry. The guardrail config is then updated in that
  same task — never silently, never to make CI pass.
- What is not CI-expressible (agent environment, local branch state,
  prose meaning that needs human judgment) is not a rule: the
  Reviewer records the verdict ("not CI-expressible, reason") in the
  registry's rejected-candidates section, and the fix is a
  process/API change, not a check.

## 8. Worked example: techdailyvn-render (PYR-3.1)

The render checker is the worked example this template is built
from. It is the only shipped guardrail in the team repos at the time
of writing; the plan row originally named the fuel checker, which was
never built — fuel is off-limits (see `docs/tasks/pyr-3-4.md` §2).

- Repo: `BenjaminHung8405/techdailyvn-render`, `main` at `baa0161`
  ("fix(qa): correct two stale citations in docs/architecture.md").
- Checker: `scripts/check-boundaries.mjs` (Node builtins only:
  `node:fs`, `node:path`, `node:url`; no auto-fix, no file
  modification). Config: `scripts/check-boundaries.config.json`
  (boundaries R1–R4, allowlist with reasons, `bannedEverywhere`).
- Boundaries spec: `docs/boundaries.md` (rules table, layer diagram,
  allowlist tables, output format, known limitations, criterion 1.3
  audit — 10 rules). Frozen architecture: `docs/architecture.md`
  (criterion 1.3 audit §4, 10/10 verified, zero prose-only rules
  without a recorded reason).
- Scope: 18 files (`render.mjs`, `upload.mjs`, `lib/*.mjs`,
  `test/*.test.mjs`), 65 static imports. The checker and its config
  are outside the scope.
- CI job: `dependency-graph` in `.github/workflows/ci.yml`
  (`actions/checkout@v6`, `actions/setup-node@v6`, Node 26,
  `npm run check-boundaries`). Ruleset `main-ci-gate` requires three
  checks: `verify`, `secret-scan`, `dependency-graph`.
- Evidence runs:
  - Branch run green:
    <https://github.com/BenjaminHung8405/techdailyvn-render/actions/runs/48319576656>
  - Negative demo, red ONLY on `dependency-graph`:
    <https://github.com/BenjaminHung8405/techdailyvn-render/actions/runs/48319964953>
  - First `main` run green:
    <https://github.com/BenjaminHung8405/techdailyvn-render/actions/runs/48321000238>

How the example maps to this template: its R1–R4 are §3.2 rules; its
allowlist entries with reasons are the §2.2 pattern (including the
per-file restrictions for `fast-check` and `sharp` in tests); its
`bannedEverywhere` is the §2.2 list (`reference/`, `scripts/`,
`output/`, `assets/`, `*.json`, `import()`, `require()`); its
negative demo is the §3.3 standard; its criterion 1.3 audit is the
§3.5 table. Where this template's skeleton is smaller than the
example — no cycle detection, no per-rule violation suffix beyond the
description — that is deliberate: copy the example's extra pieces
only when the new project needs them, with the reason recorded.

## 9. Feeds Phase 6

PYR-6.1 (plan §6 Phase 6) wires this file into the pyramid starter
kit, alongside the CI template, the feature-map template, and the
prose sync checklist, and updates the pre-dispatch checklist in
`docs/tooling.md` and `docs/workflow.md` so a new project enters with
all five layers. A change to this template that alters the kit's
contract (file paths, config schema, CI job shape) must be recorded
in the PYR-6.1 task when the kit lands.
