# Task

- ID: TASK-CI-SELFHOSTED | Project: ai-coworkers + aeroponics-project | Role: leader/coordinator | Trust: standard
- Lane: standard | Triggers: CI infra, quota exhausted
- Roles+why: leader executes (infra), QA = real self-hosted runs | Approvals: Ben chốt 2026-12-18 12:40 self-hosted runner | Merge: standing
- Goal: CI runs on Mac self-hosted runners, quota/budget untouched, required check names unchanged (ci / checks+firmware).
- Acceptance: [ ] runner online per repo [ ] one real green run per repo [ ] fork-PR guard

## Preflight

structure: worktrees from origin/main (ai bb1f384, aero 111f16d); dirty main checkouts untouched. charter/SRS/ADR: docs/ci.md both repos. ponytail+graphify: N/A infra config, no code. superpowers: N/A. skills: none core. harness: hard gate this brief.

## Research-first (Architect)

- Trigger: Y. Sources: GitHub Docs self-hosted runners (config.sh/svc.sh, labels, security: never public/fork), actions/runner v2.339.1 osx-arm64.
- Checklist: private repo only; distinct label per repo; runner user = museagent uid 502 (S1 sandbox, pf denies loopback/LAN, internet open); job if-guard head repo == repository; persistent runner (ephemeral needs re-register per job + supervisor, rejected for quota bridge; risk: state persists between jobs, mitigated sandbox user + checkout clean); no sudo/Ben step (nohup run.sh; reboot = manual restart, recorded risk).

## Selection

- Skill/none (core/mirror only): none. Rejected: LaunchDaemon (needs Ben sudo), ephemeral (supervisor complexity), runner as Ben (S1 conflict).
- UI/design catalog check: N/A no UI.

## Scope

- Allowed: .github/workflows/ci.yml runs-on+guard, docs/ci.md, this brief, runner install under museagent home.
- DO NOT TOUCH: rulesets, budget, required check names, production/deploy/flash, fuel.
- Risks+rollback: macOS action incompatibility (gitleaks/markdownlint) -> host CLI fallback; rollback = revert runs-on to ubuntu-latest (CI blocked until quota reset 2027-01-01).

## Ready

- [x] Lane/roles/approvals; goal/scope/contracts
- [x] Preflight/selection/reuse/research-first; steps/budget
- [x] Hard gate: Step 0+brief
