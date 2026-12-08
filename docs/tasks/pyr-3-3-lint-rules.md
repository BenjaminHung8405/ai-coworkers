# Task

## ID

`PYR-3.3` (lint-rules extension of the correction→rule loop; design only)

## Goal (1 sentence)

Extend the correction→rule loop (PYR-2.5) to lint rules so a repeated mistake class becomes a check in CI — using the existing `CR-*.mjs` mechanism, with no new CI job, no new linter, and no growth in scope C.

## Input

- Plan: `docs/plans/inverted-pyramid.md` §6 Phase 3, PYR-3.3 (line 168). Acceptance: "Each checker in CI, fails on a seeded violation (negative demo); the rule + its originating mistake recorded in the cost log". Fallback, stated in the plan row itself: "If no class has repeated yet, record 'backlog empty' and let checker #1 come from the next repeat."
- Factory reference: `docs/references/factory-workstreams.md`, proposal A ("Extend the correction→rule loop to lint rules (highest value)"), recorded 2026-12-08. **Ben chose proposal A**; this design is its first step. Factory's version produces lint rules (Oxlint for TS/JS); ours currently produces CI scripts only.
- The current loop (PYR-2.5, merged `5c95911`): runner `scripts/check-correction-rules.mjs`, registry `docs/correction-rules/registry.md` (first-rule slot EMPTY, rejected candidates §3.1–§3.4), mechanism in `docs/gates/ci.md` + `docs/ci.md`, process in `docs/workflow.md:55` + `docs/roles/reviewer.md:60`. Live proof: run #28 green (all 4 jobs), demo #26 red as designed.
- The backlog: `docs/status.md` Recent bugs / reverts + `docs/cost-log.md`. The Coder hunts it (§6); this design does NOT pick the rule.
- Principle: `docs/principles.md` §2 already names the check forms — "lint rule / architecture constraint / test / diagnostic at the violation point" — and `docs/gates/verification.md` item 4 already says "One lint rule per bug fixed more than once". The loop's principle already covers lint rules; only the mechanism's kind handling is new.

## Output (file + schema)

- File: this task file (design only — see §7 for what the Coder builds from it).
- Content / schema: decisions (a)–(e) (§1–§5); qualification bar for the Coder's hunt (§6); exact file layout + implementation checklist (§7); budget-impact statement (§8); out-of-scope notes (§9); status-board row text (§10).

## Acceptance criteria

- [x] (1) Hunt done with verdicts recorded: each qualifying class adopted with evidence, or "backlog empty" recorded per the plan row's fallback. No synthetic rule to fill the count. — DONE: hunt below, backlog empty.
- [ ] (2) Each adopted lint rule: script + registry row + fix for the originating mistake land in the same task branch; the script fails on a replay of BOTH historical occurrences and passes on current main. — N/A: no rule adopted (backlog empty), so no replay test exists.
- [ ] (3) Each rule runs in CI in the existing `correction-rules` job (no workflow change); negative demo per §4 proves it fails on a seeded violation and fails ONLY that job; demo branch deleted after verification. — N/A: no rule adopted, so no demo branch was created.
- [ ] (4) The rule + its originating mistake recorded in the cost log (`docs/principles.md` §2 item 4). — PARTIAL: no rule to record; the hunt outcome (backlog empty 2026-12-08) is recorded in the cost-log row instead.
- [x] (5) Instruction budget still PASS after implementation (§8 numbers, re-measured by the Coder). — DONE, see Implementation section.
- [ ] (6) `docs/status.md` PYR-3.3 row added (in progress now, flipped to done at landing). — DEFERRED to the parent agent (per dispatch: parent adds the status row after merge; this task does not edit `docs/status.md`).
- [x] (7) No ruleset change, no scope-C file touched (or slimmed in the same change if touched — see §8). — DONE: no ruleset change; no scope-C file touched.

Partial acceptance, stated in advance (PYR-2.5 precedent, §3.6 of that task file): PYR-3.3's full acceptance is 2–3 checkers. If the backlog yields 1 or 0 qualifying classes, the task reports partial against it — it does NOT lower the bar or land a synthetic rule to reach the count. Checker #1 (or #2, #3) then comes from the next repeat.

## Red-Before-Green (mandatory)

- Failing check recorded BEFORE any implementation: the Coder first runs the new lint-rule script against reconstructed pre-fix content of both historical occurrences (replay test, §4 step 5) and records its exact exit code + output. No rule script is pushed before that failure is observed locally.
- No implementation code until the test fails first. (The runner itself is already proven by PYR-2.5's `CR-000-demo`; the red to prove here is the rule's *pattern*, not the runner.)

## Out of scope / DO NOT TOUCH (mandatory)

- Files / paths this task must NOT touch: the fuel repo (company project, Ben 2026-12-03 — PYR-2.3 not applied; see §9); the techdailyvn-render repo (§9); `docs/plans/inverted-pyramid.md` (acceptance stays as the test); pre-existing untracked `docs/handoffs/FIX-MQTT-*.md`; any rule that invents a repeat that never happened (§6 fallback).
- Do not weaken a check, lower a threshold, or add an exception to make CI pass (`docs/gates/ci.md`).
- Do not decide the MD034 lint-all vs changed-only question (§9.1) — it is pending for Ben.
- Do not adopt Oxlint, ESLint, or any new linter (§5 verdict).

## Dependencies

- Blocked by: PYR-2.5 (done 2026-12-04, merged `5c95911` — mechanism + registry + 4th required check in ruleset `main-ci-gate`).
- PYR-2.3 (fuel): NOT applied 2026-12-03 (fuel is a company project, Ben: do not touch). The plan row's PYR-2.3 dependency is therefore moot for the ai-coworkers half of PYR-3.3: this design is the fuel-free path (Factory proposal A). The fuel half of PYR-3.3 (architecture constraints on fuel boundaries, PYR-3.1/3.2 territory) stays blocked and is not this task.
- Blocks: PYR-3.4 (guardrail template — this task's lint-rule shape is its worked example for the ai-coworkers side).

## Budget

| Item | Limit |
|----------|----------|
| Tokens (estimated) | Set at dispatch by the orchestrator |
| Max steps / tool calls | Set at dispatch by the orchestrator |
| Max fix rounds | 2 |
| Time | Set at dispatch by the orchestrator |

Over budget → stop, report to the orchestrator, do not keep running on your own.

## Actual cost (fill in when done)

- Actual tokens: n/a (not reported by subagent)
- Actual fix rounds: 0
- Actual time: ~1 h
- Recorded in `docs/cost-log.md`: [x] done

## Role performing it

- Role: Architect (design, this file) → Coder (implement §7) → QA (negative demo) → Reviewer (verify registry + wording)
- Trust ladder level: L2 (CI + independent verification; merge only after Ben's approval, workflow Step 8)

## Notes / risks

- Scope C is at 2492/2500 (architect) before this task — headroom 8 tokens, about 32 chars. This design needs zero scope-C change (§8). The Coder must re-measure; if any scope-C wording proves necessary, slim in the same change.
- The `fe0732c` MD034 anomaly (PYR-2.5 §6) is still an open enforcement question, not a design input. Do not redesign the merge flow around it in this task.
- The backlog may be empty (§6). That is a legitimate outcome, not a failure — the plan row anticipates it.

---

## 1. Decision (a): representation — EXTEND `CR-*.mjs`, no new file type

A lint rule **is** a correction rule with `Kind: lint`. Same id namespace (`CR-NNN`, sequential across both kinds), same script location (`scripts/correction-rules/CR-NNN-<slug>.mjs`), same runner, same registry, same CI job. The only representation changes are two new registry columns (`Kind`, `Scope + pattern`, §3) and a lint-rules subsection in `docs/gates/ci.md` + `docs/ci.md`.

Why extend:

- **Same shape, different subject.** A `CR-*.mjs` script is already a lint rule in everything but name: deterministic, repo-owned Node with no dependencies, no network, no writes, runs in seconds, exit 0 = pass / non-zero = fail printing `CR-NNN: FAIL — <what is wrong> <file:line>`, checks repo content at the pushed SHA. A lint rule differs from a PYR-2.5 check-kind rule only in *what* it scans (a repeated code/prose pattern vs a repeated process mistake), not in *how* it runs. One mechanism covers both.
- **Already proven.** Runner + registry + job are live and proven (run #28 green, demo #26 red as designed). Extending reuses that proof; a new file type would need its own runner, correspondence enforcement, negative demo, and ruleset entry — a second mechanism to maintain for an expected rule count of 0–3.
- **Factory-faithful in outcome, not in brand.** Factory's loop is "repeat → check in CI, proven by a negative demo". That is what extends here. The brand of linter is an implementation detail driven by what the repo contains (§5).
- **Zero per-rule workflow cost.** Each new lint rule is one script + one registry row, exactly like a check-kind rule. No workflow edit per rule, no ruleset change ever (§2).

Why a new file type / namespace (e.g. `scripts/lint-rules/LR-*.mjs` + second runner) was rejected:

- It duplicates the correspondence machinery (runner + registry + bidirectional check) for a distinction the CI job does not need: the job runs every script in one directory, and the registry already distinguishes rows. The `Kind` column gives the same countability (`grep` the column) with no new code.
- A second id namespace (`LR-NNN`) would break the runner's `CR-\d+` reverse check or force a second regex + second slot-row convention, for zero enforcement gain.
- The only advantage — visual separation of lint rules from check rules — is served by the `Kind` column and by the slug (`CR-005-no-bare-url-in-status` reads as a lint rule already).

What changes, exactly: registry gains two columns (§3); `docs/gates/ci.md` gains a "Lint rules" subsection stating that a lint rule is a correction rule with `Kind: lint` and pointing at §6's qualification bar; `docs/ci.md` gains the same under the correction-rules job section. Nothing else changes. In particular, `scripts/check-correction-rules.mjs` needs **no change** — its `CR-\d+` matching and bidirectional enforcement work unchanged with the new columns (see the trap in §7: no stray `CR-NNN` token may appear in the registry outside a real row).

## 2. Decision (b): CI execution — EXTEND the existing `correction-rules` job (zero workflow change)

No workflow change at all. The `correction-rules` job already runs every `CR-*.mjs` script via the runner on every push + PR to main, so a lint rule runs in CI the moment its script + registry row land on the task branch. No new job, no new action pins, no new permissions, no Node change, no ruleset change (`correction-rules` is already a required check in ruleset `main-ci-gate` since 2026-12-04).

Why extend (the PYR-2.5 §1 logic, applied one level up):

- **Attribution.** A failure is attributable to the rule: check name `correction-rules`, runner output names the rule id (`CR-NNN: FAIL …`). A reviewer reading a red run knows immediately it is a correction rule, not prose lint or a budget breach.
- **No ruleset churn per rule class.** A new job would need a 5th required check, which needs the browser + a GitHub sudo code from Ben — for zero benefit, since the existing 4th check already gates exactly this content.
- **Scales with no workflow edit per rule.** Same as PYR-2.5: the job is stable, rules come and go as scripts + rows.
- **History rule carries over unchanged.** A lint rule needing git history (e.g. "cited SHA exists") must declare it in its registry row, and the job's checkout must then set `fetch-depth: 0`. Do not pre-emptively fetch full history for an empty registry (PYR-2.5 §1 note).

Why a new `lint-rules` job was rejected:

- Same check shape under a second name is misattribution in reverse: two jobs running the same kind of check, with the boundary between them ("is this a lint rule or a check rule?") decided per rule by hand. The `Kind` column already records that distinction where it belongs — in the registry, not in the workflow.
- It costs a ruleset update (browser + Ben sudo code) and a permanent 5th check for a rule count that starts at zero.

Why a step inside the `markdown-lint` job was rejected (PYR-2.5 §1 rejection applies unchanged):

- Failure would be reported under the check name `markdown-lint`, so a red run is ambiguous (prose lint or correction rule?) until someone reads the step log.
- The host job has no Node setup step (the lint action bundles its own runtime); adding `setup-node` + a script step changes that job's shape for an unrelated concern.
- A future rule that needs different tooling (e.g. git history) would force changes to the lint job. The dedicated job absorbs that without touching the other three.

## 3. Decision (c): registry-row schema for lint rules

The registry table gains two columns. New header (8 columns):

```text
| Rule | Kind | Originating mistake + evidence | Check | Scope + pattern | Negative demo | Status | Landed (task) |
```

Field rules:

- **Rule.** `CR-NNN`, sequential across both kinds, assigned by the Reviewer at proposal time. `CR-000` is reserved for the mechanism demo (PYR-2.5 §7) and must never be a real rule. The first lint rule is `CR-001` if no check-kind rule landed first — the sequence does not restart per kind.
- **Kind.** `check` (PYR-2.5 process/invariant rule) or `lint` (this task: repeated pattern rule). Count lint rules by grepping this column; PYR-3.3 acceptance (2–3 checkers) is counted off it.
- **Originating mistake + evidence.** BOTH occurrences, not just the 2nd: 1st occurrence (commit SHA + file:line + fix commit) and 2nd occurrence (same), plus the cost-log row (date + task id). The loop triggers on the 2nd; the row must prove the repeat, not assert it.
- **Check.** The script path, `scripts/correction-rules/CR-NNN-<slug>.mjs`.
- **Scope + pattern.** The glob of files the script scans (e.g. `docs/**/*.md` except `docs/skills/**`) PLUS the banned pattern in one line (regex or a precise prose statement). The scope must exclude vendored content (`docs/skills/**` — byte-identical upstream mirror, same reason as the markdownlint ignore in `docs/ci.md`). The pattern must be precise enough that the replay test (§4 step 5) fails on both historical instances.
- **Negative demo.** The seeded violation (file:line) + demo branch + Actions run URL that proved it (§4).
- **Status.** `active`, or `retired (ADR/decision)` — retirement only by recorded decision, script + row removed in the same task, never to make CI pass (PYR-2.5 §2).
- **Landed (task).** The task id that landed the rule (PYR-3.3 or the repeat's task).

Slot row (rewrite to 8 columns; must still contain **no** `CR-NNN` token — that is the convention the runner's reverse check depends on):

```text
| awaiting next repeat | — | No rule yet — the first rule (check or lint) lands with the next repeated mistake (see docs/tasks/pyr-2-5.md §3.6 and docs/tasks/pyr-3-3-lint-rules.md §6) | — | — | — | awaiting next repeat | — |
```

Rejected candidates (§3.1–§3.4 of the registry) stand unchanged. New rejections from the §6 hunt append there with verdict + evidence pointer. Do not re-propose §3.1–§3.4 without new evidence.

Format example only — NOT a rule, NOT a decision (the Coder's hunt decides; §6). It shows the row shape:

```text
| CR-001 | lint | 1st: <SHA> <file:line>, fixed <SHA>; 2nd: <SHA> <file:line>, fixed <SHA>; cost-log <date> <task> | scripts/correction-rules/CR-001-<slug>.mjs | <glob> except docs/skills/**; bans <pattern in one line> | Seeded <file:line> on demo/<branch>, run <URL> | active | PYR-3.3 |
```

## 4. Decision (d): negative-demo procedure for a lint rule

Same mechanism as PYR-2.5 §7, with the seeded violation made pattern-specific. Exact steps (QA verifies, then the demo branch is deleted):

1. **Demo branch.** `demo/pyr-3-3-<slug>`, branched from the task branch (never from main directly). The task branch already holds the rule script + registry row + fix for the originating mistake, and must stay green on its own run — its green run proves the rule passes on clean content.
2. **Seed a real violation, nothing else.** On the demo branch only, edit ONE real file inside the rule's Scope so it contains the banned pattern. Copy the 2nd occurrence's offending lines, adapted minimally — a realistic instance of the originating mistake, not a caricature. No other change on the demo branch.
3. **Push and verify in Actions.** The run must show `correction-rules` FAILING with `CR-NNN: FAIL — <file:line>` naming the seeded file:line, and the other three jobs (`instruction-budget`, `markdown-lint`, `secret-scan`) green. Verify locally too: `node scripts/check-correction-rules.mjs` exits 1 naming the rule, and `node scripts/correction-rules/CR-NNN-<slug>.mjs` exits 1 on the seeded tree.
4. **Delete the demo branch** after verification (PYR-2.2 pattern). Record the demo branch + run URL in the registry row and the cost-log row.
5. **Replay test (part of the hunt, before the demo).** Run the new script against reconstructed pre-fix content of BOTH historical occurrences (e.g. `git show <SHA>:<file>` through the check logic, or a scratch copy) and confirm it fails on both; run it on current main and confirm it passes with zero false positives. If it fires on live content, either those lines are a genuine 3rd occurrence — fix them in the same task — or the pattern is too broad — narrow it until main passes.

What is explicitly NOT a valid negative demo for a lint rule:

- **A fixture file** (e.g. `test/fixtures/violation.md`). It proves the rule fires on files nobody cares about; if the Scope excludes fixtures the demo passes vacuously; if it includes them, the fixture is linted forever. The violation must be in a file the rule actually scans.
- **A temporary always-fail script** (`CR-000-demo` style). That proved the runner in PYR-2.5 and the runner is already proven. A lint demo must prove the rule's *pattern*, not the runner.
- **A seeded violation that also breaks another job.** If the demo run fails `markdown-lint` too (e.g. the seeded lines are also a prose-lint error), the demo is invalid as a single-job proof: re-seed with a violation that is markdownlint-clean, or record the interaction explicitly in the registry row. QA's check is "fails ONLY that job".

Failure modes that invalidate the demo: demo passes (pattern too narrow — widen it to cover the historical instances, never narrow the demo to fit); demo fails but names the wrong file:line (fix the output); demo fails a different job too (see above).

## 5. Decision (e): linter evaluation — Oxlint does NOT fit this repo

Verdict: **do not adopt Oxlint.** Factory-faithful does not mean Oxlint-at-all-costs: Factory's loop is "repeat → check in CI", and the right check tool depends on what the repo contains. This repo contains almost no JavaScript/TypeScript; Oxlint is a JavaScript/TypeScript linter.

Facts checked 2026-12-08 (public npm records):

- Oxlint is a fast JS/TS linter written in Rust, part of the Oxc project; npm package `oxlint`, latest **1.97.0 published 2026-12-07**, MIT license, Node requirement `^20.19.0 || >=22.12.0` (CI Node 26 satisfies it), runs on `ubuntu-latest` (prebuilt `linux-x64-gnu` binding), weekly release cadence (~1/week).
- What it lints: JavaScript and TypeScript (plus framework files through plugins). It does **not** lint Markdown prose. Its custom rules need an ESLint-compatible JS plugin (JS plugin support is alpha and not covered by semver).
- What this repo contains: 262 Markdown files + 2 repo-owned Node scripts (`scripts/check-instruction-budget.mjs`, `scripts/check-correction-rules.mjs`). No `package.json`, no lockfile, no TS/JS product code. The `.mjs`/`.ts` files under `docs/skills/**` are vendored upstream skill content (byte-identical mirror contract) and must not be linted or reformatted — same reason as the markdownlint ignore in `docs/ci.md`.

Why Oxlint does not fit, in order:

1. **Wrong language surface.** Factory's example (a rule banning `useEffect` hooks) presumes a React codebase. This repo has no React, no TS/JS product code, no hooks to ban. There is no JS/TS pattern class in the backlog for Oxlint to express.
2. **Cannot check the actual backlog.** The repeated-mistake classes in `docs/status.md` + `docs/cost-log.md` are prose/process mistakes (bare URLs, status-board staleness, branch collisions, SSH PATH). None is a JS/TS AST pattern; no Oxlint rule expresses "this status row is stale" or "this URL is bare in Markdown".
3. **Markdown-blind.** The repo's dominant content — 262 Markdown files — is invisible to Oxlint. A linter that cannot see the repo's content cannot be the repo's lint-rule engine.
4. **Dependency + network cost for zero coverage.** No `package.json` exists; adopting Oxlint means creating one + a lockfile + an `npm ci` step in CI (network at install time, ~52 MB native binaries via platform optional deps), plus weekly pin churn (1.97.0 on 2026-12-07) — against this repo's zero-dependency, pinned-action philosophy (Node stdlib only). `npx --yes oxlint@<version>` instead would download on every run unless cached. Either way it breaks the "no network at runtime" shape the CR mechanism has.
5. **Custom rules are the wrong shape.** Writing a repo-specific rule as an ESLint-compatible JS plugin (alpha, not semver-covered) is heavier than a 30-line dependency-free Node script — and still JS/TS-only, so it cannot express the repo's actual repeat classes anyway.

What Oxlint CAN do here (for honesty): lint the 2 repo-owned `.mjs` scripts with its default rules. That surface is trivially small and has no repeated-mistake class behind it — it would be a linter with nothing to catch. Not adopted.

Chosen alternative: the `CR-*.mjs` deterministic Node checker **is** the lint-rule engine for this repo (§1). Same loop as Factory (repeat → check in CI → negative demo), different tool because the repo's content is different. A `CR-*.mjs` script does line/regex/structural checks over Markdown and scripts as text, which is exactly the shape the backlog's classes need.

Rejected alternatives:

- **ESLint.** Same JS-only limitation as Oxlint, slower, more config. Rejected without further evaluation.
- **markdownlint custom rules** (via `.markdownlint-cli2.jsonc` `customRules`). Not adopted as the vehicle: it splits ownership into the `markdown-lint` job (the §2 attribution problem), the action bundles its own markdownlint version so custom-rule JS is a new dependency surface to vet, and a prose-AST rule would still need a registry row to count for PYR-3.3. Recorded as the only escape hatch: if a future repeat genuinely needs Markdown-AST matching that line/regex checks cannot express, the Architect re-decides then — with the condition that the rule still gets a `CR-NNN` registry row and its negative demo. Until then, line/regex checks in `CR-*.mjs` scripts.

Pin for the record (if ever revisited): `oxlint@1.97.0` exact, never `@latest`; needs `package.json` + lockfile + `npm ci` in CI. Re-evaluate the day the repo gains real TS/JS product code — i.e. the day it has a JS surface worth linting, Oxlint becomes the right call. Today it is not.

## 6. Qualification bar — the Coder's hunt (do NOT pick the rule here)

The Coder hunts the backlog; this section states the bar precisely. A mistake class qualifies as a lint rule only if it meets ALL five tests. Failing any one test means rejection (recorded in the registry's rejected-candidates section with verdict + evidence, same as PYR-2.5 §3.1–§3.4).

1. **Repeated (2nd occurrence).** The same mistake class occurred twice, both occurrences evidenced with commit SHAs + file:line and the fix commits. One occurrence is fixed + recorded in the handoff/cost-log; the loop triggers on the 2nd. Hunt sources, in order: `docs/status.md` Recent bugs / reverts, `docs/cost-log.md`, `docs/memory/reviewer.md`, `git log`. PYR-2.5 §3.1–§3.4 are already adjudicated — do not re-litigate them without new evidence. The 2026-11-29 two-agents-one-tree incident (`docs/status.md`) is a single instance until a 2nd occurs.
2. **CI-expressible as repo content at the pushed SHA.** A deterministic check over files in the repo: no dependencies, no network, no writes, runs in seconds, default checkout depth unless the rule declares it needs history (`fetch-depth: 0`, §2). NOT expressible: agent environment (Mac SSH PATH), local branch state (CI sees pushed content, not which local branch a commit was made on), prose meaning that needs human judgment about the true state (status-board staleness). For these, the Reviewer records "not CI-expressible, reason" in the registry + `docs/memory/reviewer.md`, and the fix is a process/API change (`docs/principles.md` §2 option 1), not a check.
3. **Not already enforced.** If an existing check covers the class — markdownlint core rule, budget script, secret scan, existing CR rule — reject as "already enforced" (MD034 precedent, PYR-2.5 §3.1). Test this by running the existing checks the way CI runs them, not by reasoning about their configs (see §9.1 for the one MD034 interaction).
4. **Pattern-precise (replay test).** The check must FAIL on reconstructed pre-fix content of BOTH historical occurrences and PASS on current main with zero false positives (§4 step 5). A weakened or scoped-down proxy that would not have caught the historical instances is rejected (status-board completeness precedent, PYR-2.5 §3.4). If it fires on live content, either fix those lines in the same task (genuine 3rd occurrence) or narrow the pattern.
5. **Scoped, one class = one rule.** The rule declares its Scope glob (§3), excludes `docs/skills/**`, and covers exactly one mistake class. Do not split one class into multiple rules to reach the "2–3" count, and do not lower the bar to fill the count.

**Backlog-empty fallback (adopted if no class qualifies).** Record "backlog empty" in the registry slot row (extend its text with the date + the hunt's verdict pointer) and in the cost-log row, per the plan row's own acceptance. Checker #1 comes from the next repeat. Landing a synthetic or completeness rule and calling it the first lint rule is explicitly NOT acceptance (PYR-2.5 §3.6 precedent).

**PYR-3.3 wants 2–3 checkers.** They come from 2–3 *distinct* qualifying classes. If the hunt finds 1, the task lands 1 and reports partial; if 0, it records "backlog empty" and reports partial. The count never justifies weakening tests 1–5.

## 7. Implementation checklist (Coder)

Work on branch `pyr-3-3-lint-rules` (this design is its first commit). One branch, one task, CI on every push.

**Hunt first (before writing any rule):**

1. Search the §6 sources for classes with ≥2 occurrences; for each candidate, run tests 1–5 and record the verdict (adopt with evidence, or reject with reason) in this task file under a new "Hunt verdicts" section AND in the registry's rejected-candidates section for rejections.
2. If no class qualifies, skip the "Create" steps below, record "backlog empty" per §6, and go to "Change" step 2 (registry slot-row update only) + §8 re-measurement + §10 status row.

**Create (only for qualifying classes, one per class):**

1. `scripts/correction-rules/CR-NNN-<slug>.mjs` — the lint rule. Repo-owned Node, no dependencies. Same contract as a check-kind rule: exit 0 = pass, non-zero = fail printing `CR-NNN: FAIL — <what is wrong> <file:line>`. Runnable locally with one command (`node scripts/correction-rules/CR-NNN-<slug>.mjs`). Create the `scripts/correction-rules/` directory with the first rule (it does not exist on main; the runner handles a missing directory, exiting 0 with 0 rules).
2. Its registry row (§3) in `docs/correction-rules/registry.md`.

**Change:**

1. `docs/correction-rules/registry.md` — rewrite the table header to the 8-column schema (§3); rewrite the slot row (8 columns, still no `CR-NNN` token); add adopted rows or the "backlog empty" record; append new rejections to the rejected-candidates section.
2. `docs/gates/ci.md` — add a "Lint rules" subsection under "Correction→rule loop in CI": a lint rule is a correction rule with `Kind: lint` (§1), the §6 qualification bar (or a pointer to this task file), the §4 demo procedure. Outside scope C — no budget impact.
3. `docs/ci.md` — add a "Lint rules" subsection under "Correction-rules job": lint rules run in the same job with zero workflow change (§2); how to add one (script + row + demo); the local run commands (same as for check-kind rules). Outside scope C.
4. `.github/workflows/ci.yml` — **NO change.** Verify by reading it, do not edit it.
5. `docs/workflow.md`, `docs/roles/reviewer.md`, `templates/*` — **NO change.** The process wording is already kind-agnostic: workflow.md:55 says "rule lands in CI in the same task" and reviewer.md:60 says "propose a concrete check (id, evidence, demo)" — both cover lint rules with no added word. Verify with the budget script (§8).
6. `docs/status.md` — add the PYR-3.3 row (§10) and update the Inverted-pyramid "Status" summary line to mention "PYR-3.3 in progress" (both places, per the existing pattern).

**Trap — read before touching the registry.** The runner's reverse check fails the job if ANY `CR-\d+` token in `registry.md` lacks a matching script. That includes tokens in prose, examples, and the rejected-candidates section — not just table rows. Do not write example ids (e.g. "CR-001–CR-003") anywhere in `registry.md`; examples live in this task file only. The slot row must contain no `CR-NNN` token.

**Negative demo (QA verifies, then the demo branch is deleted):**

1. Per §4: demo branch `demo/pyr-3-3-<slug>` from the task branch, one seeded real violation, push, verify `correction-rules` FAILS naming `CR-NNN: FAIL — <file:line>` and the other three jobs pass, verify locally, delete the demo branch. Record branch + run URL in the registry row.
2. On `pyr-3-3-lint-rules` itself (the merged tree): the runner exits 0 with the adopted rules passing (or 0 rules if backlog-empty); all 4 jobs green on the branch run (no ruleset change needed — `correction-rules` is already required).

**Local gates (all must pass before push):**

1. `node scripts/check-instruction-budget.mjs --cap 2500 --cap-d 5000` — PASS, matching §8 (max 2492).
2. `npx --yes markdownlint-cli2@0.20.0 "**/*.md"` — 0 errors (new files included; wrap every URL in `<>`).
3. `gitleaks detect` — no leaks.
4. `node scripts/check-correction-rules.mjs` — exit 0 with the adopted rules passing (and exit 1 on the demo branch, §4 step 3).
5. YAML valid (`.github/workflows/ci.yml` — unchanged, but the GitHub run is the authority).

**Then:** merge per workflow Step 8 (Ben's approval), flip the status row to done (§10), record the cost-log row (rule + originating mistake + demo run, per `docs/principles.md` §2 item 4). When the next repeat arrives, its task follows §6 and lands the next `CR-NNN` — and also adds its row to `docs/memory/reviewer.md` (that file's stated purpose).

## 8. Budget-impact statement

Measured on main `0643c0e` (the base of this branch) with `node scripts/check-instruction-budget.mjs --cap 2500 --cap-d 5000`:

| Role | Scope C | Cap | Headroom |
|------|---------|-----|----------|
| BA | 2442 | 2500 | 58 |
| Architect | 2492 | 2500 | 8 |
| Reviewer | 2491 | 2500 | 9 |
| QA | 2469 | 2500 | 31 |

Scope D max 4141 (cap 5000, headroom 859). PASS on all roles.

**This design grows scope C by 0.** The mechanism lives in `docs/gates/ci.md` + `docs/ci.md` + `docs/correction-rules/registry.md` + this task file — all outside scope C (scope C is role card + workflow + templates; the estimator is tokens ≈ ceil(chars / 4)). No change to `docs/workflow.md`, any role card, or any template is needed, because the PYR-2.5 wording is already kind-agnostic (§7 step 5). The Coder must re-measure after implementing and confirm the table above is unchanged.

**If a scope-C wording change proves necessary anyway** (the Coder must justify why the kind-agnostic wording does not suffice): slim the same files in the same change — every +N chars needs −N chars elsewhere in scope-C files in the same change (PYR-2.5 §4.1 precedent: drop redundant words and boilerplate pointers). Never propose raising the cap (raising it needs a decision, recorded in `docs/tooling.md`). Scale of the trap: 1 token ≈ 4 chars per the estimator, so the architect headroom of 8 tokens is about 32 chars total across all scope-C files — a single added sentence (~120 chars ≈ 30 tokens) would breach the cap. Re-measure; must stay ≤2500 on every role and ≤5000 on scope D.

## 9. Out-of-scope notes

- **Fuel — FORBIDDEN.** Company project (Ben 2026-12-03, PYR-2.3 not applied). No fuel CI, no fuel checker, no fuel files, no fuel branches. The fuel half of PYR-3.3 (architecture constraints on fuel boundaries) stays blocked; this design covers only the ai-coworkers half.
- **techdailyvn-render — OUT OF SCOPE.** Its CI is PYR-2.4, done 2026-12-04. This design requires nothing from render. If a lint class ever genuinely requires render (e.g. a repeat spanning both repos), STOP and report to the parent agent instead of expanding scope.
- **MD034 lint-all vs changed-only — NOT DECIDED HERE.** Pending for Ben; see §9.1 for the single flagged interaction.
- **No new roles, no template changes, no ruleset change, no `package.json`/lockfile** (no npm dependencies — §5).
- **No reintroduction of OpenCode, Zen, OpenRouter, or OmniRoute** (ADR-0009 stands).

### 9.1 MD034 interaction (flagged, not decided)

This design does not depend on the MD034 decision: lint rules run in the `correction-rules` job over the full checkout at the pushed SHA, independent of whether `markdown-lint` lints all files or changed files only. The single touchpoint is the §6 test-3 ("not already enforced") check for a Markdown-pattern candidate: it must be evaluated against markdown-lint as CI actually runs it today (observed changed-only in run #23, which linted 1 file), not against its nominal config. If a candidate's verdict hinges on whether markdown-lint is lint-all or changed-only, the Coder records it as **blocked-pending-MD034-decision** — neither adopted nor rejected on that ground — and does not decide MD034.

## 10. Status board

Add to `docs/status.md`, Phase 2 table (step 6 of §7), in progress now:

```text
| PYR-3.3 | Extend the correction→rule loop to lint rules: CR-*.mjs + Kind column, no new job, no Oxlint (design docs/tasks/pyr-3-3-lint-rules.md) | Architect (design) → Coder → QA → Reviewer | in progress 2026-12-08 | Branch `pyr-3-3-lint-rules`, design <design SHA> | Mechanism decided: lint rule = CR rule with Kind: lint; CI = existing correction-rules job, zero workflow change; Oxlint rejected (JS/TS-only, repo is Markdown); rule itself is the Coder's hunt (§6) — backlog may be empty | 2026-12-08 |
```

(The Coder fills in `<design SHA>` with this file's commit.) Flip to done at landing, with: merge SHA, branch run (green, 4 jobs), adopted rules (or "backlog empty") with demo branch + run per rule, and the budget re-measurement (scope C max, must stay ≤2500).

---

## Implementation (Coder, 2026-12-08)

### Hunt verdicts — backlog empty, no rule adopted

Sources searched: `git log` (all branches), `docs/cost-log.md`, `docs/status.md` (Recent bugs / reverts + Tasks + Inverted-pyramid tables), `docs/memory/reviewer.md`, `docs/qa/` (fuel-only, unchanged since PYR-2.5). Four commits landed since PYR-2.5 merged (`5c95911`, 2026-12-04): `63487ec` and `cf45586` (PYR-2.5 closeout docs only — status board, cost log, ruleset note), `0643c0e` (Factory reference doc, pure addition), and `9b90d97` (this design, pure addition). No fix of any kind landed in that window, so no new repeat could have arisen there.

- **Bare URLs / MD034 (§3.1 of the registry, PYR-2.5 §3.1) — stands rejected, no new evidence.** No 3rd occurrence: the `docs/status.md` commits since the `600c53f` fix are PYR-2.5 closeout only (`fcda0c5`, `63487ec`, `cf45586`), and markdownlint run locally 2026-12-08 on `docs/tasks/pyr-3-3-lint-rules.md`, `docs/references/factory-workstreams.md`, `docs/status.md` reports 0 errors. Test 3 does not hinge on lint-all vs changed-only here — there is no new occurrence at all — so this is NOT recorded as blocked-pending-MD034-decision; the MD034 question itself stays pending for Ben, undecided.
- **Status-board staleness (§3.4) — stands rejected, no new evidence.** No new stale-correction commit since `cc7fafd` (2026-12-04). The status-board edits since are PYR-2.5 closeout rows, not corrections of stale rows.
- **SSH PATH (§3.3) — stands rejected, no new evidence.** No new instance in the cost log, status board, or reviewer memory since 2026-11-25.
- **Status commit on local main (§3.2) — stands rejected, no new evidence.** No new instance; nothing in the log since 2026-12-04 suggests a repeat.
- **Other singles checked — none is a repeat.** Typo fix `016b949` (1 instance), repo drift `4976ff2` (1), stale graph state `cbff692` (1), stale statechart cross-refs `9a23018` (1). The word "stale" also appears in the fuel pump task — different repo, out of scope. None meets test 1 (2nd occurrence), so tests 2–5 were not run for them.

Verdict: **0 qualifying classes. Backlog empty** per the §6 fallback and the plan row's own acceptance. No synthetic rule was invented; no rule script, no replay test, and no negative demo exist for this task (there is nothing to demo). The registry slot row records "backlog empty as of 2026-12-08" with a pointer here, and the rejected-candidates section records the 2026-12-08 re-check so §3.1–§3.4 are not re-litigated without new evidence.

### Files changed (branch `pyr-3-3-lint-rules`, design `9b90d97`)

- `docs/correction-rules/registry.md` — table rewritten to the 8-column schema (§3); slot row rewritten to 8 columns, still containing no `CR-NNN` token, extended with the backlog-empty record; rejected-candidates section appended with the 2026-12-08 re-check line.
- `docs/gates/ci.md` — "Lint rules" subsection added under "Correction→rule loop in CI".
- `docs/ci.md` — "Lint rules" subsection added under "Correction-rules job".
- `docs/cost-log.md` — PYR-3.3 row added.
- `docs/tasks/pyr-3-3-lint-rules.md` — this section + acceptance checkboxes + actual cost.
- NOT changed, per §7: `.github/workflows/ci.yml` (verified by reading, zero workflow change), `docs/workflow.md`, `docs/roles/reviewer.md`, `templates/*`, `docs/status.md` (parent adds the row after merge), `docs/plans/inverted-pyramid.md`, `docs/handoffs/FIX-MQTT-*.md`. No new script, no `scripts/correction-rules/` directory (it still does not exist — the runner handles a missing directory, exiting 0 with 0 rules).

### Local gates (all must pass before push)

- `node scripts/check-instruction-budget.mjs --cap 2500 --cap-d 5000` — PASS, exit 0. Scope C: BA 2442 / architect 2492 / reviewer 2491 / QA 2469 (max 2492, cap 2500). Scope D max 4141 (cap 5000). Identical to the §8 baseline — zero scope-C change, as designed.
- `npx --yes markdownlint-cli2@0.20.0 "**/*.md"` — 74 files, 0 errors.
- `gitleaks detect` — 102 commits scanned (~15.98 MB), no leaks found.
- `node scripts/check-correction-rules.mjs` — exit 0, `0 correction rules — registry awaiting next repeat`. Note: the first run after the registry rewrite exited 1 — the intro sentence I added contained the mechanism-demo id token, tripping the runner's reverse check; the sentence was reworded to name no id and the re-run exits 0. That failure is itself evidence the reverse check works as designed.
- `.github/workflows/ci.yml` — unchanged (no diff); YAML validity rests on the GitHub branch run, to be verified after push.

### Acceptance status

Partial, as stated in advance: the mechanism is extended (registry schema + both CI docs + cost-log row) but 0 checkers landed — the plan row's "backlog empty" fallback. Checker #1 comes from the next repeat, following §6.

Incident note (Coder): an scp slip briefly created a stray `docs/pyr-3-3-lint-rules.md` on the Mac; it was moved before committing, and no such file exists on the branch.
