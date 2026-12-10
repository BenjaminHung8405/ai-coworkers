# Task

## ID

`factory-b-d` (Factory proposals B + D, approved by Ben 2026-12-10)

## Goal (1 sentence)

Land the PR walkthrough template for the Reviewer (proposal B) and
the shared-context contract (proposal D) as repo docs, without
breaching the scope C instruction budget (max 2500 tokens).

## Input

- Source: `docs/references/factory-workstreams.md` § "Adoption
  proposals" (recorded 2026-12-08), proposals B and D. Ben approved
  B and D on 2026-12-10. Proposals A, C, E are out of scope for this
  task (A landed as PYR-3.3; C needs Ben's decision on an experiment;
  E is a separate vetting task).
- `docs/roles/reviewer.md`, `docs/workflow.md`, `docs/gates/ci.md`,
  `docs/ci.md`, `docs/gates/guardrail-template.md`,
  `docs/gates/verification.md`, and the repo layout.
- Budget baseline (verified 2026-12-10 before branching): scope C
  max 2492 (architect), reviewer 2491; scope D max 4141. Headroom:
  8 tokens (architect) / 9 tokens (reviewer).

## Output (files)

- `docs/gates/pr-walkthrough.md` — proposal B: the walkthrough
  template (§2).
- `docs/gates/shared-context.md` — proposal D: the contract table
  (§3).
- `docs/roles/reviewer.md` — one pointer line to the walkthrough,
  plus same-change slimming (§4).
- `docs/workflow.md` — one pointer line to the shared-context
  contract, plus same-change slimming (§4).
- This task file — design decisions, placement, what was left out,
  gates run.

## 1. Design decisions — B (walkthrough)

- **Order is mandatory, not suggested.** Product change → code
  architecture → semantic diff grouped by importance (contracts
  first, then logic, then tests and docs). A review ordered by git
  log, or narrating files top to bottom, does not satisfy the gate
  (§6 of the template lists the failures explicitly).
- **Presentation, not proof.** The template governs the order the
  Reviewer presents verification in. Proof still comes from
  `docs/gates/verification.md` (run the app, attach the artefact).
  A well-ordered walkthrough with no artefact still fails.
- **No written rule was replaced.** No "git-log + read-back" rule
  existed in writing — the practice was free-form. The template
  makes the order mandatory rather than replacing written text
  (verified by grep: no "read-back" / "git log" in the reviewer
  card, workflow, verification gate, or QA card).
- **Finding rules unchanged.** Per-finding format (`file:line`,
  problem, evidence, severity, smallest fix), hardening-note
  distinction, and the one-line verdict stay exactly as the
  reviewer card writes them; the template restates them by
  reference (§5) instead of duplicating them.
- **Contract changes name who agreed.** The contracts-first section
  requires the handoff contract-change notice and Reviewer
  agreement before merge (existing rule from
  `templates/handoff.md`); a claim of "no contract change" must
  name the contract files checked.
- **Videos stay rejected.** Decision D7
  (`docs/references/factory-workstreams.md` "What does NOT
  transfer"): validation videos are too heavy and token-costly;
  screenshots remain the artefact. The walkthrough structure is
  adopted without video (§7 of the template).

## 2. Design decisions — D (shared-context contract)

- **Table + rules, not just a table.** Four rules sit above the
  table: one writer per file; precedence on conflict (frozen spec /
  ADR > contract > task file > handoff > status board > per-role
  memory); never edit another role's output file; scope-C files are
  capped.
- **Every row verified against reality.** Each row was checked
  against the file it names (it exists) and against how the repo
  actually uses it (role cards, workflow, templates, existing
  reports). Examples:
  - `docs/status.md` is orchestrator-only for writes: role cards
    list it as an input, and the PYR-3.3 task record shows a status
    row "deferred to parent (not edited here)". Role agents report
    state in their handoff / task record; the orchestrator
    transcribes it.
  - `docs/cost-log.md` is written by the role that performed the
    task (its own actuals, via its task file / handoff, per the
    task template's "Actual cost" section); the orchestrator merges
    them into the log. Nobody edits another task's row.
  - `docs/qa/` and `docs/reviews/` are single-writer (QA /
    Reviewer only); the fuel review header states the review file
    is "the only file written".
  - `docs/correction-rules/registry.md`: the Coder lands the row +
    script in the same task as the fix; the Reviewer assigns the id
    and verifies the row (per `docs/gates/ci.md`).
  - `docs/decisions/ADR-*.md` are append-only: never edit a landed
    ADR, supersede it with a new one (per workflow Step 3).
  - `docs/feature-map.md` has no writer in this repo: it is a
    template to copy into the target project; fake features must
    not be filled into it.
- **Target-project files named as out of this repo.** `docs/srs.md`
  and `docs/architecture.md` are the Architect's outputs for the
  target project and live in that project's repo, not here — so
  nobody goes looking for them in ai-coworkers.
- **Contract maintenance rule.** A new shared file gets a row here
  in the same task that creates it; changing a writer is a recorded
  process decision.

## 3. Placement decisions

- **Both full documents live in `docs/gates/`, outside scope C.**
  The budget script counts only role cards + `docs/workflow.md` +
  `templates/task.md` + `templates/handoff.md` +
  `templates/decision-memo.md` (verified by reading
  `scripts/check-instruction-budget.mjs`). `docs/gates/` is not
  counted, so the full walkthrough template and the full contract
  table cost zero budget. Placing either inside the reviewer card
  would breach the cap (reviewer headroom was 9 tokens ≈ 37
  characters; the walkthrough alone is ~5,900 characters).
- **Reviewer card carries one pointer line** (Must-read):
  `` `docs/gates/pr-walkthrough.md` (review order). `` — 48
  characters + newline. The pointer is the only addition; the
  card is slimmed in the same change (§4).
- **Workflow carries one pointer line** (Handoffs section):
  `` Shared files: `docs/gates/shared-context.md`. `` — 47
  characters + newline. The pointer is the only addition; the
  workflow is slimmed in the same change (§4).
- **No pointer was omitted.** Both pointers fit with same-change
  slimming, so the fallback (record an omitted pointer) was not
  needed.
- **One extra cross-reference, budget-free:**
  `docs/gates/verification.md` is not scope C, so it could carry a
  pointer at zero budget cost — deliberately NOT added, to keep the
  diff minimal: the reviewer card pointer already reaches every
  Reviewer, and verification.md is about proof, not presentation.
  (Left out, not forgotten — see §5.)

## 4. Scope-C accounting (verified by running the script, §6)

- Baseline (origin/main `acb7497`): scope C max 2492 (architect),
  reviewer 2491; scope D max 4141.
- Reviewer card: +49 characters (pointer line) − 94 characters
  (slimming) = −45 characters net. Slimming, all meaning-preserving:
  the finding sentence rewritten to lead with the actor/code and the
  boundary/contract violated (−18); dropped "(Cloudflare)" from the
  security-audit skill line, the link still names the skill (−13);
  "Short review comments" → "Short comments" (−7); rewrote the
  no-emoji line to lead with the quote rule (−14); dropped "with no
  clear right side" from the divergence escalation (−25); dropped
  "immediately" from the severe-bug escalation (−12); "CI
  logs/test logs" → "CI/test logs" (−5). Net verified by file
  length, not by adding the estimates.
- Workflow: +48 characters (pointer line) − 66 characters
  (slimming) = −18 characters net. Slimming, all
  meaning-preserving: "(e.g. fuel F2/F3)" → "(fuel F2/F3)" (−5);
  "stop and report" → "stop, report" (−3); "run the tooling
  checklist" → "run the checklist" (−8); "on its own" → "alone"
  (×2, −5 and −6); "points / decisions" → "points/decisions"
  (−2); "— never hold" → "; never hold" (−1); "— never re-run" →
  ", never re-run" (−1); "Definition of AI Use" → "AI-use
  definition" (−3); "Detail: see Step 0." → "Detail: Step 0."
  (×3, −12); "(except L3 of the trust ladder, defined
  separately)" → "(except L3, defined separately)" (−20; L3 is
  the established term for the trust ladder's third level).
- Result: scope C max 2488 (architect), reviewer 2475; scope D
  max 4137. All within cap. No scope-C file grew without a
  same-change slim — both scope-C files shrank.

## 5. What was deliberately left out

- **No pointer in `docs/gates/verification.md`.** Reachable via the
  reviewer card; keeps the diff minimal (see §3).
- **No pointer in the QA card.** The walkthrough is the Reviewer's
  presentation order (proposal B says "for the Reviewer"). QA's
  artefact feeds into it (§4.3 of the template), but QA needs no
  new instruction.
- **No CI change.** Both items are prose docs; no new checker, job,
  or ruleset entry. The correction→rule loop does not apply: there
  is no repeated mistake here, and prose meaning that needs human
  judgment is explicitly not CI-expressible
  (`docs/gates/ci.md`).
- **No status-board update.** Per the task brief: the parent
  updates `docs/status.md`; this task does not touch it.
- **No changes to proposals A, C, E.** Out of scope for this task.
- **No merge.** Branch is pushed for CI; merging is the parent's
  decision.

## 6. Gates run

- `node scripts/check-instruction-budget.mjs --cap 2500` — PASS.
  Scope C: ba 2437, architect 2488, reviewer 2475, qa 2465
  (max 2488 ≤ 2500). Scope D max 4137 ≤ 5000. (The script has no
  `--cap-d` enforcement — the flag in `docs/ci.md` is accepted but
  ignored by the script; scope D was checked against 5000 from the
  printed table.)
- Markdownlint on the changed Markdown files — 0 errors (command
  and version in the commit message / report).
- `git diff origin/main` reviewed: only the five files listed in
  "Output (files)" above; both scope-C files shrank net.
