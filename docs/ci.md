# Hosted CI (GitHub Actions)

- **Workflow file:** `.github/workflows/ci.yml`
- **Runners:** GitHub-hosted `ubuntu-latest` (decision D1, 2026-11-26: no Mac-hosted runner, no self-hosted runner).
- **Triggers:** `push` to `main` plus `pull_request` to `main` (changed 2026-12-17, Ben cost cut: GitHub bills each job rounded up to a whole minute and the account hit 90% of monthly quota; branch pushes no longer run CI, open a PR to get checks on a branch, removing duplicate branch-push + PR runs on the same SHA). All four former jobs (instruction-budget, markdown-lint, secret-scan, correction-rules) now run as steps in the single `ci` job: 1 billed minute per run instead of 4 (PR run green in 17s). Independent steps carry `if: !cancelled()` so one failure does not hide the others. Branch protection must require the `ci` check (see Branch protection below).
- **Permissions:** top-level `contents: read` plus `pull-requests: read`. The second is required because gitleaks in ScanPullRequest mode lists the PR commits via the API (`GET /repos/.../pulls/:number/commits`); without it the secret-scan job fails 403 on `pull_request` events (found on PR #1, run #3, 2026-12-03).
- **Concurrency:** one run per workflow + ref, `cancel-in-progress: true`. A cancelled run is not a green run; the leader waits for the run on the exact head SHA before declaring a step green.
- **Cost:** private repo; account hit 90% of monthly Actions quota 2026-12-17 (2700/3000 min) because each job bills rounded up to a whole minute and branch-push + PR duplicated runs. Job merge + PR-only branch checks + account budget $0 are the countermeasures.

The single `ci` job (all former checks as steps) must pass. CI fails means no merge, no review pass, no release ([docs/gates/ci.md](gates/ci.md)).

## Jobs

| Job | Exact invocation | What fails it |
| --- | --- | --- |
| `instruction-budget` | `node scripts/check-instruction-budget.mjs --expect-descriptions 7` (Node 26) | H1 over 1800, any role H2 over 3400, catalog over 6400, status over 4000, description sub-cap over 350, or counted core descriptions not exactly 7; unknown flags exit 2 |
| `firmware-iiot` | `node scripts/check-firmware-iiot.mjs` | Mandatory skill/gate/reference copies or wiring drift |
| `markdown-lint` | `DavidAnson/markdownlint-cli2-action@v22` with no `globs` input, so the action default `**/*.md` applies, under `.markdownlint-cli2.jsonc` | Any markdownlint error in any repo markdown file; config `ignores` is empty (lint-all, since RB-8) |
| `secret-scan` | `gitleaks/gitleaks-action@v2` after `actions/checkout@v6` with `fetch-depth: 0` (full history) | Any secret found in any commit |
| `correction-rules` | `node scripts/check-correction-rules.mjs --mode=schema` + `node scripts/check-lane.mjs --demo` + `node scripts/extract-metrics.mjs --demo` + `node scripts/extract-metrics.mjs > /dev/null` + `node scripts/check-project-harness.mjs --demo` + expected-fail `node scripts/check-project-harness.mjs --file templates/project-harness.json` (Node 26) | Any registered rule fails in schema mode, registry/script disagree, lane examples fail, auth can enter fast lane, the six-metrics extractor demo/negatives fail, real measurement rows fail extraction (missing/malformed canonical token from row #11), the project-harness checker demo (valid fixture + negatives) fails, or the REPLACE-placeholder template validates (copy-paste false-pass); missing/unknown mode or flag exits 2 |

## Instruction-budget job

Caps (rebuild spec section 4.2, flipped at RB-4d 2026-12-12; tokens are `ceil(chars/4)` per component, totals sum components):

- **H1 at most 1800:** `docs/workflow.md` + `docs/principles.md` + the largest template in `templates/`.
- **H2 at most 3400 per role** (ba, architect, reviewer, qa): H1 + that role card + its core skill body + the incremental core descriptions.
- **Description sub-cap at most 350** across all core skill frontmatter descriptions, with the counted-descriptions assertion pinned at exactly 7 (`--expect-descriptions 7`), so a core skill added or dropped without updating CI fails loudly.
- **Catalog at most 6400:** the whole of `docs/catalog.md`.
- **Status at most 4000:** the whole of `docs/status.md`.

A breach exits non-zero. Fix the text, never raise a cap to make CI pass; caps change only at a recorded review decision.

## Markdown-lint job: lint-all

The linter runs over every markdown file in the checkout, including the 7 core skill dirs under `docs/skills/`. The config `ignores` list is empty since RB-8 (2026-12-12); re-adding an ignore needs Ben's decision, recorded, not a silent config edit.

Consequence, Ben-confirmed (rebuild spec section 10 Q7): **MD034 is enforced everywhere — a bare URL anywhere in repo markdown fails CI**, including the frozen discovery spec and the rebuild plan. Wrap URLs in `<>` or link text. The RB-8 seeded demo proved this: a bare URL seeded in a scratch copy failed the exact CI lint command naming MD034, and the seed was removed before any push (evidence summarized in [measurement.md](measurement.md), rebuild execution summary; RB-8 entry of the retired execution log).

History of the scope: until RB-6b the tree held vendored upstream skill files whose formatting carried 412 errors under the defaults (measured 2026-12-03), so the core skill tree was excluded from lint while those files existed. RB-6b deleted the vendored files, RB-7 settled the mirror byte-identical contract, and RB-8 removed the exclusion and fixed what lint then reported in the surviving core skills (2 MD034 bare URLs in `docs/skills/statechart/references/render.md`, fixed in repo, VM mirror, and `scripts/mirror-manifest.json` together). Nothing repo-authored is hidden from the linter now.

### Lint config (`.markdownlint-cli2.jsonc`)

Two rules are off; everything else runs at the markdownlint v0.40.0 defaults (bundled in markdownlint-cli2 v0.20.0, the version the pinned action carries):

- **MD013 (line length) off.** Long lines are the existing style: prose paragraphs, tables, and URLs run past 80 characters everywhere. A cap would force rewrapping the whole repo for no content value.
- **MD060 (table column style) off.** Tables use spaced header/data rows with compact `|---|---|` separators — standard GitHub style, used in every doc in the repo. Reformatting every table to a uniform column style would churn all docs for zero content value.

Do not weaken another rule, or add an ignore, just to make CI pass — that needs a recorded decision ([docs/gates/ci.md](gates/ci.md)).

The config file must be named `.markdownlint-cli2.jsonc`: the plain `.json` name is not a supported config name in markdownlint-cli2 v0.20.0 (the tool ignores it silently when auto-discovering, and errors when passed explicitly with `--config`). This was found by the first local run in smart-irrigation still flagging MD013/MD060 with the `.json` file in place.

## Secret-scan job

`gitleaks/gitleaks-action@v2` over a full-history checkout (`fetch-depth: 0`), so a secret committed earlier and later deleted is still caught. Any finding fails the job. There is no `.gitleaks.toml` allowlist; if a false positive ever needs one, it lands as a recorded entry for the exact path with a reason, never by disabling the scan.

## Correction-rules job

The `correction-rules` job runs the checks produced by the correction-to-rule loop ([docs/gates/ci.md](gates/ci.md)): one repo-owned Node script per rule in `scripts/correction-rules/`, no dependencies, run by `scripts/check-correction-rules.mjs` from the registry `docs/correction-rules/registry.md`. The runner enforces registry-to-script correspondence in both directions. A failure names the rule id (`CR-NNN: FAIL ...`).

**Mode contract (RB-5):** the runner takes an explicit required `--mode=schema|runtime` (no default; `--now <ISO 8601>` required in runtime, rejected in schema; missing/unknown mode or flag exits 2) and forwards exactly those arguments to each rule script. Every rule script must accept `--mode`/`--now` (it may ignore them) and reject unknown flags with exit 2; there is no per-rule opt-out.

- **CI runs schema mode only** (`--mode=schema`): structure, never a clock, so an aged but well-formed Now row stays green between pushes.
The same job also runs the project-harness checker demo (`node scripts/check-project-harness.mjs --demo`, valid example fixture + negatives + temp-file cases, [docs/gates/project-harness.md](gates/project-harness.md)) and an expected-fail step proving the shipped `templates/project-harness.json` (all REPLACE placeholders) does not validate — a copied template must never false-pass. Real project manifests are checked from an ai-coworkers checkout with `--file <project-repo>/project-harness.json`; that cross-repo check is a preflight step, not a CI job here.

- **Runtime mode is the watchdog/leader path, not CI:** the watchdog invokes CR-001 directly against a fetched tree every 5 min, `node scripts/correction-rules/CR-001-stale-checkpoint.mjs --mode=runtime --now <poll time>`, and a running row silent over 20 min fails naming the task and the silence duration.

CR-001 (stale checkpoint, landed RB-5 from the 102-min silent-coordinator incident of 2026-12-12) is currently the only registered rule; its registry row carries the origin evidence and the seeded negative demos, including the demo-branch proof that runtime mode fails only this job. A lint rule is a correction rule with Kind `lint` in the registry — same script location, same runner, same job; no new linter is adopted for that (Oxlint is JavaScript/TypeScript-only; this repo is Markdown plus check scripts).

How to add a rule (all in the same task as the fix — see [docs/gates/ci.md](gates/ci.md)):

1. Add the check script `scripts/correction-rules/CR-NNN-<slug>.mjs` (exit 0 = pass, non-zero = fail, printing `CR-NNN: FAIL — <what is wrong> <file:line>`; accept `--mode`/`--now`, reject unknown flags with exit 2).
2. Add its row to `docs/correction-rules/registry.md` (originating mistake + evidence, check path, negative demo, status, task).
3. Prove the negative demo: a seeded violation fails locally, and where the claim is job-level, on a demo branch fails only the `correction-rules` job; then delete the demo branch and verify seed removal by diff.

## Mirror check: leader-run, not CI

`node scripts/check-mirror.mjs` verifies that the VM skill mirror (`~/workspace/custom-skills/`, 7 core + 1 mandatory skills) matches `scripts/mirror-manifest.json` (SHA-256 per file), naming every drifted, missing, or extra file inside covered dirs. **This is deliberately not a CI job:** CI cannot see the VM mirror, so claiming CI coverage for it would be fiction. The leader runs it on the VM after any covered-skill change — sync repo to mirror first, regenerate the manifest in the same commit — and records the output in the task record. Exit 0 = mirror matches; exit 1 = drift, each file named; exit 2 = usage error.

## Pins (never `@latest`)

| Action | Pinned | Why this version |
| --- | --- | --- |
| `actions/checkout` | `v6` | Current major; also used in the team repos |
| `actions/setup-node` | `v6` | Current major; also used in the team repos |
| `DavidAnson/markdownlint-cli2-action` | `v22` | Current major, verified 2026-11-29 from public renovate/dependabot records; bundles markdownlint-cli2 v0.20.0 and markdownlint v0.40.0 |
| `gitleaks/gitleaks-action` | `v2` | Current major line; the exact latest patch release could not be resolved through the available read-only paths on 2026-11-29, so the major pin is used and the exact SHA can be resolved in a later bump task |

Node in CI is major `26` (the Mac uses Node v26.10.0). Bump a pin only with a recorded reason; a bump is itself a CI change and must go green first.

## Branch protection

Ruleset `main-ci-gate`, Active (<https://github.com/BenjaminHung8405/ai-coworkers/settings/rules/28644172>), set 2026-12-03 and updated 2026-12-04 to require all four checks, verified live by browser. Updated 2026-12-17 via `gh` CLI to require the single `ci` check instead of the four old checks, before PR #12 merged. Target: branch `main` only. "Require status checks to pass" is on with exactly the `ci` check. "Require a pull request before merging" is OFF (this repo merges directly; the checks gate pull-request merges). "Restrict deletions" and "Block force pushes" are ON. The bypass list is empty, so the rule applies to everyone, including the owner/admin.

Consequence (verified in smart-irrigation 2026-11-29): the ruleset gates direct pushes too, not only pull-request merges. A push to `main` is declined unless the pushed SHA already has the `ci` check green. So the workflow for every change is: push to a branch, open a PR, wait for CI green on that exact SHA, then merge (or push the same SHA to `main`). "CI fails means no merge" is then enforced by GitHub itself, and the orchestrator still checks it by hand before merging ([docs/gates/ci.md](gates/ci.md)). If the repo adopts a PR-only flow later, turn on "Require a pull request" in this ruleset.

## What CI does not cover

- The VM mirror (leader-run check above) and CR-001 runtime staleness (watchdog, above) — both are real checks, neither is a CI job, and neither may be reported as CI-covered.
- No build, language lint, type-check, test run, or coverage threshold: the only code is the Node check scripts, exercised by the jobs that run them. Add a job for each when product code lands, and record the coverage threshold in the ADR that owns it ([docs/gates/ci.md](gates/ci.md) lists the minimum for a code repo).
- Link validity: markdownlint does not check that relative links resolve; reference sweeps are a review step, not a CI job.

## Verification runs (historical)

- Run #1 — first green run on branch `ci/pyr-2-2-ai-coworkers`, commit `a2abf18`, push event: Success, all 3 then-existing jobs pass. <https://github.com/BenjaminHung8405/ai-coworkers/actions/runs/47032333655>
- Run #2 — negative demo, branch `ci-negative-demo`, commit `387d209` (reviewer card padded past the then-current cap), push event: Failure; instruction-budget fails, the other jobs pass. Branch deleted after verification. <https://github.com/BenjaminHung8405/ai-coworkers/actions/runs/47032361243>
- Run #5 — PR #1, commit `6fcf8d3` (permission fix: `pull-requests: read` so gitleaks can scan PRs), pull_request event: Success, all checks green. <https://github.com/BenjaminHung8405/ai-coworkers/actions/runs/47076699966>
- Run #6 — first green run on `main` after the merge, commit `b395106`, push event: Success, all 3 then-existing jobs pass. <https://github.com/BenjaminHung8405/ai-coworkers/actions/runs/47076938655>
- Ruleset `main-ci-gate`: Active since 2026-12-03; updated 2026-12-04 to require all four checks; 2026-12-17 updated to the single `ci` check via `gh` CLI before PR #12 merged. <https://github.com/BenjaminHung8405/ai-coworkers/settings/rules/28644172>
- CR-001 demo run #110 (RB-5, 2026-12-12): seeded stale row plus CI flipped to runtime mode on a throwaway branch; overall failure, only `correction-rules` failed, the other three jobs succeeded; branch deleted. <https://github.com/BenjaminHung8405/ai-coworkers/actions/runs/48955024539>

Note (non-blocking): runs show Node.js 20 deprecation warnings in the markdown-lint and secret-scan jobs; the pinned actions still run on Node 20. A future pin bump will address it.

## Run it locally

```sh
# Instruction budget (exact CI command)
node scripts/check-instruction-budget.mjs --expect-descriptions 7

# Markdown lint, same version the action bundles (v0.20.0), lint-all
npx --yes markdownlint-cli2@0.20.0 "**/*.md"

# Secret scan, same tool the action runs (gitleaks, full history)
gitleaks detect

# Correction rules (exact CI command, schema mode)
node scripts/check-correction-rules.mjs --mode=schema
node scripts/check-lane.mjs --demo
node scripts/extract-metrics.mjs --demo
node scripts/extract-metrics.mjs > /dev/null
node scripts/check-project-harness.mjs --demo
# Template must NOT validate (expected exit 1, REPLACE placeholders)
node scripts/check-project-harness.mjs --file templates/project-harness.json

# Firmware wiring
node scripts/check-firmware-iiot.mjs

# Mirror check (leader-run on the VM, not CI)
node scripts/check-mirror.mjs
```

Local runs use the same `.markdownlint-cli2.jsonc` config as CI. One difference: a local `**/*.md` glob also lints untracked markdown in the working tree, which a CI checkout never contains — a local-only lint failure in an untracked file is not a CI failure, and a clean local run must still name how many tracked files it covered.

## Cost-cut closure (2026-12-17)

Complete: single  job (1 billed minute per run, PR run green in 17s),  to  only plus  for branches, ruleset  updated to require exactly , PR #12 merged. Aeroponics likewise:  +  (2 jobs per run), ruleset updated, PR #24 merged.

Default GitHub path is  CLI over SSH with a fine-grained token in  (mode 600) passed via ; the keyring-backed  token is unreadable in an SSH session (401), so do not rely on it. PR, CI checks, merge, and ruleset edits go through this CLI path with no browser approval cards. Token needs Administration write for ruleset edits and Workflows write to merge PRs touching workflow files.

Budget zsh: Ben self-sets it in account billing (personal accounts have no budgets API). Quota was about 300 minutes left on 2026-12-17, resetting 2027-01-01; the new rate is about 1 billed minute per ai-coworkers run and 2 jobs per aeroponics run.
