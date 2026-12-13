# Task SEC-S1-DESIGN — S1 sandbox design + plan (no execution)

- ID: `SEC-S1-DESIGN` | Project: ai-coworkers (Mac security)
  | Role: Leader + Architect + QA | Trust level: L3 repo docs
- Goal (1 sentence): Design + execution plan for security
  step S1 (separate agent user/sandbox on the Mac) that Ben
  can approve decision-by-decision before anything changes.
- Input: frozen spec `docs/tasks/discovery-rebuild.md`
  section 4.9 (pain 15) + section 10 Q12; Ben approval
  2026-12-13 09:28 +07 verbatim "Phê duyệt S1, thi hành"
  (approve S1, execute) after scope presentation. S2-S4 NOT
  approved.
- Output: `docs/plans/sec-s1-sandbox.md` (design + plan +
  adversarial test plan + decision list for Ben);
  `docs/decisions/ADR-0014-agent-sandbox-account.md`
  (Status: Proposed, pending Ben decisions).
- Acceptance: [ ] design covers threat slice, account,
  isolation options honestly, dispatch, slice provisioning,
  secrets, egress stance, rollback, adversarial tests with
  pass/fail; [ ] execution plan ordered, each step
  reversible + verified; [ ] QA independent adversarial
  review PASS; [ ] CI green exact SHA; [ ] decision list
  for Ben, nothing decided silently.

## Selection record

- Task class + failure mode to prevent: security design;
  failure mode = false fail-closed claim (boundary that
  looks closed but a sandbox process can walk around it),
  and breaking Ben's main account / SSH / newsBot flow.
- Skill: `adr-writing` (core, already in repo) for the
  Architect job. Catalog pin: n/a (core). Why: ADR-0014
  with rejected alternatives is the decision artefact Ben
  approves against.
- Rejected alternatives + why: catalog `security-audit`
  (cloudflare @ c1c8a8c) — built for code/API audit, body
  ~5.5k tokens + 260 KB companions, license unrecorded
  (verify at pull); the deterministic adversarial checklist
  already exists in spec section 4.9 and the leader brief,
  cheaper than pulling. `interrogate` — adversarial review
  shape is already assigned to independent QA with the
  spec's fail-closed tests; a second arena adds cost, not
  evidence. QA job: none pulled, same reasoning.
- Token cost vs 8000 soft cap: core skill body ~620 tokens
  (H2 architect already counts it); no catalog pull, 0
  extra. Lands in project at: already
  `docs/skills/adr-writing/SKILL.md`.
- Brief style: prescriptive (security, exact boundaries)
  | Load est.: ~3400 (H2 architect 3206 + brief ~200)

## Reuse lookup

- Graph read: n/a (docs task, no code written)
- Searches: spec section 4.9/Q12, catalog security entries,
  prior checkpoints CAT-001/HK-001 for record shape
- Existing utilities found: CR-001 watchdog, CI 4 jobs,
  check-mirror; Decision: reuse process as-is, no new tool

## Scope

- Allowed scope (files/areas): `docs/plans/sec-s1-sandbox.md`,
  `docs/decisions/ADR-0014-*.md`, this brief, checkpoint,
  `docs/status.md` Now/decisions rows, measurement row at
  closure. Read-only Mac state checks (users, perms, ACLs).
- DO NOT TOUCH (mandatory, never blank): no user creation,
  no permission/ACL change, no sshd config, no Keychain,
  no `~/.ssh`, no S2-S4, no vm06, fuel off-limits, untracked
  `docs/handoffs/` FIX-MQTT files, newsBot/doan_cnw services.
- Contracts / data changes (or "none"): none
- Dependencies: blocked by Ben decision list (execution
  phase only); blocks S1 execution
- Risks + rollback: design-only phase, rollback = revert
  docs commits; execution rollback designed in the plan

## Current-state evidence (leader, read-only, 2026-12-13)

- macOS 27.2.1, FileVault On, SIP enabled. One human user:
  `benjaminhung8405` uid 501, admin group member.
- Home `/Users/benjaminhung8405` is `drwxr-x---`
  benjaminhung8405:staff — **staff group has r-x**, and
  `~/Code` is `drwxr-xr-x`. A default new standard user
  (staff) could traverse home and read every project unless
  the design closes this. `~/.ssh` is `drwx------`;
  `~/Library` is `drwx------` (Keychain/browser behind it);
  `login.keychain-db` itself is `-rw-r--r--` (encrypted,
  but copyable if traversal ever opens). `~/.config` and
  `~/.gitconfig` are world/group readable.
- OrbStack sockets live under `~/.orbstack/run/` inside a
  `drwx------` dir. `/Users/Shared` is `drwxrwxrwt`.
  `/private/tmp` is `drwxrwxrwt`. Homebrew `/opt/homebrew`
  group admin, bin `drwxrwxr-x`.
- SSH: leader connects as benjaminhung8405 over Tailscale;
  no AllowUsers/DenyUsers lines in sshd_config. Node
  v26.10.0 via `/opt/homebrew/bin` (not on non-interactive
  PATH). LaunchAgents include doan_cnw, n8n-related and
  browser updaters under Ben's account — must not break.

## Checkpoint

- Record path: `docs/tasks/sec-s1-design.checkpoint.md`
- Milestones (relative expected times):
  - M1 +10m: brief/checkpoint/Now row committed + pushed
  - M2 +45m: Architect design + plan + ADR draft pushed
  - M3 +75m: QA adversarial verdict
  - M4 +90m: leader verification, merge, decision list out

## Budget

Dispatches: 2 (Architect, QA) | Fix rounds: 1 |
Wall time: ~90 min | Over → stop, report.

## Red-Before-Green (mandatory)

Failing command + exact failure, before code: n/a, design
phase; the adversarial tests in the plan are the red tests
for the execution phase (each must fail-closed there).

## Definition of ready (or waiver + reason)

- [x] Goal/scope/files/contracts/data; selection + reuse done
- [x] Testable steps; criteria + related work named
- [x] Milestones + path; budget; DO NOT TOUCH

## Measurement (fill at closure)

Skill verdict: adr-writing helped (ADR-0014 alternatives);
QA none, checklist sufficed | Artefact: plan + ADR-0014 +
QA report | First-pass CI: local 4/4, live parent post-merge
| Fix rounds: 2 | Review: QA PASS minors / 3 rounds |
Wall ~25 min / 6 dispatches | Tokens: unavailable |
Session-drop: none | Max silence ~10 min, escalations none
| Row written: [x] measurement row #3
