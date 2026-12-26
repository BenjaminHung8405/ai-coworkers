# CATALOG-OPENUI (Ben approved 2026-12-26, catalog-only)

- ID CATALOG-OPENUI | Project ai-coworkers | Roles: Leader +
  Architect (this brief) + Coder + QA + Reviewer (why: catalog
  admission + cap compression needs independent fact-preservation
  check) | Trust: D0, public upstream facts only
- Lane standard (docs/gates/lanes.md) | Effort low: one catalog
  entry + compression + measurement row; no code, no install
- Approvals: Ben approved OpenUI vet-on-first-pull catalog entry
  only, no install/scaffold. Merge: standing ai-coworkers
  authority (QA + Reviewer PASS, CI green exact SHA, leader
  verifies); stacked base must land first (below)
- Attestation: Ben understands he is approving a catalog pointer
  that is pulled only on a real generative-UI task, not adopting
  OpenUI now. Evidence that would change it: license/pin mismatch
  on QA spot-check, or cap fit requiring a cap raise or dropping
  vetting facts (either stops the task, see Cap strategy)
- Goal: add smallest schema-complete `openui` entry to
  `docs/catalog.md` within the existing 6400 cap
- Input: this brief; official facts verified 2026-12-26 (below)
- Output: `docs/catalog.md` entry + compression,
  `docs/measurement.md` row #21 at closure, Outcome here

## Preflight (Step 0) PASS, no waiver

Worktree `/tmp/wt-openui-catalog`, branch `task/catalog-openui`
stacked on `origin/task/karpathy-loop1-measurement` `b5b7b54`
(PR #21, itself stacked on PR #20); clean tree at brief time.
Main clone `/Users/benjaminhung8405/Code/ai-coworkers` and its
untracked `docs/handoffs` untouched. Verified locally
2026-12-26 (`/opt/homebrew/bin/node
scripts/check-instruction-budget.mjs --expect-descriptions 7`;
plain `node` is not on non-interactive SSH PATH): catalog
6328/6400 tok (25309 chars, headroom 72 tok = 291 chars),
H1 1799/1800, 32 full entries. Runner `mac-mini-ai` offline:
local gates only until Ben restarts it; no merge claim without
CI green on the exact SHA. Structure/charter/SRS/ADR: existing
harness repo, catalog §4.3 governs admission; ponytail/graphify/
superpowers: no code surface, not pulled. Dirty/DO-NOT-TOUCH:
none in worktree; main clone above. Harness gap: none claimed.

## Research-first

Trigger: YES — external framework/runtime behaviour (rendering,
contracts, actions, paid Gateway/Cloud boundary), even though
this task installs nothing. UI/design catalog check: done —
catalog UI skills (`hallmark`, `ui-ux-pro-max`,
`design-taste-frontend`, `modern-web-guidance`, `astryx`,
`antialgorithm`) design/build ordinary UI; OpenUI is runtime
generative UI, a different class, so no existing entry covers
it and none is displaced. `ag-ui` is a protocol/integration
candidate, not a catalog entry; this task does not add it.

### Attestation (gate §Attestation)

Read (Architect, 2026-12-26): `docs/gates/hard-gate.md`,
`docs/gates/research-first.md`, `templates/task.md`,
`docs/tasks/catalog-mobile-shortlist.md` (precedent: catalog-
only, compress-first, fix-round fact restoration),
`docs/catalog.md` header/UI entries/tail, `docs/measurement.md`
tail (row schema, factory six metrics, Karpathy loop-1 fields
from row #20, rows #19-#20). Upstream facts leader-verified
2026-12-26 from official source `thesysdev/openui` (repo,
README, LICENSE, releases; main `10e7c709`): MIT, created
2024-12-02, ~26k stars, latest release
`@openuidev/vue-lang@1.3.2` 2026-12-23, renderers
React/Vue/Svelte/Angular/SwiftUI/Jetpack Compose + channels,
controlled rendering to registered components with Zod typed
contracts, framework free/open source, Gateway/Cloud optional
paid usage, vendor benchmark claim up to 67% fewer tokens than
JSON. QA spot-check (QA selects sample, before freeze/dispatch
per gate): 1-2 of {pin `10e7c709` + MIT license; README
renderer list + registered-components/Zod claim}. Failed
spot-check returns brief to Architect; no dispatch.

Applicable: controlled-rendering/action boundary, pull trigger,
pilot measurement, paid-service boundary, pin/license.
Rejected + why: (1) install/scaffold now — Ben approved
catalog-only, no real generative-UI task exists yet;
(2) 67% token claim as fact — vendor benchmark, unmeasured
here, entry labels it a claim; (3) Gateway/Cloud adoption —
optional paid usage, needs explicit spending approval at pull;
(4) `ag-ui` entry in same batch — protocol candidate, no
source+trigger frozen, separate task; (5) stars/recency as
quality proof — maturity signal only, vetting happens at pull;
(6) replacing ordinary-UI catalog skills — different class.

### Frozen checklist (sourced = official facts above)

1. Init/config (sourced): catalog-only now; at pull, pin exact
   renderer package/version in the project, register components
   + Zod contracts before any generated UI renders.
2. Process/flow (sourced): agent emits OpenUI -> controlled
   render to registered components only -> user action returns
   through registered action surface. No free-form DOM/code.
3. Timing/rate: N/A this task (nothing runs); at pilot, record
   render latency + token count per screen vs JSON baseline.
4. Runtime/host (sourced): renderer must match project stack
   (React/Vue/Svelte/Angular/SwiftUI/Compose); channels only if
   the project already uses that channel.
5. Error/recovery (inference, pilot test proves): invalid/
   unregistered component or contract mismatch must fail
   visibly with a static fallback screen, never partial silent
   render; count render errors in the pilot.
6. Lifecycle (sourced/inference): entry lifecycle per catalog
   header (3 positive pulls = core candidacy; never pulled
   after 20 measured tasks = deleted); Usage verdict after
   first pull. Pin drift re-vetted at pull, not auto-updated.
7. Errata/pitfalls (inference): generated UI/action is never
   authorization — server-side authz/gates remain authoritative
   for every action (ticket approve/reject etc.); vendor token
   claim unmeasured; Gateway/Cloud is the paid boundary.
8. Acceptance per item: QA maps 1/2/4/6 to entry text +
   spot-check; 3/5/7 to the pilot plan recorded in Use
   when/Pull (executed only at first pull, verdict -> Usage).

Pull trigger (exact): a real agent UI / ticket-status-approval
dashboard or generative-UI project. Pilot one screen; measure
tokens vs JSON baseline, render errors, action control (every
action server-authorized, no unregistered action executable).

## Selection

- Class: runtime generative-UI framework (catalog pointer,
  vet-on-first-pull); failure mode prevented: adopting a
  generative-UI runtime ad hoc, unpinned, with generated
  actions treated as authorized.
- Skill: none pulled (core/mirror only); catalog admission is
  the work. Rejected: `writing-skills` (not authoring a skill),
  UI builders (ordinary UI, see catalog check).
- Cost/8000: brief + catalog header/entry only, well under.
- Lands at: `docs/catalog.md` `## Entries`, after
  `antialgorithm` (UI cluster), before `mobile-android-ios-ops`.

### Proposed entry (exact text, 843 chars = 211 tok ceil(chars/4))

```markdown
### openui

- Source: thesysdev/openui@`10e7c709` (MIT, created 2024-12-02, ~26k stars; framework OSS, Gateway/Cloud paid optional)
- Vetting: 2026-12-26 catalog-only (Ben; no install/scaffold); React/Vue/Svelte/Angular/SwiftUI/Compose renderers+channels; controlled render, registered components, Zod contracts; vendor claim ≤67% fewer tok vs JSON, unmeasured
- Use when: real agent UI/ticket-status-approval dashboard/generative-UI project; pilot 1 screen, measure tok/render errors/action control
- Not when: ordinary UI (catalog UI skills win); ag-ui=protocol candidate, not entry; generated UI/action ≠ authorization, server authz/gates remain
- Cost: runtime+renderer at pull; Gateway/Cloud spend needs approval
- Pull: vet-on-first-pull at pin in project; register components/actions, server authz; verdict→Usage
- Usage: never pulled
```

(843 chars includes heading, blank lines, trailing blank line
as inserted.) Schema = same 7 fields as every full entry
(Source/Vetting/Use when/Not when/Cost/Pull/Usage); no
pack-index deviation needed (single framework, not a skill
pack). Latest-release fact (`@openuidev/vue-lang@1.3.2`,
2026-12-23) stays in this brief, not the entry: renderer
packages version independently, exact package pin is set at
pull; entry pin is the repo main SHA.

## Cap strategy (hard constraint)

Catalog 25309 chars / 6328 tok, cap 6400 = 25600 chars,
headroom 291 chars. Entry alone: 25309 + 843 = 26152 chars =
6539 tok, over cap by 552 chars. Ben did NOT authorize a cap
raise for this task (contrast CATALOG-MOBILE 2026-12-22).
Therefore Coder compresses existing catalog prose by >=552
chars, target >=620 chars (final <=25532 chars / <=6383 tok,
>=17 tok spare for the first Usage verdict), schema-preserving:
no entry field, pin, license, trigger, Usage line, owner path,
or vetting fact dropped (mobile fix-round-1 lesson: owner paths
+ Usage `never pulled` were restored after over-compression).
Ordered compression plan (estimates; Coder reports actuals):
(1) repeated pack-index Pull lines -> shorter equivalent
(~100 chars); (2) header lifecycle/cap-history tightening,
keeping 6400 + date + reason (~80); (3) verbose Vetting lines
(`ui-ux-pro-max`, `astryx`, `flutter-agent-plugins`,
`addyosmani-agent-skills`) connective/abbreviation trims, every
named skill/fact kept (~150); (4) candidate/parked/source-index
lines connective trims, every rejection reason kept (~200);
(5) repeated `catalog-only (Ben; pack-index §4.3)` -> shorter
equivalent keeping date/Ben/pack-index (~60). QA audits the
compression diff fact-by-fact against the pre-task catalog.
STOP condition: if >=552 chars cannot be freed without dropping
a fact/field or raising the cap, stop and report to leader/Ben
with the shortfall number; do not raise cap, do not shrink the
openui entry below the frozen text, do not merge over cap.
H1 is 1799/1800: this task touches no H1 file.

## Scope

- Allowed (Coder): `docs/catalog.md` (entry + compression),
  `docs/measurement.md` (row #21 at closure only), Outcome
  section of this brief. Sandbox: docs/sandbox-ops.md, slice =
  this worktree only; leader pushes.
- DO NOT TOUCH: main clone + its untracked `docs/handoffs`;
  `docs/status.md` (leader is sole writer); gates, workflow,
  templates, roles, skills, scripts, CI (cap unchanged, no
  checker change); PR #20/#21 branches; fuel; any install,
  scaffold, package.json, Gateway/Cloud account or spend.
- Contracts/data: none. Dependencies: stacked on PR #21 on
  PR #20 — merge order #20 -> #21 -> this; if base moves,
  rebase + recount catalog before QA.
- Risks+rollback: compression silently dropping a vetting fact
  (mitigated by QA fact audit); entry read as adoption approval
  (mitigated by Vetting/Not when text). Rollback = revert the
  catalog hunk; nothing installed, nothing to uninstall.

## Queue / Checkpoint / Budget

Running: this task only in worktree; Review: QA then Reviewer.
Blocker: runner `mac-mini-ai` offline (CI/merge), not local
work. Record: this brief. Budget: 1 Coder dispatch + fix
rounds as QA/Reviewer require; over -> stop + report.

## Red-Before-Green

Failing condition first (arithmetic, verified above): entry
inserted without compression = 6539/6400 tok, budget script
FAIL. Green = same script PASS with entry present and
compression diff fact-audited. Bug: N/A (not a bug task; no
root-cause/repro fields). Unclear/1 failed fix ->
`systematic-debugging` per template.

## Acceptance -> tests

- [x] QA citation spot-check PASS pre-dispatch (gate §Attestation)
- [x] Entry text exact as frozen, 7-field schema, placed after
      `antialgorithm`; pin/license/trigger/security/paid
      boundary present
- [x] `/opt/homebrew/bin/node
      scripts/check-instruction-budget.mjs
      --expect-descriptions 7` PASS; catalog <=6400 with
      before/after chars+tok reported; H1 still 1799/1800
- [x] Compression >=552 chars, fact-by-fact QA audit: no pin,
      license, trigger, Usage, owner path, vetting fact lost
- [x] `node scripts/extract-metrics.mjs` + `--demo` PASS
      (row #21 schema); `node
      scripts/check-correction-rules.mjs --mode=schema` PASS;
      `git diff --check` clean; markdown lint per CI if
      available locally
- [x] Diff touches only allowed files; nothing installed;
      no cap/script/CI change
- [ ] CI green exact SHA once runner back; QA PASS + Reviewer
      APPROVE; leader verifies diff + budget independently

## Ready

- [x] Lane/roles/approvals; goal/scope/contracts
- [x] Preflight/selection/reuse (catalog schema + mobile
      precedent reused, no new mechanism)/research-first; budget
- [x] Hard gate: Step 0 + this brief before Coder dispatch
- [x] QA spot-check PASS pre-dispatch (pin/license + renderer/Zod)

## Measurement closure (row #21 plan)

Leader appends row #21 at closure per `docs/measurement.md`
schema: date, CATALOG-OPENUI, ai-coworkers, roles, prescriptive,
skill none pulled (catalog admission; vet-on-first-pull) verdict
n/a, artefact = commits + diff files/add/del + catalog
before/after tok, 1st CI / fix rounds, review verdict/rounds,
escaped `pending-14d` revisit merge+14d, wall/dispatches, load
est., tokens unavailable unless platform reports, drop, silence,
Ben approvals (1: catalog-only, no install), tier D0, sec
out-of-scope 0 / secrets 0. Canonical token (loop-1 schema,
from row #20):
`metrics: type=harness lane=standard e2e_min= failure=pending-14d rework_min= fix_rounds= qa_blocks= gate_reminder= batch_files= batch_add= batch_del= interventions= review_wait_min= cost=`
with `unavailable:<reason>` for unknown numerics, never 0/
estimated; `qa_blocks` = blocking QA/Reviewer findings count.

## Outcome

Done locally 2026-12-26, stacked on PR #21: openui entry exact
frozen text after `antialgorithm`; catalog 6328 -> 6376/6400 tok
(25309 -> 25503 chars, compression 649 chars, cap unchanged),
33 full entries, H1 1799/1800. QA citation spot-check PASS
pre-dispatch; QA PASS 0 blocking (fact-by-fact compression
audit); Reviewer APPROVE 0 blocking, minors: first-pull brief
must test invalid/unregistered component fail-visible + static
fallback and no unregistered action executable; Gateway/Cloud
approver = Ben at pull. Local gates PASS (budget, extractor
demo+real, CR schema, diff-check); markdown lint CI-only, not
run locally (no install). Runner `mac-mini-ai` offline: CI not
green, merge blocked until runner back and stack lands
#20 -> #21 -> this. Measurement row #21 appended. Nothing
installed/scaffolded.
