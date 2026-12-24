# AI Coworkers

Lean harness + skill catalog for a multi-agent software team
orchestrated by Muse. The harness guides agents; skills are
pulled per real task, implemented into the project, then
used. Nothing is banked ahead of need (ADR-0013).

Ben works only with Muse. Muse (leader) settles decisions
with Ben, writes briefs, dispatches role sub-agents (Coder on
the Mac over SSH, Muse-only execution, ADR-0009), and
verifies results itself — diff, tests, negative demos, never
a bare claim.

## Shape

| Tier | Contents | Loaded |
| --- | --- | --- |
| Harness | Workflow, principles, 4 role cards, templates, gates, tooling, trust ladder, 7 core skills, catalog, status, measurement, CI + scripts | Core every task; role card + core skill by role |
| Catalog | One entry per pullable skill: pin, vetting, trigger, cost, pull procedure, Usage | Leader only, at selection |
| Project | Pulled skill implemented in the target project + its spec/ADR/task/QA artefacts | Per task, in the project repo |

A skill file exists here only if core (role-defining, proven,
or non-refetchable). Everything else is catalog knowledge
until a task pulls it; vetting happens on first pull.
Promote-after-3 positive verdicts; delete-after-20 unpulled.

## Rules that bind every task

- Lanes by blast radius: fast (reversible/local/known),
  standard (scope/behaviour/contract/new domain/UI),
  high-risk (auth/billing/data/migration/secret/production/
  firmware/network/safety/irreversible; never fast).
- Approvals map by lane: fast needs Ben-approved frame
  (release #3 waived only earned-L3 small maintenance);
  standard #1 on spec change, #2 big work, release #3 by
  trust; high-risk exact-artifact #3. ai-coworkers PR merge
  follows workflow authority matrix. Denylist/spending/
  production stay Ben's.
- Hard gate: no Step 0 preflight + brief, no Coder
  dispatch — leader blocks, no silent waiver; logged
  one-line ops exception only
  ([docs/gates/hard-gate.md](docs/gates/hard-gate.md)).
- Preflight before spec ([docs/gates/preflight.md](docs/gates/preflight.md)).
- Incident gate: trigger ⇒ leader skeleton ≤30m before a
  repeat intervention, cite + do-not-retry read in the
  brief, QA/Reviewer bounce when missing or stale;
  non-trigger is one `Trigger: N` line
  ([docs/gates/incident-log.md](docs/gates/incident-log.md)).
- Research-first: every IT task names its domain
  authoritative source + sourced checklist before coding
  ([docs/gates/research-first.md](docs/gates/research-first.md)).
- Selection before dispatch: named failure mode or no skill;
  record in the brief; implement first, then use.
- Closure: handoff + skill verdict + measurement row + board
  update in one update, or the task is not done.
- Checkpoints every 15 min, silence threshold 20 min,
  watchdog + escalation ladder; progress is read from the
  board, not asked.
- No artefact = no pass. Repeated mistake → CI check in the
  same task. Instruction budget caps (H1/H2/catalog/status)
  enforced in CI; growth forces a trade, not a cap raise.

## Repo map

```text
docs/
  workflow.md        Steps, selection, closure, checkpoint, authority
  principles.md      One-page principles
  tooling.md         Ponytail + graphify baseline, budget caps
  catalog.md         Pullable skills (22 entries + candidates)
  status.md          Now / decisions waiting / snapshot / pointers
  measurement.md     One row per task, pilot baseline
  pain-points.md     Pain register (15 entries)
  trust-ladder.md    L1/L2/L3, promotion/demotion
  ci.md              Hosted CI: jobs, pins, ruleset
  roles/             ba, architect, qa, reviewer cards
  gates/             preflight, hard-gate, incident-log,
                     project-harness, lanes, research-first,
                     ci, verification, pr-walkthrough, shared-context
  decisions/         ADR-0001..0013, append-only
  skills/            7 core skills only, mirrored to the VM
  correction-rules/  Registry (CR-001 watchdog, CR-002 research-first,
                     CR-003 hard-gate, CR-004 incident-log)
  plans/             Execution plans
  tasks/             Frozen spec, task checkpoints (transient)
templates/           task, handoff, decision-memo, guardrail-template,
                     feature-map, project-harness.json
scripts/             Budget/lane/harness/correction checkers,
                     guardrail skeleton
```

## How to use

1. Ben gives a raw idea; preflight runs and leader assigns
   the lane by highest trigger.
2. Triggered roles settle spec/design; approvals follow
   the lane map above.
3. Leader selects a skill from the catalog (or none),
   records it, dispatches with checkpoint milestones.
4. Implementer codes; deterministic verifier always runs;
   QA/Reviewer prove by artefact when triggered.
5. Release per lane/trust; closure writes handoff, verdict,
   measurement row, and board update together.
