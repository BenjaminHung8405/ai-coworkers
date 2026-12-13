# SEC-S2-DESIGN brief

- ID: `SEC-S2-DESIGN` | Project: ai-coworkers security
- Role: BA then Architect, QA independent | Trust: L3 docs
- Goal: S2 per-repo agent token design + execution plan,
  decisions to Ben before any credential exists.
- Ben approval verbatim 2026-12-13 13:15 +07:
  "Phê duyệt S2, thi hành".
- Input: `docs/plans/sec-s1-sandbox.md`,
  `docs/decisions/ADR-0014-agent-sandbox-account.md`,
  `docs/sandbox-ops.md`, pain #15 in `docs/pain-points.md`.
- Output: `docs/plans/sec-s2-tokens.md`,
  `docs/decisions/ADR-0015-per-repo-agent-tokens.md`
  (Proposed), QA report `docs/tasks/sec-s2-design.qa.md`.
- Acceptance: [ ] scope/non-goals explicit; [ ] options
  compared (fine-grained PAT, deploy key, GitHub App,
  leader-push status quo); [ ] decision list with
  recommendation each; [ ] execution plan with Ben-present
  markers; [ ] adversarial fail-closed test plan;
  [ ] measurement plan; [ ] QA verdict recorded.

## Selection record

- Task class + failure mode: security design; failure mode
  is overclaiming a credential boundary that does not hold.
- Skill: none. Catalog pin: n/a. Why: no catalog skill
  covers credential design; checker is independent QA.
- Rejected alternatives: srs-writing (spec shape only,
  design risk is technical not requirements shape).
- Token cost vs 8000 soft cap: role cards only.
  Lands in project at: n/a.

## Scope

- Allowed scope: design docs on branch
  `task/sec-s2-design` only.
- DO NOT TOUCH: any credential creation or handling,
  S3/S4, vm06, fuel, untracked `docs/handoffs/`,
  sandbox account/pf/sshd state.
- Contracts / data changes: none. Design proposes a
  successor rule to S1 D9/D12; Ben decides.
- Risks + rollback: design-only; rollback is branch delete.

## Checkpoint

- Record path: `docs/tasks/sec-s2-design.checkpoint.md`
- Milestones: M1 BA spec, M2 Architect plan + ADR,
  M3 QA verdict, M4 merge + CI green exact SHA.

## Budget

Dispatches: 3 roles + fix rounds max 2. Over: stop, report.

## Red-Before-Green (mandatory)

Not applicable: design task, no code. Negative control is
QA adversarial read of every boundary claim.

## Definition of ready

- [x] Goal/scope/files/contracts/data; selection done
- [x] Testable steps; criteria named
- [x] Milestones + path; budget; DO NOT TOUCH
