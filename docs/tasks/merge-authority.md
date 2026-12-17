# MERGE-AUTHORITY — standing ai-coworkers PR merge

- Lane: fast (docs/harness, reversible) | Roles: Leader + QA + Reviewer
- Approvals: Ben confirmed 2026-12-17 17:07 +07: ai-coworkers
  PR merge allowed without asking permission. Reaffirms full
  authority 2026-11-24. Merge: standing.
- Goal: make standing merge authority explicit in harness.
- Preflight: PASS (repo audit from origin/main worktree;
  unrelated branch/handoffs untouched). Research-first:
  N/A+reason (internal governance wording, no technology
  domain). Selection: none pulled (core/mirror only);
  checker = independent QA + budget/CR gates.
- Scope: docs/workflow.md authority matrix, principles
  L3 distinction, lanes/README #3 scoping,
  templates/task.md merge field, status snapshot,
  measurement row #12, this brief. Budget trades:
  wording compression; fast owner/verifier retained
  in lanes gate; checkpoint branch-kept dropped for budget. DO NOT TOUCH:
  docs/handoffs/, other repos, production/release #3,
  trust-ladder L3 criteria (separate scope promotion).
- Rule recorded: ai-coworkers PRs merge without per-PR ask
  iff QA+Reviewer pass, CI green on exact SHA, and
  orchestrator independently verifies. #3 outside
  ai-coworkers (release/production/other repos) unchanged.
- Acceptance: [ ] wording explicit, no lanes/trust conflict;
  [ ] H1/H2 caps + CR schema pass; [ ] QA + Reviewer PASS;
  [ ] orchestrator independently verifies; [ ] measurement
  row #12; [ ] CI green exact SHA.
