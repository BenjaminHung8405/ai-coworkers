# Cost log

Cost log per task. A solo founder does not have unlimited tokens like a team at an AI lab — measure first, then decide.

Fill in after every task. If the budget was exceeded, record why.

| Date | Task ID | Role | Tokens (estimated / actual) | Fix rounds | Time | Gate passed? | Revert? | Notes |
|------|---------|------|-----------------------------|----------|-----------|------------|---------|---------|
| 2026-11-24 | pilot-task-1-attempt-1 | Coder (OpenCode, OmniRoute auto/smart) | n/a (call failed) | 0 | ~4 min | No (dispatch failed) | No | All OmniRoute fallbacks failed: OpenRouter 402 out of credits; Qwen 401 beta closed; Groq 413 TPM 8k; Groq Qwen 404. Branch created, no code changed. $0. |
| 2026-11-24 | pilot-task-1-attempt-2 | Coder (OpenCode, Zen deepseek-v4.1-flash-free) | n/a (not reported by opencode run) | 0 | ~2 min | Yes (verified independently) | No | lib/sanitize-tiktok.mjs verbatim copy + export; render.mjs +1/-105; 13/13 tests pass; byte-identical 12/12 cases. Free model, no key. $0. |
| 2026-11-24 | jev-trial-task-1 | Jev (jev-1.13-free, System One) | n/a | 0 | 2 attempts | N/A (no verdict) | No | Keyless request reached Jev validation (HTTP 400 asking for criteria), but upstream unavailable (HTTP 422) on both attempts. Free pool flaky. $0. |
| 2026-11-24 | pilot-task-2 | Coder (OpenCode, Zen deepseek-v4.1-flash-free) | n/a (not reported by opencode run) | 0 | ~4 min | Yes (verified independently) | No | Bare remote ~/git-remotes/techdailyvn-render.git as origin; pre-push hook runs `npm run verify`; golden-master smoke test 1080x1920; 17/17 tests pass (13 sanitize + 4 smoke); verify 3.6s wall; gate proved by 2 negative demos (syntax-error push blocked, wrong-height verify failed). Free model, no key. $0. |
| 2026-11-24 | pilot-task-3 | Coder (OpenCode, Zen deepseek-v4.1-flash-free) | n/a (not reported by opencode run) | 0 | ~2 min | Yes (verified independently) | No | lib/validate-input.mjs schema validation; render.mjs fails loudly on invalid JSON / missing image before any sanitize, render, or network; 34/34 tests pass (17 new); verify 4.0s wall; 2 negative demos re-run (malformed JSON + missing image → exit 1, no output dir). Free model, no key. $0. |
| 2026-11-24 | pilot-task-4 | Coder (OpenCode, Zen deepseek-v4.1-flash-free) for the lib edits, then 429 on two free models, orchestrator finished the tests directly | n/a (not reported by opencode run) | 0 | ~2 min dispatch + orchestrator finish | Yes (verified independently) | No | Validator nits: whitespace-only strings now empty (trim check, no mutation); date calendar-validated (days-in-month + leap rule); 38/38 tests pass (4 new); verify 3.9s wall; 1 negative demo re-run (date 2031-02-30 → exit 1, no output dir). Zen free limit hit twice (deepseek-v4.1-flash-free + mimo-v2.6-flash-free, HTTP 429 FreeUsageLimitError, account/pool-wide). Free models only. $0. Follow-up (ADR-0009, 2026-11-24): the two 429s, on top of the OmniRoute pool failure the same day, ended the OpenCode / OpenCode Zen / OpenRouter / OmniRoute flow entirely — execution is now Muse-only. Jev free route suspended. From Task 5 on, the Coder role label is "Coder (Muse subagent)". |
| 2026-11-24 | pilot-task-5 | Coder (Muse subagent) | n/a | 0 | ~4 min | Yes (verified independently) | No | fast-check 4.11.0 devDependency; 6 property tests for sanitizeForTikTok (100 runs each: idempotence, no banned word/emoji survives, whitespace-only normalisation, growth bound, determinism); 44/44 tests pass; verify 5.0s wall; mutation demo re-run (wrong property 4 → fail, counterexample [" "]; reverted → 6/6). Worker stopped correctly at a false property in the brief ("output never longer than input" — dot insertion adds a char); orchestrator restated it as a growth bound and finished the task. First Muse-only task. $0. |

## Monthly summary (fill in at month end)

| Month | Total tokens | Total tasks | Gate passes | Reverts | Notes |
|-------|------------|-----------|-----------|--------|---------|
| | | | | | |
