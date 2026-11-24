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
- Add `\"test\": \"node --test\"` to `package.json`.
- Out of scope: Prettier, CI, `upload.mjs`.
- Acceptance: `node --check` and `npm test` pass; characterization table identical before/after; sanitized text from a fixed sample sheet byte-identical before/after; compare intermediate sanitized strings and HTML, **not** the JPEG hash (Playwright/JPEG encoding is not byte-deterministic).
- **Status — DONE 2026-11-24 (verified independently):** `sanitizeForTikTok()` extracted to `lib/sanitize-tiktok.mjs`; 13/13 tests pass; byte-identical 12/12 cases vs the original. Uncommitted on branch `task1-sanitize-extract`. NOT merged.

### Task 2 — Blocking local gate + golden-master smoke test

- Local bare git repo on the Mac (e.g. `~/git-remotes/techdailyvn-render.git`) as origin, with a pre-receive/pre-push hook rejecting a push unless `npm run verify` exits 0.
- Golden-master smoke test `test/render.smoke.test.mjs` (`node:test`): fixed JSON fixture (1 standard slide + 1 edge-case slide with Vietnamese, emoji, long text), render to `/tmp/`, assert exit 0, JPEG exists, sharp metadata width 1080, height 1920, format `jpeg`, size >10 KB.
- `npm run verify` = `node --check render.mjs && node --check upload.mjs && node --test`.
- Acceptance: a push with an intentional syntax error or wrong dimensions (e.g. 1080×1080) is blocked with a non-zero exit; `npm run verify` on unmodified `main` passes in under 10 seconds without touching real Google Sheets or TikTok APIs; attach terminal output + JPEG sizes as verification artefacts.
- **Status — DONE 2026-11-24 (verified independently):** bare remote `~/git-remotes/techdailyvn-render.git` added as origin; pre-push hook (`scripts/pre-push.sh`, installed at `.git/hooks/pre-push`) runs `npm run verify`; golden-master smoke test `test/render.smoke.test.mjs` renders cover + 2 cards at 1080x1920 (17/17 tests pass: 13 sanitize + 4 smoke); `npm run verify` 3.6s wall. Gate proved by 2 negative demos re-run by the orchestrator: syntax-error push blocked (exit 1), wrong-height verify failed (exit 1). Uncommitted on branch `task2-local-gate`. NOT merged.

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
