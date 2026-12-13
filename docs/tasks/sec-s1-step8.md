# Task SEC-S1-STEP8 — record Ben-present session + step 8 tests

- ID: `SEC-S1-STEP8` | Project: ai-coworkers (Mac security)
  | Role: Leader (record + tests), then independent QA
  | Trust level: L3 repo docs
- Goal (1 sentence): Record Ben-present steps 2-7a
  faithfully, install leader-VM gitleaks, run plan
  section 10 adversarial tests on a scratch slice
  through the exact dispatch wrapper, then pause
  blocked on pilot (step 9) if reboot check passes.
- Input: `docs/plans/sec-s1-sandbox.md` sections 5, 8-11;
  Ben verbatim decisions: 2026-12-13 09:28 +07
  "Phê duyệt S1, thi hành"; 11:10 "continue" = all
  recommendations D1, D2, D4-D12; 11:39 "gộp luôn"
  (merge steps 3-6 + 7a into one Ben-present session);
  ~12:13 "A" (narrow DNS exception, D7a amendment);
  Ben ran main pf reload himself 12:21; Mac rebooted
  ~12:29 (leader-observed uptime 1 min at 12:30).
- Output: this brief with execution log + test table,
  checkpoint update, status Now row, ADR-0014 decision
  answers + D7a amendment, measurement row.
- Acceptance: [ ] steps 2-7a recorded with evidence and
  honest failures; [ ] gitleaks on leader VM verified;
  [ ] every section 10 line PASS or explicitly
  KNOWN-OPEN, verbatim evidence; [ ] positive controls
  incl. executing-gate run under D7a; [ ] QA verdict;
  [ ] local gates green; [ ] stop before pilot.

## Selection record

- Task class + failure mode to prevent: security
  boundary proof; failure mode = claiming a boundary
  that does not hold (false PASS) or recording Ben
  decisions inaccurately.
- Skill: none (leader decision). Catalog pin: n/a.
  Why: plan section 10 is already an exact adversarial
  checklist with fail-closed criteria; a skill body
  adds no check the plan lacks.
- Rejected alternatives + why: catalog
  `security-audit` — not vetted, audits code not the
  macOS account boundary. `adr-writing` — ADR-0014
  exists; this phase records answers into it, step 10
  close-out accepts it. `statechart` — no state-machine
  design question; boundary is empirical, tested live.
- Token cost vs 8000 soft cap: 0/8000. Lands in
  project at: n/a (no skill pulled).
- Brief style: prescriptive (security, exact
  boundaries) | Load est.: H1 1757 + brief ~650.

## Reuse lookup

- Graph read: n/a (docs + live boundary tests)
- Searches: plan sections 5, 8-11; measurement schema;
  prior brief `sec-s1-exec.md`
- Existing utilities found: dispatch wrapper shape
  (plan section 5), CR-001 watchdog, CI 4 jobs.
  Decision: reuse as-is, no new tool.

## Scope

- Allowed scope: this brief, checkpoint, status,
  ADR-0014 answers, measurement row; leader VM
  gitleaks install; scratch tree + canaries under
  sandbox home `~/work/sec-s1-step8/`; canary files in
  Ben home / Shared / tmp planted and removed by
  leader; sandbox rc/shim plants for shim test,
  removed after.
- DO NOT TOUCH (mandatory, never blank): NO reboot by
  leader, NO pilot step 9, NO S2-S4, no vm06, fuel
  off-limits, untracked `docs/handoffs/` untouched,
  no real project tree used for canaries, no secret
  enters sandbox, Ben pasteboard/log canaries only if
  plantable without Ben (else record not-planted).
- Contracts / data changes (or "none"): none
- Dependencies: pilot step 9 after step 8 + reboot
  persistence verified; blocks S1 steps 9-10
- Risks + rollback: a FAIL stops execution, boundary
  fixed and full plan re-run before pilot (plan
  section 10 fail-closed rule); scratch/canaries
  deleted at closure; pf/sshd/account unchanged here.

## Checkpoint

- Record path: `docs/tasks/sec-s1-exec.checkpoint.md`
- Milestones (relative expected times):
  - M1 +10m: branch, brief/checkpoint/Now row pushed
  - M2 +25m: steps 2-7a record + ADR answers committed
  - M3 +70m: step 8 tests run, table complete
  - M4 +90m: QA verdict, gates, merge, pause blocked

## Budget

Dispatches: leader + 1 QA | Fix rounds: leader/QA
decide | Wall time: ~90 min | Over: stop, report.

## Red-Before-Green (mandatory)

Before: steps 2-7a executed live with Ben but not yet
recorded in repo; step 8 unproven; VM gitleaks absent.
Green = record + test table below, QA verdict.

## Definition of ready (or waiver + reason)

- [x] Goal/scope/files/contracts/data; selection + reuse done
- [x] Testable steps; criteria + related work named
- [x] Milestones + path; budget; DO NOT TOUCH

## Execution log

(appended during execution)
