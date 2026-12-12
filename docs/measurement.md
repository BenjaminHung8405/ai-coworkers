# Measurement log

One row per task, filled at closure, no row optional
(workflow closure rule). The leader reviews every 10 tasks
(triggers below) and records the outcomes on the status
board. Trust-ladder counters start at the first
measured task. A field that cannot be filled from workflow
outputs leaves the schema at the first review; estimates are
never recorded as data.

Pilot baseline (extracted before the old cost log's removal):
9 pilot tasks, 0 reverts, 0 escaped defects. Tokens were not
reported in the pilot; that gap is why instruction-load
estimate + dispatch count are recorded instead.

## T9 gate — row #1 (RB-10; plan section 11)

The task is Ben's next real task, whatever class (spec
section 10 Q13) — never a staged demo. Row #1 is that task's
row, with gate evidence linked from it. All items required:

1. Brief carried: task class, selection record (skill or
   "none" + why + rejected alternatives + token cost vs the
   8000 soft cap), checkpoint milestones with expected
   times and checkpoint path, allowed scope, DO NOT TOUCH,
   reuse-lookup record if code is written, decision ids
   cited.
2. Checkpoint maintained: heartbeat at most 15 min during
   long steps, milestone updates, watchdog running (last-run
   time recorded), silence/escalation fields filled from
   watchdog/checkpoint data — `none` only if the watchdog
   ran and found no breach.
3. If a skill was pulled: vetting on first pull if
   candidate, implemented into the project (artefact named),
   verdict in handoff, catalog Usage line updated.
4. Artefact attached (diff/test output/link) and
   independently verified by the leader before Ben saw a
   completion claim.
5. Row #1 complete: first-pass CI, fix rounds, review
   verdict, wall time, dispatches, tokens or `unavailable`,
   session-drop, silence fields, escaped-defect
   `pending-14d` + revisit date. Any field `n/a` without a
   sanctioned reason (tokens `unavailable` is sanctioned;
   silence fields are not) means the task is not closed.
6. Status board updated in the same closure: Now row
   removed, snapshot numbers present, decisions table
   current.
7. Ben reviews the row. Ben's review, not agent assertion,
   closes RB-10; only then are the rebuild checkpoint and
   execution log retired and mirror-quarantine deletion
   proposed to Ben (plan sections 9.5-9.6).

Failure handling: a gate item that cannot be satisfied
because the harness lacks something is a rebuild finding —
recorded in the pain register, fixed as a normal task under
the new harness, T9 re-run on the next real task. It is not
a reason to stage an easier task.

## 10-task review triggers

First review at row 10, then every 10 measured tasks:

- Artefact completeness %, first-pass acceptance %, escaped
  defects recorded on the status board.
- Caps reviewed with data; caps change only at this review
  ([tooling.md](tooling.md)).
- Catalog lifecycle by entry name: promote-after-3
  positive-verdict pulls to core candidacy (or explicitly
  not, with reason); delete entries never pulled after 20
  measured tasks ([catalog.md](catalog.md)).
- `vn-law-check` re-argued if unused after 20 measured
  tasks (catalog source index).
- Pain-register triage; the review cannot close with an
  untriaged entry older than the window
  ([pain-points.md](pain-points.md)).
- Stuck-detection numbers (heartbeat 15, poll 5, silence
  threshold 20, nudge +10, takeover 30) recalibrated
  against false alarms and detection latencies in the rows.
- Factory C: counting starts at the first docs/design task
  dispatched after the rebuild merge; direction-first vs
  prescriptive briefs in that class compared on first-pass
  acceptance + fix rounds (brief-style field); adopt/drop
  decided at the review where direction-first n reaches 10.
  No staged tasks to balance the sample; if docs/design
  tasks are too rare to reach 10, report that at the first
  review and Ben picks a second class or extends the window
  (plan section 9.8).

## Row schema

| Field | Notes |
| --- | --- |
| Task id, project, role(s), date | Join key; orchestrator-implemented tasks mark the role |
| Brief style | Prescriptive / direction-first (Factory C comparison) |
| Skill selected (or none) + verdict | Helped/neutral/hurt + evidence; catalog promotion/deletion input |
| Artefact attached? (link) | Artefact completeness % per 10-task window |
| First-pass CI green? Fix rounds | Gate quality, review bottleneck |
| Review verdict + rounds | Same |
| Escaped defect within 14 days? | Closed as `pending-14d` + revisit date (merge + 14d); leader checks overdue `pending-14d` rows at every task start and closure and amends to `none`/description with date by the revisit date; promotion blocked while overdue |
| Wall time, dispatch count | Cost proxy that exists |
| Instruction-load estimate | H2 + selected skill bodies + brief, chars/4, computed pre-dispatch |
| Tokens | Only if the platform reports them; else `unavailable`, never estimated |
| Session-drop / lost result? | AXME trigger sample |
| Max silence, escalations, detection latency | Longest checkpoint gap; watchdog last-run time and escalations by ladder step; breach-to-alert minutes; `none` only if watchdog ran clean |
| Ben approvals / interruptions | Split irreversible vs small; outside-table interruptions counted |
| Data tier (D0–D3) | Highest tier in the task's context packet |
| Security: out-of-scope files touched; secrets in context/diff | Both target 0; any hit is an incident, recorded with cause |

## Rows

| Date | Task | Project | Role | Brief | Skill + verdict | Artefact | 1st CI / fix rounds | Review | Escaped 14d | Wall / dispatches | Load est. | Tokens | Drop | Silence/esc/latency | Ben appr. | Tier | Sec. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-12-12 | CAT-001 muse4ai catalog candidate (T9 row #1; gate evidence: checkpoint `docs/tasks/cat-001-muse4ai.checkpoint.md`, QA PASS, leader-verified diff) | ai-coworkers | Leader + Coder + QA | direction-first | none pulled (no failure mode named; rejected writing-skills + core) — verdict n/a, nothing to judge | yes: commits deed981, d92a0bc, diff 3 files +49/-1, catalog 5574 to 5907/6000 | local replication 4/4 green first pass (budget, lint 50 files 0 errors, gitleaks 172 commits, CR-001 schema); live CI parent-verified post-merge / 0 fix rounds | QA PASS, 1 round; leader diff + gates re-run | pending-14d, revisit 2026-12-26 | ~10 min (17:00-17:10 +07) / 2 dispatches | ~2400 (H1 1757 + brief ~650, chars/4) | unavailable | none | max gap ~3 min; watchdog last run 2026-12-12 17:02:56 +07, polling 5 min, no breach; escalations none; latency n/a (no breach) | 1 decision (Ben: record catalog entry, reference-only); 0 interruptions | D0 | out-of-scope 0; secrets 0 |
