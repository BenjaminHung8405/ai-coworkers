# Status board

What is happening and what needs Ben. Done tasks leave the
board; the measurement log is their record. Leader is the
only writer; workers report in handoffs. Cap 4000 tokens,
enforced in CI.

## Now

| Task | Project | Step | Owner | State | Last activity | Next milestone + expected | Checkpoint | Blocker |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rebuild RB-10 | ai-coworkers | RB-9 merged to main at `a412d80` (same SHA, no squash; tracked count 88); RB-10 T9 gate definition next, T9 itself is Ben's next real task | Coordinator + Coder/QA subagents | running | 2026-12-12 16:38 +07 | RB-10 T9 gate definition by 2026-12-12 18:00 +07; branch `discovery/rebuild` deleted only after watchdog fetch-ref switch to `main` | `docs/tasks/rebuild-plan-checkpoint.md` | none |

## Decisions waiting on Ben

| Decision | Options | Recommendation | Asked | Blocking |
| --- | --- | --- | --- | --- |
| F1 thumbnail fallback (render): decided 2026-12-12, remove fallback + fail loudly. Caveat: this understanding was stated to Ben for correction if wrong; if Ben corrects it, that correction is a superseding decision, not a silent edit. Execution is a separate render task after the rebuild, brief carries this caveat. | Dispatch as next real task / later | Good first real-task candidate; Ben's call when | 2026-12-12 | Nothing in rebuild |
| npm/pnpm (aeroponics): decided 2026-12-12, choose what the aeroponics UI side uses; regenerate lockfile, frozen install in CI. Execution is a separate aeroponics task, outside the rebuild. | Dispatch after rebuild / defer with recorded risk (`npm install` in CI, lockfile out of sync) | Dispatch after rebuild | 2026-12-12 | Nothing in rebuild |
| Smart-irrigation `ci/github-actions` tip commit `52b121b` not on main | Merge the one docs commit / drop it | Merge; it records the CI run | 2026-12-12 | Nothing |
| Stale-branch housekeeping (ai-coworkers): `ci-negative-demo` `387d209` (upstream gone), `docs/pyr-2-2-closeout` `67cdf5b`, `docs/pyr-2-3-status` `a0a96cb`, `skills/rust-anything` `8cb5e51` (design distilled into catalog) | Delete all / keep named ones | Delete; git history + catalog hold the content | 2026-12-12 | Nothing; deletion is Ben's call, no rebuild step deletes branches |

## Measurement snapshot

No measured tasks yet under the rebuilt harness; counting
starts at the first task after merge. Pilot baseline:
9 tasks, 0 reverts, 0 escaped defects. Artefact completeness
%, first-pass acceptance %, escaped defects: pending first
10-task review. Catalog: 21 full entries + candidates/parked,
5574/6000 tokens. Core skills: 7. Pain register: 15 entries,
0 untriaged. Watchdog: CR-001 landed at RB-5; Muse scheduled job
ai-coworkers-watchdog polling every 5 min since 2026-12-12
16:02 +07, demo (f) PASS (seeded 102-min silence alerted,
row marked stale).

## Pointers

- Workflow + closure/checkpoint/authority rules:
  [workflow.md](workflow.md); principles:
  [principles.md](principles.md); tooling + budget:
  [tooling.md](tooling.md)
- Catalog: [catalog.md](catalog.md); measurement:
  [measurement.md](measurement.md); pains:
  [pain-points.md](pain-points.md); trust ladder:
  [trust-ladder.md](trust-ladder.md)
- Roles: [roles/](roles/); templates:
  [../templates/](../templates/); gates: [gates/](gates/);
  decisions: [decisions/](decisions/); CI: [ci.md](ci.md)
