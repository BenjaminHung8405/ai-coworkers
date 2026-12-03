# Hosted CI (GitHub Actions)

- **Status:** workflow built 2026-12-03 on branch `ci/pyr-2-2-ai-coworkers` (PYR-2.2 of the inverted-pyramid plan, Phase 2). Merge to `main` after a green run on the branch; branch protection to be set (see below).
- **Workflow file:** `.github/workflows/ci.yml`
- **Runners:** GitHub-hosted `ubuntu-latest` (decision D1, 2026-11-26: no Mac-hosted runner, no self-hosted runner).
- **Cost:** private repo on a personal account; runs are short (docs-only checks, no build). GitHub Free includes 2,000 Actions minutes per month for private repos; a docs-only run takes about 10 seconds, so even hundreds of runs a month use a negligible share. Watch the monthly Actions minutes if the repo grows a build/test job. The account plan tier (Free vs Pro) was not verified from the account; either tier allowance dwarfs current usage.

## Jobs

| Job | What it runs | What fails it |
| --- | --- | --- |
| `instruction-budget` | `node scripts/check-instruction-budget.mjs --cap 2500 --cap-d 5000` | Any role over scope C 2500 or scope D 5000 tokens |
| `markdown-lint` | `DavidAnson/markdownlint-cli2-action` over `**/*.md` except `docs/skills/**` | Any markdownlint error under `.markdownlint-cli2.jsonc` |
| `secret-scan` | `gitleaks/gitleaks-action` over the full checkout | Any secret found in any commit |

All three jobs must pass. CI fails means no merge, no review pass, no release (`docs/gates/ci.md`).

The workflow runs with top-level permissions `contents: read` plus `pull-requests: read`. The second is required because gitleaks in ScanPullRequest mode lists the PR commits via the API (`GET /repos/.../pulls/:number/commits`); without it the secret-scan job fails 403 on `pull_request` events (found on PR #1, run #3, 2026-12-03).

## Triggers

`push` on any branch plus `pull_request` to `main`. Push is deliberately not restricted to `main`: every branch push runs CI so a branch is proven green before it is merged (PYR-2.2 says "on every push + PR"). Pull requests to `main` re-run the same checks, and branch protection requires those PR checks (see the Branch protection section below).

## Pins (never `@latest`)

| Action | Pinned | Why this version |
| --- | --- | --- |
| `actions/checkout` | `v6` | Current major; also used in the team repos |
| `actions/setup-node` | `v6` | Current major; also used in the team repos |
| `DavidAnson/markdownlint-cli2-action` | `v22` | Current major, verified 2026-11-29 from public renovate/dependabot records; bundles markdownlint-cli2 v0.20.0 and markdownlint v0.40.0 |
| `gitleaks/gitleaks-action` | `v2` | Current major line; the exact latest patch release could not be resolved through the available read-only paths on 2026-11-29 (the GitHub MCP `get_latest_release` tool needs write-capable approval, and the web search for it failed upstream), so the major pin is used and the exact SHA can be resolved in a later bump task |

Node in CI is major `26` (the Mac uses Node v26.10.0). Bump a pin only with a recorded reason; a bump is itself a CI change and must go green first. Do not disable a check, lower a threshold, or add an exception just to make CI pass — that needs a recorded decision (`docs/gates/ci.md`).

## Markdown lint config (`.markdownlint-cli2.jsonc`)

The config adapts the linter to the existing style of the repo instead of mass-editing docs. Two rules are off:

- **MD013 (line length) off.** Long lines are the existing style: prose paragraphs, tables, and URLs run past 80 characters everywhere. A cap would force rewrapping frozen docs for no content value.
- **MD060 (table column style) off.** Tables use spaced header/data rows with compact `|---|---|` separators — standard GitHub style, used in every doc including the frozen `docs/spec-freeze.md`. Reformatting them would touch the frozen spec for zero content value.

The config file must be named `.markdownlint-cli2.jsonc`: the plain `.json` name is no longer a supported config name in markdownlint-cli2 v0.20.0 (the tool ignores it silently when auto-discovering, and errors when passed explicitly with `--config`). This was found by the first local run in smart-irrigation still flagging MD013/MD060 with the `.json` file in place.

Everything else runs at the markdownlint v0.40.0 defaults.

### Lint scope: `docs/skills/**` is ignored

The linter runs over `**/*.md` except `docs/skills/**` (set in the config `ignores`). Reason, recorded here so the exception is not silent:

- `docs/skills/` holds vendored adopted content: upstream skill files copied in by the vetting/adoption process, mirrored byte-identical to `~/workspace/custom-skills/`. Their formatting is upstream style (412 errors under the defaults on 2026-12-03, mostly blank-line and heading rules in the Superpowers/pstack/Taste/Hallmark files). Reformatting them would churn vendored content, break the byte-identical mirror contract, and make future upstream re-adoption diffs noisy — for zero content value, since agents load these files on demand and blank lines do not change what they say.
- Nothing repo-authored is hidden by the ignore: the repo-authored skills in that tree (`srs-writing`, `adr-writing`, `code-review-checklist`, `tdd-test-writing`) already lint clean (0 errors measured 2026-12-03). If a future repo-authored skill lands with errors, this ignore hides it — that is the known cost of the exception, and it is accepted because new skills are vetted by reading them in full before adoption.
- The first lint run on the repo-owned files (2026-12-03, markdownlint-cli2 v0.20.0 locally) found 67 errors in 68 files: 47 MD034 bare URLs (wrapped in `<>`, no content change), blanks and list markers (auto-fixed), 5 MD056 table-column errors in `docs/cost-log.md` (five fuel rows had been appended under the 6-column Monthly summary table instead of the 9-column cost table — moved to the cost table, no data changed), 4 MD040 bare fences (language added: `text` for prose listings, `diff` for diff output), 1 MD033 inline HTML (`<name>` placeholder backticked), 2 MD037 emphasis blanks in `templates/decision-memo.md` (blanks backticked, template intent preserved). Final local run: 0 errors.

## Branch protection

**To be set** — ruleset `main-ci-gate`, same shape as smart-irrigation (set 2026-11-29, ruleset `main-ci-gate`, Active). Target: branch `main` only. "Require status checks to pass" is on with exactly the three checks: `instruction-budget`, `markdown-lint`, `secret-scan`. "Require a pull request before merging" is OFF (this repo merges directly; the checks gate pull-request merges). "Restrict deletions" and "Block force pushes" are ON — they were defaults on the form, not a separate decision. The bypass list is empty.

Consequence (verified in smart-irrigation 2026-11-29): the ruleset gates direct pushes too, not only pull-request merges. A push to `main` is declined unless the pushed SHA already has all three checks green. So the workflow for every change is: push to a branch, wait for CI green on that SHA, then push the same SHA to `main`. The bypass list is empty, so the rule applies to everyone, including the owner/admin. "CI fails means no merge" is then enforced by GitHub itself, and the orchestrator still checks it by hand before merging (`docs/gates/ci.md`). If the repo adopts a PR-only flow later, turn on "Require a pull request" in this ruleset.

How to set it: the agent that built this workflow had no GitHub CLI auth on the Mac (`gh` installed 2026-12-03, not logged in) and the GitHub MCP has no workflow-run or ruleset tool, so the ruleset could not be set from this agent. Set it in the repo Settings → Rules → Rulesets (or with `gh api` after `gh auth login`), then record the ruleset URL and date here and flip the PYR-2.2 status row to done.

## What CI does not cover yet

No code exists in this repo, so there is no build, no language lint, no type-check, no test run, and no coverage threshold yet (`docs/gates/ci.md` lists those as the minimum for a code repo). Add a job for each when the code lands. Record the coverage threshold in `docs/architecture.md` (or the ADR that owns it) when the Architect sets it.

## Verification runs

- Local pre-checks (2026-12-03, Mac): instruction-budget PASS (scope C max 2477 architect, scope D max 4126); markdownlint 68 files 0 errors; gitleaks `detect` over 80 commits: no leaks found.
- First green run on branch `ci/pyr-2-2-ai-coworkers`: PENDING — the agent had no `gh` auth and no workflow-run tool, so the run could not be read from this agent. Verify in the Actions tab and record the run number/URL here.
- Negative demo (seeded failing commit on a throwaway branch, CI red): PENDING — same reason. The demo commit is on branch `ci-negative-demo` (reviewer card padded, scope C breach, budget script exit 1 verified locally). Verify the red run and record it here, then delete the branch.
- First green run on `main`: PENDING.

## Run it locally

```sh
# Instruction budget (same command CI runs)
node scripts/check-instruction-budget.mjs --cap 2500 --cap-d 5000

# Markdown lint, same version the action bundles (v0.20.0)
npx --yes markdownlint-cli2@0.20.0 "**/*.md"

# Secret scan, same tool the action runs (gitleaks)
gitleaks detect
```

Local runs use the same `.markdownlint-cli2.jsonc` config as CI.
