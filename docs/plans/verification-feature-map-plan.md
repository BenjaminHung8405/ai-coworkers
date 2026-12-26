# Plan — Verification control surface + feature map (Approved)

Status: APPROVED — Ben Approval #2 on 2026-12-26: PL1-PL5
approved as written and slice 0 authorized to start. Spec
frozen by Approval #1 on 2026-12-26, then amended the same
day by Ben's decision: ticket management dropped entirely,
not needed; verification control surface + feature map kept
(spec amendment PR #27). Spec merged in PR #24, merge
commit `a3f4590`. This approval authorizes slices 0-4 as
sequenced below; it does not authorize fuel
push/merge/release, deploy, or flash, which keep their
per-batch / per-instance approvals.

Spec: `docs/tasks/verification-feature-map-spec.md` (as
amended). Attestation for #2 (hard gate): Ben understands
this plan sequences slices 0-4 under the amended criteria;
evidence that would change the decision is a slice whose
brief cannot meet its verification bar, or pilot data
hitting a kill criterion, which stops rollout instead of
expanding it. Research-first: N/A for this plan revision
(docs-only, records Ben's decision, no new technology);
driver tooling research is slice 1/2 brief work below.

## Verified starting state (2026-12-26)

- ai-coworkers main contains the approved spec; the
  ticket-dropping amendment is PR #27. Existing pieces:
  `docs/gates/verification.md`, `templates/feature-map.md`,
  `templates/project-harness.json`,
  `scripts/check-project-harness.mjs`, measurement log with
  `qa_blocks` / `fix_rounds` / `failure` / `gate_reminder`.
- Fuel pilot repo is `~/Code/MitelAI/fuel-mobile-app` on
  GitLab (`gitlab.mitelai.com`, branch `dev`), clean at
  inspection. It already has `.agent/features/`,
  `.agent/testing/feature-map.md`, `.agent/testing/cases.csv`.
  No `.agent/verify/` and no `project-harness.json` were
  present at inspection.
- Runner `mac-mini-ai` is online again: PR #20, #21, #23,
  #24 merged 2026-12-26 with CI green on exact SHAs.

## Decisions approved at #2 (PL1-PL5, Ben 2026-12-26)

- PL1 Driver technology: decided in the slice 2 brief
  after research-first check of official Flutter/Android
  docs; default is no new dependency — adb + existing
  Flutter test keys + screenshot/state capture scripts in
  `.agent/verify/`. Patrol/Maestro/Appium only if the brief
  proves adb cannot reach a required route, with pin and
  license recorded.
- PL2 Artefact home: exactly one home in the pilot —
  fuel `.agent/verify/artefacts/` in the fuel repo,
  scrubbed before storage, pruned by leader 90 days after
  pilot end (evidence retention, spec D2 as amended). The
  fuel repo sits on company GitLab, so slice 2 verifies
  repo visibility/membership before the first artefact is
  stored and records it; Ben's slice 2 batch approval
  names storing scrubbed artefacts there. No second home:
  traces/videos too large for the repo are reduced to
  screenshot + state dump + log excerpt in that home, with
  the reduction noted; PRs link to it, never hold the only
  copy.
- PL3 Baseline: slice 0 extracts the last 10 consecutive
  fuel UI/flow tasks from `docs/measurement.md`, each at
  least 14 days mature; fields per spec section 9.
  `unavailable:<reason>` stays unavailable and makes its
  criterion inconclusive, never a pass. Fewer than 10
  eligible mature tasks: baseline is inconclusive and
  returns to Ben; never pad with immature or non-fuel
  tasks.
- PL4 Pilot start and size: first eligible unit after
  slice 2 lands (slice 2 landing already required Ben's
  fuel batch approval; no separate pilot-start go is
  needed unless Ben asks for one at #2). Eligible unit =
  a real fuel UI/flow task reaching Coder dispatch via
  Step 0 + brief. 10 consecutive eligible units or
  4 weeks, whichever ends first; at least 6 verifiable
  units or the pilot is inconclusive. Units blocked
  solely by Ben login/device availability leave the
  verifiable denominator; more than 4 makes the pilot
  inconclusive overall.
- PL5 Binding success/kill criteria: spec section 9 as
  amended (D7) — at least 80% of verifiable units close
  with before-after artefacts and `driver_declared=yes`;
  per-unit fix_rounds and interventions no worse than
  baseline; median verify at most 15 min and 2 dispatches
  per verifiable unit; every verifiable unit records a
  real staleness outcome (`none-with-reason` on more than
  2 fails P3); escaped defects per unit no more than
  baseline at the 14-day maturation checkpoint. Kill list
  in slice 3.

## Slice 0 — Baseline extraction (docs only)

- Owner: leader. Repo: ai-coworkers.
- Files: `docs/tasks/verification-pilot-baseline.md` (new),
  measurement row at closure.
- Work: extract PL3 baseline with per-unit rates; name the
  10 tasks, maturity dates, and every unavailable field.
- Verify: QA recounts from the measurement log; Reviewer
  checks no estimate is recorded as data. CI green exact
  SHA before merge.
- Rollback: delete the baseline file; nothing else touched.

## Slice 1 — Schema and contract templates (ai-coworkers)

- Depends on: slice 0 merged (baseline frozen first).
- Files: `templates/feature-map.md` (extend columns per
  spec section 5, backward compatible),
  `templates/project-harness.json` (add `verification`
  block: driver command, artefact home, budgets,
  allowlist, feature-map path), `docs/gates/verification.md`
  (pointer to contract, no new gate),
  `scripts/check-project-harness.mjs` (validate new block;
  warn on legacy map rows, fail new rows missing fields),
  checker demo fixtures, `docs/measurement.md` (pilot
  fields from spec section 9 as optional token keys),
  status board sync.
- Research-first: Architect attestation on driver-tooling
  official docs read / applicable / rejected; QA spot-checks
  1-2 citations before Coder dispatch.
- Verify: checker demo positive + negative cases (missing
  field fails, legacy warns, template must not validate),
  instruction-budget caps unchanged, CI green exact SHA.
- Rollback: revert the slice PR; templates are additive.

## Slice 2 — Fuel control surface live (fuel repo)

- Depends on: slice 1 merged; Ben fuel batch approval for
  push/merge of this slice (standing fuel gate), naming
  artefact storage per PL2.
- Boundaries: mobile-only; `fuel-ui` web and backend are
  read-only reference; no production writes; verification
  runs never mutate even designated test stores on their
  own authority; login stays Ben's hands; Realme lane
  serialized with named owner per run; no raw UUIDs/PII
  in artefacts or logs.
- Files (fuel repo): `.agent/verify/README.md` (contract
  semantics), `project-harness.json` (machine fields win
  on conflict), `.agent/verify/` driver scripts per PL1,
  `.agent/verify/artefacts/` (PL2), rows added to existing
  `.agent/testing/feature-map.md` for the driver-proof
  route only (further rows grow per touched feature
  during the pilot; no backfill, no pre-selection).
- Before every driver run, leader classifies it read-only
  or write-capable (spec D5 as amended): network/mutation
  allowlist (endpoints + methods) declared; if mutation
  cannot be technically constrained or confidently
  excluded beforehand (app sync, navigation side
  effects), the run is write-capable and needs write
  approval before it runs. Detecting mutation after the
  fact never retroactively authorizes it.
- Driver proof: one route driven end-to-end on the
  Realme — launch, build identity read back from the
  running app (SHA/build number, not marketing version),
  navigate by map route, screenshot + machine state
  captured, cleanup verified. Driver code authored in S1
  sandbox is QA/Reviewer-reviewed before leader executes
  it on the device lane.
- Verify: QA before/after on one known route; Reviewer
  checks artefact identity (build, seed/state, route);
  negative demo: selector miss fails loudly with artefact,
  no retry-until-green. Fuel CI/analyzer per repo norms;
  merge only on Ben's batch approval.
- Rollback: revert fuel slice commits; artefacts pruned.

## Slice 3 — Pilot run

- Depends on: slice 2 landed; PL4 start rule.
- Operation: eligible units are the first 10 consecutive
  real fuel UI/flow tasks reaching Coder dispatch through
  the normal Step 0 + brief + research-first path; no
  selection, no skipping. Each unit runs before/after
  verification on the declared driver (before on the
  reported version where feasible for bug tasks, gap
  stated otherwise) and records a feature-map staleness
  outcome. Every run gets the D5 read-only vs
  write-capable pre-classification from slice 2.
- Per unit: measurement row fields from spec section 9
  (`verify_artefact`, `driver_declared`, `verify_min`,
  `verify_dispatches`, `verify_tokens` or unavailable,
  `driver_maintenance_min`, `verdict_changed`,
  `feature_map`, plus existing `qa_blocks`, `fix_rounds`,
  `failure`, `gate_reminder`, `interventions`, `e2e_min`).
- Guardrails: 15 min / 2 dispatches verification bound per
  unit; exceeding stops and reports. The full spec
  section 9 kill list applies, watched by leader each
  unit: driver maintenance over 20% of total pilot
  e2e_min; verdict_changed=no on 5 consecutive verifiable
  units with before-after artefacts; median
  verify_dispatches over 2 or median verify_min over 15
  across any 5 consecutive verifiable units; 2 or more
  units blocked solely by driver/map defects; any prod
  write, secret/PII capture into a store, or unauthorized
  action (immediate stop + incident log). Any kill halts
  new pilot units within the same session, is recorded
  in the measurement row and status board, and Ben
  decides restart.

## Slice 4 — Pilot review and rollout/kill decision

- Depends on: slice 3 complete plus maturation checkpoint
  14 days after the last pilot unit closes. No rollout
  decision before maturation.
- Files: `docs/tasks/verification-pilot-review.md` with
  per-pain verdicts P1 and P3 against PL5, baseline
  comparison per-unit rates, inconclusive items named,
  waiver requests labelled as waivers never passes.
- Decision to Ben: rollout one project at a time
  (aeroponics second, ACK/poll contract written before any
  run), extend pilot, or kill. Skill evals and invariant
  promotion remain separate follow-up specs (D6).

## Risks and mitigations

- Driver brittleness on Realme/adb (ports change per
  toggle): route smoke fails loudly; maintenance share is
  a kill criterion, not a sunk cost.
- Ben-login/device blockage inflates inconclusive units:
  counted as external blockage per spec; more than 4 makes
  the pilot inconclusive overall.
- Evidence theatre: machine check paired with screenshot;
  `verdict_changed` tracked; 5 consecutive unchanged kills.
- Privacy: scrub before storage; capture of secrets/PII
  into any store counts as leak for the kill criterion.
  Artefact audience is the fuel repo's (PL2 verification).
- Runner offline again: CI queued blocks merges; report
  blocker, never merge without green exact SHA.

## Approval #2 record

Ben approved PL1-PL5 and slices 0-4 as written on
2026-12-26 and authorized starting slice 0. Each slice
still needs Step 0 + brief + QA/Reviewer + CI green exact
SHA, and fuel slices keep Ben's per-batch push/merge
approval.
