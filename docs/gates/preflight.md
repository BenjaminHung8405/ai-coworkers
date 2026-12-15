# Gate — Workspace preflight

Every spec-writing task needs a preflight report or a valid
citation, before Discovery/BA (workflow Step 0). Citation is
valid only when project directory and scope are unchanged and
the report is ≤30 days old; anything else — new project,
unclear state, new scope, moved directory, no report on
record — re-runs the changed items. No report/citation = no
spec writing. Origin: 2026-12-15,
KLTN Phase 0 opened with ponytail/graphify unset, nested repos
undecided, charter/SRS/ADR unchecked — nobody caught it until
Ben asked. This gate is that catch, moved before the spec.

## Checklist

Report each item PASS / SETUP (done now) / SKIP + reason.
Missing item: set it up now if within standing authority;
structural change (moving repos, redefining the official
project directory, deleting) needs Ben's approval first.

1. **Structure.** Directory layout and nested repos mapped;
   the official project directory for this work named in one
   line. Project charter/SRS/ADRs live in the project repo,
   never in ai-coworkers.
2. **Charter / SRS / ADR.** Existence checked. Missing charter
   or SRS is Step 0/BA output, not a blocker — record as
   SKIP with the step that creates it. Existing ADRs read before design.
3. **Ponytail + graphify** (ADR-0008 baseline, every project):
   ponytail discipline named in the brief; graphify
   `graphify-out/GRAPH_REPORT.md` present and fresh,
   `.graphifyignore` committed, `graphify-out/` git-ignored
   ([tooling.md](../tooling.md) Tier 2). Missing graph →
   generate before broad work, not after.
4. **Superpowers.** No pack install exists in this harness:
   six superpowers-derived skills are catalog entries
   (`systematic-debugging`, `brainstorming`, `writing-plans`,
   `receiving-code-review`, `using-git-worktrees`,
   `writing-skills`, obra/superpowers @ `22f0b46`), the rest
   rejected with reasons in [catalog.md](../catalog.md).
   Check = the six entries present in catalog.md (evidence:
   entry names); no fetch ahead of need. Installing the pack
   is SKIP by ADR-0013 (lean harness, no banking).
5. **Skills for this task class.** Role core skill present
   (`vn-law-check`/`statechart` are core-but-conditional,
   `muse_mac_work` leader load — none is universal setup).
   Note catalog entries whose "Use when" may match; actual
   selection stays at workflow Step 5 on a named failure
   mode. Candidates/parked/rejected are never setup.
6. **Dirty state.** `git status` read; unrelated in-progress
   work listed as DO NOT TOUCH in the brief. Never stash,
   clean, or commit someone else's unfinished work to make
   the tree look tidy.

## Output

Short report in the task document's Preflight block: one
line per item, status + evidence path/command. Example:
`graphify: SETUP — GRAPH_REPORT.md generated, .graphifyignore committed`.
BA card blocks SRS without it; Reviewer acceptance re-checks
it as the last net. Cost: leader-read only when triggered,
outside H1/H2 caps — recorded here, not hidden by them.
