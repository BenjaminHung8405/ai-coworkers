# Pilots

## Pilot selection criteria

- Small.
- No hardware.
- No impact on real users.
- CI can run and be measured.

## First pilot rule

The first pilot is **one small maintenance task on an existing project** (following the trust ladder, L1 → L2), **not a new feature**.

Reason: the trust ladder starts at read-only, then branch/PR, and only then auto-merge. A small maintenance task is the safest way to measure the 4-role loop before handing over a new feature.

## Pilot — CHOSEN 2026-11-24: techdailyvn-render

- **Project:** techdailyvn-render — local Playwright + system Chrome renderer on the Mac.
- **Path:** `/Users/benjaminhung8405/Code/techdailyvn-render/` — renders 1080×1920 JPEGs (`render.mjs` / `upload.mjs`).
- **Verified 2026-11-24:** git repo, NO remote, NO CI (no `.github/workflows`), NO test files/script (only `npm run check` = `node --check`); latest commit 6c83acb news 2026-11-24. Deps: playwright + sharp, dev prettier.
- **Step 1 CI gate must be built for it first.** The pilot task is a small maintenance task, not a new feature.

## Pilot task order — DECIDED 2026-11-24

See [ADR-0006](../docs/decisions/ADR-0006-pilot-task-order.md). Gemini chose gate-first, Claude chose extract-first; the adopted order follows Claude's argument that a gate with no tests gates nothing.

### Task 1 — Extract sanitizeForTikTok() with characterization tests

- Record current behaviour on a fixed input table **before** touching code (edge cases: empty string, `null`, `undefined`, emoji, Vietnamese text in NFC precomposed and NFD decomposed forms).
- Move `sanitizeForTikTok()` to `lib/sanitize-tiktok.mjs`; `render.mjs` imports it.
- Add `"test": "node --test"` to `package.json`.
- Out of scope: Prettier, CI, `upload.mjs`.
- Acceptance: `node --check` and `npm test` pass; characterization table identical before/after; sanitized text from a fixed sample sheet byte-identical before/after; compare intermediate sanitized strings and HTML, **not** the JPEG hash (Playwright/JPEG encoding is not byte-deterministic).
- **Status — DONE 2026-11-24 (verified independently):** `sanitizeForTikTok()` extracted to `lib/sanitize-tiktok.mjs`; 13/13 tests pass; byte-identical 12/12 cases vs the original. MERGED into `main` 2026-11-24 (commit `844ff05`).

### Task 2 — Blocking local gate + golden-master smoke test

- Local bare git repo on the Mac (e.g. `~/git-remotes/techdailyvn-render.git`) as origin, with a pre-receive/pre-push hook rejecting a push unless `npm run verify` exits 0.
- Golden-master smoke test `test/render.smoke.test.mjs` (`node:test`): fixed JSON fixture (1 standard slide + 1 edge-case slide with Vietnamese, emoji, long text), render to `/tmp/`, assert exit 0, JPEG exists, sharp metadata width 1080, height 1920, format `jpeg`, size >10 KB.
- `npm run verify` = `node --check render.mjs && node --check upload.mjs && node --test`.
- Acceptance: a push with an intentional syntax error or wrong dimensions (e.g. 1080×1080) is blocked with a non-zero exit; `npm run verify` on unmodified `main` passes in under 10 seconds without touching real Google Sheets or TikTok APIs; attach terminal output + JPEG sizes as verification artefacts.
- **Status — DONE 2026-11-24 (verified independently):** bare remote `~/git-remotes/techdailyvn-render.git` added as origin; pre-push hook (`scripts/pre-push.sh`, installed at `.git/hooks/pre-push`) runs `npm run verify`; golden-master smoke test `test/render.smoke.test.mjs` renders cover + 2 cards at 1080x1920 (17/17 tests pass: 13 sanitize + 4 smoke); `npm run verify` 3.6s wall. Gate proved by 2 negative demos re-run by the orchestrator: syntax-error push blocked (exit 1), wrong-height verify failed (exit 1). MERGED into `main` 2026-11-24 (commit `1482704`).

### Task 3 — Schema validation for input JSON (fail loudly before render)

- Validate the input JSON against a schema in `lib/validate-input.mjs`: a pure `validateInput(data)` returning error strings (empty array = valid).
- `render.mjs` wraps `JSON.parse` in try/catch (`Invalid JSON in <path>`) and replaces the old `{date, caption, articles[]}` shape check with the validator, before any sanitize, render, or network work.
- Tests in `test/validate-input.test.mjs` (17 new: 16 unit cases + 1 spawn test on malformed JSON).
- Acceptance: `npm run verify` green; invalid JSON and missing-`image` inputs fail loudly (exit 1, field named, no output written); valid inputs render unchanged.
- **Status — DONE 2026-11-24 (verified independently):** 34/34 tests pass (17 new), `npm run verify` 4.0s wall; both negative demos re-run by the orchestrator (malformed JSON + missing image → exit 1, no output dir). MERGED into `main` 2026-11-24 (commit `cd431a5`; fast-forward from `1482704`; main pushed to the bare remote; task3 branch deleted; `npm run verify` 34/34 on main). Graph updated after the merge: 90 nodes, 126 edges, built from `cd431a5`.
- Orchestrator fix: `node --check lib/validate-input.mjs` added to the `verify` script — the worker had left it out.
- Open nits: whitespace-only strings pass as non-empty; date is format-checked only, no calendar validation.

### Task 4 — Validator nits: whitespace-only strings + calendar date

- Follow-up to Task 3, closing its two open nits. Whitespace-only strings are now empty (`v.trim().length > 0`, check-only, never mutates the value) for `title`/`image`/`link`/`time` and for `stt` when it is a string.
- `date` is now calendar-validated (days-in-month table + leap rule, no `Date()` rollover; error `date: must be a valid calendar date (YYYY-MM-DD)`).
- Tests extended in `test/validate-input.test.mjs` (4 new test blocks: whitespace-only fields invalid, `"  Apple  "` title still valid, impossible dates `2031-13-45`/`2031-02-30`/`2031-02-29`/`2031-04-31` invalid, leap day `2032-02-29` valid).
- Acceptance: `npm run verify` green, `2031-02-30` fails loudly (exit 1, `date` named, no output written).
- **Status — DONE 2026-11-24 (verified independently):** 38/38 tests pass (4 new), `npm run verify` 3.9s wall; negative demo re-run by the orchestrator (date `2031-02-30` → exit 1, no output dir). MERGED into `main` 2026-11-24 (commit `fa35335`; fast-forward from `cd431a5`; main pushed to the bare remote; task4 branch deleted; `npm run verify` 38/38 on main). Graph note: 93 nodes, 131 edges, built from `fa35335`.
- How it finished: the worker did the lib edits, then hit the Zen free limit TWICE (`deepseek-v4.1-flash-free` + `mimo-v2.6-flash-free`, both HTTP 429 FreeUsageLimitError — account/pool-wide, not per-model); per the dispatch skill the orchestrator finished the tests itself after two failed attempts instead of a third dispatch.

### Task 5 — Property-based tests with fast-check for sanitizeForTikTok

- ADR-0007 verification item #1: targeted property-based testing with fast-check, only for pure, high-fan-in functions. 6 properties in `test/sanitize-tiktok.property.test.mjs` (100 runs each): idempotence; no banned word survives as a whole word; no weapon emoji survives; clean input is only whitespace-normalised; output grows by at most one char per obfuscated word; determinism.
- `fast-check 4.11.0` added as a devDependency (the only new dependency allowed here).
- Acceptance: `npm run verify` green; mutation demo (deliberately wrong property 4) must fail with a counterexample, then pass again after revert — proving the suite is not vacuous.
- **Status — DONE 2026-11-24 (verified independently):** 44/44 tests pass (6 new property tests), `npm run verify` 5.0s wall; mutation demo re-run by the orchestrator (wrong property 4 → fail, counterexample `[" "]`; reverted → 6/6 green). MERGED into `main` 2026-11-24 (commit `e7fb04d`; fast-forward from `fa35335`; main pushed to the bare remote; task5 branch deleted; `npm run verify` 44/44 on main). Graph note: 109 nodes, 154 edges, built from `e7fb04d`.
- How it finished: first task under the Muse-only flow (ADR-0009) — the worker was a Muse subagent. The worker STOPPED at a real failure in the orchestrator's brief: property 5 as written ("output never longer than input") is false — dot insertion ADDS one character per obfuscated word (`bomb` → `b.omb`). The worker did not weaken the property; the orchestrator restated it as "output grows by at most one char per obfuscated word" (option 1 of 3 — changing the function would break Task 1's byte-identical characterization; dropping the property would lose a real bound) and finished the task itself.

### Task 6 — Property-based tests with fast-check for validateInput

- ADR-0007 verification item #1 continued: property-based tests for the other pure function, `validateInput()`. 7 properties in `test/validate-input.property.test.mjs` (100 runs each) + 1 plain test that the smoke fixture itself is valid: valid inputs pass; a missing required field is named; whitespace-only values are invalid; impossible dates are invalid / leap day is valid (incl. the 1900 century case); no mutation; determinism; error paths are well-formed (incl. the `input` non-object case, confirmed from the lib).
- No new dependency (fast-check 4.11.0 already present from Task 5). Generators reuse the smoke-fixture shape; valid dates are generated from a days-in-month table + leap rule, while the impossible/leap cases are fixed literals (so the date properties are not circular with the lib's own table).
- Acceptance: `npm run verify` green; mutation demo (deliberately wrong property 3) must fail with a counterexample, then pass again after revert — proving the suite is not vacuous.
- **Status — DONE 2026-11-25 (verified independently):** 52/52 tests pass (8 new: 7 properties + 1 fixture-validity test), `npm run verify` 4.3s wall (orchestrator's own run 3.5s); mutation demo re-run by the orchestrator (wrong property 3 → fail, counterexample `stt` replaced by a single space `" "`; reverted → 8/8 green). MERGED into `main` 2026-11-25 (commit `0467423`; fast-forward from `77378f6`; main pushed to the bare remote; task6 branch deleted; `npm run verify` 52/52 on main). Graph note: 130 nodes, 185 edges, built from `0467423`.
- How it finished: second Muse-only task (Muse subagent). No false property in the brief this time — all 7 properties held as written, nothing needed restating.

### Task 7 — Extract upload parseArgs + guard tests for upload.mjs

- `upload.mjs` (82 lines) was the only source file with NO tests, and it guards the most dangerous operation in the pilot: `rclone sync` to Drive, which DELETES remote files not present locally.
- Step 1: `parseArgs()` extracted verbatim to `lib/parse-upload-args.mjs` (pure `parseUploadArgs(argv)`); `upload.mjs` imports it. `node --check lib/parse-upload-args.mjs` added to the `verify` script. Unit tests in `test/parse-upload-args.test.mjs` (9 tests) record current behaviour, quirks included: `--date hello` passes through unvalidated, `--date` takes the next arg even if it looks like a flag, last date wins, no args → today in Asia/Ho_Chi_Minh.
- Step 2: spawn-only guard tests in `test/upload-guards.test.mjs` (5 tests, never imports `upload.mjs`): missing source dir → exit 1, stub never called; no `.jpg` → exit 1 "would wipe Drive", stub never called; 2 `.jpg` + caption → exit 0, stub log exactly `version`, `lsd gdrive:`, one `sync <sourceDir> gdrive:techdailyvn/latest --progress`; `.jpg` without caption → exit 0 + warning; stub `rclone version` fails → exit 1 "rclone not found", sync never called. All spawns use a sanitized PATH (stub dir + system dirs only — real rclone unreachable) and fake date `2030-01-01`; every case asserts the stub-log state. One formatting deviation from the brief, not a weakening: the shell strips the quotes from the sync command, so the logged line is unquoted — asserted in unquoted form with exact line equality.
- Acceptance: `npm run verify` green; mutation demo (broken wipe guard) must fail, then pass again after revert.
- **Status — DONE 2026-11-25 (verified independently):** 66/66 tests pass (14 new: 9 parseArgs + 5 guards), `npm run verify` 4.1s wall (orchestrator's own run 3.4s); mutation demo re-run by the orchestrator (guard broken → case 2 fails, exit 0 instead of 1; reverted → 5/5 green). MERGED into `main` 2026-11-25 (commit `94ca5df`; fast-forward from `0467423`; main pushed to the bare remote; task7 branch deleted; `npm run verify` 66/66 on main). Graph note: 143 nodes, 211 edges, built from `94ca5df`.
- How it finished: third Muse-only task (Muse subagent). No false assertion in the brief. The worker caught and fixed its own test bug (macOS `/var` → `/private/var` symlink resolved with `realpath` in test setup; no production code involved).

### Task 8 — Extract the pure HTML layer (escHtml / cardHtml / coverHtml) + golden tests

- After Tasks 1, 3, 5, 6, 7 the largest remaining pure, untested surface in `render.mjs` was the HTML layer: `decodeEntities` + `escHtml` (pure consts) and `cardHtml` / `coverHtml` (~130 lines of template). `main()` calls them; after the move it imports them from the new lib.
- Step 1: golden outputs recorded BEFORE any code change — harness sliced the HTML layer out of `render.mjs` by source markers and evaluated it in a `vm` context (`render.mjs` itself never imported; top-level consts reached via an appended `globalThis.__html` export line). Golden fixture `test/fixtures/slide-html-expected.json` (card 2,448 bytes, cover 900 bytes).
- Step 2: `lib/slide-html.mjs` exporting all four, moved VERBATIM (only `export` keywords added, comments kept). `render.mjs` imports `{ cardHtml, coverHtml }` and deletes both local blocks (148 lines out, 1 import in — nothing else changed). `node --check lib/slide-html.mjs` added to the `verify` script. Tests in `test/slide-html.test.mjs` (7 tests): 2 golden byte-identical comparisons; `escHtml` table (11 cases incl. `"` stays `"` — quotes NOT escaped — `&quot;` decodes to `"` and stays); `decodeEntities` table (13 cases incl. `&#x4e2d;` decodes to a CJK char); card structure; null thumbnail renders the grey-box div, no `alt="thumbnail"`; cover structure.
- Acceptance: `npm run verify` green; mutation demo (changed header text) must fail, then pass again after revert.
- **Status — DONE 2026-11-25 (verified independently):** 73/73 tests pass (7 new), `npm run verify` 4.2s wall (orchestrator run 3.9s); mutation demo re-run by the orchestrator (header text changed to `Điểm Tin` — 2 tests fail, 5 pass; reverted byte-identical via `cmp` — 7/7 green, verify 73/73). Extraction checked function-by-function against `main` — all four byte-identical modulo `export`. MERGED into `main` 2026-11-25 (commit `6f09b38`; fast-forward from `94ca5df`; main pushed to the bare remote; task8 branch deleted; `npm run verify` 73/73 on main). Graph note: 148 nodes, 227 edges, built from `6f09b38`.
- How it finished: fourth Muse-only task (Muse subagent). No false assertion in the brief — all 7 tests passed on the first run; no test bug this time (unlike Task 7 and its `/var` symlink fix).

### Task 9 — Extract render.mjs parseArgs + unit tests

- The CLI pair started in Task 7 (`parseUploadArgs`) is now complete: `render.mjs` `parseArgs()` extracted verbatim to `lib/parse-render-args.mjs` as pure `parseRenderArgs(argv)` (only `process.argv.slice(2)` became the `argv` parameter). `render.mjs` imports it; the call site is `parseRenderArgs(process.argv.slice(2))`. `node --check lib/parse-render-args.mjs` added to the `verify` script.
- Tests in `test/parse-render-args.test.mjs` (12 tests, never imports `render.mjs`): no-args defaults to today in Asia/Ho_Chi_Minh + `input: null`; `--date`; `--input`; bare date; `--date` + `--input` together; quirks recorded, not fixed — `--date hello` passes through unvalidated, `--date --foo` takes the flag-looking value, `--date`/`--input` with no following value ignored, bare `hello` ignored, last date wins, unknown flags ignored.
- Acceptance: `npm run verify` green; mutation demo (bare-date regex broken) must fail the bare-date tests, then pass again after revert.
- **Status — DONE 2026-11-25 (verified independently):** 85/85 tests pass (12 new), `npm run verify` ~4s wall (orchestrator run 3.9s); mutation demo re-run by the orchestrator (bare-date regex dashes changed to escaped slashes — 2 tests fail, 10 pass; restored byte-identical via `cmp` — 12/12 green, verify 85/85). Extraction checked function-by-function against `main` — body identical modulo the parameter rename. MERGED into `main` 2026-11-25 (commit `a7ec3d5`; fast-forward from `6f09b38`; main pushed to the bare remote; task9 branch deleted; `npm run verify` 85/85 on main). Graph note: 151 nodes, 234 edges, 11 communities, built from `a7ec3d5`.
- How it finished: fifth Muse-only task (Muse subagent). No false assertion in the brief — all 12 tests passed on the first run. The worker discarded its own first mutation attempt (unescaped slashes = a syntax error, caught by `node --check`, not a behaviour demo) and re-ran it correctly with escaped slashes.

**Hosted CI is deferred** until a separate decision to create a private remote. Before pushing anywhere, check `render.mjs` and config contain no credentials or sensitive Sheet IDs.

## Candidates not chosen

| Candidate | Notes | Status |
|----------|---------|------------|
| New small project from scratch | Safest, tests the full 4-role loop on 1 small feature, no legacy risk | Not chosen |
| fuel-mobile-app | Real Flutter project, valuable if it works, higher risk | Not chosen |

The user chose the pilot. Do not choose a different pilot on behalf of the user.

## Not pilot material

- **Aeroponics:** hardware, running in production.
- **Mushroom:** hardware, currently faulty, backend/device not stable.

## After the pilot

Measure and record in [docs/cost-log.md](../docs/cost-log.md): tokens, gate pass rate, review rounds, reverts. Only then decide the next pilot and whether to add a role at Step 4.
