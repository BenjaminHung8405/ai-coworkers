# Task — catalog-skill lesson (harness)

- ID: `catalog-skill-lesson` | Project: ai-coworkers |
  Role: Coder | Trust level: leader-verified, no merge
- Goal (1 sentence): Record that UI/design tasks must
  check catalog design skills at Architect/plan, so
  absence from core/mirror is never read as "no skill".
- Input: Ben correction 2026-12-16 18:46 (below);
  `docs/catalog.md` ui-ux-pro-max entry;
  `docs/tasks/research-first-gate.md` as brief model;
  `docs/correction-rules/registry.md` + CR-002 script.
- Output: lean pointers (`docs/workflow.md` Step 5,
  `templates/task.md` Selection record), rule section in
  `docs/gates/research-first.md`, CR-002 marker extension
  and registry row update, this brief + checkpoint +
  status Now row.
- Acceptance: [x] workflow/gate/template state the rule;
  [x] budget caps PASS unraised, net tokens ~neutral;
  [x] correction-rules schema PASS + negative demo fails;
  [x] markdown lint clean on changed files; [x] branch
  pushed, not merged, no measurement row yet.

## Ben correction (recorded)

2026-12-16 18:46: `ui-ux-pro-max` is in the catalog
(vet-on-first-pull), not core/mirror; a UI task is its
pull trigger. Leader selects from the catalog, vets on
first pull, implements into the project, records choice +
rejected alternatives in the brief. "No skill" applies
to core/mirror only and is never a reason to skip the
catalog. Origin: TFT framing error, same day — a catalog
skill was framed as no skill.

## Preflight (PASS, one SKIP+reason)

- structure: PASS — official dir
  `/Users/benjaminhung8405/Code/ai-coworkers`, single
  repo, branch `task/catalog-skill-lesson` off main
  `24fc707`.
- charter/SRS/ADR: PASS — harness repo; ADR-0013 lean
  harness is why pointers trade wording, caps unraised.
- ponytail+graphify: ponytail PASS (smallest change:
  pointers + one gate section + CR-002 markers);
  graphify SKIP — no `graphify-out/GRAPH_REPORT.md` on
  main, narrow named-file docs change, generating a
  graph is out-of-scope churn.
- superpowers: PASS — catalog entries present in
  `docs/catalog.md`; pack install SKIP per ADR-0013.
- skills: PASS — selection record below.
- dirty/DO NOT TOUCH: PASS — tree clean except untracked
  `docs/handoffs/` (untouched, excluded from lint claim).

## Selection record

- Task class + failure mode: harness docs/gate lesson;
  failure = leader reading core/mirror absence as
  "no skill" and skipping the catalog on a UI task.
- Skill/none (core/mirror only): none | Pin: n/a | Why:
  prevention is the recorded rule + CR-002 checker,
  cheaper than any skill (workflow Step 5 checker test).
- UI/design catalog check: catalog checked
  (`ui-ux-pro-max` entry verified at pin `a0d04109`,
  vet-on-first-pull, never pulled); pulled: none —
  rejected for this task, harness docs, not a UI/design
  task, so no design skill is the pull.
- Rejected + why: new CR id (ids are Reviewer-assigned;
  extending CR-002 markers is cheaper and sufficient);
  raising budget caps (forbidden — trade wording).
- Cost vs 8000 soft cap: 0 skill tokens; gate detail
  outside H1/H2 like preflight, pointers traded inside.
- Lands at: `docs/gates/research-first.md` rule section.

## Research-first (Architect, frozen in plan/ADR)

- Trigger: Y — IT task; domains: harness budget caps,
  correction-rule contract, markdown lint.
- Sources: repo budget checker + `docs/ci.md` caps
  (H1 1800, H2 3400, catalog 6000, status 4000);
  registry mode contract + CR-002 marker pattern;
  markdownlint-cli2 0.20.0 (pinned in ci.md). Access
  date 2026-12-16. Sourced.
- Checklist path: this section. Init/config: H1 starts
  1799/1800 — every added char trades wording (sourced:
  checker). Process/flow: CR-002 markers name file on
  failure, runner enforces registry↔script (sourced:
  registry). Timing/rate: n/a, schema mode has no clock
  (sourced). Environment: Node `/opt/homebrew/bin/node`
  on Mac, no dependencies (sourced: runner header).
  Error/recovery: `CR-002: FAIL — ... <file>`, exit 1;
  usage exit 2 (sourced). Lifecycle: registry row and
  script change land together (sourced). Errata: "none"
  wording in Step 5/template previously unscoped — the
  framing gap this task closes. Acceptance test per
  item: budget checker, CR runner schema, negative demo,
  lint (below).
- Deviations: stop+approval; none planned.

## Reuse lookup

- Graph read: none (graphify SKIP above). Searches: repo
  grep `ui-ux-pro-max` (catalog entry + discovery record
  only, no core/mirror copy); research-first brief/gate
  read as patterns.
- Utilities: budget checker, correction runner,
  markdownlint config. Reuse all; extend CR-002, no new
  framework.

## Scope

- Allowed: `docs/workflow.md`, `docs/principles.md`
  (wording trade only), `templates/task.md`,
  `docs/gates/research-first.md`,
  `scripts/correction-rules/CR-002-research-first-gate.mjs`,
  `docs/correction-rules/registry.md`, this brief,
  checkpoint, `docs/status.md` Now row.
- DO NOT TOUCH: `docs/handoffs/`, main (no merge),
  measurement row (coordinator closure), budget caps,
  catalog entries, core/mirror skills, fuel, vm06.
- Contracts/data: CR-002 check widened (new markers);
  no existing marker removed, no contract changed.
- Dependencies: blocked by none; blocks QA + coordinator
  closure (measurement row #9, merge decision).
- Risks + rollback: wording trades could drop a rule —
  mitigated by trimming filler only, keeping every
  number/rule; rollback = revert branch commits.

## Checkpoint

- Record path: `docs/tasks/catalog-skill-lesson.checkpoint.md`
- Milestones: M1 pointers+gate section, M2 CR-002+
  registry, M3 checks (budget/CR/lint/negative demo),
  M4 commit + push + report.

## Budget

Dispatches: 1 Coder. Fix rounds: leader/QA decides.
Wall time: one session. Over: stop+report. Instruction
budget: H1/H2 caps hard, trade wording, never raise.

## Red-Before-Green (mandatory)

Failing command+failure first: grep for `catalog check`
in `docs/workflow.md`, `templates/task.md`,
`docs/gates/research-first.md` — no rule present before
this task; budget H1 1799/1800 at start (checker,
2026-12-16).

## Definition of ready (or waiver+reason)

- [x] Goal/scope/contracts; preflight+selection+reuse+research-first frozen
- [x] Testable steps; criteria + related named
- [x] Milestones+path; budget; DO NOT TOUCH

## Evidence (filled during execution)

- Budget: PASS — H1 1795/1800 (was 1799; workflow 876 +
  principles 513 + template 406), H2 ba 3365 / architect
  3313 / reviewer 3380 / qa 3375 of 3400, descriptions
  7/7 (331/350), catalog 5907/6000, status 1136/4000
  (`node scripts/check-instruction-budget.mjs
  --expect-descriptions 7`, exit 0; caps unraised,
  wording traded in workflow/principles/template).
- Correction rule: CR-002 extended, no new id — gate
  section/no-skip/ui-ux markers, workflow Step 5
  UI/design+catalog block, template catalog-check +
  core/mirror-only markers; registry row updated.
  Runner `--mode=schema` PASS (CR-001 1 running row,
  CR-002), exit 0.
- Negative demo: scratch copy outside repo
  (`/tmp/csl-scratch`, tar excluding `.git` +
  `docs/handoffs/`), renamed `## UI/design catalog
  check` heading → runner exit 1, `CR-002: FAIL —
  missing UI/design catalog check section in
  docs/gates/research-first.md`; scratch deleted.
- Markdown lint: PASS — markdownlint-cli2 0.20.0,
  8 changed `.md` files, 0 errors (`docs/handoffs/`
  excluded, untouched).

## Measurement (fill at closure)

Skill verdict: none pulled. Row written: [ ] —
placeholder only: measurement row #9 is written by the
coordinator at closure, not in this task.
