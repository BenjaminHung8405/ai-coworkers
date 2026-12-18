# Task — hard-gate default (harness)

- ID: `hard-gate-default` | Project: ai-coworkers |
  Role: Coder | Trust level: leader-verified, no merge
- Lane: standard (harness rule + checker change) |
  Approvals: Ben decision below is the frame; #3 merge
  by standing authority after QA + Reviewer, not Coder.
- Goal: make Step 0 preflight + brief a hard gate before
  Coder dispatch for every code/IT task, with a narrow
  logged one-line ops exception.
- Input: Ben decision 2026-12-18 09:50 (below);
  `docs/workflow.md`, `docs/gates/preflight.md`,
  `docs/gates/research-first.md` (gate pattern),
  `templates/task.md`,
  `docs/correction-rules/registry.md` mode contract,
  `scripts/correction-rules/CR-002-research-first-gate.mjs`.
- Output: `docs/gates/hard-gate.md`, lean pointers
  (workflow hard-gate section, template Ready line,
  README rules bullet), CR-003 script + registry row,
  this brief + checkpoint + status Now row, PR (no merge).
- Acceptance: [x] gate covers trigger, block rule,
  one-line exception, logging, #1/#2 and fuel unchanged;
  [x] budget caps PASS unraised, workflow/template
  additions offset by trims; [x] CR-003 schema PASS +
  negative demo fails; [x] markdown lint clean on
  changed files (full-repo pre-existing errors noted in
  Evidence); [x] branch pushed, PR #14 open, not merged,
  no measurement row yet; fix round after QA PASS +
  Reviewer REQUEST CHANGES (waiver/exception/logging
  tightened, see Evidence); fix round 2 after QA PASS +
  Reviewer REQUEST CHANGES (Ready heading excepts hard
  gate, log landing route, working-tree/denylist
  bounds, CR-003 markers, research-first N/A carve-out;
  minor 6 accepted not restored, see Evidence).

## Ben decision (recorded)

2026-12-18 09:50: code/IT task opened without Step 0
preflight + brief per the ai-coworkers workflow means
the leader blocks Coder dispatch; quick one-line ops
exception clearly defined + logged; big work still two
approvals spec/plan (#1/#2); fuel off-limits unchanged.

## Preflight (PASS with SKIP+reason items)

- structure: PASS — worktree `/tmp/wt-hardgate`, branch
  `task/hard-gate-default` off `origin/main` `3c8df1a`,
  clean tree at start; main clone
  `~/Code/ai-coworkers` is on another branch with
  untracked `docs/handoffs/` — DO NOT TOUCH, untouched.
- charter/SRS/ADR: PASS — harness repo, no charter/SRS
  file (Step 0/BA output, not a blocker for a harness
  rule task framed by Ben's decision); ADRs in
  `docs/decisions/` to ADR-0015 exist, none contradicted
  (ADR-0013 lean harness is why pointers stay lean and
  caps unraised; ADR-0009 Muse-only execution).
- ponytail+graphify: ponytail PASS (smallest change: one
  gate doc + three pointers + one check script, reuse
  CR-002 structure); graphify SKIP — no
  `graphify-out/GRAPH_REPORT.md` in the worktree
  (`.graphifyignore` present), narrow named-file
  docs/script change, generating a graph is out-of-scope
  churn for this task.
- superpowers: PASS — six catalog entries present in
  `docs/catalog.md` (grep 9 hits incl. mentions); pack
  install SKIP per ADR-0013.
- skills: PASS — selection record below, none pulled.
- dirty/DO NOT TOUCH: PASS — worktree clean at start;
  main clone and its untracked `docs/handoffs/` are
  DO NOT TOUCH; fuel off-limits.
- harness: SKIP — harness-only task in ai-coworkers
  itself; no `project-harness.json` at repo root
  (verified by `ls`), so no manifest PASS is claimed;
  verify = the CI checkers named under Evidence.

## Research-first

- Trigger: Y — IT task; domain: harness correction-rule
  contract + Node check script + markdown lint.
- Sources: repo registry mode contract
  (`docs/correction-rules/registry.md`) and CR-002
  script as the pattern for CR-003 (sourced, in-repo);
  CI config `.github/workflows/ci.yml` for the check
  set and markdownlint pin (sourced). Access date
  2026-12-18.
- Checklist path: this section. Init/config: `--mode`
  required schema|runtime, `--now` runtime-only, unknown
  flag exit 2 (sourced: registry). Process/flow: runner
  forwards mode/now, registry and script must correspond
  both ways (sourced: registry). Timing/rate: no clock
  in schema mode. Environment: Node via
  `/opt/homebrew/bin` on Mac SSH, no dependencies.
  Error/recovery: `CR-003: FAIL — ... <file>`, exit 1;
  usage exit 2. Lifecycle: registry row + script land
  together or runner fails. Errata/pitfalls: H1
  1797/1800 at start — pointers trade wording, caps
  never raised (sourced: budget checker). Acceptance
  test per item: budget checker, CR runner schema,
  negative demo, lint (Evidence).
- Deviations: none planned; any deviation stops,
  recorded here + leader approval.

## Selection record

- Task class + failure mode: harness gate/docs + check
  script; failure = code/IT work dispatched without
  Step 0 preflight + brief, and gate text bloating
  H1/H2 past caps.
- Skill: none pulled | Pin: n/a | Why: prevention is
  the gate + CR-003 checker itself, cheaper than any
  skill (workflow Step 5 checker test); no catalog
  entry covers harness gate authoring, core role skills
  have no SRS/ADR/test artefact of their own here, and
  raising budget caps is forbidden — trade wording.
- UI/design catalog check: n/a, no UI/design surface.
- Cost vs 8000: 0 skill tokens; gate detail outside
  H1/H2 like research-first, pointers traded inside.
- Lands at: `docs/gates/hard-gate.md`.

## Scope

- Allowed: `docs/gates/hard-gate.md`, `docs/workflow.md`,
  `templates/task.md`, `README.md`,
  `scripts/correction-rules/CR-003-hard-gate.mjs`,
  `docs/correction-rules/registry.md`, this brief,
  checkpoint, `docs/status.md` Now row + One-line ops
  log section (single exception-log home).
- DO NOT TOUCH: main clone `~/Code/ai-coworkers` and
  untracked `docs/handoffs/`, fuel, main (no merge),
  measurement row (closure after QA + Reviewer),
  budget caps (never raise).
- Contracts/data: new CR-003 check + registry row; no
  existing contract changed.
- Risks + rollback: pointer wording trades could drop a
  rule — mitigated by trimming filler only and keeping
  every CR-002 marker; rollback = revert branch commits.

## Checkpoint

- Record path: `docs/tasks/hard-gate-default.checkpoint.md`
- Milestones: M1 gate + pointers, M2 CR-003 + registry,
  M3 checks (budget/CR/lint/negative demo), M4 commit +
  push + PR + report.

## Budget

Dispatches: 1 Coder. Fix rounds: leader/QA decides.
Wall: one session. Over: stop + report. Instruction
budget: H1/H2 caps hard, trade wording, never raise.

## Red-Before-Green (mandatory)

Before code: `docs/gates/hard-gate.md` absent,
`scripts/correction-rules/` holds CR-001 + CR-002 only;
budget H1 1797/1800, H2 reviewer 3394/3400, catalog
5983/6000, status 1571/4000 (checker, 2026-12-18).

## Ready

- [x] Hard gate: Step 0 preflight above + this brief
- [x] Goal/scope/files/contracts; selection + research
- [x] Milestones + path; budget; DO NOT TOUCH

## Evidence (filled during execution)

- Budget: PASS — H1 1797→1796/1800 (workflow
  3459→3457 chars, template 1786→1783 chars, additions
  offset by trims, no rule/marker dropped), H2 ba 3382 /
  architect 3330 / reviewer 3393 / qa 3392 of 3400,
  catalog 5983/6000, status 1621/4000 (Now row added),
  descriptions 7/7 (`node
  scripts/check-instruction-budget.mjs
  --expect-descriptions 7`, exit 0; caps unraised).
- Correction rules: PASS — runner `--mode=schema` exit 0
  (CR-001 PASS 1 running row, CR-002 PASS, CR-003 PASS).
  CR-003 mode contract: no `--mode` exit 2,
  `--mode=schema --now ...` exit 2, `--mode=runtime`
  without `--now` exit 2, unknown flag exit 2, runtime
  with `--now` exit 0 (same structural checks).
- Negative demo: scratch copy outside repo
  (`/tmp/hardgate-scratch`, tar excluding `.git`),
  removed `## One-line ops exception` heading from
  scratch gate → runner `--mode=schema` exit 1,
  `CR-003: FAIL — missing One-line ops exception
  section in docs/gates/hard-gate.md`; scratch deleted.
- Markdown lint: changed files clean —
  `npx --yes markdownlint-cli2@0.20.0` on the 8 changed
  `.md` files, 0 errors after fixing one pre-existing
  MD037 in `templates/task.md` (`__` placeholders →
  `n`, present on main, verified). Full-repo lint-all
  (`**/*.md`, 81 files) still reports 4 pre-existing
  errors in untouched files: `docs/gates/lanes.md`
  MD004+MD032, `docs/measurement.md` MD004,
  `templates/handoff.md` MD033 — out of this task's
  scope, flagged for leader; PR CI lint may fail on
  those regardless of this change.

- Fix round (QA PASS, Reviewer REQUEST CHANGES, PR #14):
  general waiver removed — only pre-existing harness-gap
  waiver (preflight item 7, named as such) remains;
  exception tightened to read-only check / ops landing
  no repo change (any committed change = open task;
  compound commands/scripts, `git push`, `gh pr merge`,
  auth/billing/data/network/external-behaviour excluded;
  uncertainty/growth ends it); single log home = status
  `## One-line ops log`, leader appends when op runs,
  no-log-no-exception; CR-003 markers added (no other
  bypass, every-condition/exclusion bounds, log home,
  workflow logged wording, template Input IDs) +
  registry row updated, blank line before CR-003 row
  removed; brief enumeration per templates/task.md incl.
  research-first checklist, lane/roles/approvals;
  template Input (files/links/IDs) restored. Budget:
  H1 1796/1800 PASS (workflow 3457→3453 chars, template
  1783→1787 chars, caps unraised), status 1686/4000.
  Correction rules schema PASS (CR-001/002/003).
  Negative demo scratch: push/merge exclusion line
  replaced → runner exit 1 naming
  `docs/gates/hard-gate.md`; scratch deleted.
  Markdown lint changed files: 0 errors.

- Fix round 2 (QA PASS, Reviewer REQUEST CHANGES,
  PR #14): template Ready heading is now
  `## Ready (waiver+reason; hard gate excepted)` so the
  waiver cannot be read over the hard-gate checkbox,
  offset by template trims (Reuse lookup→Reuse,
  (mandatory)→(must), command→cmd, Cost vs 8000→
  Cost/8000); exception now bars any working-tree,
  index, or commit change (pre-task edit cannot be
  laundered) and excludes denylist alongside fuel;
  logging landing route stated: line appended to the
  status board when the op runs, dirty-tree line counts
  as logged, rides the next leader commit or a
  same-session board-maintenance commit, and that
  commit/push is neither Coder dispatch nor a second
  exception; brief requirement references the
  research-first explicit `N/A` + reason carve-out;
  CR-003 markers added (never waives Step 0/brief,
  expiry ≤30 days, fast lane included, checkpoint never
  substitutes, result right after, denylist+fuel
  exception bullet, Ready heading, working-tree/index,
  denylist, log landing route) and registry claim
  aligned. Budget: H1 1796/1800 PASS (template
  1787→1785 chars, heading +17 offset by trims, caps
  unraised), status 1722/4000. Correction rules schema
  PASS (CR-001/002/003; CR-003 runtime with `--now`
  exit 0). Negative demo scratch outside repo: Ready
  heading reverted → runner exit 1 naming
  `templates/task.md`; dirty-tree log line removed →
  runner exit 1 naming `docs/gates/hard-gate.md`;
  scratch deleted. Markdown lint changed files
  (6 `.md`): 0 errors.
- Minor 6 accepted, not restored: the H1-offset wording
  trims in workflow/template (abbreviated labels and
  link text) stand as-is. No rule or checker marker was
  dropped — CR-001/002/003 schema PASS proves the
  markers — and restoring the longer wording would
  re-breach the H1 cap. Accepted as cosmetic only,
  recorded here per Reviewer.

- Closure (leader): QA PASS 10/10, Reviewer APPROVE;
  minors non-blocking, listed: minor 6 H1-offset
  wording trims accepted as cosmetic (above), no rule
  or checker marker dropped. CI run 50214658652 green
  exact head `e9fedd5`. Status Now row removed,
  one-line ops log kept. Merge PR #14 under standing
  authority after closure CI green exact closure SHA.

## Measurement (fill at closure)

Skill verdict: none pulled — verdict n/a. Row written:
[x] row #15 in `docs/measurement.md` (type=harness
lane=standard, fix_rounds=2, failure=pending-14d,
revisit 2027-01-01; unavailable fields recorded
honestly, never estimated).
