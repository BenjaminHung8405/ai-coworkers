# Plan — Verification control surface + feature map (Approval #2 draft)

Status: DRAFT for Ben Approval #2 (plan). Spec frozen by
Approval #1 on 2026-12-26 (D1-D7 at recommended defaults,
explicit D2 + D7); spec merged in PR #24, merge commit
`a3f4590`, head `0684923` with QA PASS, Reviewer APPROVE,
CI green on the exact SHA. This plan authorizes nothing
until Ben approves it. No implementation, install, fuel
push/merge/release, deploy, or flash is authorized here.

Spec: `docs/tasks/verification-feature-map-spec.md`.
Attestation for #2 (hard gate): Ben understands this plan
sequences slices 0-4 under the frozen criteria; evidence
that would change the decision is a slice whose brief
cannot meet its verification bar, or pilot data hitting a
kill criterion, which stops rollout instead of expanding it.

## Verified starting state (2026-12-26)

- ai-coworkers main `a3f4590` contains the approved spec.
  Existing pieces: `docs/gates/verification.md`,
  `templates/feature-map.md`, `templates/project-harness.json`,
  `scripts/check-project-harness.mjs`, measurement log with
  `qa_blocks` / `fix_rounds` / `failure` / `gate_reminder`.
- Fuel pilot repo is `~/Code/MitelAI/fuel-mobile-app` on
  GitLab (`gitlab.mitelai.com`, branch `dev`), clean at
  inspection. It already has `.agent/features/`,
  `.agent/testing/feature-map.md`, `.agent/testing/cases.csv`.
  No `.agent/verify/`, no `project-harness.json`, no issue
  templates were present at inspection.
- Mismatch to resolve at #2: D2 says GitHub Issues in the
  private project repo; the fuel project repo is on GitLab.
  Decision PL1 below carries the recommended resolution.
- Runner `mac-mini-ai` is online again: PR #20, #21, #23,
  #24 merged 2026-12-26 with CI green on exact SHAs.

## Decisions for Ben at #2 (recommended defaults)

- PL1 Ticket home: GitLab Issues in the fuel repo, same
  flow as D2 (scrub before capture, 90-day artefact
  retention), but NOT the same audience: D2 approved a
  private GitHub repo; the fuel repo sits on company
  GitLab (`gitlab.mitelai.com`) and its visibility/member
  scope is unverified, so MitelAI colleagues with repo
  access may see scrubbed tickets and artefacts. Ben
  approving PL1 explicitly accepts that audience, or
  chooses the alternative. Slice 2 verifies visibility/
  membership before the first capture and records it;
  creating labels/issues on company GitLab is covered
  only by Ben's slice 2 batch approval naming it.
  Rationale: ticket, code, and artefacts stay in one repo;
  cross-repo GitHub issues would split evidence from the
  project. This is a recorded deviation from D2's literal
  "GitHub Issues", not a silent change. Alternative: GitHub
  Issues in ai-coworkers with links into fuel.
- PL2 Driver technology: decided in the slice 2 brief after
  research-first check of official Flutter/Android docs;
  default is no new dependency — adb + existing Flutter
  test keys + screenshot/state capture scripts in
  `.agent/verify/`. Patrol/Maestro/Appium only if the brief
  proves adb cannot reach a required route, with pin and
  license recorded.
- PL3 Artefact home: exactly one home in the pilot —
  fuel `.agent/verify/artefacts/` in the fuel repo,
  scrubbed before storage, access follows the PL1
  audience, pruned by leader 90 days after pilot end.
  No second home: traces/videos too large for the repo
  are reduced to screenshot + state dump + log excerpt
  in that home, with the reduction noted; never the only
  copy in a ticket comment.
- PL4 Labels: one label set, created in slice 2 —
  `inbox`, `type:bug|feature|question|ops`,
  `class:fixed-on-main|still-broken|blocked|not-a-bug|
  needs-spec|cannot-reproduce|answered|done-ops`,
  `ready`, `pilot`. Exactly one `class:*` per classified
  ticket; `ready` only after classification + brief link.
- PL5 Baseline: slice 0 extracts the last 10 consecutive
  fuel UI/flow tasks from `docs/measurement.md`, each at
  least 14 days mature; fields per spec section 9.
  `unavailable:<reason>` stays unavailable and makes its
  criterion inconclusive, never a pass. Fewer than 10
  eligible mature tasks: baseline is inconclusive and
  returns to Ben; never pad with immature or non-fuel
  tasks.
- PL6 Pilot start: first eligible unit after slice 2
  lands (slice 2 landing already required Ben's fuel
  batch approval; no separate pilot-start go is needed
  unless Ben asks for one at #2);
  10 consecutive eligible units or 4 weeks, floors and
  kill criteria exactly as spec section 9 / D7.

## Slice 0 — Baseline extraction (docs only)

- Owner: leader. Repo: ai-coworkers.
- Files: `docs/tasks/verification-pilot-baseline.md` (new),
  measurement row at closure.
- Work: extract PL5 baseline with per-unit rates; name the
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
  (pointer to contract + intake flow, no new gate),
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

## Slice 2 — Fuel control surface + intake live (fuel repo)

- Depends on: slice 1 merged; Ben fuel batch approval for
  push/merge of this slice (standing fuel gate).
- Boundaries: mobile-only; `fuel-ui` web and backend are
  read-only reference; no production writes; intake never
  mutates even designated test stores; login stays Ben's
  hands; Realme lane serialized with named owner per run;
  no raw UUIDs/PII in artefacts or logs.
- Files (fuel repo): `.agent/verify/README.md` (contract
  semantics), `project-harness.json` (machine fields win
  on conflict), `.agent/verify/` driver scripts per PL2,
  `.agent/verify/artefacts/` (PL3), rows added to existing
  `.agent/testing/feature-map.md` for the driver-proof
  route only (further rows grow per touched feature
  during the pilot; no backfill, no pre-selection),
  `.gitlab/issue_templates/inbox.md` (capture template:
  scrubbed source, project guess, reported version/build,
  route ID, classification, artefact links), labels per PL4.
- Before every driver/intake run, leader classifies it
  read-only or write-capable (spec D5): network/mutation
  allowlist (endpoints + methods) declared; if mutation
  cannot be technically constrained or confidently
  excluded beforehand (app sync, navigation side
  effects), the run is write-capable and needs write
  approval before it runs. Detecting mutation after the
  fact never retroactively authorizes it.
- Driver proof before intake opens: one route driven
  end-to-end on the Realme — launch, build identity read
  back from the running app (SHA/build number, not
  marketing version), navigate by map route, screenshot +
  machine state captured, cleanup verified. Driver code
  authored in S1 sandbox is QA/Reviewer-reviewed before
  leader executes it on the device lane.
- Verify: QA before/after on one known route; Reviewer
  checks artefact identity (build, seed/state, route);
  negative demo: selector miss fails loudly with artefact,
  no retry-until-green. Fuel CI/analyzer per repo norms;
  merge only on Ben's batch approval.
- Rollback: revert fuel slice commits; labels/templates
  removed; artefacts pruned; intake returns to chat notes.

## Slice 3 — Pilot run

- Depends on: slice 2 landed; PL6 start rule.
- Operation: leader captures raw notes (chat/Zalo paste/
  screenshot) into inbox tickets after scrubbing; triage
  same session where possible; reproduce read-only;
  classify exactly one class; ready tickets enter Step 0 +
  brief + research-first; no Coder dispatch from inbox.
  Urgent production bugs may bypass classification only
  by Ben's explicit word, logged in the ticket, never
  waiving Step 0 + brief; one logged bypass fails the
  intake criterion unless Ben waives it at review.
  Every reproduction run gets the D5 read-only vs
  write-capable pre-classification from slice 2.
- Per unit: measurement row fields from spec section 9
  (`repro_class`, capture/classify timestamps,
  `verify_artefact`, `driver_declared`, `verify_min`,
  `verify_dispatches`, `verify_tokens` or unavailable,
  `driver_maintenance_min`, `verdict_changed`,
  `feature_map`, plus existing `qa_blocks`, `fix_rounds`, `failure`, `gate_reminder`, `interventions`, `e2e_min`).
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
- Digest: inbox counts when Ben asks or at session start;
  no proactive pinging beyond standing rules.

## Slice 4 — Pilot review and rollout/kill decision

- Depends on: slice 3 complete plus maturation checkpoint
  14 days after the last pilot unit closes. No rollout
  decision before maturation.
- Files: `docs/tasks/verification-pilot-review.md` with
  per-pain verdicts P1-P3 against D7, baseline comparison
  per-unit rates, inconclusive items named, waiver requests
  labelled as waivers never passes.
- Decision to Ben: rollout one project at a time
  (aeroponics second, ACK/poll contract written before any
  run), extend pilot, or kill. Skill evals and invariant
  promotion remain separate follow-up specs (D6).

## Risks and mitigations

- GitLab/GitHub deviation (PL1) rejected by Ben: fall back
  to ai-coworkers GitHub Issues; artefact links cross-repo;
  slice 2 file list changes only in template/label home.
- Driver brittleness on Realme/adb (ports change per
  toggle): route smoke fails loudly; maintenance share is
  a kill criterion, not a sunk cost.
- Ben-login/device blockage inflates inconclusive units:
  counted as external blockage per spec; more than 4 makes
  the pilot inconclusive overall.
- Evidence theatre: machine check paired with screenshot;
  `verdict_changed` tracked; 5 consecutive unchanged kills.
- Privacy: scrub before capture and before storage; capture
  into any store counts as leak for the kill criterion.
- Runner offline again: CI queued blocks merges; report
  blocker, never merge without green exact SHA.

## Approval #2 ask

Approve PL1-PL6 defaults and slices 0-4 as written, or name
the lines to change. On approval: slice 0 starts; each
slice still needs Step 0 + brief + QA/Reviewer + CI green
exact SHA, and fuel slices keep Ben's per-batch
push/merge approval.
