# Status board

Shared status board. Every agent can read what other agents did, without reading chat.

Update it whenever a task changes state. A task is not done until this board is updated.

## Projects in progress

| Project | Phase | Owner (role) | Updated |
|---------|-----------|------------------------|----------|
| techdailyvn-render (pilot) | Step 4 — measure on real work (pilot paused) | Orchestrator (Muse) | 2026-11-25 |
| fuel-mobile-app | Code — F1+UX MERGED into dev (8603402), F2/F3 blocked | Orchestrator (Muse) | 2026-11-25 |

## Tasks

| ID | Task | Role | Status | PR/branch | Artefact | Updated |
|----|------|------|------------|-----------|----------|----------|
| pilot-task-1 | Extract sanitizeForTikTok + characterization tests | Coder (OpenCode, Zen deepseek-v4.1-flash-free) | done | main `844ff05` | verify 13/13, byte-identical 12/12 | 2026-11-24 |
| pilot-task-2 | Bare remote + pre-push hook + golden-master smoke test 1080x1920 | Coder (OpenCode, Zen deepseek-v4.1-flash-free) | done | main `1482704` | verify 17/17, 2 negative demos | 2026-11-24 |
| pilot-task-3 | lib/validate-input.mjs schema validation | Coder (OpenCode, Zen deepseek-v4.1-flash-free) | done | main `cd431a5` | verify 34/34, 2 negative demos | 2026-11-24 |
| pilot-task-4 | Validator nits (whitespace-only strings, calendar dates) | Coder (OpenCode, Zen) then orchestrator finished the tests after two 429s | done | main `fa35335` | verify 38/38, 1 negative demo | 2026-11-24 |
| pilot-task-5 | fast-check property tests for sanitizeForTikTok | Coder (Muse subagent) | done | main `e7fb04d` | verify 44/44, mutation demo | 2026-11-24 |
| pilot-task-6 | fast-check property tests for validateInput | Coder (Muse subagent) | done | main `0467423` | verify 52/52, mutation demo | 2026-11-25 |
| pilot-task-7 | Extract parseUploadArgs + upload guard tests | Coder (Muse subagent) | done | main `94ca5df` | verify 66/66, mutation demo | 2026-11-25 |
| pilot-task-8 | Extract slide-html layer + golden tests | Coder (Muse subagent) | done | main `6f09b38` | verify 73/73, mutation demo | 2026-11-25 |
| pilot-task-9 | Extract render parseArgs + unit tests | Coder (Muse subagent) | done | main `a7ec3d5` | verify 85/85, mutation demo | 2026-11-25 |
| fuel-f1 | B1: tenant KTC-KG loads zero stores (investigate + fix) | Coder (Muse subagent) | done | MERGED into dev `8603402` (fast-forward, branches deleted) | 3/3 new tests, 16/16 home tests, analyze 0 errors (verified independently + live: KTC-KG lists stores, TC-04 redirect passed); re-verified on dev after merge | 2026-11-25 |
| fuel-ux | UX proposals (user-approved 2026-11-25): clear store search + scroll to top on tenant pick | Orchestrator (Muse, direct) | done | MERGED into dev `8603402` (fast-forward, branches deleted) | 2/2 new UX tests (red first), 18/18 home tests, analyze 0 errors; verified live; re-verified on dev after merge | 2026-11-25 |
| fuel-f2 | B2: expiry rendering in store list (web parity) | Coder (Muse subagent) | blocked | — | worker result removed by safety review 2026-11-25, no branch/code landed; not re-dispatched | 2026-11-25 |
| fuel-f3 | B5+B4+B6: redirect hardening (listener guard, /extend-usage exemption, snackbar) | Coder (Muse subagent) | blocked | — | worker result removed by safety review 2026-11-25, no branch/code landed; not re-dispatched | 2026-11-25 |
| fuel-qa | QA: profile build + live phone test TC-01–TC-08 | Orchestrator (Muse) | done (partial) | profile build 8603402 | TC-01–TC-04 passed live with F1+UX (TC-04 redirect to /extend-usage, B6 snackbar observed); TC-05–TC-08 need F2/F3 | 2026-11-25 |

## Decisions waiting on the user

| Decision | Asked on | Status |
|------------|----------|------------|
| L3 pure-move carve-out: does ADR-0005's ≤50-line "small maintenance" rule need a carve-out for pure behaviour-preserving moves? (Task 1 moved ~105 lines.) | 2026-11-24 | decided 2026-11-25 — ADR-0010: pure-move carve-out adopted (byte-identical proof required; denylist still applies) |
| Step 3 gap: the 4 named skills (srs-writing, adr-writing, code-review-checklist, tdd-test-writing) do not exist as files — do role cards + brief discipline suffice, or must the 4 skills be written? | 2026-11-25 | decided 2026-11-25 — 4 skills written as files (`docs/skills/*/SKILL.md`, mirrored to `~/workspace/custom-skills/`) |

## Recent bugs / reverts

| Date | Task/PR | Bug | Rule produced (correction→rule) |
|------|---------|-----|-------------------------------|
| 2026-11-25 | Task 7/8 pushes | Pre-push hook failed: the hook calls `npm`, but non-interactive SSH has no Homebrew PATH, so pushes were rejected as "verify failed" | `scripts/pre-push.sh` exports /opt/homebrew/bin when npm is missing (techdailyvn-render commit `77378f6`); hooks must not assume the caller's PATH |
| — | — | Reverts: none across 9 pilot tasks. Escaped defects: none. | — |

## Inverted pyramid initiative

| Item | Detail |
|------|--------|
| Plan | `docs/plans/inverted-pyramid.md` — overall plan to complete the inverted pyramid (5 layers per `docs/principles.md` §1; the reel tells it in 4, mapped in the plan §2). Plan only, no implementation yet. |
| Status | Plan phase — awaiting user approval (workflow step 4, plan approval #2) before any implementation |
| Phases | 0 plan → 1 finish Layer 4 prose gaps → 2 hosted CI (critical path; pays the ADR-0003 CI-first debt) → 3 Layer 1 guardrails on the fuel pilot → 4 Layer 3 runtime verification, systematic → 5 Layer 5 trust ladder, operational → 6 templating for new projects |
| Decisions waiting | D1 CI hosts/runners (GitHub Actions vs GitLab shared/Mac runner) · D2 projects beyond fuel · D3 verification token-share cap or measure-only · D4 ADR-0007 vs statechart adoption (opt-in confirmed?) · D5 fuel comment-language conflict · D6 instruction-budget scope D cap or trigger · D7 QA video artefact storage · D8 orchestrator verification sampling — see plan §8 |
| Updated | 2026-11-26 |
