# ADR-0006 — Pilot task order for techdailyvn-render

- **Status:** Accepted 2026-11-24
- **Date:** 2026-11-24
- **Deciders:** user (solo founder), Muse (orchestrator)

## Context

The pilot project is techdailyvn-render (see [pilots/README.md](../../pilots/README.md)): a small Node.js renderer on the Mac (Playwright + sharp, `render.mjs` ~19 KB, `upload.mjs`, `package.json` scripts only `check` = `node --check` on both files; no test files, no CI, local git repo with no remote; daily cron renders 1080×1920 JPEG carousels from a Google Sheet).

Three candidate first tasks were discussed with Gemini web and Claude.ai web on 2026-11-24 (chats: Gemini `AI Agent Design Decisions Review`, Claude `Solo founder design decisions review`):

- (a) Extract `sanitizeForTikTok()` from `render.mjs` into its own module and add `node:test` tests for it.
- (b) Add a CI gate (syntax check + prettier + tests) on its own.
- (c) Initialise a local bare git remote + a local pre-push/CI runner script (`npm run verify`) + one smoke/golden-master test.

The two reviewers disagreed on order. Gemini chose (c) first: extracting the sanitizer with no automated gate violates the "Step 1 CI gate that actually blocks" order, and without a baseline test there is no way to verify the extraction did not subtly change text formatting or Unicode/emoji edge cases. Claude chose (a) first, reframed as behaviour-preserving work with characterization tests: a gate with nothing to gate is nearly vacuous — no tests exist, no remote exists so no hosted CI can run, and a gate running only `node --check` passes almost anything. Both rejected hosted CI alone (no remote, nothing to gate) and both deferred Prettier.

## Decision

Adopted order — **Task 1 = (a) extract with characterization tests, Task 2 = (c) blocking local gate + golden-master smoke test.** The adopted order follows Claude's argument that a gate with no tests gates nothing.

### Task 1 — Extract sanitizeForTikTok() with characterization tests

Scope:

1. Record the current behaviour on a **fixed input table BEFORE touching any code**, and record the outputs as the expected values.
2. Edge cases in the table: empty string, `null`, `undefined`, emoji, and Vietnamese text — in both NFC (precomposed) and NFD (decomposed) forms.
3. Move `sanitizeForTikTok()` to `lib/sanitize-tiktok.mjs`; `render.mjs` imports it.
4. Add `"test": "node --test"` to `package.json`.
5. **Out of scope:** Prettier, CI, `upload.mjs`.

Acceptance criteria:

- `node --check` and `npm test` both pass.
- The characterization table is identical before and after the extraction.
- Sanitized text from a fixed sample sheet is byte-identical before and after.
- Compare the intermediate sanitized strings and HTML — **NOT the JPEG hash**, because Playwright and JPEG encoding are not byte-deterministic.
- Work on a branch in the existing local repo so it can be reverted.

### Task 2 — Blocking local gate + golden-master smoke test

Scope:

1. Create a local bare git repo on the Mac (e.g. `~/git-remotes/techdailyvn-render.git`) as origin, with a pre-receive hook (or a local pre-push hook / `pr-gate.sh` invoked by OpenCode before marking a task complete) that rejects a push unless `npm run verify` exits 0.
2. Write a deterministic golden-master smoke test `test/render.smoke.test.mjs` using `node:test`: stub the Google Sheet input with a fixed JSON fixture (1 standard slide + 1 edge-case slide with Vietnamese text, emoji, long text), run the render pipeline to `/tmp/`, and assert exit code 0, the JPEG file exists, and `sharp` metadata confirms width 1080, height 1920, format `jpeg`, file size >10 KB.
3. Wire `npm run verify` in `package.json` to run `node --check render.mjs && node --check upload.mjs && node --test`.
4. Defer Prettier until after the baseline test passes, or scope `prettier --check` to new files only.

Acceptance criteria:

- A push from a branch with an intentional syntax error, or with wrong output dimensions (e.g. 1080×1080), is blocked with a non-zero exit code.
- `npm run verify` on unmodified `main` passes clean in under 10 seconds, without touching the real Google Sheets or TikTok APIs.
- Attach runnable verification artefacts (terminal output of `npm run verify` + the JPEG sizes produced) to the PR/task log.

After Task 1 merges, (a) becomes the ideal Task 2 input in Gemini's framing too: the smoke test guards the end-to-end render against regression while unit tests cover the text edge cases.

## Consequences

- Task 1 creates the first tests; Task 2 creates the first gate that enforces them. Neither is skipped.
- Hosted CI is **deferred** until a separate decision to create a private remote. That is a decision of its own.
- Before pushing anywhere, check that `render.mjs` and config contain no credentials or sensitive Sheet IDs.
- If Task 1 shows the extraction changes behaviour, Task 1 fails and the extraction is reverted — the characterization table is the evidence.

## Alternatives considered

- **Gate first (Gemini's order):** rejected as the first step, because a gate with no tests gates almost nothing; adopted as the second step instead.
- **Hosted CI first (option b alone):** rejected — no remote exists, so no hosted CI can run; a `node --check`-only gate passes almost anything.
- **Prettier first:** rejected by both reviewers — formatting a 19 KB file with no tests creates a huge diff that hides logic changes and risks shifting whitespace inside inline template literals.
