# Task LAUREN-AC — bug root-cause brief + effort tier

- ID: LAUREN-AC | Project: ai-coworkers | Role: Leader+Coder | Trust: standing
- Lane: standard | Effort: standard (derived from lane)
- Roles+why: Leader edits, QA+Reviewer independent | Approvals: Ben chose A+C 2026-12-19 13:14 +07 | Merge: standing(ai-coworkers)
- Goal: (A) bug brief requires root-cause hypothesis + repro fail + fix attempts; unclear/hard bug or 1 failed fix pulls systematic-debugging; measure fix_rounds. (C) Effort low/standard/deep derived from lane. Reference line Lauren Tan 12-prompt, secondary source, verbatim unverified, 8/12 already covered.
- Acceptance: [x] template fields; [x] catalog trigger + reference; [x] budget/CR/lint pass; [x] QA+Reviewer pass (1 fix round); [ ] CI green exact SHA; [x] measurement row #16

## Preflight (PASS/SETUP/SKIP+reason; no waiver)

structure: PASS worktree /tmp/wt-lauren-ac from origin/main 9c8c587 | charter/SRS/ADR: n/a harness docs | ponytail+graphify: ponytail minimal diff; graphify not needed docs-only
superpowers: n/a | skills: none pulled (template edit; systematic-debugging is the catalog entry being wired, not used) | dirty/DO NOT TOUCH: main clone branch docs/antialgorithm-catalog + docs/handoffs/ untracked | harness: hard gate this brief

## Research-first (Architect)

- Trigger: N/A+reason: internal harness template, no technology domain; source is Ben-approved comparison 19/12.
- Sources: Lauren Tan/Grok Bot 12-prompt secondary compilation via Ben 19/12 13:12, verbatim unverified.
- Checklist path: n/a | Deviations: stop+approval

## Selection

- Task class+failure mode: harness template; failure = duplicate prose / budget breach
- Skill/none (core/mirror only): none | Why: few template lines
- UI/design catalog check: rejected+why: no UI
- Rejected+why: glossary + independent-research gate (prose duplicating practice, wait for incident) | Cost/8000: small | Lands at: templates/task.md, docs/catalog.md

## Scope

- Allowed: templates/task.md, templates/handoff.md, docs/catalog.md, docs/workflow.md + docs/principles.md (effort line + budget trims only, no rule loss), docs/tasks/lauren-ac.md, docs/measurement.md row, docs/status.md snapshot
- DO NOT TOUCH (never blank): roles/gates prose, workflow rules (trims must not drop meaning), main clone dirty tree, fuel, production
- Contracts/data (or none): none | Dependencies: self-hosted runner mac-mini-ai
- Risks+rollback: budget caps; revert PR

## Queue (docs/gates/queue.md)

Running 1/2 | Review 0/3 | Slice files: templates/task.md, templates/handoff.md, docs/catalog.md, docs/workflow.md

## Budget

Dispatches/fix/wall: Leader+QA+Reviewer | Over: stop+report.

## Red-Before-Green (must)

Failing cmd+failure first: grep Effort templates/task.md -> no match (field absent)

## Ready (waiver+reason; hard gate excepted)

- [x] Lane/roles/approvals; goal/scope/contracts
- [x] Preflight/selection/reuse/research-first; steps/budget
- [x] Hard gate: Step 0+brief or logged one-line exception

## Measurement (closure; measurement.md)

Verdict: QA PASS / Reviewer APPROVE | Row: [x] #16
metrics: type=harness lane=standard fix_rounds=1
