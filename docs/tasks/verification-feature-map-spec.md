# Spec — Verification control surface + feature map

Status: APPROVED as amended — Ben Approval #1 (spec freeze),
2026-12-26, then amended the same day (below). Not implemented.
No code, install, deploy, or flash is authorized. Approval #2
(plan) is a separate decision after #1.

Amendment (Ben, 2026-12-26, after Approval #1): ticket
management is dropped entirely — not needed. Verification
control surface + feature map are kept. This amendment
supersedes every ticket clause in the original freeze: D2
(ticket storage) is withdrawn, P2 and section 6 are withdrawn,
D3/D5/D7 and sections 2, 4, 9-13 are narrowed as marked
"(amended)". History is not rewritten: the original D1-D7
approval stands as the record of what was frozen, and this
amendment is the later, controlling decision. Do not propose
ticket storage, an inbox, labels, intake classification, or
retention for tickets unless Ben reopens the topic. Tasks keep
entering through the existing Step 0 + brief hard-gate path.

Origin: Ben, 2026-12-26, after the OpenUI catalog entry:
"Lập spec bổ sung verification + feature map", referencing
the Lauren Tan workshop
<https://youtu.be/Cmoh-yR-usA>. Video claims are practitioner
self-report from Cursor/Grok Bot with an unusually large token
budget; they are design input, never evidence for this repo.
Timestamps below anchor to that upload's chapters; every
transfer to ai-coworkers is labelled inference.

## Decision for Ben (read this first)

Seven decisions, D1-D7, same numbering as section 13.
Ben approved all seven at the recommended defaults on
2026-12-26, then dropped ticket management the same day;
the list below is the amended, controlling form.

- D1 Pilot project: fuel-mobile-app, mobile-only, web/
  backend read-only. Aeroponics is the second rollout
  project after the pilot, never a pilot slice.
- D2 (amended) Artefact home + privacy: one evidence
  artefact home per project; scrub secrets/PII before
  storage; access follows repo visibility; artefacts
  retained 90 days from pilot end, then leader prunes.
  The original ticket-storage clause is withdrawn.
- D3 (amended) Pilot size: first 10 consecutive eligible
  fuel units or 4 weeks; minimum 6 verifiable units or
  the pilot is inconclusive.
- D4 No new gate: extend verification gate + project-
  harness manifest; hard/research/queue gates unchanged.
- D5 (amended) Verification-run authority: read-only by
  default; a verification run never writes production or
  test stores on its own authority. A run whose mutation
  capability cannot be excluded before execution is
  write-capable and needs write approval before it runs.
- D6 Skill evals + invariant promotion: non-binding
  follow-ups, separate spec/pilot each; pilot success
  covers pains P1 and P3 only.
- D7 (amended) Binding criteria: at least 80%
  before/after artefacts from the declared driver on
  verifiable units; per-unit fix rounds/interventions
  no worse than baseline; median verify at most 15 min
  and 2 dispatches per unit; kill on maintenance over
  20% of pilot time, 5 consecutive verdict-unchanged
  units, cost breach on 5 consecutive units, or any
  prod write/PII capture/unauthorized action
  (immediate stop).

Attestation line for #1 (hard gate): Ben understands this
freezes scope and measurement only; evidence that would change
the decision is a pilot that misses the success criteria in
section 9, which triggers the kill path instead of rollout.

## 0. Step 0 preflight (2026-12-26)

- Structure: PASS — official directory for this spec is the
  ai-coworkers repo; worktree
  `~/Code/ai-coworkers-wt-verify-spec`, branch
  `spec/verification-feature-map` from `origin/main`
  (`decee04`). Project charters/SRS/ADRs stay in project
  repos; only the reusable contract lives here.
- Charter/SRS/ADR: PASS — ADR-0009 (Muse-only), ADR-0013
  (lean harness), ADR-0014 (S1 sandbox) read via standing
  record; gates read at origin/main: preflight, hard-gate,
  verification, research-first, project-harness; workflow,
  measurement, status, pain register, templates/task.md,
  templates/feature-map.md.
- Ponytail/graphify: SETUP — ponytail discipline applies to
  this spec (extend, do not duplicate: verification gate and
  feature-map template already exist); no graphify report in
  the ai-coworkers clone root listing, gap recorded, not a
  blocker for a docs spec; generate before any broad code
  work in slice 1.
- Superpowers: PASS — six catalog entries per preflight
  item 4; no pack install (ADR-0013).
- Skills: PASS — `muse_mac_work` leader load; catalog
  candidates noted, none pulled for a spec: OpenUI
  (vet-on-first-pull, agent-UI trigger), `systematic-debugging`
  (hard-bug trigger), mobile skills (fuel pilot trigger).
- Dirty state: DO NOT TOUCH — main clone sits on
  `docs/antialgorithm-catalog` with untracked
  `docs/handoffs/`; this spec uses a clean worktree and does
  not stash, clean, or commit that work.
- Harness: SETUP — ai-coworkers has no `project-harness.json`
  at root; docs/spec work may proceed with the gap recorded;
  it blocks Coder dispatch for code slices until manifest +
  evidence or a recorded waiver (preflight item 7).
- Incidents: SKIP with reason — this task touches no project
  repo's runtime; aeroponics `.agent/incidents/` exists
  (2026-12-23/24 field clock) and is cited as a boundary
  input in section 5, not modified.

Research-first attestation: sources read are the workshop
chapters (00:07:30 verification, 00:11:54 feature maps,
00:14:56 Pstack skills, 00:19:18 skill evals, 00:24:22 cloud
triage, 00:41:06 CI enforcement) via transcript notes, plus
the repo gates above. Applicable: runtime evidence over
assertion, feature-map vocabulary, held-out evals, invariant
promotion. Rejected with reason: PR-count throughput claims
(no baseline/defect data), auto-merge and high concurrency
(token budget and risk profile do not transfer), cloud-agent
triage at scale (single Mac, $0 CI budget), 70% verification
token share as a rule (already recorded as report-not-rule
in the verification gate).

## 1. Problem and pains

Current state (verified in repo): the verification gate
already demands a runnable artefact and describes runtime
verification with a feature map and reusable driver; a
feature-map template exists; project-harness declares setup/
verify/smoke/preview/HIL. The gap is operational, not
conceptual:

- P1 False-done / shallow verification (pain #7, #1): UI and
  flow tasks still close on unit/golden tests or a single
  screenshot; the agent invents a new way to run the app
  each time, so evidence is not comparable across tasks.
- P2 (withdrawn 2026-12-26): the ticket-intake pain is
  dropped with ticket management; not a pilot pain.
- P3 Feature knowledge is prose, not a route (pain #4, #8):
  fuel `.agent/features/` describes features; it does not
  give stable selectors/keys, preconditions, expected state,
  or a staleness check, so an agent can read everything and
  still not reach the screen.
- P4 Skills are unmeasured (pain #13): a skill edit ships on
  plausibility; no held-out eval separates real improvement
  from tuning to the examples in the skill itself.
- P5 Recurring review comments stay prose (pain #5, #12):
  the correction-to-rule loop exists, but promotion of a
  repeated invariant into CI/static check has no explicit
  trigger, owner, or false-positive budget.

Workshop input (self-report, inference labelled): Tan
reports that screenshot/trace fragments produced confident
wrong diagnoses, and that a repeatable control surface plus
feature map made verification reusable by other agents
(00:07:30, 00:11:54, 00:24:22). Inference for ai-coworkers:
the same failure mode matches P1 and P3; the remedy transfers
only if measured on Ben's projects, hence the pilot.

## 2. Scope and non-goals

In scope:

- A per-project verification control-surface contract
  (section 4) declared in the project repo.
- A feature-map schema (section 5) extending
  `templates/feature-map.md`, backward compatible with the
  existing table.
- Before/after reproduction evidence inside the existing
  brief/hard-gate path (section 6, as amended).
- Follow-up intent only: skill evals (section 7) and CI
  invariant promotion (section 8), non-binding, separate
  spec/pilot each.
- Pilot design, metrics, success/kill criteria (section 9).

Non-goals (explicit):

- No new gate, no new role, no ticket management, no
  dashboard build. OpenUI stays catalog vet-on-first-pull.
- No auto-merge, no concurrency increase, no cloud agents.
  WIP limits (queue gate) unchanged.
- No production writes, deploy, flash, or schedule change
  from verification runs. Those keep separate per-instance
  approval.
- No heartbeat/activity tracking of Ben or agents.
- No bulk feature-map backfill: maps grow per touched
  feature (section 5), never as a documentation project.

## 3. Principles

1. Evidence over assertion: a claim about user-visible
   behaviour needs a before/after artefact from the control
   surface, or an explicit Not verified.
2. One way to run it: the project declares the driver; agents
   do not improvise launch/navigation per task.
3. User vocabulary first: feature names are Ben's/the user's
   words; selectors are implementation detail behind them.
4. Read-only by default: verification runs observe;
   mutation needs the task's own approval lane.
5. Lean: every artefact must change a decision (merge,
   kill). Anything else is cut at review.

## 4. Control-surface contract (per project)

Declared in the project repo: `.agent/verify/README.md`
(human contract) plus manifest fields added to
`project-harness.json` in slice 1 (exact schema is plan
work; this spec freezes semantics, not field names).
A project without a control surface records SETUP in
preflight; UI/flow tasks there close as Not verified for
runtime behaviour until it exists or Ben waives per task
(recorded waiver: owner + reason + scope + expiry
<=30 days, harness-waiver shape).

The contract must declare, per surface (web/mobile/API/
embedded as applicable):

- Launch: one exact command from repo root, pinned runtime
  and lockfiles (project-harness rules), target identity
  (device/emulator/browser profile, build flavour), and how
  the agent proves it is driving the intended build
  (commit SHA or monotonic build number read back from the
  running app, never assumed from the command; a marketing
  version string alone is insufficient identity).
- Seed/state: deterministic fixture or explicit empty-state;
  synthetic data only; reset command; clock/seed pinning
  where behaviour depends on them. Where no seed exists
  (fuel against production backend), the contract states
  the designated test-store state, who may reset it (Ben-
  approved task only), the single-device serialization
  lock (Realme lane owner named per run), and Ben-login
  availability as a named blocker, never a silent wait.
- Navigate: entry points per feature-map route; deep link or
  scripted path; no manual-only step hidden in the flow —
  a human-only step (login, hardware touch) is named as a
  blocker with owner, per project-harness precedent. Login
  stays Ben's hands where standing rules say so (fuel).
- Act: the allowed action set (tap/click/type/API call) and
  the forbidden set. Forbidden by default: production
  writes, payments, message sends, deploy/flash, schedule
  changes, credential entry. Each allowed mutation names
  its data scope (test store, seeded account, LAB only).
- Observe: logs (app + backend where reachable), trace or
  network capture where the stack supports it, screenshot/
  video, and machine-readable state (accessibility tree,
  DOM snapshot, API response, device poll) — at least one
  human artefact and one machine check per verification.
- Before/after: same route and seed; build identity recorded per run
  (before and after builds differ by design); the diff is the evidence. A
  fixed-on-main claim requires the after run on main's build
  and, where feasible, the before run on the reported
  version.
- Cleanup: processes/devices/data restored; leftover state
  is reported, never silently left for the next task.
- Failure visibility: driver failure, selector miss, or
  timeout fails the verification loudly with the artefact
  captured at failure; no retry-until-green without
  recording attempts.
- Safety/authorization: the driver runs with least privilege
  (S1 sandbox for Coder slices; leader-run device lanes
  where sandbox cannot reach hardware, named explicitly).
  Generated UI or agent-proposed actions are never
  authorization; server-side authz and Ben's approvals
  decide. Secrets never enter artefacts: env examples carry
  dummy values, logs are scrubbed for tokens/PII before
  attachment, screenshots avoid real customer data or are
  cropped/redacted with the redaction noted.
- Cost bound: binding cost proxies are wall time and
  dispatches. One pilot unit (before + after + QA
  verification combined) defaults to at most
  15 minutes verification wall and 2 dispatches, where a
  dispatch is one subagent tasking. Token volume is
  recorded where the harness reports it
  (`unavailable:<reason>` otherwise) as non-binding
  observation, because token reporting is not uniform
  across lanes; if pilot data shows dispatch count is a
  poor cost proxy, that is a spec-amendment finding.
  Exceeding a bound stops and reports; raising it needs
  leader approval recorded in the brief.
- Execution boundary: driver/map code authored in the S1
  sandbox is reviewed (QA + Reviewer) before the leader
  executes it on a device lane; unreviewed code never
  inherits leader/device privileges. Read-only runs declare
  a network/mutation allowlist (endpoints + methods);
  Before execution the leader classifies the run read-only
  or write-capable: if mutation cannot be technically
  constrained or confidently excluded beforehand (app sync,
  navigation side effects), it is write-capable and needs
  write approval before it runs. Detecting mutation after
  the fact never retroactively authorizes it.
- Artefact home: exactly one per project, named in
  preflight before slice 2 (fuel default
  `.agent/verify/artefacts/` in the project repo); PRs link
  to it, never hold the only copy; access
  follows repo visibility; retention is 90 days from
  pilot end, then leader prunes;
  screenshots/traces are scrubbed before storage, and
  capture of secrets/PII into any store counts as a leak
  for the kill criterion, not only publication.

Project boundaries carried into every contract:

- Fuel: mobile-only changes; web/backend read-only reference;
  real-device lane (Realme) is the done evidence, unit/
  golden are not; test writes only in Ben-designated test
  stores; no raw UUIDs/PII in artefacts or logs.
- Aeroponics: pressable/displayed claims need ATmega8 ACK
  plus matching poll (Group 2 broadcast: poll only, per Ben
  2026-12-25); UI badges and publish success are not
  evidence; no dose-affecting action from a verification
  run; flash/deploy separate per-SHA approval; LAB evidence
  never stands in for field evidence.
- Embedded/thesis bench: HIL evidence stays separate from
  verify (project-harness), with device, date, approver.

## 5. Feature-map schema

Extends `templates/feature-map.md`; existing columns remain
valid. Each feature row/entry carries:

| Field | Rule |
| --- | --- |
| ID | Stable, never reused (`F-###` per project) |
| Feature | User's words, Vietnamese where the user is Vietnamese |
| Route | Entry point + ordered steps to reach the state |
| Selectors/keys | Stable test keys/accessibility ids preferred; text selectors only with locale noted; brittle selectors flagged |
| Preconditions | Seed, account role, flags, device/build constraints |
| Expected state | Observable end state, incl. error/empty states |
| Evidence | Artefact types that prove it (screenshot, state dump, API, poll) |
| Driver command | Exact command or route id the control surface runs |
| Owner | Role accountable for freshness (default: task owner who last touched the feature) |
| Updated | Date + commit/PR that last verified the route |
| Staleness check | How drift is detected: route smoke in verify, selector-miss failure, or scheduled re-run; a route not re-verified within 45 days is marked stale, not silently trusted |

Rules:

- Growth is per touched feature: a task that adds/changes a
  feature updates its row in the same PR; no separate
  backfill project. A feature absent from the map is
  explicitly Not verified by runtime verification (existing
  template rule, kept).
- The map lives in the project repo, one canonical home per
  project named in preflight. Fuel pilot canonical home is
  the existing `.agent/testing/feature-map.md` (routes,
  selectors, evidence); `.agent/features/` stays prose
  reference and links to map IDs, never a second route
  source. No third map may be created. ai-coworkers keeps
  only the template/schema. Existing rows lacking new
  fields are `legacy` until their feature is next touched;
  the checker (slice 1) warns on legacy, fails on new rows
  missing required fields.
- Authority split: `project-harness.json` is authoritative
  for machine fields (commands, budgets, allowlists);
  `.agent/verify/README.md` explains semantics and must not
  restate commands. Conflict = manifest wins, README fixed
  in the same PR.
- Staleness checks are read-only on every surface: route
  smoke never actuates (aeroponics poll-only, fuel
  read-only, no dose/store mutation). Stale window after
  the pilot: 45 days without re-verification marks a route
  stale; owner for untouched routes is the leader until a
  task touches the feature.
- State charts link from the row where the feature is
  multi-state (statechart skill stays opt-in, ADR-0011).
- Selector additions are code changes under normal review;
  adding a test key must not change user-visible behaviour.

## 6. Reproduction evidence (amended; intake withdrawn)

The original ticket-intake reproduction flow is withdrawn
(Ben, 2026-12-26: ticket management dropped, not needed).
No inbox, capture, triage, or classification step exists in
this spec. What remains, inside the existing hard-gate path:

- A bug/behaviour task's brief carries the root-cause
  hypothesis + failing reproduction (Lauren A+C rule); the
  before run uses the control surface on the reported
  version/build where feasible, else on main with the gap
  stated. Build identity, feature-map route ID, seed/state,
  and artefact are recorded with the task evidence.
- `fixed-on-main` may be claimed only with both runs
  (before fails on the reported version, after passes on
  main); otherwise the task records what was tried and what
  evidence would settle it. This is an evidence label in the
  brief/measurement row, not an intake classification.
- Boundaries unchanged: verification runs never fix on
  their own authority, never write production, never
  message third parties, and never mutate even a designated
  test store (fuel test stores live in the production
  system); test-store mutation belongs to the fix/
  verification task under its own approval. Reproduction
  against production data is read-only and only where Ben
  has already authorized that surface; otherwise seeded/
  test data only. Execution stays Muse-only (ADR-0009).

## 7. Skill evals with held-out cases (follow-up, non-binding)

Not part of pilot success/kill. This section freezes
intent only; binding rules need a separate spec/pilot
with a blinding mechanism (held-out cases held outside
the skill author's readable tree), per-case pass
thresholds, judge-disagreement adjudication, and a
tolerance for small-n swings. Defaults below are the
starting point for that spec, not ship rules yet.

Applies to core skills and any catalog skill at first pull
that will be reused. Workshop input: evals as tests for
agent behaviour with a rubric, independent runs, judge model
as second reader (00:19:18, self-report).

Requirements:

- Each eval: task set split into visible cases (author may
  tune) and held-out cases (author cannot see; leader or
  QA holds them). Minimum pilot bar: 5 visible + 5 held-out
  per skill, or a recorded reason the skill class cannot
  support it.
- Rubric scores observable outcomes (artefact produced,
  gate respected, scope kept), not style. Deterministic
  checks first; model judge only where determinism cannot
  reach, with judge disagreement recorded.
- Run protocol: fresh context per case, pinned skill
  version, model/effort recorded; results stored with the
  skill (path named in plan), never only in chat.
- Proposed ship rule for that future spec: held-out pass
  rate must not regress versus the
  previous skill version; a visible-only improvement with
  held-out regression is a bounce.
- Cost bound: eval runs declare dispatch/token budget in
  the brief; evals are measurement, not a new approval.

## 8. CI/static invariant promotion rule (follow-up, non-binding)

Not part of pilot success/kill. Binding adoption needs
its own spec: finding-class taxonomy and counting window,
numeric false-positive budget with exception approver,
and a fallback when the self-hosted runner is offline.
The ladder below is the proposed shape.

Trigger: the same review/QA finding class appears in 2+
tasks, or once with escaped-defect impact. Owner: Reviewer
proposes, Architect/leader decides, Coder implements in a
normal task. Promotion ladder, cheapest first:

1. Template/brief field (prose) — only if not mechanizable.
2. Deterministic checker/lint/architecture test in verify.
3. CI gate — only with false-positive budget and exception
   path recorded (owner + reason + expiry, harness-waiver
   shape).

Each promoted rule records: failure it prevents, example
that escaped, false-positive expectation, exception path.
Rules that fire falsely twice get fixed or demoted at the
10-task review; a rule nobody can explain is removed.
This extends the existing correction-to-rule loop; it adds
the trigger and budget, not a new gate.

## 9. Pilot design and metrics

Pilot: fuel-mobile-app. Eligible unit = a real fuel
UI/flow task that reaches Coder dispatch through the
normal Step 0 + brief path. Pilot takes the first 10
consecutive eligible units after slice 2 lands, or
4 weeks, whichever ends first; no selection, no skipping.
Composition floor: at least 6 verifiable units (P1/P3
denominator: units where before/after verification was
physically possible). Below that floor the pilot is
inconclusive, not a pass, and returns to Ben. Units
blocked solely by Ben login/device availability stay in
the eligible count, leave the verifiable denominator, and
are reported as external blockage; more than 4 such units
makes the pilot inconclusive overall.

Baseline (slice 0, before slice 2): last 10 consecutive
fuel UI/flow tasks from the measurement log, each at
least 14 days mature at extraction; record per-unit
fix_rounds, interventions, escaped defects, qa_blocks,
gate_reminder, e2e_min. Comparisons are per-unit rates,
never raw totals, so pilot n=6-9 stays comparable. New
fields have no baseline and are judged against absolute
criteria. If a baseline field is `unavailable:<reason>`,
its criterion is inconclusive and returns to Ben; it
never silently passes.

Metrics per unit (extend measurement row, no new log):

- `verify_artefact`: none / before-after-screenshot /
  before-after-state / before-after-both / after-only;
  `driver_declared`: yes/no.
- `verify_min`, `verify_dispatches` (per unit, all runs
  combined), `verify_tokens` (reported or
  `unavailable:<reason>`, non-binding observation).
- `driver_maintenance_min`: driver/selector fixing time,
  logged by task owner, leader spot-checks.
- `verdict_changed`: yes/no, judged by QA/Reviewer.
- `feature_map`: row-added / row-updated / stale-caught /
  stale-clean-check / none-with-reason. `legacy` alone
  does not satisfy the staleness criterion.
- Existing: `qa_blocks`, `fix_rounds`, `failure`
  (escaped <=14d), `gate_reminder`, interventions, e2e_min.

Pain traceability: P1 -> artefact rate + verdict_changed;
P3 -> feature_map values on verifiable units. P2 is
withdrawn; P4/P5 are out of pilot scope (sections 7-8).

Success criteria (all; escape criterion judged at the
maturation checkpoint 14 days after the last pilot unit
closes; no rollout decision before that checkpoint):

- At least 80% of verifiable units close with
  before-after artefacts and `driver_declared=yes`.
- Per-unit fix_rounds and interventions each no worse
  than baseline per-unit rates; verify_min median at
  most 15 over verifiable units.
- Every verifiable unit records a real staleness outcome
  (row-added/row-updated/stale-caught/stale-clean-check);
  `none-with-reason` on more than 2 units fails P3.
- At maturation: pilot escaped defects per unit no more
  than baseline per unit. If baseline is zero and pilot
  has one escape, the criterion fails as written; Ben may
  still approve rollout after cause review, recorded as
  a waiver of D7, never as a pass.

Kill criteria (any one stops rollout; leader halts new
pilot units within the same session, records trigger in
measurement row and status board, Ben decides restart):

- Driver maintenance over 20% of total pilot e2e_min.
- `verdict_changed=no` on 5 consecutive verifiable units
  with before-after artefacts.
- Median verify_dispatches over 2 or median verify_min
  over 15 across any 5 consecutive verifiable units.
- Any production write, secret/PII capture into a store,
  or unauthorized action from a verification run.
  Immediate stop, incident log, Ben decides restart.
- Two or more units blocked solely by driver/map defects.

Rollout after pilot: only on Ben's word after maturation,
one project at a time, aeroponics second with its ACK/poll
contract written before any run. Sections 7-8 never ride
this rollout.

## 10. Roles and gates integration

- BA: flags verification surface needs in SRS (which
  features need runtime evidence); no driver design.
- Architect: owns control-surface contract + research-first
  checklist for driver tooling (official docs for the
  chosen driver, pinned versions) at plan.
- Coder: implements driver/map rows inside task scope;
  sandbox rules unchanged (S1); device lanes leader-run
  where named.
- QA: maps acceptance to feature-map routes, runs
  before/after, marks absent routes Not verified.
- Reviewer: checks artefact identity (build, seed, route),
  not just presence; proposes invariant promotions.
- Leader: measurement rows, kill-criteria watch.
- Gates: verification gate gains the contract reference;
  project-harness manifest gains fields (plan detail);
  hard/research/queue/incident gates unchanged. No new gate
  unless pilot evidence shows a failure class none of these
  catch — that claim needs its own spec amendment.

## 11. Risks and alternatives

Risks:

- Driver brittleness (selector churn) → stable keys rule,
  staleness check, kill criterion on maintenance share.
- Evidence theatre (screenshots nobody reads) → machine
  check paired with human artefact; kill criterion.
- Token/time blowup → per-run budget, verify_min metric,
  no fixed verification token share.
- Scope creep into ticket management/dashboard →
  non-goals; OpenUI remains catalog-only.
- Privacy leak via artefacts → scrub/redact rule, synthetic
  seed default, immediate-stop kill criterion.
- Fuel production-data exposure → test-store-only writes,
  read-only elsewhere, Ben-designated stores only.

Alternatives considered and rejected:

- Ticket management in any form: dropped by Ben
  2026-12-26 (amendment above); reopen only on his word.
- One shared cross-project driver framework: projects differ
  (Flutter device, ESP32 bench, web); a shared abstraction
  now is AI slop risk. Contract is shared, drivers are not.
- Full feature-map backfill per project: documentation
  project with stale-on-arrival risk; per-touched-feature
  growth instead.
- Cloud triage agents (workshop Benny pattern): single Mac,
  $0 CI, S1 boundaries; not adopted.
- New verification gate: existing gate already states the
  rule; the gap is contract + measurement, not another gate.

## 12. Rollout slices (after #1, plan needs #2)

- Slice 0: baseline extraction only (no pilot unit
  selection; units are first-10-consecutive per section 9).
  Docs only.
- Slice 1: schema/contract templates in ai-coworkers
  (feature-map template extension, harness manifest fields,
  verification-gate pointer) + checker updates. No project
  runtime change.
- Slice 2: fuel control surface + map rows for the
  driver-proof route.
- Slice 3: pilot run (10 consecutive eligible units) +
  maturation checkpoint. Skill evals/invariant promotion
  are separate follow-up specs, not pilot slices.
- Slice 4: pilot review against section 9; rollout/kill
  decision to Ben with measurement evidence.

Each slice: Step 0 + brief + QA/Reviewer + CI green exact
SHA before merge. Fuel slices additionally keep Ben's
standing gate: no push/merge/release/deploy without his
approval for that batch. This spec PR merges only after
Ben Approval #1 (spec freeze); implementation slices wait
for Approval #2 (plan).

## 13. Decisions needing Ben at #1

| # | Decision | Recommended default |
| --- | --- | --- |
| D1 | Pilot project | fuel-mobile-app (mobile-only) |
| D2 | Artefact home + privacy (amended; ticket storage withdrawn) | One artefact home per project; scrub before storage; repo-visibility access; 90-day artefact retention from pilot end |
| D3 | Pilot size (amended) | 10 consecutive eligible units or 4 weeks; at least 6 verifiable or inconclusive |
| D4 | New gate? | No; extend verification + harness |
| D5 | Verification-run authority (amended) | Read-only by default; write-capable needs write approval; never write prod/test stores on run authority |
| D6 | Skill evals + invariant promotion | Non-binding follow-ups, separate spec/pilot each |
| D7 | Success/kill criteria (amended) | Section 9 as amended, binding |

## References

- Lauren Tan workshop, <https://youtu.be/Cmoh-yR-usA> —
  chapters 00:07:30, 00:11:54, 00:14:56, 00:19:18, 00:24:22,
  00:41:06, read via transcript notes, not directly
  verified against the recording. Practitioner
  self-report; PR/token figures not relied on.
- Repo at origin/main `decee04`: docs/gates/verification.md,
  docs/gates/preflight.md, docs/gates/hard-gate.md,
  docs/gates/research-first.md, docs/gates/project-harness.md,
  docs/workflow.md, docs/measurement.md, docs/pain-points.md,
  templates/feature-map.md, templates/task.md.
- Fuel `.agent/features/` + `.agent/testing/feature-map.md`
  and aeroponics `.agent/incidents/` inspected read-only
  2026-12-26 (existence/structure only).
