# HK-001 checkpoint — quarantine + stale-branch housekeeping

## Brief

Execute Ben's two approved housekeeping proposals. Ben
decided 2026-12-12 17:53 +07, verbatim: "làm cả 2".
(1) Delete the VM mirror quarantine
`~/workspace/custom-skills-quarantine-2026-12-12/`
(27 dirs + QUARANTINE-README.md, ~50 MB) after verifying
contents; confirm live mirror `~/workspace/custom-skills/`
still exactly 10 dirs and check-mirror exit 0.
(2) Delete stale branches `ci-negative-demo`,
`docs/pyr-2-2-closeout`, `docs/pyr-2-3-status` (local;
remote where present). KEEP `skills/rust-anything`
local + remote per Ben's "chưa khoan". Record before/after
branch lists. Update `docs/status.md` decision rows.
Scope: quarantine dir, those 3 branches, status board,
this checkpoint, measurement row at leader closure.
DO NOT TOUCH: live mirror contents, `skills/rust-anything`,
untracked FIX-MQTT handoffs, catalog/repo content otherwise,
S1-S4, vm06, fuel.

Leader ready-check (small task, workflow step 4):
pending-14d check at task start — CAT-001 revisit
2026-12-26, not overdue. Pre-deletion verification done by
leader 2026-12-12 17:54 +07: quarantine exactly 27 dirs +
README, 50M; mirror exactly the 10 expected dirs;
branches local ci-negative-demo, docs/pyr-2-2-closeout,
docs/pyr-2-3-status, main (checked out),
skills/rust-anything; remote heads only main `d1f01c1` and
skills/rust-anything `8cb5e51`; working tree clean except
untracked `docs/handoffs/`.

Measurement judgment (leader): this earns measurement
row #2 — destructive housekeeping under Ben's direct
decision, closure rule requires verdict + row; recording
cost is small and the row is the audit trail for two
irreversible deletions.

## Selection record

- Task class: housekeeping (destructive, docs/status).
- Failure mode: deleting the wrong target (live mirror,
  wrong branch). Prevention is the before/after listing
  checklist, cheaper than any skill (workflow step 5).
- Skill selected: NONE.
- Rejected: catalog skills (none addresses verified
  deletion); core skills (no SRS/ADR/review/test artefact).
- Cost: 0 vs 8000 soft cap.
- Decision ids: Ben 2026-12-12 17:53 "làm cả 2";
  skills/rust-anything held per Ben "chưa khoan".

## Now

| Field | Value |
| --- | --- |
| Task id | HK-001 |
| Owner | Coder (subagent) |
| State | running |
| Current step | Coder deletions done; local CI replication, then commit + push branch |
| Done | Quarantine deleted (27 dirs + README, 50M); mirror still 10 dirs, check-mirror exit 0; 3 stale local branches deleted, no remote copies; skills/rust-anything kept at 8cb5e51; 2 status decision rows removed |
| Last activity | 2026-12-12 17:56 +07 |
| Next milestone | Leader QA verification, expected 2026-12-12 18:26 +07 |
| Checkpoint pointer | `docs/tasks/hk-001-housekeeping.checkpoint.md` |
| Blocker | None |
| Artefact | Branch `task/hk-001-housekeeping`; status + checkpoint commit (this commit) |
