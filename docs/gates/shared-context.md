# Shared-context contract

Which file is the source of truth for what, and who reads and writes
each. The practice already existed; this file is the written rule.
If a shared file is not in the table, it has no agreed writer yet —
do not invent one; add a row here in the same task that creates it.

## Rules (apply to every row)

1. **One writer per file.** Anyone else who spots an error reports it
   (handoff, review comment, or to the orchestrator) instead of
   editing the file.
2. **Precedence on conflict.** Frozen spec / ADR beats the API
   contract; the contract beats the task file; the task file beats the
   handoff; the handoff beats the status board; the status board beats
   per-role memory. The status board is a summary, never authority:
   if it disagrees with the task file or the QA report, the task file
   or QA report wins and the board gets corrected.
3. **Never edit another role's output file.** Append a new file, or
   report to the orchestrator, instead.
4. **Scope-C files are capped.** Role cards, `docs/workflow.md`, and
   `templates/` share the scope C instruction budget (max 2500
   tokens). Any edit to them must keep every role within the cap —
   run `node scripts/check-instruction-budget.mjs --cap 2500` before
   pushing (see [docs/ci.md](../ci.md)).

## Contract table

| File | Source of truth for what | Reads | Writes |
|------|--------------------------|-------|--------|
| `README.md` | Repo purpose and model: what AI Coworkers is, the orchestrator model, entry point | All roles + orchestrator (+ humans) | Orchestrator only |
| `docs/status.md` | Task and project state: status, branch, artefact | All roles + orchestrator | Orchestrator only — role agents report state in their handoff / task record; the orchestrator transcribes it to the board |
| `docs/cost-log.md` | Actual cost per task: tokens, fix rounds, time, gate passed | Orchestrator + all roles (precedent) | The role that performed the task (its own actuals, via its task file / handoff); the orchestrator merges them into the log; never edit another task's row |
| `docs/tasks/<task-id>.md` | The task: brief, design decisions, gates run | Performing role, QA, Reviewer, orchestrator | Architect (brief) + the role performing the task (decisions, actuals, gates) |
| `docs/handoffs/<task-id>.md` | One step's handover: what was done, files, decisions, unfinished work, risks | The next role + orchestrator | The role that just finished the step; nobody edits another role's handoff — write a new one |
| `docs/qa/<task-id>.md` (+ `.log` artefacts) | QA verdict: verified / not verified, test evidence, artefact links | Reviewer (must check the artefact, not just the diff), orchestrator, Coder (fix rounds) | QA only |
| `docs/reviews/<task-id>.md` | Review verdict: approve / request changes / reject, findings by severity | Orchestrator, Coder (fix), QA | Reviewer only |
| `docs/memory/<role>.md` | Per-role memory: repeated findings, rules, lessons | That role (own file) + orchestrator | That role only; never edit another role's memory |
| `docs/correction-rules/registry.md` | Correction rules (`CR-NNN`): originating mistake, check, negative demo | Reviewer, Coder, QA, CI runner | Coder lands the row + script in the same task as the fix; Reviewer assigns the id and verifies the row; a landed row changes only by recorded decision (see [gates/ci.md](ci.md)) |
| `docs/decisions/ADR-*.md` | Architecture decisions, append-only | All roles (Architect must-read: existing ADRs) | Architect (one new ADR per decision); never edit a landed ADR — supersede it with a new one |
| `docs/plans/*.md` | The plan (inverted-pyramid phases) | All roles | Orchestrator (Architect drafts); a plan change is a decision, recorded, never silent |
| `docs/references/*.md` | Reference and proposal material | All roles | Orchestrator only; a proposal changes nothing until Ben decides it |
| `docs/skills/index.md` + `docs/skills/*` | Vetted skills (what each role reads to do the job) | Role agents per their card | Orchestrator only, via the vetting process; vendored content stays byte-identical to the mirror (see [docs/ci.md](../ci.md)) |
| `docs/gates/ci.md` | What CI must block | All roles | Orchestrator / Architect (gate changes are decisions) |
| `docs/ci.md` | How hosted CI implements it: jobs, pins, ruleset | All roles | Orchestrator / Architect (a pin bump needs a recorded reason; never disable a check to make CI pass) |
| `docs/gates/verification.md` | What counts as verification proof | Reviewer + QA (must-read), all roles | Orchestrator / Architect |
| `docs/gates/pr-walkthrough.md` | Review presentation order | Reviewer (must-read) | Orchestrator / Architect |
| `docs/gates/guardrail-template.md` | Guardrail template for new projects | Architect, orchestrator | Orchestrator / Architect |
| `scripts/guardrail-template.mjs` | Runnable guardrail-checker skeleton for new projects | Architect, orchestrator, target-project setup | Orchestrator / Architect |
| `docs/workflow.md` | The workflow steps (0–8) | All roles (must-read) | Orchestrator only; scope C cap applies |
| `docs/roles/*.md` | One role card per role | That role + orchestrator | Orchestrator only; scope C cap applies |
| `templates/*.md` | Task, handoff, decision-memo templates | All roles (loaded per task) | Orchestrator only; scope C cap applies |
| `docs/principles.md` | Principles | All roles | Orchestrator only |
| `docs/tooling.md` | Tooling baseline, checklists, triggers | Orchestrator + roles (Step 5 checklist) | Orchestrator only |
| `docs/trust-ladder.md` | Trust ladder levels | Orchestrator + roles (task template names the level) | Orchestrator only |
| `pilots/README.md` | Pilot selection criteria and pilot task order | All roles + orchestrator | Orchestrator only |
| `docs/feature-map.md` | Feature-map template for target projects | QA / Reviewer as a template | Nobody in this repo — copy it into the target project and fill it there; do not fill fake features into the template |
| `scripts/check-*.mjs` + `scripts/correction-rules/` | Deterministic checkers CI runs | CI + all roles | Coder lands them in the same task as the fix; Reviewer proposes; the runner enforces registry↔script correspondence |
| `.github/workflows/ci.yml` | The CI workflow itself | CI | Orchestrator / Coder in a CI task; a pin bump needs a recorded reason |

## Files that live in the target project, not this repo

- `docs/srs.md` and `docs/architecture.md` are the Architect's
  outputs for the target project — they live in that project's repo,
  not in ai-coworkers. This repo holds only the process that produces
  them (role cards, workflow, gates, templates).
- The same applies to the target project's `docs/qa/`,
  `docs/reviews/`, and `docs/feature-map.md` when a task runs against
  a project repo: the contract above still applies (same file, same
  writer), only the repo changes.

## How to change this contract

- A new shared file gets a row here in the same task that creates it.
- Changing a writer, or changing what a file is the source of truth
  for, is a process decision: record it (decision memo or ADR) and
  update the row in the same task.
- A conflict between two rows is resolved by the precedence rule
  above, not by editing the losing file to match the winner.
