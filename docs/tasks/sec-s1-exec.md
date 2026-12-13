# Task SEC-S1-EXEC — S1 sandbox execution, phase 1 (steps 0-1)

- ID: `SEC-S1-EXEC` | Project: ai-coworkers (Mac security)
  | Role: Leader + Coder, then QA | Trust level: L3 repo docs
- Goal (1 sentence): Execute plan steps 0-1 only (record +
  clean shared surfaces, tighten Ben home + Code to 700,
  verify Ben services), then pause at Ben-present step 2.
- Input: `docs/plans/sec-s1-sandbox.md` sections 9-11;
  `docs/tasks/sec-s1-design.md` (design phase record);
  Ben approval 2026-12-13 09:28 +07 verbatim
  "Phê duyệt S1, thi hành" (approve S1, execute); Ben
  2026-12-13 11:10 +07 verbatim "continue" = accepts ALL
  recommendations D1, D2, D4-D12 in plan section 11:
  D1 username `museagent`; D2 direct SSH, dedicated key,
  `restrict,from=` VM Tailscale address; D4 slice-only
  default; D5 home + Code 700; D6 dogfood ai-coworkers
  in sandbox; D7a pf deny yes; D7b defer sandbox-exec
  (labelled KNOWN-OPEN); D8 random password entered
  hidden by Ben, account hidden from login window;
  D9 leader pushes, sandbox cannot; D10 standing
  account; D11 disk floor 10 GiB procedural gate;
  D12 no secrets in sandbox.
- Output: this brief with execution log (step 0/1
  evidence), checkpoint, status Now row; Mac state:
  cleaned `/private/tmp` + `/Users/Shared/SC Info`,
  home + Code 700. No account, sshd, or pf change.
- Acceptance: [ ] step 0 record complete (perms/ACLs,
  dscl, config hashes + backups, authorized_keys parent,
  gitleaks presence, LaunchAgents, listeners, pf state,
  disk, service health, tmp/Shared inventory);
  [ ] tmp/Shared cleanup verified, sockets excepted;
  [ ] home + Code 700 verified; [ ] new Ben SSH session,
  doan_cnw, n8n, OrbStack mounts, MySQL, adb, newsBot
  render dry check verified or honestly recorded;
  [ ] local gates green; [ ] stop before step 2.

## Selection record

- Task class + failure mode to prevent: macOS account
  boundary execution, phase 1; failure mode = wrong-
  target permission change or breaking Ben services
  (SSH, doan_cnw, n8n, OrbStack mounts, MySQL, adb,
  newsBot render).
- Skill: none (leader decision). Catalog pin: n/a.
  Why: prevented cheaper by the plan verify + rollback
  checklist (plan section 9 steps 0-1: record first,
  named service checks, `chmod 750 ~` / `755 ~/Code`
  rollback) than by any skill body.
- Rejected alternatives + why: catalog `security-audit`
  — not vetted; vet-on-first-pull would slow execution
  and it audits code, not the macOS account boundary.
  `adr-writing` — ADR-0014 already written; acceptance
  happens at plan step 10 close-out, not phase 1.
- Token cost vs 8000 soft cap: 0/8000. Lands in project
  at: n/a (no skill pulled).
- Brief style: prescriptive (security, exact boundaries)
  | Load est.: H2 coder n/a; brief chars/4 recorded at
  closure in measurement row (leader).

## Reuse lookup

- Graph read: n/a (docs + Mac permission change, no code)
- Searches: plan sections 9-11, measurement schema,
  `templates/task.md`, prior brief `sec-s1-design.md`
- Existing utilities found: CR-001 watchdog schema, CI
  4 jobs (budget, markdownlint, gitleaks, CR-001);
  Decision: reuse process as-is, no new tool.

## Scope

- Allowed scope (files/areas): this brief, checkpoint
  `docs/tasks/sec-s1-exec.checkpoint.md`, `docs/status.md`
  Now row + S1 decisions row; Mac: chmod Ben-owned
  top-level `/private/tmp` entries (sockets excepted),
  `chmod 700 "/Users/Shared/SC Info"`, `chmod 700 ~`,
  `chmod 700 ~/Code`, backup copies of sshd/pf config
  under `~/.local/state/sec-s1/` (700, Mac-only).
- DO NOT TOUCH (mandatory, never blank): NO sudo, NO
  user creation, NO sshd/pf changes (step 2+ are
  Ben-present hard stops); no S2-S4; no vm06; fuel
  off-limits; untracked `docs/handoffs/` do not
  touch/stage; no file deletion in tmp/Shared; do not
  restart any service; do not run newsBot daily
  pipeline/publish.
- Contracts / data changes (or "none"): none
- Dependencies: blocked by Ben present for step 2 after
  steps 0-1; blocks S1 steps 2-10
- Risks + rollback: anything running as another user
  reading Ben home breaks at 700 — step 0 record +
  named checks are the proof; rollback
  `chmod 750 ~`, `chmod 755 ~/Code`, stop, report.

## Checkpoint

- Record path: `docs/tasks/sec-s1-exec.checkpoint.md`
- Milestones (relative expected times):
  - M1 +10m: branch, brief/checkpoint/Now row pushed
  - M2 +30m: step 0 record + tmp/Shared cleanup verified
  - M3 +50m: step 1 chmod 700 + service checks verified
  - M4 +60m: gates green, pushed, pause at step 2

## Budget

Dispatches: 1 (Coder phase 1) | Fix rounds: leader/QA
decide | Wall time: ~60 min | Over: stop, report.

## Red-Before-Green (mandatory)

Failing state before phase 1 (leader-verified
2026-12-13 11:11 +07): home `drwxr-x---+` staff r-x,
Code 755, 218 Ben-owned top-level `/private/tmp`
entries with world-readable artefacts, `/Users/Shared/SC Info`
world-writable. Green = step 0/1 evidence below.

## Definition of ready (or waiver + reason)

- [x] Goal/scope/files/contracts/data; selection + reuse done
- [x] Testable steps; criteria + related work named
- [x] Milestones + path; budget; DO NOT TOUCH

## Execution log

Pending step 0/1 evidence (Coder phase 1, in progress).

## Measurement (fill at closure)

Skill verdict: | Artefact link: | First-pass CI: |
Fix rounds: | Review verdict/rounds: |
Wall time/dispatches: | Tokens: | Session-drop: |
Max silence/escalations: | Row written: [ ]
