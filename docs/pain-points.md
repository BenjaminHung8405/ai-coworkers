# Pain register

One entry per pain point: date raised, source, example,
design answer or `unaddressed`, metric, status (open /
answered / not-addressed by decision). Seeded 2026-12-12
with all 15 points from the rebuild spec; entries are never
deleted. The leader records a new pain in the session Ben
raises it or a measurement review surfaces it; triage at
every 10-task review (design answer, explicit not-addressed
decision, or merge). The 10-task review cannot close with an
untriaged entry older than that window; the status snapshot
shows the open count.

| # | Pain (raised 2026-12-12, source Ben unless noted) | Example | Design answer | Metric | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | Reliability: measured by what, guaranteed by which gate | "Agent said done" was the metric | Deterministic CI, artefact rule, independent Reviewer, negative demos, correction→rule; claim rates, not properties | Artefact %, first-pass CI, fix/review rounds, reverts, escaped defects | answered |
| 2 | Token cost: measured and controlled how | Cost rows all `n/a` | H1/H2 caps, mirror 37→10, one skill/job + 8000 soft cap, load estimate per brief | Load estimate, dispatches, wall time per task | answered |
| 3 | Technical debt: recorded, repaid, done definition | Deferred work invisible | Project debt ledger with triggers; definition-of-done checklist in handoff | Ledger entries past trigger; silent deferrals at review | answered |
| 4 | Context across agents/sessions; drift | Board 30 KB, stale rows | One source per fact, closure rule, board cap, mirror hash manifest, stale-reference grep | Stale rows; grep hits at merge | answered |
| 5 | Duplication / AI slop | Agents rewrite existing functions | Mandatory reuse-lookup record; Reviewer spot-check; boundary checkers; garden rule | Duplicate findings/10 tasks; repeat classes = 0 | answered |
| 6 | Plan detail: how detailed, approved by whom | Surface plans, shallow related work | Definition-of-ready checklist; Architect/BA own it, leader verifies, Ben #1/#2 big work | Bounce-backs; fix rounds from missing context | answered |
| 7 | False "done" | Bare completion claims | Structured evidence report; leader verifies independently; closure gate | Claims rejected at verification; unverified to Ben = 0 | answered |
| 8 | Context loss between sessions | Re-asking, redoing | Durable files, resume protocol, checkpoint commits, handover summary | Redo and re-ask incidents | answered |
| 9 | Decision drift | Paraphrased decisions mutate | ADR/memo per decision, briefs cite IDs, supersede never edit | Drift incidents/10 tasks | answered |
| 10 | Agent self-expands scope | Passengers in diffs | Allowed scope + DO NOT TOUCH in brief; Reviewer compares file list | Out-of-scope findings; correct escalations | answered |
| 11 | No progress visibility | 2026-12-12: coordinator silent 1h42m during the rebuild Discovery; found only because Ben asked → CR-001 | 15-min heartbeat, 20-min silence threshold, 5-min watchdog, check→nudge→takeover ladder, Now row | Silence incidents, detection latency, Ben-asked count = 0 | answered |
| 12 | Many fix rounds cost more than right once | Cheap first attempts, 4 rounds | Ready-check, selection record, Red-Before-Green, two-strike, rounds costed | Fix rounds/task; first-pass acceptance | answered |
| 13 | Inconsistent quality | Variance by author/day | Same workflow/templates/gates/checklists per task class | First-pass + rounds variance per class | answered |
| 14 | Ben must be the gatekeeper | Every small decision interrupts Ben | Authority matrix; batched decisions table with defaults; trust ladder earns scope | Ben approvals/task, small → 0; interruptions | answered |
| 15 | Information/data security with AI | Whole-repo exposure to refactor slop | Tiered context D0–D3, redaction/secret-scan gates, least-privilege execution, characterization tests per slice; per-step Ben approval | Out-of-scope touched = 0; secrets in context/diff = 0 | answered |
