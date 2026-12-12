# Plan — Execute the ai-coworkers rebuild

- Date: 2026-12-12
- Author: Architect (Discovery step 2 of 3: BA → Architect → QA)
- Status: DRAFT for Ben Approval #2 — nothing in this plan is
  executed until Ben approves it. Amended 2026-12-12 after QA
  FAIL (3 must-fix: RB-6b/RB-9 count arithmetic, CR-001
  `--mode` contract, RB-2a/RB-4a-b checkable criteria; plus
  3 minor observations) — QA re-check of the amended lines
  pending before Approval #2.
- Frozen spec: `docs/tasks/discovery-rebuild.md` (2,466 lines,
  Approval #1 closed 2026-12-12, spec §11). This plan is written
  against that spec and does not edit it. Any change to the spec
  is a superseding decision by Ben, recorded as such.
- Base verified 2026-12-12 14:13 +07: branch `discovery/rebuild`
  at `146125d`, `origin/main` at `e492e72`, diff vs main is
  2 files, docs-only. Architect M1 checkpoint commit `85d8b0f`
  (checkpoint file only) landed on top during drafting.
- Checkpoint: `docs/tasks/rebuild-plan-checkpoint.md`, updated at
  every milestone and at least every 15 minutes of active work
  (spec §4.8 pain 11, §10 Q14). Checkpoint updates land as small
  docs commits, separate from content commits, so a checkpoint
  commit never smuggles content and a content commit never hides
  a missing heartbeat.

## 0. Decision requested at Approval #2

Ben is asked to approve, amend, or reject:

1. The execution order in §3 (RB-0 … RB-10, refining spec
   T1–T9), including the two sequencing choices that differ in
   shape from a literal T1→T9 read: the budget script lands
   before the harness rewrite in dual mode (§3, RB-3), and
   CR-001 lands immediately after the harness rewrite, in the
   same branch sequence (RB-5), per spec §8 T3/T4.
2. The per-step verification criteria in §4, including the
   mandatory negative demos. A step whose negative demo does
   not fail as specified does not land; there is no
   "fix it after merge" path for a gate.
3. The open execution choices decided in §9 (branch strategy,
   commit granularity, mirror quarantine instead of immediate
   mirror deletion, watchdog implementation, status-board cap
   enforcement, disposition of the spec/plan/checkpoint files
   themselves, Factory C counting start).
4. The scope boundaries in §1: F1 thumbnail and npm/pnpm are
   OUT of rebuild execution; every security execution step
   (§7) needs Ben's separate approval and is **not** approved
   by approving this plan.

Approving this plan authorizes RB-0 … RB-10 as specified,
including the deletions Ben already granted authority for at
Approval #1 (§10 Q10), in the order and with the guards this
plan sets. It does not authorize: any security execution step
(§7), deletion of stale branches (§6.7), touching fuel, vm06
outside approved scope, aeroponics, render, or
smart-irrigation, or a git history rewrite (rejected in spec
§8.1/§9).

## 1. Scope

### 1.1 In scope (rebuild execution)

Everything the frozen spec classifies and sequences: ADR-0013,
the catalog, the harness rewrite, the budget/CR-001/watchdog
mechanism, deletion of the 27 CATALOG/REMOVE skill dirs and
the §5 REMOVE archive files, the mirror reduction 37 → 10 with
hash manifest, lint-all completion, merge to main, and the T9
real-task verification gate. Classification is frozen
(6 KEEP + `muse_mac_work` as 7th core / 21 CATALOG / 6 REMOVE;
caps H1 1800 / H2 3400 / catalog 6000 / per-task skill soft
cap 8000; vet on first pull; mirror 37 → 10 with
`jev_decisions` and the 2 VM-only personal skills not removed
under this spec — spec §10 Q1–Q4, Q11). This plan does not
re-litigate any of it.

### 1.2 Out of scope, with reasons

- **F1 thumbnail fallback (render repo) — OUT of rebuild
  execution.** Ben decided remove-fallback + fail-loudly
  (spec §10 Q6), with the recorded caveat: that understanding
  was stated to Ben for correction if wrong; if Ben corrects
  it, the correction is a superseding decision, not a silent
  edit. The caveat is carried verbatim into the status-board
  decisions table at RB-4 and into the F1 task brief whenever
  it is dispatched. Why out: it is a product-behaviour change
  in a different repo (`techdailyvn-render`) with its own CI,
  its own deploy path, and a daily-cron failure mode (a
  missing article image becomes a failed edition, by design).
  Folding it into the rebuild would (a) confound T9 — a render
  failure during verification week would be indistinguishable
  from a harness failure; (b) put a cron-affecting change on
  the rebuild's merge critical path; (c) mix two repos'
  rollback stories. It becomes a separate task, dispatched
  under the rebuilt harness after RB-9 (or earlier only if
  Ben explicitly orders it), with its own brief, selection
  record, and measurement row. It is in fact a good T9
  candidate if it is the next real task Ben needs — that is
  Ben's call at the time, not pre-committed here.
- **npm/pnpm (aeroponics) — OUT, follow-up only.** Ben decided
  "choose what the aeroponics UI side uses"; execution is a
  separate aeroponics task outside the rebuild (spec §10 Q8).
  This plan does not plan its execution and does not touch
  aeroponics. The only rebuild-side action is the status-board
  decisions-table entry at RB-4 recording the decision and
  that execution is a separate task. No lockfile, CI, or code
  in aeroponics is read or changed by any RB step.
- **Security execution — gated separately (§7).** Tiers and
  order are approved (spec §10 Q12); execution is not. §7
  sequences the steps so the rebuild never blocks on them.
- **Stale-branch deletion — housekeeping, Ben's call (§6.7).**
  Inventoried at RB-0, not deleted by any RB step.
- **Smart-irrigation `ci/github-actions` tip commit** — board
  entry only (spec §7), another repo's bookkeeping.
- **Skill queue execution** (`rust-anything` build,
  `agent-desktop`, `app-store-compliance`, `last30days`
  pilots) — paused; catalog candidate notes only (spec §7).
  `rust-anything` execution stays held ("chưa khoan").

### 1.3 Standing boundaries for every RB step

Fuel off-limits entirely. vm06: no self-initiated use outside
approved scope, read-only included — no RB step needs vm06.
No other repo is modified. Untracked
`docs/handoffs/FIX-MQTT-*.md` files (10) are never staged,
moved, or deleted. Agent-instruction files in English. Every
RB step is dispatched with a brief carrying checkpoint
milestones, allowed scope, and DO NOT TOUCH (the rebuilt
template from RB-4 onward; the current template plus explicit
checkpoint fields before that — the rebuild practises pain-11
discipline on itself from RB-0, it does not wait for RB-5 to
start).

## 2. Execution principles

These bind every step; §4 turns them into checks.

1. **Catalog before deletion, references before deletion,
   mirror after repo, CI green at every commit** (spec §8).
   No intermediate tree has a dangling reference, a missing
   gate, or a red check. A step that cannot go green stops
   and reports; no check is weakened to pass (gates/ci.md
   rule, spec §8.2).
2. **One RB step = one logical commit** (two where §3 says
   so), pushed to the execution branch, CI observed green on
   that SHA before the next step starts. Basis: rollback (§8)
   is per-commit revert; a multi-step commit makes revert
   all-or-nothing. Cost: more CI runs (~10 s each per
   `docs/ci.md` — negligible against the 2,000 min/month
   allowance) and more leader verification passes. Accepted.
3. **Negative demo before trust.** Every gate change (budget
   caps, unknown-flag rejection, lint-all, CR-001, mirror
   check) is proven by a seeded violation that fails exactly
   the intended job, then the seed is removed and the removal
   is itself verified (diff shows no seed residue). Demo
   evidence (command, exit code, job name) is recorded in
   the step's handoff and, for CR-001, in the registry row.
4. **Extraction before deletion.** Nothing is deleted until
   what must survive it exists elsewhere and QA has checked
   the extraction (catalog entries vs vetting log, memory
   lessons vs role cards, pilot baseline vs measurement-log
   header). Deletion commits contain deletions only — no
   extraction edits ride along, so the deletion diff is
   auditable as pure subtraction.
5. **Measurement and pain register land before the first
   deletion** (RB-4), so every later step — and the first
   real task — is already measured (§10). The rebuild does
   not get to be the last unmeasured project.
6. **No new banking during execution.** No catalog entry,
   skill, gate, or harness section is added during RB-0…RB-9
   beyond what the frozen spec specifies. A genuinely needed
   addition stops the step and goes to Ben as a superseding
   decision, not as a drive-by. This is the self-banking
   guard (§6.8).

## 3. Execution order — RB-0 … RB-10

Branch strategy (decided in §9.1): execution continues on
`discovery/rebuild`, the branch that already carries the
frozen spec and this plan. There is no separate execution
branch and no intermediate merge of spec-only content to main.
RB-9 merges the whole branch to main by the established
branch-green-then-push-same-SHA flow (spec §8 T8).

Dependency summary (each step also lists its own):

```text
RB-0 preflight ──► RB-1 ADR-0013 ──► RB-2 catalog ──► RB-3 budget script
                                                              │
RB-4 harness rewrite ◄────────────────────────────────────────┘
   │
   ├──► RB-5 CR-001 + watchdog
   ├──► RB-6 deletions (archive, then skills)
   │         │
   │         └──► RB-7 mirror 37→10 + manifest
   │                   │
   └──► RB-8 lint-all + docs/ci.md ──► RB-9 merge ──► RB-10 T9 gate
Security track S1→S2→S3 (§7): parallel, individually gated,
   never on the RB critical path.
```

### RB-0 — Preflight and baseline (no repo content change)

Depends on: Approval #2. Spec mapping: pre-T1 guard work the
spec implies (§8 order, §8.1 risks) but does not name as a
step; naming it is this plan's addition, because every later
verification criterion compares against a baseline and a
baseline taken after changes start is worthless.

Actions:

- `git fetch`; record `origin/main` and branch SHAs; confirm
  main has not moved since the freeze in a way that touches
  classified files. If main moved, rebase-or-merge decision
  goes to the leader before RB-1 — never a silent rebase of a
  branch carrying a frozen spec (rebase rewrites the spec
  commit's SHA and breaks every recorded reference to it;
  merge preserves them).
- Baseline inventory, written to
  `docs/tasks/rebuild-execution-log.md` (created here, deleted
  at RB-10 closure after its summary moves to the measurement
  log — §9.6): tracked file count `B` and total bytes
  (`git ls-files`), measured **before** the execution log
  itself is created (the log is addition `A0`, §3 RB-6), so
  the baseline never contains its own record; every later
  step records its added/deleted file counts in the log
  under the `A*`/`D*` terms defined at RB-6, at the step
  where they happen, and deletion steps also record the
  exact deleted bytes (summed from the RB-0 baseline tree).
  No exact byte total is tracked across steps: RB-1…RB-5
  edits to existing files change their sizes, so a byte
  total cannot be derived from additions/deletions alone
  (§3 RB-6 states the discipline that replaces it). Also:
  per-directory counts for `docs/skills/`, mirror directory
  list (37) with SHA-256 manifest of all 37 dirs taken on the
  VM, branch inventory (local + remote), lint error count for
  the 7 core skill dirs specifically (they survive the
  `docs/skills/**` ignore removal at RB-8; their error count
  must be known before RB-8, not discovered by it), current
  budget numbers, current CI run status on the branch head.
- Reference sweep: grep the harness (workflow, roles, gates,
  templates, tooling, principles, README, status) for every
  CATALOG/REMOVE skill name and every §5 REMOVE path. The
  output is the dangling-reference checklist RB-4 must zero
  out and RB-6 verifies against. Grep terms are generated
  from spec §5/§6 lists, not typed from memory.
- Confirm the 10 untracked FIX-MQTT handoffs are present and
  record `git status` so later steps can prove they were
  never staged.

Why first: RB-2's row-by-row QA, RB-6's count checks, RB-7's
mirror guard, and RB-8's lint scope all need a "before"
number recorded by someone other than the step being checked.

### RB-1 — ADR-0013 (spec T1)

Depends on: RB-0. Write `docs/decisions/ADR-0013-*.md`: the
rebuild decision, superseding the banking premise; record
that ADR-0001/0003/0005/0008/0009/0010/0011 stand (spec §8
T1), the frozen classification and caps by reference to the
spec (not by copying 2,466 lines into an ADR), Approval #1
and #2 dates, and the deletion authority scope. Spec status
line already reads frozen; RB-1 does not edit the spec.

Why before catalog: the catalog is the first artefact that
embodies the new premise; the decision record that authorizes
the premise lands first, so no commit in the sequence lacks a
decision above it (pain 9).

### RB-2 — Catalog (spec T2)

Depends on: RB-1. Two commits: RB-2a the 21 full entries,
RB-2b candidate notes + parked entry + rejected/retired
source index + reference source index. Split basis: 21
entries at ≤150 tokens average is ~3,150 tokens of new prose
(spec §4.2 arithmetic) — one reviewable unit; the index lines
(~40 × 25 tokens) are a different review act (completeness
against the vetting log, not entry quality). One commit for
both would force QA to do both checks on one diff.

Content per spec §4.3 schema and §8 T2: 21 CATALOG entries
with source + pinned commit, vetting record carried forward,
use-when trigger, do-not-use-when nearest neighbour, cost,
pull procedure, Usage = "never pulled" (true for all 21 per
spec §1.5/§6.2, including `astryx`, whose trial is recorded
in the entry as trial evidence, not as a pull). Candidate
notes: `rust-anything` (with the design facts from spec §7:
branch `skills/rust-anything` @ `8cb5e51`, pinned upstream
`43c0a4c4`, v5.3.0, MIT, held execution, first-pull
conditions), `agent-desktop`, `app-store-compliance`,
`last30days`, RPI, cloudflare-platform (with the 11-finding
Waxell scan note as starting vetting input) — each becomes a
full entry only when source + when-to-use exist (§4.3
admission); a candidate note that cannot fill those fields
says so explicitly rather than inventing them. Parked:
`agentic-tools` with its Quest trigger. Source index:
rejected/retired one-liners (spec §7 list), `socratic-tutor`
dropped with reason, reference conclusions distilled from
`docs/references/` (14 files — what each changed, per spec
§3, not summaries of the sources).

`docs/skills/index.md` is **not** deleted or edited at RB-2.
The catalog is built alongside it; the index leaves at RB-6
with the skill dirs. Why: until RB-6, the index is the
vetting log of record and QA's row-by-row check (§4) compares
catalog against it; deleting the source in the same step as
writing the derivative destroys the check. Trade-off: two
files briefly claim overlapping authority. Mitigation: the
catalog header states it supersedes the index at RB-6 and
the index is frozen from RB-2 onward (no edits; a vetting
fact discovered during execution goes in the catalog entry).
The catalog header also states both lifecycle rules from
spec §4.3, verbatim in substance, so they are read at every
selection, not only at review time: an entry pulled 3 times
with positive verdicts is promoted to core-file candidacy at
the next catalog review (promote-after-3; the Usage line is
the evidence, so a pull without a recorded verdict cannot
count toward promotion), and an entry never pulled after 20
measured tasks is deleted from the catalog (delete-after-20).
Promotion is candidacy, not automatic core status: it still
needs the review decision and, if it becomes a core file,
its description enters the H2 sub-cap accounting (§6.3).

### RB-3 — Budget script, dual mode (spec T4, script half)

Depends on: RB-2 (catalog must exist for the catalog cap to
measure anything). Rewrite `scripts/check-instruction-budget.mjs`
to measure H1/H2/catalog/status per spec §4.2, reject unknown
flags with exit 2, and count the core frontmatter
descriptions in H2 with the 350-token sub-cap (6 descriptions
exist in the repo at RB-3; the 7th, `muse_mac_work`, lands at
RB-4c — §6.3). The script prints per-component numbers (each
H1/H2 term, catalog, status, description total) and how many
descriptions it counted, because RB-4's per-commit criteria
(§4) are stated against those components, not only against
the totals. Estimator stays chars/4 — changing the estimator
and the scopes in one step would make every before/after
number incomparable. RB-3 is also where the catalog cap is
first measured **by script** on the real catalog (demo (c),
§4): RB-2's interim chars/4 count (below) is superseded here,
and any disagreement between the interim count and the
script is a finding against one of them, recorded before
RB-4 starts.

The sequencing problem, stated plainly: the slimmed harness
(RB-4) is what fits H1 1800 / H2 3400; today's harness does
not (workflow ~1030 + principles ~1650 + 3 templates ~670
before any role card, spec §4.2). Landing the new caps as the
CI invocation before RB-4 turns CI red on a correct tree;
landing RB-4 text before the script exists leaves the
slimming unverifiable — writers would slim against a guess.
Spec §8 T3 anticipates this ("T4 script first if T3 text
needs the H1/H2 numbers"). Decision (§9.3): the script lands
at RB-3 supporting **both** scope sets, CI keeps invoking the
old scopes (`--cap 2500`, scope C — the actually-enforced
check) so the gate is never weakened or removed, and the new
mode is proven by negative demos run locally and recorded.
RB-4's final commit flips the CI invocation to the new caps
in the same commit that lands the last slimming edit, so
there is no commit where CI enforces neither or both-wrong.
The `--cap-d` silent-ignore (spec §1.3: CI passes
`--cap-d 5000`, script ignores it, `docs/ci.md` claims
enforcement) is fixed by unknown-flag rejection: after RB-3,
`--cap-d 100` exits 2 instead of 0. The CI invocation still
passes `--cap-d 5000` until RB-4's flip — which would then
exit 2 and turn CI red. Therefore RB-3 also updates the CI
invocation to drop `--cap-d` (keeping `--cap 2500`), and
`docs/ci.md`'s false scope-D claim is corrected in the same
commit. Dropping a flag that never did anything is not
weakening a check; keeping the false claim one commit longer
than necessary would be.

Rejected alternative: land script + full harness rewrite in
one commit. It is the largest prose diff of the rebuild
(principles, workflow, 4 cards, 3 templates, tooling, status,
README) plus a script rewrite — unreviewable as one unit and
un-revertable in parts. Rejected alternative: new script with
caps in report-only mode until RB-4. A report-only gate is
the `--cap-d` failure with better manners; dual mode keeps a
real enforced cap at every commit.

### RB-4 — Harness rewrite (spec T3)

Depends on: RB-3 (numbers to slim against), RB-2 (selection
step points at the catalog). Commits, each CI-green:

- RB-4a: principles (slim to one page), workflow (selection
  step §4.4, closure rule §4.6, checkpoint/watchdog/
  escalation rules §4.8 pain 11, authority matrix pain 14),
  tooling (corrected: stale "no CI yet" claim, old budget
  table, and 2026-11-24 project state removed; budget section
  replaced by spec §4.2).
- RB-4b: 4 role cards slimmed (must-read drops status board;
  Reviewer `security-audit` must-read removed — security
  review becomes a catalog pull; output-language line aligned
  to English-agent-files), templates extended (task: selection
  record, measurement fields, checkpoint milestones + path,
  allowed scope + DO NOT TOUCH, reuse-lookup record,
  definition-of-ready checklist; handoff: skill verdict,
  definition-of-done checklist, contract-change notify rule
  retained), guardrail + feature-map templates moved to
  `templates/` (`git mv`, history preserved).
- RB-4c: status board rebuilt lean (spec §4.7 four sections,
  pain-11 Now fields, real decisions table seeded with F1
  with caveat, npm/pnpm follow-up, smart-irrigation tip
  commit, stale-branch housekeeping), measurement log created
  (`docs/measurement.md`, §4.6 schema including brief-style
  field for Factory C, silence/escalation fields, security
  fields, pilot baseline extracted into header: 9 tasks,
  0 reverts, 0 escaped defects), pain register seeded
  (`docs/pain-points.md`, 15 entries, silent-coordinator
  incident under pain 11), shared-context gate re-derived
  row by row against the new file set, README rewritten,
  `muse_mac_work` brought into the repo as the 7th core file
  (copied from the VM mirror, byte-identical at copy time;
  its repo path follows the core-skill convention).
- RB-4d: flip CI budget invocation to H1/H2/catalog/status
  caps; remove dual-mode old scopes from the script (dead
  scope code is exactly the kind of residue this rebuild
  exists to delete; keeping it "just in case" is rejected).

Extraction work inside RB-4 (before any deletion at RB-6):
per-role memory lessons (`docs/memory/`, 4 files) extracted
into role cards / catalog entries with stale figures dropped,
not copied; `vn-law-check` design facts from
`docs/tasks/vn-law-check.md` folded into its core-skill
header with the re-verify date spec §6.1 requires. QA checks
extractions against sources at RB-4, while sources still
exist.

Why measurement/pain/status land here and not after
deletions: §10. Why `muse_mac_work` lands here and not at
RB-7: H2 description counting (RB-3 script, flipped at
RB-4d) needs all 7 core descriptions present in the repo;
the mirror step then only removes and verifies.

### RB-5 — CR-001 + watchdog (spec T4, correction half)

Depends on: RB-4 (checkpoint fields in template, workflow,
and status Now row must exist before a check can require
them — a check landed before its fields fails every correct
tree, and "temporarily" relaxing it teaches the gate to be
negotiable). Lands: `scripts/correction-rules/CR-001-stale-checkpoint.mjs`
(one script, two callers: watchdog runtime + CI schema mode,
spec §4.8), registry row replacing the "awaiting next
repeat" slot (origin incident, check path, scope, negative
demo evidence), the runner/CI invocation contract below, and
the watchdog scheduler wiring (§9.4: Muse scheduled job,
5-minute poll while any Now row is running, alerting the
orchestrator, marking rows `stale`). Numbers are Ben's
(§10 Q14): heartbeat 15, poll 5, silence threshold 20,
nudge +10, takeover 30, late-milestone +10. The watchdog is
created at RB-5 but its first live duty is watching
RB-6…RB-9 themselves — the rebuild's own remaining steps are
its first real workload, which is deliberate: a watchdog
first exercised at T9 has never been exercised.

Mode contract (decided here; the current runner spawns rule
scripts with no arguments and CI invokes it bare, so without
this contract "schema mode" is a phrase, not a mechanism).
CR-001 and the runner both take an explicit, required
`--mode=schema|runtime` flag; there is no default. Missing
or unknown mode, or any unknown flag, exits 2 (same
fail-closed rule as the budget script). `--now <ISO 8601>`
is required in runtime mode and rejected (exit 2) in schema
mode, so a schema run can never silently become a staleness
run. Schema mode checks structure only: every running Now
row and checkpoint record carries task id, state,
last-activity (present and parseable), next milestone, and
checkpoint pointer; template/board schema fields exist. It
never compares timestamps against a clock, so an aged but
well-formed Now row passes — normal CI stays green between
pushes no matter how old the row is. Runtime mode checks
everything schema mode checks, plus staleness against
`--now`: silence over 20 minutes (declared-long-run
extension applied) fails, naming task and silence duration.
Who passes what, all in the RB-5 commit: (1) the runner
`scripts/check-correction-rules.mjs` is changed to accept
`--mode`/`--now`, validate them, and forward exactly those
arguments to each rule script it spawns (today it forwards
none); every future rule script must accept and may ignore
these flags — that obligation is written in the runner
header and the registry, so the forwarding contract cannot
surprise the next rule's author. (2) CI
(`.github/workflows/ci.yml`, `correction-rules` job) changes
in the same commit from the bare invocation to
`node scripts/check-correction-rules.mjs --mode=schema`.
(3) The watchdog invokes CR-001 directly, never via the
runner: `node scripts/correction-rules/CR-001-stale-checkpoint.mjs --mode=runtime --now <poll time>`.
Trade-off, stated: requiring the flag is a breaking change
to the runner's invocation, deliberately — a default would
pick a failure mode silently (default-schema makes the
stale-row demo unable to turn CI red; default-runtime makes
CI red whenever a Now row ages past 20 minutes between
pushes, training everyone to ignore a required check).
Explicit mode makes each caller's intent visible in the
command line and in the CI diff. The cost is that all three
callers change in one commit; RB-5's demos (§4) prove each
caller, and reverting RB-5 reverts script, runner, and CI
invocation together (§8).

### RB-6 — Deletions (spec T5)

Depends on: RB-2 (catalog), RB-4 (references removed,
extractions done), RB-5 (watchdog watching). Two commits,
deletions only:

- RB-6a: §5 REMOVE archive files — `docs/cost-log.md`,
  `pilots/README.md`, `docs/tasks/` completed records (the
  8 named in spec §5 — explicitly **not**
  `discovery-rebuild.md`, `rebuild-plan-checkpoint.md`, or
  `rebuild-execution-log.md`, §9.6), 2 tracked handoffs,
  `docs/memory/` (4), `docs/reviews/` (2), `docs/qa/` (6),
  `docs/plans/inverted-pyramid.md`, `docs/references/` (14,
  CATALOG verdict). ~39 files.
- RB-6b: 27 skill dirs (21 CATALOG + 6 REMOVE) +
  `docs/skills/index.md`. 1,918 of 1,957 skill files,
  ~47.6 MB (spec §6.4).

Count terms, defined here so §4's arithmetic is checkable
at execution time and not reconstructed from memory. Let
`B` = tracked file count at RB-0, recorded in the execution
log before any content change (the branch tree at that
point, spec/plan/checkpoint included). Additions before
RB-6, each recorded in the execution log at its step:
`A0` = +1 execution log (RB-0); `A1` = +1 ADR-0013 (RB-1);
`A2` = +1 `docs/catalog.md` (RB-2a; RB-2b edits it, +0);
`A3` = 0 (RB-3 rewrites existing script/CI/docs files);
`A4` = +1 measurement log, +1 pain register, +`N_mac`
`muse_mac_work` core file(s) at RB-4c (expected 1; the
actual count is recorded at RB-4c and used here — template
moves at RB-4b are `git mv`, net 0; every other RB-4 change
edits existing files); `A5` = +1 CR-001 script (RB-5;
runner/CI/registry edits +0; the watchdog is a scheduled
job outside the repo, +0). Deletions: `D6a` = exact RB-6a
deleted-file count recorded at RB-6a (expected ~39, per the
list above; the recorded exact number governs, not the
estimate); `D6b` = 1,918 skill files in the 27 dirs + 1
`docs/skills/index.md` = 1,919. Expected count after RB-6b:
`B + A0+A1+A2+A3+A4+A5 - D6a - D6b`. The same form, extended
with later terms, is used at RB-9 (§3/§4): `A7` = +2 at RB-7
(mirror manifest + `check-mirror.mjs`; +1 more if the
conditional gitleaks allowlist of §5 RB-7 is needed — no
`.gitleaks.toml` exists today, so the allowlist would be a
new file — recorded in the execution log at RB-7, and the
recorded `A7` value governs the RB-9 count), `A8` = 0 at
RB-8 (config/`docs/ci.md` edits; core-skill lint fixes edit
existing files), and the RB-10 retirements (checkpoint +
execution log, -2) happen after merge and are not part of
the RB-9 count. Bytes deliberately do **not** follow the
same exact-total discipline. An exact expected byte total
would need a third term for the net size change of every
existing file edited at RB-1…RB-5 (principles/workflow
slimming, role cards, templates, status rebuild, README,
tooling, budget script, CI, registry, `docs/ci.md`) —
guaranteed nonzero — and the execution log itself grows at
every step, so the total would be a moving target measured
against its own record. Recording that edit-delta term was
considered and rejected: derived from the same two trees,
it makes the byte equation an identity that verifies
nothing the exact count formula does not already catch
(any unrecorded addition/deletion breaks the count first).
Instead the exact byte check applies to deletions only:
the recorded deleted bytes for `D6a` and for `D6b` must
each equal the sum of those paths' sizes in the RB-0
baseline tree, recomputed from git at verification time —
an independent check that each deletion removed exactly
the expected content volume. "~47.6 MB" remains the sanity
expectation for the `D6b` deleted-bytes figure, never the
pass/fail number; no exact post-RB-6b byte total is
asserted anywhere.

Split basis: archive deletion is small, human-auditable file
by file; skill deletion is 1,918 files auditable only by
count/hash against the RB-0 baseline and spec §6 lists.
Mixing them buries the auditable diff inside the countable
one. Order basis: if RB-6b hits a problem (a reference
survived, a core dir was miscounted), the archive commit is
already safely landed and reverting RB-6b alone restores the
skills. Deletion authority: Ben, spec §10 Q10. Git history
is the archive; no history rewrite (§6.6).

### RB-7 — Mirror 37 → 10 + hash manifest (spec T6)

Depends on: RB-6b (repo first, mirror after — spec §8; the
mirror must never be the only copy of a file the repo has
already deleted, and must never lose a file the repo still
claims). Actions: pre-manifest already taken at RB-0;
re-verify it immediately before touching the mirror (drift
between RB-0 and RB-7 means something else wrote to the
mirror during execution — stop and report, do not prune a
moved target). Move the 27 dirs to quarantine outside
`~/workspace/custom-skills/` (§9.5 — not `rm`), verify
`muse_mac_work` mirror copy is byte-identical to the repo
copy landed at RB-4c, write the hash manifest into the repo
(7 core skills, SHA-256 per file) plus
`scripts/check-mirror.mjs` (leader-run; CI cannot see the VM
mirror, so this check is deliberately not a CI job — claiming
CI coverage for it would repeat the `--cap-d` fiction), run
the check, record output in the execution log. End state:
exactly 10 dirs — 7 core + `beamer_overleaf_deck` +
`pipedream_workflow_maintenance` + `jev_decisions` (spec
§10 Q11). Quarantine deletion is a later, separately
notified step after RB-10 (§9.5), never silent.

### RB-8 — Lint-all completion + `docs/ci.md` (spec T7)

Depends on: RB-6b (vendored files gone), RB-7 (mirror
byte-identical contract settled before any core-skill
formatting fix touches both copies). Actions: remove
`docs/skills/**` from `.markdownlint-cli2.jsonc` ignores;
fix whatever lint then reports in the surviving core skill
dirs (count known since RB-0; fixes land in repo + mirror +
manifest together, or the step stops — a formatting fix that
breaks mirror identity without updating the manifest is a
drift bug introduced by the rebuild itself); rewrite
`docs/ci.md` to the actual CI (H1/H2/catalog/status budget
job, lint-all scope, CR-001 in correction-rules, mirror
check explicitly leader-run not CI, and the stale
`docs/spec-freeze.md` reference removed — that file does not
exist, spec §1.4; MD060 rationale rewritten without it).
MD034 lint-all is Ben-confirmed (§10 Q7): after RB-8 a bare
URL anywhere in repo markdown fails CI, including in the
frozen spec and this plan — both already lint clean under
the current config, verified at each commit, so RB-8 must
not be the first time they are linted.

Ordering note: lint-ignore removal is last among content
steps because removing it before RB-6b fails CI with ~412
upstream vendored errors (`docs/ci.md`, measured 2026-12-03)
and the only ways out would be reformatting vendored files
(breaking mirror identity for files about to be deleted) or
weakening the config (forbidden). Spec §8.1 states this;
the plan keeps T5 → T7 order as RB-6b → RB-8.

### RB-9 — Merge to main (spec T8)

Depends on: RB-8, all four required checks green on the
branch head SHA. Flow: push branch, observe CI green on that
exact SHA, push the same SHA to `main` (ruleset
`main-ci-gate` gates direct pushes; bypass list empty —
`docs/ci.md`). No squash: the per-step commits are the
rollback units (§8) and the audit trail; squashing them into
one merge destroys both to save nothing. After merge: verify
main tree against spec §5 inventory (count =
`B + A0+A1+A2+A3+A4+A5+A7+A8 - D6a - D6b` with every term as
defined at RB-6 and recorded in the execution log —
arithmetic shown in the handoff, not asserted), delete the
`discovery/rebuild` branch (remote + local) only after main
is verified and the watchdog job's fetch ref has been
switched from the branch to `main` (§9.4), record merged
SHA in status board + execution log. Branch deletion is
the one irreversible-by-revert act in RB-9; its guard is that main contains the identical SHA,
so the branch is a redundant pointer, verified before
deletion, not assumed.

### RB-10 — T9 verification gate (spec T9)

Depends on: RB-9. This plan defines the gate; it does not
stage the task. Ben decided: the next real task he needs,
not a staged demo (§10 Q13). Gate definition in §11.
RB-10 closes when that task's measurement row #1 is complete
and Ben has reviewed the row. Only then: checkpoint file and
execution log are retired (§9.6), mirror quarantine deletion
is proposed to Ben (§9.5), and the rebuild is declared done
— by evidence, in the measurement log, not by announcement.

## 4. Per-step verification criteria

Every criterion states the check, how it is run, and what
failure looks like. "CI green" alone is never the criterion —
it is one input. The leader verifies each step independently
of the worker's report (diff, counts, demo outputs re-run or
inspected), per pain 7. A failed criterion stops the
sequence; the next RB step does not start on a failed step
with a promise to fix forward.

| Step | Check (how) | Pass | Failure looks like |
| --- | --- | --- | --- |
| RB-0 | Baseline recorded in execution log; mirror manifest of 37 dirs; core-skill lint count; reference sweep list generated from spec §5/§6 | Log committed; counts present for every later comparison | Any later step unable to state its "before" number — RB-0 is redone, not patched from memory |
| RB-1 | ADR-0013 exists, names superseded premise + standing ADRs + approvals; markdownlint on file | Lint 0; leader reads ADR against spec §8 T1 | ADR copies spec wholesale or omits a standing ADR — rewrite before RB-2 |
| RB-2a | QA row-by-row: each of 21 entries vs `docs/skills/index.md` vetting row + spec §6.2 (pin, conditions, trigger, cost, pull procedure, Usage); catalog header carries promote-after-3 + delete-after-20 (spec §4.3) | 21/21 entries complete; **interim** catalog size ≤6000 tokens by chars/4 of the whole file (`ceil(chars/4)`, command and headroom `6000 - ceil(chars/4)` recorded) — interim because the measuring script lands at RB-3; the by-script re-check on the real catalog is RB-3 demo (c), and CI enforcement starts at RB-4d | Missing pin or invented trigger — entry fixed from source; a pin that cannot be found in the index stops the step (source is wrong or entry is wrong; either is a finding, not a detail) |
| RB-2b | Every vetting-log row accounted: entry / candidate note / parked / index line / recorded drop (spec §8 T2); candidate notes without source+trigger say so | QA checklist 100%, zero rows unaccounted | A row deleted by omission — the exact failure spec §5 forbids; step does not land |
| RB-3 | Negative demos, recorded: (a) padded role card in new mode fails H2; (b) `--cap-d 100` and any unknown flag exit 2; (c) catalog measured **by script** on the real RB-2 catalog (superseding RB-2a's interim chars/4 count; both numbers recorded, disagreement is a finding) and catalog padded past 6000 fails; (d) description sub-cap breach fails, with the counted-descriptions assertion = 6 at this step (7th lands RB-4c; re-checked at RB-4d); (e) old-mode `--cap 2500` still passes on current tree and fails on padded card | Each demo fails/passes as specified, exit codes and per-component numbers recorded; real catalog ≤6000 by script; CI green with `--cap 2500` invocation | Any demo passing when it must fail = script certifies fiction (the §1.3 disease); script is fixed and demos re-run, RB-4 does not start |
| RB-4a/b | H1/H2 measured by RB-3 script in new mode on the draft text (local run, per-component numbers recorded per commit); reference sweep re-run: CATALOG/REMOVE names outside catalog/spec/ADRs trending to zero; lint 0 on changed files | Concrete milestones, no trajectory language. After RB-4a: H1 ≤1800 (final cap, measured with the largest pre-RB-4b template). After RB-4b: H1 ≤1800 **and** H2 ≤3400 for each of the 4 roles (6 descriptions counted), **and** recorded H2 headroom per role ≥ the `muse_mac_work` description tokens measured chars/4 from the VM copy, **and** 6-description sub-cap total + that same `muse_mac_work` description ≤350 — so RB-4c adding the 7th description cannot breach H2 or the sub-cap by surprise. No new dangling reference introduced | Text slimmed by deleting rules instead of prose — QA checks workflow still contains selection, closure, checkpoint, authority rules (checklist from spec §4.4/§4.6/§4.8); a missing rule is a failure even if tokens fit |
| RB-4c | Measurement schema vs spec §4.6 field table; pain register 15/15 with incident under pain 11; status decisions table contains F1 + caveat, npm/pnpm, tip commit, stale branches; extractions checked against `docs/memory/` + vn-law task file while they exist; `muse_mac_work` repo copy hash = VM copy hash, its file count recorded as `N_mac` for the RB-6 arithmetic; budget numbers by RB-3 script in new mode on the full tree | All present; hashes equal; H1 ≤1800, H2 ≤3400 per role with **7** descriptions counted, description sub-cap ≤350 across all 7, catalog ≤6000, status ≤4000 — every final cap met locally before the RB-4d flip | Extraction that copies stale figures verbatim, or a decisions table missing the F1 caveat — fixed before RB-6 deletes the sources |
| RB-4d | CI invocation flipped; CI green on flipped SHA; old-scope code removed from script (grep for scope C/D = 0 outside spec/ADRs/history); description counting re-checked with all 7 core descriptions present (RB-3's demo ran with 6) | `instruction-budget` job green enforcing H1 1800 / H2 3400 / catalog 6000 / status 4000 / description sub-cap 350, with the script's counted-descriptions assertion = exactly 7 and the 7-description sub-cap total ≤350 shown in the job output | Red budget job after flip = RB-4a–c text does not fit; fix text, never raise cap (caps change only at 10-task review, §10 Q3) |
| RB-5 | CR-001 demos (spec §4.8), each in its named mode (§3 RB-5 contract): (a) seeded running row, last activity 102 min before injected `--now`: `--mode=runtime` fails naming task + silence, the same seeded tree under `--mode=schema` **passes** (aged but well-formed — this is the normal-CI-stays-green proof), and on a throwaway demo branch whose only changes are the seed plus the `correction-rules` CI line flipped to `--mode=runtime --now <seed time + 102 min>`, CI fails **only** the `correction-rules` job (other three green, run link recorded, demo branch then deleted); seed is lint-clean and within the status cap so no other job can fail on it. (b) fresh row passes runtime; (c) missing/unparseable last-activity fails in **both** modes; (d) missing next-milestone / checkpoint-pointer fails in both modes; (e) declared-long-run extension honoured in runtime, undeclared silence not excused; (f) watchdog dry run on seeded stale checkpoint alerts within one 5-min poll and the row is marked `stale` by the leader as single board writer (§9.4 mechanism); (g) missing/unknown `--mode`, `--now` in schema mode, and runtime without `--now` each exit 2, via both CR-001 directly and the runner | All seven as specified; demo seeds removed, removal verified by diff; demo branch deleted; evidence in registry row | Demo (a) runtime passing, schema failing on the aged row, a second job failing on the demo branch, or watchdog alerting late/never — CR-001 does not land; a stuck-detector that cannot detect the incident it was built from is worse than none |
| RB-6a | Deleted file list vs spec §5 REMOVE list, file by file; protected files (`discovery-rebuild.md`, checkpoint, execution log, FIX-MQTT untracked) present and unstaged-as-deleted; CI green | Exact match, deletions only in diff | Any extra or missing file — commit is amended/reverted before RB-6b; "close enough" on a deletion list is how the wrong file dies |
| RB-6b | `git ls-files` count = `B + A0+A1+A2+A3+A4+A5 - D6a - D6b` (terms defined at RB-6, §3: baseline, RB-0…RB-5 additions incl. ADR-0013/catalog/measurement log/pain register/CR-001/`muse_mac_work`, RB-6a deletions, 1,918 skill files + index); recorded deleted bytes for `D6a` and `D6b` each = sum of those paths' sizes in the RB-0 baseline tree, recomputed from git (~47.6 MB `D6b` figure is sanity only; no exact byte total asserted — RB-1…RB-5 edit deltas make one underivable, §3 RB-6); grep harness for deleted paths/names = 0 outside spec/plan/ADRs/catalog; 6 core dirs + `muse_mac_work` present; CI green | Every term itemised from the execution log, arithmetic shown and matching exactly | Count or deleted-bytes mismatch, or a surviving reference — revert RB-6b (§8), find the reference, redo; do not patch forward on a half-deleted tree |
| RB-7 | Pre-manifest re-verified before pruning; after: exactly 10 mirror dirs, named; `check-mirror.mjs` exit 0; seeded drift (touch one core file in a scratch copy of the mirror) makes the check fail naming the file; quarantine contains the 27 dirs with manifest | All as specified; outputs in execution log | Drift at pre-check, wrong dir count, or check passing on seeded drift — stop, restore from quarantine, report; mirror state is never "fixed" by re-copying from repo without recording why it drifted |
| RB-8 | markdownlint over all repo markdown, local and CI, 0 errors; seeded bare URL fails `markdown-lint` only (MD034 lint-all proof), seed removed; `docs/ci.md` contains no `spec-freeze.md`, no scope-D claim, no `docs/skills/**` ignore claim; config ignores empty | All as specified | Lint errors in core skills beyond RB-0 count (new errors introduced during execution) — fix source, not config; re-adding an ignore needs Ben's decision |
| RB-9 | Four required checks green on merged SHA (observed, run links recorded); main tree inventory vs spec §5, count = `B + A0+A1+A2+A3+A4+A5+A7+A8 - D6a - D6b` (§3 RB-6 terms); branch deleted only after verification | Green run on main SHA; inventory arithmetic shown term by term and matching | Red check on main — main is not left red while people think; revert merge commit or fix-forward within the same session with Ben notified, per §8 |
| RB-10 | §11 gate checklist on the real task | Row #1 complete, Ben reviewed | Any field `n/a` without spec-sanctioned reason (tokens `unavailable` is sanctioned; silence fields are not) — task is not closed |

General failure rule: a verification failure is recorded in
the execution log with its cause before any fix is attempted
(pain 12: two failed attempts at the same approach stop the
line for redesign). Fix rounds per RB step are counted —
they are the rebuild's own first fix-round data, even though
they do not enter the measurement log as task rows (§10).

## 5. CI-green sequence

Actual CI (read 2026-12-12): `.github/workflows/ci.yml`,
triggers `push` any branch + `pull_request` to main,
permissions `contents: read` + `pull-requests: read`,
concurrency cancel-in-progress per ref, four jobs —
`instruction-budget` (Node 26, budget script), `markdown-lint`
(markdownlint-cli2-action v22), `secret-scan`
(gitleaks-action v2, `fetch-depth: 0` full history),
`correction-rules` (Node 26, registry runner). Ruleset
`main-ci-gate` requires all four on main, gates direct
pushes, bypass list empty (`docs/ci.md`). Job names never
change during the rebuild, so the ruleset needs no edit at
any step — a ruleset edit mid-transition would be a fifth
moving part and a Ben-gated settings change; the plan avoids
needing one.

Per-step CI expectations and break risks:

| Step | Jobs that can break | Why / prevention |
| --- | --- | --- |
| RB-0/1/2 | markdown-lint (new prose), secret-scan (pasted pins/tokens in catalog entries) | Lint changed files locally before push (same config as CI); catalog entries carry commit SHAs, never credentials — leader greps diff for token-shaped strings before push; gitleaks is the backstop, not the plan |
| RB-3 | instruction-budget (script rewrite), correction-rules (untouched, must stay green — a red here means the diff touched something it should not have) | Old invocation retained; demos local first; CI diff reviewed to confirm only script + invocation flag + `docs/ci.md` claim changed |
| RB-4a–c | markdown-lint (largest prose churn), instruction-budget (still old scopes — slimming only helps), secret-scan | Lint per commit; budget old-mode run per commit recorded even though slimming cannot breach it, to catch accidental template growth |
| RB-4d | instruction-budget (the flip — highest-risk single commit for a red branch) | New-mode numbers proven locally on the exact tree before push (§4 RB-4a/b); flip commit changes invocation + deletes dead scope code only, no prose, so a red job has exactly one possible cause |
| RB-5 | correction-rules (first real rule; CI invocation changes in this commit to `--mode=schema`, §3 RB-5 contract; schema mode must pass on the real board/templates including an aged Now row), markdown-lint (registry row) | Demos (a)–(g) local before push; seeded rows never pushed to the execution branch. The "fails only `correction-rules` **job**" proof requires CI itself, so it is done on a throwaway demo branch (seed + CI line flipped to `--mode=runtime --now <fixed>`, nothing else), run link recorded, demo branch deleted (precedent: `ci-negative-demo` run #2, `docs/ci.md`). A local runner invocation alone does **not** prove the job-level claim and is not accepted as a substitute. Pushing a seeded stale row to the execution branch would make the branch red by design and train everyone to ignore red |
| RB-6a/b | markdown-lint (deleting files cannot add lint errors, but shared-context/status links to deleted files become dangling references — lint does not check links, so the grep in §4 is the real check), secret-scan (full-history scan unaffected by deletion), instruction-budget (templates unchanged), correction-rules (board unchanged) | Reference sweep zeroed at RB-4, re-run at RB-6; deletions-only diffs |
| RB-7 | none directly (mirror is outside the repo; manifest + check script are new repo files — markdown-lint if manifest is markdown, secret-scan on hashes: SHA-256 hex strings can false-positive secret scanners) | Manifest format chosen at RB-7 with this in mind (§9.5): if gitleaks flags hashes, the fix is a recorded gitleaks allowlist entry for the manifest path with reason, never disabling the scan (spec §4.9 actor 5 rule); if the allowlist is a new `.gitleaks.toml` (none exists today) it is the conditional +1 in `A7` (§3 RB-6), recorded at RB-7 so the RB-9 count still matches |
| RB-8 | markdown-lint (ignore removal — the step designed to surface errors), instruction-budget (`docs/ci.md` is not in H1/H2, but status/catalog unchanged) | Core-skill error count known since RB-0; fixes prepared before the ignore-removal commit; ignore removal + fixes in one commit so no pushed tree is red-by-design |
| RB-9 | all four, on main | Same-SHA flow: green proven on branch before main push; ruleset rejects the push if checks are not green on that SHA, so a red main from this step is structurally prevented, not merely unlikely |
| RB-10 | project CI of the real task, plus harness gates | §11 |

Red-branch rule: a red execution branch stops the sequence.
The fix is a new commit on the branch (never force-push —
recorded SHAs in checkpoint/execution log must stay valid;
force-push would orphan the evidence). Cancel-in-progress
concurrency means a rapid second push cancels the first run;
the leader waits for the run on the exact head SHA before
declaring a step green — a cancelled run is not a green run.

`docs/ci.md` staleness handled inside the sequence, not
after: scope-D false claim corrected at RB-3 (the commit that
makes it false-to-keep), `docs/spec-freeze.md` reference and
lint-scope section rewritten at RB-8 (the commit that
changes lint scope), budget-job description updated at RB-4d
(the flip). At no commit does `docs/ci.md` describe a CI
that does not exist — that is the §1.3/§1.4 disease and the
rebuild does not carry it through its own transition.

## 6. Transition risks and mitigations

### 6.1 Role cards and briefs referencing removed skills

Known references: Reviewer card → `security-audit`
(removed at RB-4b, file deleted at RB-6b — reference dies
two steps before the file). Base-skill references survive
legitimately (KEEP). Unknown references: in-flight briefs,
agent memory of the old 33-skill list, VM-side habits.
Mitigation: RB-0 reference sweep generates the checklist from
spec lists; RB-4 zeroes it; RB-6b grep proves zero outside
spec/plan/ADRs/catalog. Residual: an agent suggesting a
removed skill from memory — mitigated by catalog-as-single-
list and by trigger descriptions disappearing at RB-7; a
suggestion that reaches a brief is caught by the selection
record (skill must name a catalog pin; a removed skill has
none, or has an entry and is pulled properly). Failure
signal to watch at RB-10: brief naming a skill with no
selection record = pain-10 scope finding, counted.

### 6.2 Trigger-loading change (37 → 10 descriptions)

Tasks that silently benefited from a triggered skill will
run harness-only unless the leader selects (spec §8.1).
This is the intended correction; the risk is misreading the
first tasks' quality dip (if any) as rebuild failure, or
conversely never noticing a real loss. Mitigation: verdict
field on every task (helped/neutral/hurt), selection record
allows "none" explicitly so absence is a decision with a
reason, 10-task review compares first-pass rates. A skill
whose absence hurts gets pulled and logged — evidence the
old system never produced. No mitigation re-adds triggers
"temporarily"; that would re-bank by stealth.

### 6.3 Budget script (including the unenforced scope D)

Risks: (a) new script passes everything (the `--cap-d`
failure mode in new clothes) — mitigated by RB-3 negative
demos per cap, unknown-flag exit 2, and demo (e) proving
old mode still bites; (b) H2 description counting silently
skips a core skill whose frontmatter format differs —
mitigated by demo (d) plus a count assertion: script prints
how many descriptions it counted, criterion is exactly 7
after RB-4c (6 before, stated in RB-3 demo record);
(c) estimator drift — chars/4 kept, stated in script output;
(d) caps met by deleting rules — QA checklist at RB-4 (§4),
token fit is necessary, not sufficient.

### 6.4 Lint-ignore ordering vs deletions

Covered in RB-8/§5: ignore removed only after vendored
files leave; core-skill lint debt measured at RB-0, paid at
RB-8 in repo+mirror+manifest together. Inverse risk: a
repo-authored file added during execution hides behind the
`docs/skills/**` ignore until RB-8 — mitigated by linting
changed files explicitly (path arguments bypass ignores in
local runs; leader verifies the local command actually
covers the changed set, since a lint run that silently
skips its target is another `--cap-d`).

### 6.5 Mirror paths and direct-path habits

Any brief, skill, or habit pointing at
`~/workspace/custom-skills/<removed>` breaks at RB-7.
Mitigation: RB-0 sweep includes `custom-skills` string
search across harness + core skills; after RB-7 the only
sanctioned mirror paths are the 7 core. VM-side personal
skills are untouched. The quarantine (§9.5) means a broken
path is recoverable in minutes during the quarantine window,
which is precisely what the window is for.

### 6.6 Secret scan and history

Deleting 47 MB does not shrink the clone; gitleaks scans
full history (`fetch-depth: 0`) before and after. No history
rewrite (spec §8.1/§9: breaks every recorded commit
reference for cosmetic gain). Risks: (a) catalog/manifest
false positives — handled in §5 RB-7; (b) extraction steps
copying a secret-shaped string from old files into new ones
— leader diff grep + gitleaks; (c) someone "fixing" clone
size later by rewriting history and orphaning ADR/measurement
references — ADR-0013 records the no-rewrite decision so a
future agent finds it as a decision, not an oversight.

### 6.7 Stale branches

Inventory at RB-0 (verified 2026-12-12: local
`ci-negative-demo`, `docs/pyr-2-2-closeout`,
`docs/pyr-2-3-status`, `skills/rust-anything`; remote
`skills/rust-anything` + `discovery/rebuild`). None is
in-flight rebuild work. `skills/rust-anything` becomes
catalog input at RB-2b; after QA verifies the entry carries
the design facts, the branch is deletable **with Ben's
approval** (spec §7) — proposed to Ben as housekeeping
after RB-9, not deleted by an RB step, because branch
deletion is irreversible-by-revert and Ben's deletion
authority (Q10) named skill dirs and archive files, not
branches. Same for the three local stale branches: listed
on the status board at RB-4c, Ben decides. Risk if ignored:
a future agent mistakes `ci-negative-demo` for live work —
mitigated by the board entry naming them stale with dates.

### 6.8 Self-banking — the rebuild becomes the warehouse

Catalog entries written for completeness, harness prose
growing back, quarantine never deleted, execution log
becoming a second status board. Mitigations are structural,
not exhortative: catalog cap 6000 with both lifecycle rules
in the catalog header (promote-after-3-positive-verdicts to
core-file candidacy; never pulled after 20 measured tasks →
deleted, spec §4.3);
no-additions rule during execution (§2.6); quarantine has a
deletion proposal date tied to RB-10; execution log has a
retirement step (§9.6); 10-task review must record
promote-after-3 / delete-after-20 actions by entry name
(§10). Failure signal: catalog token
count rising between RB-2 and RB-9 without a pull to justify
it — leader checks at RB-9, any growth is explained in the
handoff or reverted.

### 6.9 Watchdog false alarms / alert fatigue

A watchdog that cries wolf gets ignored, then disabled —
pain 11 returns with extra steps. Mitigations: threshold
arithmetic is Ben-approved (15 heartbeat + 5 poll = 20);
declared-long-run extension exists but must precede silence;
false alarms are a recorded metric (§4.6), reviewed at
10 tasks, threshold changed only by recorded decision.
During RB-6…RB-9 the watchdog watches the rebuild itself,
so false-alarm rate gets its first data before T9. Inverse
risk: watchdog itself silently stops — its last-successful-
run time is shown with the board snapshot (spec §4.8), and
RB-5 demo (f) plus per-step leader check ("did the watchdog
run during this step?") cover the execution window.

### 6.10 Coordinator silence during execution itself

The 102-minute incident happened during Discovery. Execution
is longer. Mitigation: checkpoint discipline (§1.3) applies
from RB-0, watchdog from RB-5, and RB-0…RB-4 briefs carry
the same milestone/heartbeat fields manually. Ben having to
ask "where is it" during execution is recorded as a
visibility failure in the pain register — including if the
silent party is the coordinator.

## 7. Individually-gated security steps (spec §10 Q12)

Tiers approved; order approved; **execution of each step
needs Ben's separate approval**. Approving this plan does
not approve any step below. Each step, when Ben approves it,
gets its own brief, checkpoint, adversarial test (spec §4.9),
and measurement row. The RB sequence does not block on any
of them; conversely, no RB step smuggles a permission change
in as a side effect — if an RB step appears to need one, it
stops and the need becomes a gated step proposal.

| Step | Content (spec §4.9) | Gate | Sequence vs rebuild |
| --- | --- | --- | --- |
| S1 | Separate agent user/sandbox on the Mac: per-project mounts, Coder cannot read `~/.ssh`, Keychain, browser profiles, other projects; SSH path and `muse_mac_work` updated to match | Ben approves design (user, mounts, what breaks) before any account is created; Ben approves cutover separately from design | First security step. Can start design after RB-4 (harness states the boundary); cutover not during RB-6/RB-7 (deletion + mirror steps must not race an SSH-identity change) |
| S2 | Per-repo agent tokens: fine-grained, short-lived, no admin/production/billing; standing push narrowed to ai-coworkers under ruleset; revocation runbook + leaked-token drill (<1 h, blast radius one repo) | Ben approves token scope per repo; Ben performs or approves credential creation — agent never handles Ben's personal credentials | After S1 (tokens issued to a sandbox identity, not to Ben's account); independent of RB steps |
| S3 | Provider-tier policy mechanized: D0–D3 classification per project, D2 zero-retention/no-training providers only, no free-tier/web surface for D2/D3, D3 local/abstraction-only; external-review procedure updated | Ben approves tier assignment per project and provider list | Policy text can land in harness at RB-4 as decided rules; mechanization (policy check blocking dispatch) is the gated execution |
| S4 | Egress allowlist, audit log + bulk-read alert, honeytokens, CVE-monitoring routine (inventory/SBOM first, daily KEV diff, SLA per spec §4.9) | Ben approves each mechanism as it is proposed; CVE routine approval includes its recurring operator cost | After S1/S2 (egress/audit attach to sandbox + token identity); adversarial tests on scratch project before any boundary is trusted |

Adversarial acceptance (spec §4.9) is per-step, on a scratch
project, fail-closed: planted injection cannot exfiltrate /
read outside scope / touch `.env` / push main / deploy;
seeded secret blocked pre-push; bulk-read alert fires;
leaked-token drill confines blast radius. A boundary that
has not passed its test is described as unproven wherever it
is mentioned — the honesty principle (spec §4.9) applies to
this plan's own claims.

What the rebuild itself does for security without gated
steps: catalog pull procedure carries pin/hash/
`--ignore-scripts`/vet-on-pull (RB-2), brief template
carries scope + DO NOT TOUCH (RB-4b), secret-scan stays a
required check throughout, fuel/vm06 boundaries are cited in
every brief. These are prose + existing gates, labelled as
such, never counted as deterministic barriers.

## 8. Rollback per step

General: every RB step is a commit (or two) on one branch;
rollback is `git revert` of that commit, never force-push,
never history rewrite. Revert restores file content exactly.
What revert does **not** restore is listed per step — those
items have explicit guards instead of rollback promises.

| Step | Undo | Not recoverable by revert / guard |
| --- | --- | --- |
| RB-0 | Delete execution log commit | Nothing external touched; baseline manifest is data, kept even on abort (it describes the pre-state) |
| RB-1 | Revert ADR commit | An ADR other work cited meanwhile — nothing cites ADR-0013 before RB-2, sequence prevents it |
| RB-2 | Revert catalog commits; index still authoritative | None — index untouched until RB-6b by design |
| RB-3 | Revert script + invocation; old script returns | The corrected `docs/ci.md` scope-D claim would revert to false — if RB-3 is reverted, the claim correction is re-landed alone; a known-false gate claim is never restored for tidiness |
| RB-4 | Revert per sub-commit (4a/4b/4c/4d independently) | 4d revert alone re-opens dual mode — script dual-mode code was deleted at 4d, so reverting 4d without 4a–c leaves CI invoking caps the slimmed tree already meets; safe direction. Reverting 4a–c without 4d turns budget job red (old text, new caps) — rollback order is 4d first, stated here so nobody discovers it live |
| RB-5 | Revert CR-001 + registry + runner `--mode` forwarding + CI `--mode=schema` invocation together (one commit, §3 RB-5 contract — reverting only some of them leaves CI invoking a flag the runner rejects, or a runner forwarding a mode no script accepts); disable watchdog job | Watchdog alerts already sent / rows marked stale — board corrected by leader, incident stays in execution log; disabling the watchdog is a Ben-notified act, never silent (a disabled watchdog with no record is pain 11 with paperwork) |
| RB-6a/b | Revert deletion commit; files return byte-identical from history | Nothing, provided no history rewrite ever happens (§6.6) — this is why deletion authority could be granted at all |
| RB-7 | Restore 27 dirs from quarantine; revert manifest commit | **Mirror pruning is the one step revert cannot undo** — the mirror is not in git. Guards: RB-0 manifest, pre-prune re-verification, quarantine instead of `rm` (§9.5), quarantine held until after RB-10 + Ben-notified deletion. If quarantine is deleted and mirror restore is later needed, repo history at pre-RB-6b SHA still contains all 27 dirs byte-identical (mirror was verified identical to repo, spec §1.2) — restore path exists, it is just slower; stated so the guard's value is honest, not theatrical |
| RB-8 | Revert config + `docs/ci.md`; core-skill formatting fixes revert in repo, mirror re-synced + manifest regenerated in same rollback | Mirror/repo divergence if rollback forgets the mirror half — rollback checklist names both, check-mirror run proves it |
| RB-9 | Revert merge on main (new commit, ruleset still applies — revert SHA must go green on branch first, same flow) | Branch deletion: recoverable because main holds the identical SHA; branch can be recreated from it. Main having been briefly at rebuilt state: any task dispatched against rebuilt harness in that window keeps its measurement row; rows are never deleted to make history tidy |
| RB-10 | n/a — gate, not a change | A failed T9 does not roll back the rebuild; it produces findings, fix tasks under the new harness, and a second real-task verification. Rolling back a merged harness because its first task exposed a flaw would discard the measurement that exposed it |
| S1–S4 | Per-step rollback in each gated brief (S1: old SSH path kept working until cutover proven; S2: token revocation; S3/S4: policy/mechanism disable with Ben notified) | Credential exposure during a failed step is not rollback-able — rotation runbook (S2) is the guard, written before it is needed |

Abort path for the whole rebuild (Ben stops it mid-sequence):
branch is left as-is, checkpoint records the stop decision,
main untouched if before RB-9, mirror restored from
quarantine if after RB-7. No partial state requires cleanup
heroics because every commit was CI-green and reference-
complete — that property is the real rollback plan; the
table above is its per-step spelling.

## 9. Open execution choices — decided, with trade-offs

### 9.1 Branch: continue `discovery/rebuild`

Alternatives: (a) fresh `rebuild/execute` from main,
cherry-picking spec/plan; (b) merge spec+plan to main first,
then execute on a new branch. Rejected (a): cherry-pick
creates duplicate spec commits with different SHAs; recorded
references (`146125d`, checkpoint hashes) stop resolving to
the executed history. Rejected (b): puts a 2,466-line spec
and this plan on main before execution is proven, and main
then carries a plan whose execution might still be amended
at Approval #2 — main should receive the rebuild when it is
done (RB-9), not its intentions. Cost of chosen path: one
long-lived branch (days, not weeks — §12 estimates); main
drift risk handled at RB-0 and by the merge-not-rebase rule.
Branch name says "discovery" while carrying execution —
cosmetic, renaming risks losing the remote tracking and
every recorded branch reference; rejected as churn.

### 9.2 Commit granularity: one RB step, one commit

Decided in §2.2. Alternative (fewer, larger commits) saves
CI runs worth ~10 s each and costs per-step revert. The
arithmetic is not close.

### 9.3 Budget script: dual mode, flip at RB-4d

Decided in RB-3. Alternative report-only mode rejected
there. Alternative "harness first, script after" rejected:
slimming without the measuring instrument repeats specifying
first and measuring never (spec §2 defect 3).

### 9.4 Watchdog: Muse scheduled job

Alternatives: (a) launchd/cron on the Mac running the
script; (b) GitHub Actions scheduled workflow; (c) leader
polls manually. Rejected (c): that is the incident.
Rejected (b): Actions cron granularity and delay make a
5-minute poll unreliable, it cannot read VM/Mac checkpoint
paths outside the repo, and alerting the orchestrator from
Actions needs a channel that does not exist. Rejected (a)
as primary: it can read Mac paths and run the script, but
alerting Ben/orchestrator from launchd needs a notification
path built and maintained, and it dies with the Mac's sleep
state (currently sleep 0, but that is a setting, not a
guarantee). Chosen: Muse scheduled job (independent of any
coordinator session — the property spec §4.8 requires).
Mechanism, concrete enough to brief from. The job is
created at RB-5 as an always-scheduled 5-minute poll; it is
not enabled/disabled per task, because an enable step owned
by the coordinator reintroduces exactly the silence it
guards against. Each poll: (1) fetch the execution branch
(`main` once RB-9 has deleted that branch — switching the
job's fetch ref to `main` is part of the RB-9 step,
recorded in the execution log, so the watchdog T9 requires
running post-merge never polls a deleted ref) and read the
status board Now rows plus the checkpoint
record each running row points at, from the fetched tree —
never from a worker's uncommitted local state, so what the
watchdog sees is what Ben could see; (2) if no Now row is
running, record the poll time as last-successful-run in the
job output and stop (no alert, no commit); (3) if a row is
running, run CR-001 directly in runtime mode
(`--mode=runtime --now <poll time>`, §3 RB-5 contract)
against that tree. On breach, the alert is the scheduled
job's result delivered to the orchestrator in the main
chat, naming task id, silence duration, last-activity
timestamp, next milestone + expected time, and checkpoint
pointer, and stating the row state as `stale` (then
`escalated` per the ladder). The watchdog itself never
commits to the repo: a 5-minute commit cadence would race
worker commits, churn CI, and break the single-board-writer
rule (spec §4.8: leader writes the board). Marking the row
`stale`/`escalated` on the board is therefore the
orchestrator/leader's write, made in the same poll cycle
the alert arrives, as part of the self-check step (1) of
the ladder; the watchdog repeats the alert every poll
until the board row state changes or last activity
advances, so an unacted alert cannot go quiet. If the
orchestrator has not acknowledged — no board state change,
no checkpoint correction, no nudge recorded — within the
10-minute nudge window, the next poll's alert is addressed
to Ben directly in the main chat with the last checkpoint
attached, per spec §4.8. Demo (f) at RB-5 exercises this
whole path once against a seeded stale checkpoint in a
scratch tree: alert received within one poll, leader marks
the seeded row `stale`, both timestamps recorded. Cost
stated: an always-on 5-minute poll runs even with no task
running (step (2) is a fetch + board read, nothing more);
that cost is reviewed against false-alarm/detection data
at the 10-task review, and any change to the poll cadence
is a recorded decision, not drift. Trade-off stated: the
watchdog shares fate with the Muse platform; if the
platform is down, tasks are down too, and last-successful-
run visibility (§6.9) covers silent watchdog death.
Creating the scheduled job is an RB-5 execution act under
Approval #2 (it is not a security permission change);
Ben is notified when it is created and can disable it —
disabling is recorded (§8 RB-5).

### 9.5 Mirror: quarantine, manifest format

Deletion authority covers the mirror (Q10), but mirror
deletion is the one non-git-irreversible act (§8 RB-7).
Decision: move 27 dirs to a quarantine directory outside
`~/workspace/custom-skills/` (so trigger loading stops
immediately — the benefit lands at RB-7, not after
quarantine), with the RB-0 manifest; propose quarantine
deletion to Ben after RB-10 closes, with the manifest and
the repo-history restore path stated. Alternative immediate
`rm`: cleaner, and destroys the fastest recovery path for
the step with the least rollback — rejected. Alternative
keep-forever quarantine: a warehouse annex — rejected;
quarantine without a deletion date is banking with a
different label. Manifest: JSON in repo
(`scripts/mirror-manifest.json`) + `scripts/check-mirror.mjs`;
JSON over markdown because the consumer is a script and
hash lists in prose invite hand-editing; gitleaks
false-positive handling per §5 RB-7.

### 9.6 Spec / plan / checkpoint / execution-log disposition

Spec §5 deletes `docs/tasks/` (8 files) and
`docs/plans/inverted-pyramid.md`. The rebuild's own papers
need explicit verdicts or RB-6a's glob eats them:
`docs/tasks/discovery-rebuild.md` (frozen spec) and
`docs/plans/rebuild-plan.md` (this plan) are **kept** after
merge — they are ADR-0013's evidence, the classification
record every catalog entry traces to, and the document a
future agent needs to answer "why is there no X skill"
without archaeology. Cost: ~3,400 lines in a lean repo,
outside H1/H2 (not always-loaded), lint-clean. Alternative
delete-after-merge (history as archive): rejected — the
spec is a decision record, and decision records are KEEP
by the repo's own ADR logic. `rebuild-plan-checkpoint.md`
and `rebuild-execution-log.md` are **retired at RB-10
closure**: checkpoint content is absorbed by status board +
measurement row #1; execution-log summary (step durations,
fix rounds, demo evidence pointers) moves to the measurement
log header next to the pilot baseline, then both files are
deleted in a small docs commit. Transient records that
outlive their task become the next status-board disease.

### 9.7 Status-board cap: 4000 tokens, enforced

Spec §4.7 suggests 4000. Decision: enforce 4000 in the
budget job from RB-4d. Basis: today's board is 30.6 KB
(~7.6k tokens, spec §1.3); the four-section rebuild has no
legitimate need above half that, and an unenforced
"suggested" cap is the `--cap-d` pattern. If the board
legitimately outgrows 4000 (many concurrent tasks), the cap
is re-argued at a 10-task review with the board as evidence.

### 9.8 Factory C counting start and comparison method

Experiment: direction-first briefs, docs/design class,
≥10 tasks, first-pass rate compared (Ben, Q5). Decisions:
(a) counting starts at the first docs/design task dispatched
after RB-9 — rebuild execution tasks are prescriptive by
construction (this plan is the prescription) and including
them would confound the comparison and pollute the sample;
(b) brief-style field exists in the measurement schema from
RB-4c so no task after RB-9 is unclassifiable; (c) comparison
is direction-first docs/design tasks vs prescriptive
docs/design tasks in the same log (concurrent where Ben's
real work provides both, sequential otherwise with the
confound stated in the 10-task review — no staged tasks are
invented to balance the sample, per Q13's logic); (d) adopt/
drop decision at the review where n≥10 direction-first
tasks, on first-pass acceptance + fix rounds, recorded as a
decision, not drift. If docs/design tasks are too rare to
reach 10, that itself is reported at the first 10-task
review and Ben picks a second class or extends the window.

### 9.9 Orchestrator-implemented tasks

Ben Q9: current practice kept, role marked in measurement
log. Plan addition: orchestrator-implemented tasks still
carry selection record + checkpoint + verdict — the marking
exists so the practice is measured, and exempting them from
the record would exempt exactly the tasks being measured.

## 10. Measurement and pain register — from task 1

Seeding point: RB-4c, before deletions, before merge, before
any real task runs under the new harness. Measurement log
schema per spec §4.6 plus brief-style (§9.8), role marking
(§9.9), silence/escalation fields, security fields.
Pain register seeded with 15 entries (RB-4c), incident under
pain 11, triage at every 10-task review, 10-task review
cannot close with an untriaged entry (spec §4.8).

What "from task 1" means concretely: the first task
dispatched after RB-9 (which is also the T9 candidate)
cannot be dispatched without a brief carrying selection
record + checkpoint milestones (definition of ready), cannot
close without handoff + verdict + measurement row + board
update (closure rule), and its row is row #1. Rebuild
execution steps RB-0…RB-9 are measured in the execution log
(duration, fix rounds, silence incidents, demo results) but
are **not** measurement-log task rows and do not start
trust-ladder counters — counters start at row #1 (spec
§4.6: "Trust-ladder counters start at the first measured
task"; execution steps are harness construction, and
counting them would inflate L2/L3 evidence with self-
referential work). The execution-log summary joins the
measurement header at RB-10 (§9.6) so the data is kept
without contaminating the counters. Escaped-defect
`pending-14d` mechanism per spec §4.6 applies from row #1;
promotion blocked while a row is overdue-pending.

10-task review (first at row 10): artefact completeness %,
first-pass acceptance %, escaped defects to status board;
catalog lifecycle by entry name — every entry with 3
positive-verdict pulls promoted to core-file candidacy or
explicitly not promoted with reason, every entry never
pulled after 20 measured tasks deleted (spec §4.3); caps
reviewed with data (Q3);
stuck-detection numbers reviewed against false alarms and
detection latencies (Q14); Factory C interim (§9.8);
pain-register triage. This plan's job is to make that review
possible; holding it is operations, not rebuild execution.

## 11. T9 gate definition (RB-10)

The task: next real task Ben needs (Q13), whatever class.
If Ben's next task is F1 (§1.2) or another render/aeroponics
task, it qualifies — T9 verifies the harness, not a repo.
Gate checklist, all required, evidence linked from the
measurement row:

1. Brief carried: task class, selection record (skill or
   "none" + why + rejected alternatives + token cost vs
   8000 soft cap), checkpoint milestones with expected
   times + checkpoint path, allowed scope + DO NOT TOUCH,
   reuse-lookup record if code is written, decision ids
   cited.
2. Checkpoint maintained: heartbeat ≤15 min during long
   steps, milestone updates, watchdog running (last-run
   time recorded), silence/escalation fields filled from
   watchdog/checkpoint data — `none` only if watchdog ran
   and found no breach.
3. If a skill was pulled: vetting on first pull if
   candidate, implemented into the project (artefact named),
   verdict in handoff, catalog Usage line updated.
4. Artefact attached (diff/test output/link) and
   independently verified by leader before Ben saw a
   completion claim.
5. Measurement row #1 complete: first-pass CI, fix rounds,
   review verdict, wall time, dispatches, tokens or
   `unavailable`, session-drop, silence fields,
   escaped-defect `pending-14d` + revisit date.
6. Status board updated in the same closure: Now row
   removed, snapshot numbers present, decisions table
   current.
7. Ben reviews the row. Ben's review, not agent assertion,
   closes RB-10.

Failure handling: a gate item that cannot be satisfied
because the harness lacks something is a rebuild finding —
recorded in pain register, fixed as a normal task under the
new harness, T9 re-run on the next real task. It is not a
reason to stage an easier task.

## 12. Effort estimate and sequencing constraints

Estimates are agent-session counts, basis stated; wall-clock
depends on Ben's approval latency, which is not estimated.

| Step | Sessions | Basis |
| --- | --- | --- |
| RB-0 | 1 | Inventory + manifest + sweep; mostly scripted |
| RB-1 | 1 | One ADR against a frozen spec |
| RB-2 | 2–3 | 21 entries + index; QA row-by-row is the long pole (every vetting row) |
| RB-3 | 1–2 | Script rewrite (140-line script today) + 5 demos |
| RB-4 | 3–4 | Largest prose surface: ~10 files rewritten/slimmed + extractions + QA rule checklist |
| RB-5 | 1–2 | CR-001 script + runner/CI mode contract + 7 demos (incl. demo-branch CI proof) + watchdog creation |
| RB-6 | 1 | Deletions only; verification arithmetic is the work |
| RB-7 | 1 | Mirror move + manifest + drift demo |
| RB-8 | 1 | Lint fixes bounded by RB-0 count + `docs/ci.md` rewrite |
| RB-9 | 1 | Merge flow + inventory verification |
| RB-10 | 1 + Ben review | Gate check on a task that exists anyway |

Total ~14–18 dispatched sessions plus leader verification
per step. Sequencing constraints: no two RB steps run
concurrently on the branch (single branch, per-commit CI,
reference sweeps assume a stable tree — parallelism here
buys hours and risks the exact dangling-reference failures
the order exists to prevent; `using-git-worktrees` stays
catalogued and dormant, its trigger unmet). Security design
work (S1) may run parallel to RB steps; security cutovers
may not race RB-6/RB-7 (§7). F1/npm tasks are not scheduled
by this plan.

## 13. Approval #2 checklist for Ben

- [ ] Execution order RB-0…RB-10 (§3), incl. dual-mode
      budget script and CR-001 placement.
- [ ] Verification criteria and mandatory negative demos
      (§4); red branch stops the sequence (§5).
- [ ] F1 OUT of rebuild execution, caveat carried (§1.2);
      npm/pnpm OUT, follow-up only (§1.2).
- [ ] Security steps S1–S4 individually gated, none approved
      by this plan (§7).
- [ ] Mirror quarantine + post-RB-10 deletion proposal
      (§9.5); spec/plan kept, checkpoint/execution-log
      retired at RB-10 (§9.6).
- [ ] Watchdog as Muse scheduled job, created at RB-5
      (§9.4), CR-001 explicit `--mode=schema|runtime`
      contract with runner + CI changed at RB-5 (§3 RB-5);
      status cap 4000 enforced (§9.7); Factory C
      counting from first post-merge docs/design task (§9.8).
- [ ] Stale branches: housekeeping proposal after RB-9,
      not deleted by execution (§6.7).

Amendments at Approval #2 are recorded in this file before
execution starts; scope changes after that return as
superseding decisions, mirroring the spec freeze (§11).
