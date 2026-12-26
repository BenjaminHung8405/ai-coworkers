# Verification pilot baseline (slice 0) — INCONCLUSIVE

Extracted 2026-12-26 under Ben Approval #2 (PL1-PL5 approved
2026-12-26, plan PR #25 merged `e6f75df`). Spec:
`docs/tasks/verification-feature-map-spec.md` section 9.
Plan: `docs/plans/verification-feature-map-plan.md` slice 0,
decision PL3.

## Verdict

Baseline is **inconclusive**. PL3 requires the last 10
consecutive fuel UI/flow tasks from `docs/measurement.md`,
each at least 14 days mature at extraction. The measurement
log contains **zero** eligible tasks. No padding with
immature or non-fuel tasks was done, per PL3. Every
baseline-relative pilot criterion (per-unit `fix_rounds`,
interventions, escaped defects per unit) is therefore
inconclusive and returns to Ben; it never silently passes.
Absolute criteria in spec section 9 (artefact rate, verify
cost bound, staleness outcome, kill list) remain judgeable
without a baseline.

## Step 0 preflight + brief (hard gate)

- Structure: PASS — ai-coworkers repo, clean worktree
  `~/Code/ai-coworkers-wt-verify-s0`, branch
  `task/verification-slice0-baseline` from `origin/main`
  `e6f75df`. Main clone dirty state (branch
  `docs/antialgorithm-catalog`, untracked `docs/handoffs/`)
  is DO NOT TOUCH.
- Charter/SRS/ADR: PASS by citation — spec section 0
  preflight (2026-12-26, same repo, same scope, within
  30 days); ADR-0009 Muse-only, ADR-0013 lean harness,
  ADR-0014 S1 sandbox unchanged.
- Ponytail/graphify: SETUP recorded in spec section 0
  (no graphify report in clone root); docs-only extraction,
  not a blocker; generate before broad code work in slice 1.
- Superpowers/skills: PASS by citation (spec section 0);
  no skill pulled for a docs extraction; `muse_mac_work`
  leader load.
- Harness: SETUP recorded in spec section 0 (no root
  `project-harness.json`); docs-only slice may proceed.
- Research-first attestation: N/A — no new technology,
  extraction from the repo's own measurement log only.
  Applicable: PL3 rule as written. Rejected: substituting
  fuel git history or chat recall for measurement rows
  (spec section 9 names the measurement log as the source;
  estimates are never recorded as data).
- Brief: extract PL3 baseline with per-unit rates, name the
  tasks, maturity dates, and every unavailable field; if
  fewer than 10 eligible mature tasks, record inconclusive
  honestly. Owner: leader. Rollback: delete this file.

## Extraction evidence (recountable)

Source: `docs/measurement.md` at `origin/main` `e6f75df`,
Rows table, counted 2026-12-26.

- Total measurement rows: 21 (row #1 to row #21,
  2026-12-12 to 2026-12-26).
- Rows by project: `ai-coworkers` 21; fuel 0; any other
  project 0.
- Fuel UI/flow tasks in the log: **0 of 10 required**.
- Maturity: at extraction on 2026-12-26, a task is at
  least 14 days mature only if dated on or before
  2026-12-12. Rows meeting that date: 2 (both
  2026-12-12, both ai-coworkers harness tasks:
  CAT-001, HK-001). Even ignoring project, only 2 of 21
  rows are mature.
- Eligible tasks (fuel UI/flow AND mature): **0**.

The 10 most recent consecutive rows are all ai-coworkers
harness tasks dated 2026-12-17 to 2026-12-26 (FACTORY-PR-B
through CATALOG-OPENUI); none is a fuel UI/flow task and
none is 14 days mature. They are not listed as baseline
units because PL3 forbids padding with non-fuel or
immature tasks.

## Baseline fields (spec section 9)

All baseline fields are unavailable because there are no
eligible units to extract them from:

| Field | Baseline value |
| --- | --- |
| Per-unit `fix_rounds` | `unavailable:no-eligible-fuel-tasks` |
| Per-unit interventions | `unavailable:no-eligible-fuel-tasks` |
| Escaped defects per unit | `unavailable:no-eligible-fuel-tasks` |
| `qa_blocks` | `unavailable:no-eligible-fuel-tasks` |
| `gate_reminder` | `unavailable:no-eligible-fuel-tasks` |
| `e2e_min` | `unavailable:no-eligible-fuel-tasks` |

No per-unit rate is computed: a rate over zero units would
be fabricated data.

## Consequence for the pilot

- PL5 criteria "per-unit fix_rounds and interventions no
  worse than baseline" and "escaped defects per unit no
  more than baseline" cannot pass or fail against this
  baseline; at pilot review they are recorded inconclusive
  unless Ben decides a different baseline source or waives
  them as waivers (never as passes).
- Slices 1-2 (schema/templates/checker, fuel control
  surface) do not depend on baseline values and proceed
  under Approval #2; slice 4 review must carry this
  inconclusive state explicitly.
- If fuel tasks start being recorded in the measurement
  log, a future baseline needs 10 consecutive fuel UI/flow
  rows each 14 days mature; that cannot exist before the
  pilot itself runs, so re-extraction is not a pre-pilot
  fix.

## Verification

- QA recount: independent count of Rows table by project
  and date (21 total, 21 ai-coworkers, 0 fuel, 2 dated
  on or before 2026-12-12).
- Reviewer check: no estimate recorded as data; no padded
  unit; unavailable fields named with reason.
