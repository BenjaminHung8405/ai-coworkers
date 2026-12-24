# Shared-context contract

Which file is the source of truth for what, who reads and
writes it. A shared file not in the table has no agreed
writer: add its row in the same task that creates it.

## Rules (every row)

1. **One writer per file.** Others report errors (handoff,
   review, leader) instead of editing.
2. **Precedence:** frozen spec/ADR > contract > task file >
   handoff > status board. The board is a summary, never
   authority; on conflict the task/QA record wins and the
   board is corrected.
3. **Never edit another role's output.** Append a new file or
   report to the leader.
4. **Budgeted files:** workflow, principles, templates, role
   cards, catalog, status share the instruction budget
   (tooling.md); run the budget script before pushing.

## Contract table

| File | Source of truth for | Reads | Writes |
| --- | --- | --- | --- |
| `README.md` | Repo purpose, model, map | All | Leader |
| `docs/status.md` | Now rows, decisions waiting, snapshot | Ben, leader (workers get rows via brief) | Leader only |
| `docs/measurement.md` | Per-task measurement rows, pilot baseline | Leader, all roles (precedent) | Leader at closure; never edit another task's row except the 14-day amendment |
| `docs/pain-points.md` | Pain register | Leader, Ben | Leader, same session a pain is raised |
| `docs/catalog.md` | Pullable skills: pin, vetting, trigger, Usage | Leader at selection | Leader (Usage verdict at closure) |
| `docs/workflow.md` | Steps, selection, closure, checkpoint, authority | All roles | Leader |
| `docs/principles.md` | Principles | All roles | Leader |
| `docs/tooling.md` | Tooling baseline, budget caps | Leader, roles | Leader |
| `docs/trust-ladder.md` | Trust levels, promotion/demotion | Leader, roles | Leader |
| `docs/roles/*.md` | Role cards | That role + leader | Leader |
| `templates/*.md` | Task/handoff/decision-memo/guardrail/feature-map templates | All roles per task | Leader; templates are copied into projects, not filled here |
| `docs/gates/ci.md` | What CI must block; correction→rule loop | All roles | Leader/Architect (gate change = decision) |
| `docs/ci.md` | Hosted CI implementation: jobs, pins, ruleset | All roles | Leader/Architect; never disable a check to pass |
| `docs/gates/verification.md` | What counts as proof | QA, Reviewer | Leader/Architect |
| `docs/gates/pr-walkthrough.md` | Review presentation order | Reviewer | Leader/Architect |
| `docs/gates/shared-context.md` | This contract | All roles | Leader; writer change = recorded decision |
| `docs/gates/incident-log.md` | Incident trigger, skeleton, do-not-retry, closure, bounce | All roles | Leader/Architect (gate change = decision) |
| `<project>/.agent/incidents/*.md` (or project-named home) | Incident state, timeline, do-not-retry, closure evidence | All roles on that project; preflight item 8 | Leader only; workers supply evidence |
| `docs/correction-rules/registry.md` | Correction rules, demos | Reviewer, Coder, QA, CI | Coder lands row + script with the fix; Reviewer assigns id |
| `docs/decisions/ADR-*.md` | Architecture decisions, append-only | All roles | Architect; supersede, never edit landed |
| `docs/plans/*.md` | Execution plans | All roles | Leader (Architect drafts); change = decision |
| `docs/skills/<core>/SKILL.md` | 7 core skills, mirrored byte-identical to VM | Role agents, leader | Leader; repo + mirror + manifest change together |
| `scripts/check-*.mjs`, `scripts/correction-rules/` | Deterministic CI checkers | CI, all roles | Coder with the fix; Reviewer proposes |
| `scripts/guardrail-template.mjs` | Guardrail skeleton for new projects | Architect, leader | Leader/Architect |
| `.github/workflows/ci.yml` | CI workflow | CI | Leader/Coder in a CI task; pin bump needs reason |

## Project-repo files (not this repo)

Spec, architecture, task, handoff, QA report, review, debt
ledger, feature map, and any pulled skill live in the target
project's repo, written by the role that produces them; the
next role reads handoff + task + named files, not chat.
ai-coworkers holds the harness and catalog only; project
artefacts are never back-ported wholesale.
