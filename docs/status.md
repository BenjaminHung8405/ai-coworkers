# Status board

Shared status board. Every agent can read what other agents did, without reading chat.

Update it whenever a task changes state. A task is not done until this board is updated.

## Projects in progress

| Project | Phase | Owner (role) | Updated |
|---------|-----------|------------------------|----------|
| techdailyvn-render (pilot) | Step 4 — measure on real work (pilot paused) | Orchestrator (Muse) | 2026-11-25 |
| fuel-mobile-app | Tank Phase 1 MERGED (211f164), 1.1.41+70 on Play Production under review; pump stale-offline MERGED into dev (f604570), device check pass (Ben) | Orchestrator (Muse) | 2026-11-30 |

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
| fuel-tank-permission-phase1 | Phase 1: gate tank list + BON CHUA tab behind tanks.read (mobile-only) | Coder (Muse subagent) -> QA -> Reviewer | done | MERGED into main `211f164`, version 1.1.41+70 (`2dd1685`); AAB 1.1.41 submitted to Play Production 2026-11-25 (under Google review) | 21/21 tests (9 new widget tests + mutation demo); device check cases (a)+(b) PASS on phone; Reviewer Approve conditional | 2026-11-25 |
| fuel-pump-stale-offline | Mark stale pump 'Mat ket noi' (>60s, 1 day if status 112) in Home + Monitoring, derived once in shared provider | Coder (Muse subagent) -> QA -> Reviewer | done (merged into dev f604570; device check pass by Ben; approval #3 16:05) | branch `fix/pump-stale-offline` from dev `bb43be0`, commits `ac4459a` + `f604570` | Reviewer: 0 findings; device check pass (Ben); merged | 2026-11-30 |
| initiation-2026-11-29 | Project initiation + AI-assisted defaults (workflow Steps 0/3/5/6-7, reference doc, ADR-0012) | Orchestrator (Muse) | done | merged to main | workflow.md + references/project-initiation-2026.md + decisions/ADR-0012-project-initiation-ai-assisted-defaults.md; budget PASS scope C architect 2477, scope D 4126 | 2026-11-29 |
| PYR-2.2-smart-irrigation | Hosted CI for smart-irrigation (GitHub Actions: budget check + markdown lint + secret scan) | Coder (Muse subagent) | done + merged 2026-11-29 | smart-irrigation main `3e9f957` (merge of branch `ci/github-actions` commit `86942cb`) | budget PASS (scope C max 2452, scope D max 3271), markdownlint 33 files 0 errors; green run #1 + red negative-demo run #2 verified; branch protection ruleset `main-ci-gate` set (commit `4ce7a7b`) | 2026-11-29 |

## Decisions waiting on the user

| Decision | Asked on | Status |
|------------|----------|------------|
| L3 pure-move carve-out: does ADR-0005's ≤50-line "small maintenance" rule need a carve-out for pure behaviour-preserving moves? (Task 1 moved ~105 lines.) | 2026-11-24 | decided 2026-11-25 — ADR-0010: pure-move carve-out adopted (byte-identical proof required; denylist still applies) |
| Step 3 gap: the 4 named skills (srs-writing, adr-writing, code-review-checklist, tdd-test-writing) do not exist as files — do role cards + brief discipline suffice, or must the 4 skills be written? | 2026-11-25 | decided 2026-11-25 — 4 skills written as files (`docs/skills/*/SKILL.md`, mirrored to `~/workspace/custom-skills/`) |

## Recent bugs / reverts

| Date | Task/PR | Bug | Rule produced (correction→rule) |
|------|---------|-----|-------------------------------|
| 2026-11-25 | Task 7/8 pushes | Pre-push hook failed: the hook calls `npm`, but non-interactive SSH has no Homebrew PATH, so pushes were rejected as "verify failed" | `scripts/pre-push.sh` exports /opt/homebrew/bin when npm is missing (techdailyvn-render commit `77378f6`); hooks must not assume the caller's PATH |
| 2026-11-29 | PYR-2.2-smart-irrigation (smart-irrigation repo) | Two agents in one Mac working tree: the parent committed deviation-001 (8ba74a3/89fd567) and switched branches while the CI worker's demo commit was uncommitted — the demo commit landed on ci/github-actions instead of ci-negative-demo, and the remote ci-negative-demo ref was overwritten by the parent's push | Demo commit removed from ci/github-actions by reset to 8ba74a3 (verified clean, reviewer.md padding gone); do not share one working tree / branch namespace between concurrent agents without coordination — check `git status` + current branch before committing, and use distinct branch names per agent |
| — | — | Reverts: none across 9 pilot tasks. Escaped defects: none. | — |

## Inverted pyramid initiative

| Item | Detail |
|------|--------|
| Plan | `docs/plans/inverted-pyramid.md` — overall plan to complete the inverted pyramid (5 layers per `docs/principles.md` §1; the reel tells it in 4, mapped in the plan §2). Phase 1 done 2026-11-26 — PYR-1.1–1.4 all done. |
| Status | Phase 1 done 2026-11-26 — PYR-1.1–1.4 all done; PYR-2.2-smart-irrigation done + merged 2026-11-29; PYR-2.1 done 2026-12-03; PYR-2.2 done 2026-12-03 (PR #1 merged, runs verified, ruleset Active); PYR-2.3 not applied 2026-12-03 (fuel is a company project - Ben: do not touch; CI branches deleted); PYR-2.4 done 2026-12-04 (merged f516c2d, run #5 green on main); PYR-2.5 done 2026-12-04 (mechanism + registry landed, first-rule slot awaiting next repeat; ruleset updated to 4 required checks); PYR-3.3 done 2026-12-08 (mechanism + registry landed, backlog empty, no first rule yet) |
| Phases | 0 plan → 1 finish Layer 4 prose gaps → 2 hosted CI (critical path; pays the ADR-0003 CI-first debt) → 3 Layer 1 guardrails on the fuel pilot → 4 Layer 3 runtime verification, systematic → 5 Layer 5 trust ladder, operational → 6 templating for new projects |
| Decisions waiting | D1–D8 all decided 2026-11-26 — see plan §8 (commits 241c62a D1, 4e9bd75 D2, 30ce047 D3, b131139 D4+D6+D8, 56432f2 D5, 98dca42 D7) |
| Updated | 2026-12-04 |

### Phase 1 — finish Layer 4 prose gaps

| Task | Status | Evidence | Notes |
|------|--------|----------|-------|
| PYR-1.1 | done 2026-11-26 | 16 pstack markdown-only skills adopted, commit `34d3dc3`; sharpen folded into reframe, commits `65a7e36` + `a07b5d7`; all skills in `docs/skills/<name>/` + byte-identical mirrors; vetting-log rows "Adopted 2026-11-26" | Siblings in the same batch (not part of PYR-1.1 proper): Superpowers 6 (`460e5f8`), modern-web-guidance (`4555147`), Taste + Hallmark (`2b40db0`), Astryx as a skill (`bd11c9a`), coverage-gap rows (`775af4c`) |
| PYR-1.2 | done 2026-11-26 | fuel branch `docs/pyr-1-2-english-comments` commit `0b246c5` (merged into dev 0b246c5, pushed 2026-11-26) | D5 applied: new code comments in English; instructions.md §1 + MASTER.md (header + checklist) updated with AGENTS.md §1 in one commit; existing VI comments legacy, left as-is (1,321 `//` lines in lib/, up from 1,214 on 2026-11-25) |
| PYR-1.3 | done 2026-11-26 | Audit list (4 items, zero left) in ADR-0011 appendix; verification.md:35 + :46–51 fixed; plan §4 (4.3, Layer 3) reworded to past tense; ADR-0011 (statechart opt-in path, D4 option C, ADR-0007 stands) written, commit `9a23018` | Stale string lived under hyphenated "state-chart" — why the 26/11 grep for "statechart" missed it |
| PYR-1.4 | done 2026-11-26 | commit `96fc445` | Budget re-measured; scope D cap 5000 recorded in `docs/tooling.md` (D6). Final: scope C BA 2442 / architect 2493 / reviewer 2488 / QA 2470 (PASS, all ≤ 2500); scope D BA 4091 / architect 4142 / reviewer 4137 / QA 4119 (max 4142 < 5000). Reviewer breach fixed by slimming the reviewer card 2518 → 2488 (−118 chars, 7 wording compressions, no requirement removed). |

### Phase 2 — Layer 2, hosted CI (smart-irrigation first)

| Task | Status | Evidence | Notes |
|------|--------|----------|-------|
| PYR-2.1 | done 2026-12-03 | D1 decided 2026-11-26 (plan §8): GitHub Actions for ai-coworkers on GitHub-hosted runners (default); GitLab CI for fuel on instance shared runner #1 (vm25-docker-runner), toggle on; no Mac-hosted runner. Cost/plan note in `docs/ci.md` (private repo, docs-only runs ~10s, Free 2,000 min/mo allowance dwarfs usage; account tier unverified) | Decision recorded with host, runner, and cost/plan notes — acceptance met. |
| PYR-2.2 | done 2026-12-03 | PR #1 merged into main at `b395106` (workflow `a2abf18` + permission fix `6fcf8d3`, 24 files +229/−57). Live runs verified: #1 green (a2abf18, branch), #2 red on budget as designed (387d209, negative demo), #5 green (6fcf8d3, PR #1), #6 green (b395106, main). Ruleset `main-ci-gate` Active (<https://github.com/BenjaminHung8405/ai-coworkers/settings/rules/28644172>). Both branches deleted. | Local gates PASS (budget scope C max 2477 / scope D max 4126; markdownlint 68 files 0 errors; gitleaks 80 commits, no leaks). Run URLs in docs/ci.md. Non-blocking: Node.js 20 deprecation warnings in markdown-lint + secret-scan; gitleaks SARIF artifact (6.62 KB) on run #6. |
| PYR-2.2-smart-irrigation | done + merged 2026-11-29 | smart-irrigation main `3e9f957` (merge of branch `ci/github-actions` commit `86942cb`); green run #1 + red negative-demo run #2 verified; branch protection ruleset `main-ci-gate` set (commit `4ce7a7b`, 3 checks, no PR requirement) | Branch `ci/github-actions` restored 2026-12-03 at `52b121b` (the tip commit, run #9 record, was not on main — the cleanup delete was reverted). Merging that one docs commit to main is a separate decision. PYR-2.3 not applied (company project, Ben 2026-12-03); PYR-2.4 done 2026-12-04 (merged f516c2d, run #5 green on main). |
| PYR-2.3 | not applied 2026-12-03 | Fuel GitLab CI was built on branch `ci/pyr-2-3-gitlab` commit `e13e6a6` (4 jobs, runner docker/linux/vm25, Flutter 3.41.9, coverage threshold 30%) + negative-demo branch `ci-negative-demo-fuel` `0d11e9e`; local verification on Mac: analyze 6 errors / 34 warnings, test 674 passed / 25 failed, coverage 35.4%, profile APK build PASS, gitleaks 0 leaks. **Ben 2026-12-03: fuel is a company project - do NOT apply, do not touch. Both branches deleted from origin; nothing merged into fuel main/dev; live pipeline verification no longer needed.** | Config deleted with the branches (commits `e13e6a6` / `0d11e9e` recoverable from local reflog if ever needed). Pre-existing defects on fuel main (6 errors + 34 warnings + 25 failing tests) recorded here only; fixing them is the team's call, not this plan's. |
| PYR-2.4 | done 2026-12-04 | **Merged 2026-12-04 (Ben approved):** merge commit `f516c2d` on render main (parents 24da57a + f5b8a5a), pushed to GitHub + bare origin. Live runs verified: run #3 (fix `f5b8a5a`, 47102755531) SUCCESS 38s - verify 95/95 incl. smoke; run #4 (demo `611c28d`, 47102825075) FAILURE as designed - 96 tests, 95 pass, 1 fail ONLY on the seeded test. **First CI run on main: run #5 (<https://github.com/BenjaminHung8405/techdailyvn-render/actions/runs/47237123599>) SUCCESS 54s** - verify 50s, secret-scan 51s, "No leaks detected" (1 non-failing Node.js 20 deprecation warning on gitleaks-action). Both branches (`ci/pyr-2-4-render`, `ci-negative-demo-render`) deleted from GitHub and locally; GitHub repo now only main @ `f516c2d`. Earlier runs: #1 (47102199661) red on the 3 smoke subtests (`render.mjs` hardcoded the macOS system Chrome path, absent on `ubuntu-latest`); #2 (47102202337, negative demo) red as designed but with the same smoke failures. Fix `f5b8a5a`: `render.mjs` passes `executablePath` only when the path exists, otherwise falls back to Playwright's bundled Chromium; CI installs it (`npx playwright install chromium --with-deps` after `npm ci`). | Ruleset `main-ci-gate` SET 2026-12-04 (Ben approved, <https://github.com/BenjaminHung8405/techdailyvn-render/settings/rules/28710306>) - Active, target main, required checks `verify` + `secret-scan`, no PR requirement, block force pushes ON, restrict deletions ON, bypass list empty. The repo also has a local pre-push verify gate (`scripts/pre-push.sh`). |
| PYR-2.5 | done 2026-12-04 (Ben accepted: first-rule slot awaiting next repeat) | Merged to main `5c95911` (design `bfec870`, impl `fcda0c5`, comment fix `5c95911`); new `correction-rules` CI job + runner `scripts/check-correction-rules.mjs` + registry `docs/correction-rules/registry.md`; process in workflow.md:55 + reviewer.md:60. Live runs: #28 (5c95911, <https://github.com/BenjaminHung8405/ai-coworkers/actions/runs/47251882024>) SUCCESS 13s, all 4 jobs green; demo #26 (d815177, <https://github.com/BenjaminHung8405/ai-coworkers/actions/runs/47251090464>) FAILURE as designed, correction-rules failed exit 1. No surviving first-rule candidate (§3 of [docs/tasks/pyr-2-5.md](tasks/pyr-2-5.md)); first rule lands with the next repeat. | Ruleset updated 2026-12-04: `correction-rules` added as 4th required check to `main-ci-gate`, verified live by browser (Active, target `main`, 4 checks, no PR requirement, block force pushes + restrict deletions ON, bypass list empty); the job is now a required check, no longer advisory-only. Two earlier sudo codes were rejected because each 'Verify via email' click sends a newer code that invalidates the previous one; the accepted code was entered without resending. MD034 finding: CI markdown-lint lints only changed files (run #23 linted 1 file) — lint-all vs changed-only decision pending. |

### Phase 3 — Layer 1 guardrails

| Task | Status | Evidence | Notes |
|------|--------|----------|-------|
| PYR-3.3 | done 2026-12-08 (partial acceptance — mechanism landed, backlog empty, no first rule yet) | Merged to main `804fda6` (design `9b90d97`, implementation `bdf7fbd`, QA fix `804fda6`); registry extended to an 8-column schema; a lint rule is a correction rule with Kind `lint` (same CR-NNN sequence, same runner, same CI job — zero workflow change, no new job/pins/permissions); Oxlint evaluated and rejected (repo is 262 Markdown files + 2 Node scripts, no package.json, no TS/JS product code; cost of package.json + lockfile + npm ci contradicts the zero-dependency philosophy); CI run #38 green all 4 jobs, 12s (<https://github.com/BenjaminHung8405/ai-coworkers/actions/runs/48085315497>). | Backlog empty as of the 2026-12-08 hunt — no repeated mistake class qualified, so NO rule was landed and no synthetic rule was invented; checker #1 awaits the next repeat. Fuel-free path: PYR-3.3 ran on ai-coworkers itself, not fuel (fuel remains off-limits per Ben 2026-12-03). |
