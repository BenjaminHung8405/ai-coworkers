# Task — research-first gate (harness)

- ID: `research-first-gate` | Project: ai-coworkers |
  Role: Coder | Trust level: leader-verified, no merge
- Goal (1 sentence): Add a research-first gate so every IT
  task names its domain authoritative source and a sourced
  standard-process checklist before the Coder implements.
- Input: Ben instructions 2026-12-16 18:32 + 18:34 (below);
  `docs/gates/preflight.md` as gate pattern;
  `docs/correction-rules/registry.md` mode contract;
  `scripts/correction-rules/CR-001-stale-checkpoint.mjs`.
- Output: `docs/gates/research-first.md`, lean pointers
  (workflow Steps 1/3/6/7, `templates/task.md`, BA/
  Architect/QA cards, README gates list), CR-002 script +
  registry row, this brief + checkpoint + status Now row.
- Acceptance: [x] gate covers trigger/sources/checklist/
  deviation/QA; [x] budget caps PASS unraised; [x] CR-002
  schema PASS + negative demo fails; [x] markdown lint
  clean, gitleaks clean on range; [x] branch pushed,
  not merged, no measurement row yet.

## Ben instruction (recorded)

2026-12-16 18:32: any task implementation must consult
docs/authoritative sources/libraries/internet-Google for
complete process/logic/flow/standard handling, to avoid a
repeat of the TFT incident (firmware lacked periodic full
refresh, SPI too fast for the breadboard, stripes
persisted; audit vs ESP-IDF/LVGL/TFT_eSPI produced the
standard checklist); agents must not self-infer code/
process without a standard reference. 18:34 scope
expansion: the gate applies to ALL IT tasks, not only
hardware/library/protocol/component; examples ESP32 →
ESP-IDF, TFT → LVGL; brief names the authoritative source
for the technology domain (framework, SDK, API provider,
protocol standard) and a sourced standard-process
checklist before the Coder implements; only explicit N/A
with reason for tasks with no technology domain at all
(pure prose/admin), never silent skip.

## Preflight (PASS, one SKIP+reason)

- structure: PASS — official dir
  `/Users/benjaminhung8405/Code/ai-coworkers`, single repo,
  branch `task/research-first-gate` off main `47a3264`.
- charter/SRS/ADR: PASS — harness repo; ADRs 0001–0015 in
  `docs/decisions/` exist, none contradicted (ADR-0013 lean
  harness is why pointers stay lean and caps unraised).
- ponytail+graphify: ponytail PASS (smallest change: one
  gate doc + pointers + one check script); graphify SKIP —
  no `graphify-out/GRAPH_REPORT.md`/`.graphifyignore` on
  main, narrow named-file docs/script change, generating a
  graph is out of scope churn for this task.
- superpowers: PASS — six catalog entries present in
  `docs/catalog.md` (grep count 9 hits incl. mentions);
  pack install SKIP per ADR-0013.
- skills: PASS — selection record below.
- dirty/DO NOT TOUCH: PASS — tree clean except untracked
  `docs/handoffs/` (untouched, excluded from lint claim).

## Selection record

- Task class + failure mode: harness gate/docs + check
  script; failure = agents coding from self-inference
  without a standard reference (TFT incident), and gate
  text bloating H1/H2 past caps.
- Skill: none | Catalog pin: n/a | Why: prevention is the
  gate + CR-002 checker itself, cheaper than any skill
  (workflow Step 5 checker test).
- Rejected alternatives + why: catalog skills (none covers
  harness gate authoring); core role skills (no SRS/ADR/
  test artefact of their own here); raising budget caps
  (forbidden — trade wording instead).
- Token cost vs 8000 soft cap: 0 skill tokens; gate detail
  outside H1/H2 like preflight, pointers traded inside.
- Lands in project at: `docs/gates/research-first.md`.

## Research-first

- Trigger: Y — IT task; domains: harness correction-rule
  contract + Node script + markdown lint.
- Domain authoritative source: repo registry mode contract
  (`docs/correction-rules/registry.md`, CR-001 pattern in
  `scripts/correction-rules/CR-001-stale-checkpoint.mjs`,
  runner `scripts/check-correction-rules.mjs`) for the
  script contract; markdownlint-cli2 0.20.0 (pinned in
  brief) for lint. Access date 2026-12-16. Sourced.
- Checklist path: this section. Init/config: `--mode`
  required schema|runtime, `--now` runtime-only (sourced:
  registry). Process/flow: runner forwards mode/now to
  every `CR-*.mjs`, registry↔script both directions
  (sourced: runner header). Timing/rate: n/a, no clock in
  schema mode (sourced). Environment: Node on Mac
  `/opt/homebrew/bin/node`, no dependencies (sourced:
  runner header). Error/recovery: FAIL lines
  `CR-002: FAIL — ... <file>`, exit 1; usage exit 2
  (sourced). Lifecycle: registry row + script land
  together or runner fails (sourced). Errata/pitfalls:
  H1 1791/1800 at start — pointers must trade wording,
  caps never raised (sourced: budget checker output).
  Acceptance test per item: budget checker, CR runner
  schema, negative demo, lint, gitleaks (below).
- Deviations: none planned; any deviation stops, recorded
  here + leader approval.

## Fix round — placement at Architect/plan (QA FAIL F1)

QA FAIL F1: gate placed source-naming at BA/Step 1. Ben
refinement 2026-12-16 18:39: research-first sits at
Architect/plan, not Coder. Leader dogfood research record
(primary sources relied on; access date 2026-12-16):

- NIST SP 800-218 SSDF v1.1 (2022): PW.1 design to meet
  requirements and PW.2 review design precede the
  implementation practices PW.4 onward.
  <https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-218.pdf>
- ISO/IEC/IEEE 12207:2017 Design Definition process
  (6.4.5): sufficient detailed data to enable
  implementation consistent with the architecture;
  architecture/design before construction.
- Anthropic, Building effective agents (2024):
  orchestrator-workers — central agent breaks down,
  delegates, synthesizes; multi-agent research lead plans
  first, then spawns search subagents.
  <https://www.anthropic.com/research/building-effective-agents>
  <https://www.anthropic.com/research/multi-agent-research-system>
- YouTube searched: only secondary talks found, labelled
  secondary, not relied on.

Conclusion (inference + Ben 18:39): BA flags the
technology domain only in the SRS; Architect owns
research, authoritative source selection, and the sourced
checklist frozen in plan/ADR at Step 3; leader
ready-checks; Coder executes the frozen checklist,
deviation stops; QA maps verification. Wording fixed in
gate owner section (+ Placement rationale), BA card,
Architect card, workflow Steps 1/3/6, template
Research-first block (Architect-owned, frozen + Sources).
Minors: M1 restore `8000 soft cap` x2 (workflow,
template) and `vet on first pull` (principles) within
caps; M2 scope above now lists `docs/principles.md`.

## Reuse lookup

- Graph read: none (graphify SKIP above). Searches: repo
  grep for existing `research` mentions (only role-card
  "read-only research"); preflight gate + CR-001 read as
  patterns.
- Existing utilities found: budget checker, correction
  runner, markdownlint config. Decision: reuse all three,
  extend with one gate doc + CR-002, no new framework.

## Scope

- Allowed scope: `docs/gates/research-first.md`,
  `docs/workflow.md`, `docs/principles.md`,
  `templates/task.md`,
  `docs/roles/ba.md`, `docs/roles/architect.md`,
  `docs/roles/qa.md`, `README.md`,
  `scripts/correction-rules/CR-002-research-first-gate.mjs`,
  `docs/correction-rules/registry.md`, this brief,
  checkpoint, `docs/status.md` Now row.
- DO NOT TOUCH: untracked `docs/handoffs/`, S3/S4, vm06,
  fuel, main (no merge), measurement row (closure after
  QA), budget caps (never raise).
- Contracts / data changes: new CR-002 check + registry
  row; no existing contract changed.
- Dependencies: blocked by none; blocks QA + leader
  closure (measurement row, merge decision).
- Risks + rollback: pointer wording trades could drop a
  rule — mitigated by keeping every number/rule, trimming
  filler only; rollback = revert branch commits.

## Checkpoint

- Record path: `docs/tasks/research-first-gate.checkpoint.md`
- Milestones: M1 gate+pointers, M2 CR-002+registry,
  M3 checks (budget/CR/lint/gitleaks/negative demo),
  M4 commits + push + report.

## Budget

Dispatches: 1 Coder. Fix rounds: leader/QA decides.
Wall time: one session. Over → stop, report. Instruction
budget: H1/H2 caps hard, trade wording, never raise.

## Red-Before-Green (mandatory)

Before code: `docs/gates/research-first.md` absent,
`scripts/correction-rules/` holds only CR-001; budget
H1 1791/1800, H2 ba 3308 / architect 3240 / qa 3329 /
reviewer 3376 of 3400 (checker, 2026-12-16).

## Definition of ready

- [x] Goal/scope/files/contracts; preflight + selection +
  reuse + research-first done
- [x] Testable steps; criteria + related work named
- [x] Milestones + path; budget; DO NOT TOUCH

## Evidence (filled during execution)

- Budget: PASS — H1 1788/1800 (was 1791), H2 ba 3346 /
  architect 3272 / reviewer 3373 / qa 3368 of 3400,
  descriptions 7/7, catalog 5907/6000, status 1100/4000
  (`node scripts/check-instruction-budget.mjs
  --expect-descriptions 7`, exit 0; caps unraised, wording
  traded in workflow/principles/template).
- Correction rules: PASS — runner `--mode=schema` exit 0
  (CR-001 PASS 1 running row, CR-002 PASS). Mode contract:
  no `--mode` exit 2, `--mode=schema --now ...` exit 2,
  `--mode=runtime` without `--now` exit 2, unknown flag
  exit 2, unknown mode exit 2, runtime with `--now` runs
  same structural checks.
- Negative demo: scratch copy outside repo
  (`/tmp/rfg-scratch`, tar excluding `.git` +
  `docs/handoffs/`), removed `## Checklist` heading from
  scratch gate → runner `--mode=schema` exit 1,
  `CR-002: FAIL — missing Checklist section in
  docs/gates/research-first.md`; scratch deleted after.
- Markdown lint: PASS — `npx --yes
  markdownlint-cli2@0.20.0` on the 12 changed `.md` files,
  0 errors (untracked `docs/handoffs/` excluded from this
  claim). One pre-existing MD022 in `templates/task.md`
  (present on main, verified) fixed with a blank line.
- Gitleaks: PASS — `gitleaks git
  --log-opts="main..HEAD"` no leaks found, exit 0.
- Fix round (F1 + M1/M2): placement moved to
  Architect/plan in gate owner section (+ Placement
  rationale with NIST SSDF / ISO 12207 / Anthropic
  citations), BA card (flag domain only), Architect card
  (own research + source + frozen checklist), workflow
  Steps 1/3/6, template block label; `8000 soft cap`
  restored x2 and `vet on first pull` restored in
  principles; scope lists `docs/principles.md`.
- Fix-round budget: PASS — H1 1799/1800 (workflow 875 +
  principles 525 + template 399), H2 ba 3369 / architect
  3317 / reviewer 3384 / qa 3379 of 3400, descriptions
  7/7 (331/350), catalog 5907/6000, status 1102/4000;
  caps unraised. CR runner `--mode=schema` PASS
  (CR-001 + CR-002, markers kept). Markdown lint PASS —
  markdownlint-cli2 0.20.0, 7 changed files, 0 errors.
  Gitleaks range `main..HEAD`: no leaks, exit 0.

## Measurement (fill at closure)

Skill verdict: none pulled. Row written: [ ] — leader
closure after QA, not in this task.
