# Task — incident-log gate (harness, P0b)

- ID: `incident-log-gate` | Project: ai-coworkers | Role: Coder
- Lane: standard (harness rule + checker change)
- Approvals: Ben gate 2 approved 2026-12-24 22:38,
  defaults 1-17; decision 16 = hard incident gate in
  both repos. Merge by standing authority after QA +
  Reviewer pass and CI green exact SHA.
- Goal: incident-log gate in the workflow — trigger,
  leader owner, skeleton within 30 minutes and before
  the second same-class intervention, mandatory
  do-not-retry read, closure evidence, preflight
  item 8, template Incident blocks, QA/Reviewer hard
  bounce, shared-context rows, CR-004. Lean for
  non-trigger tasks: one `Trigger: N` line.
- Input: plan gate-2 re-scoped 2026-12-24 sections 3-4
  (P0b), `docs/gates/hard-gate.md` (gate pattern),
  CR-002/CR-003 scripts + registry mode contract.
- Output: `docs/gates/incident-log.md`, lean pointers
  (workflow, preflight item 8, templates, QA/Reviewer
  cards, shared-context, README), CR-004 + registry
  row, this brief + checkpoint, PR.
- DO NOT TOUCH: aeroponics repo (P0a/P0c lanes), fuel,
  catalog, status board, main clone worktrees.

## Preflight

structure: PASS, worktree off `origin/main` `3a750f0` |
charter/SRS/ADR: SKIP, gate pattern ADR-0013 lean |
ponytail/graphify: SKIP, docs+checker, no broad search |
superpowers: PASS, six catalog entries unchanged |
skills: none pulled, gate+checker cheaper |
dirty/DO-NOT-TOUCH: main clone branch + untracked
handoffs untouched | harness: SKIP, harness-only repo |
incidents: cited below.

## Incident (docs/gates/incident-log.md)

- Trigger: Y+reason: field-clock incident, repeat interventions, process fix | Cite path+status (Y): aeroponics `.agent/incidents/2026-12-23-24-field-clock.md` OPEN (P0a lane owns the file) | do-not-retry read: Y

## Evidence

- Budget PASS unraised: H1 1767/1800, H2 ba 3353,
  architect 3301, reviewer 3385, qa 3387 (cap 3400);
  additions offset by wording trims, no rule removed
  (lanes checklist rule stays in `docs/gates/lanes.md`).
- CR runner `--mode=schema` PASS (CR-001..004).
  Negative demo: scratch copy with `## Bounce` heading
  removed, runner exit 1 naming
  `docs/gates/incident-log.md`; scratch deleted.
- Bounce simulation in CR-004: triggered task with
  blank cite bounces; cite without do-not-retry read
  bounces; cite + read proceeds; non-trigger with
  reason proceeds; non-trigger without reason bounces;
  missing Incident block bounces.
- Local CI replication: budget, lane demo, queue demo,
  metrics demo + real rows, project-harness demo +
  template expected-fail, gitleaks no leaks. Markdown
  lint action and hosted CI: see checkpoint.
