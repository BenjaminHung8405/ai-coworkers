# Measurement log

One row per task, filled at closure, no row optional
(workflow closure rule). The leader reviews every 10 tasks
and records artefact completeness %, first-pass acceptance %,
and escaped defects on the status board, plus catalog actions
(promote/delete). Trust-ladder counters start at the first
measured task. A field that cannot be filled from workflow
outputs leaves the schema at the first review; estimates are
never recorded as data.

Pilot baseline (extracted before the old cost log's removal):
9 pilot tasks, 0 reverts, 0 escaped defects. Tokens were not
reported in the pilot; that gap is why instruction-load
estimate + dispatch count are recorded instead.

## Row schema

| Field | Notes |
| --- | --- |
| Task id, project, role(s), date | Join key; orchestrator-implemented tasks mark the role |
| Brief style | Prescriptive / direction-first (Factory C comparison) |
| Skill selected (or none) + verdict | Helped/neutral/hurt + evidence; catalog promotion/deletion input |
| Artefact attached? (link) | Artefact completeness % per 10-task window |
| First-pass CI green? Fix rounds | Gate quality, review bottleneck |
| Review verdict + rounds | Same |
| Escaped defect within 14 days? | Closed as `pending-14d` + revisit date (merge + 14d); leader amends to `none`/description with date; promotion blocked while overdue |
| Wall time, dispatch count | Cost proxy that exists |
| Instruction-load estimate | H2 + selected skill bodies + brief, chars/4, computed pre-dispatch |
| Tokens | Only if the platform reports them; else `unavailable`, never estimated |
| Session-drop / lost result? | AXME trigger sample |
| Max silence, escalations, detection latency | Longest checkpoint gap; watchdog escalations by ladder step; breach-to-alert minutes; `none` only if watchdog ran clean |
| Ben approvals / interruptions | Split irreversible vs small; outside-table interruptions counted |
| Data tier (D0–D3) | Highest tier in the task's context packet |
| Security: out-of-scope files touched; secrets in context/diff | Both target 0; any hit is an incident, recorded with cause |

## Rows

| Date | Task | Project | Role | Brief | Skill + verdict | Artefact | 1st CI / fix rounds | Review | Escaped 14d | Wall / dispatches | Load est. | Tokens | Drop | Silence/esc/latency | Ben appr. | Tier | Sec. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
