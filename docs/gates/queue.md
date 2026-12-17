# Gate — Queue, WIP, review capacity

Default capacity for a 1-3 person team: at most **2 running
tasks** and **3 PRs awaiting review**. Limits are defaults,
changed only by a recorded decision with pilot data.

Validate a queue snapshot before dispatch/generation:

```sh
node scripts/check-queue.mjs '<json>'
node scripts/check-queue.mjs --demo
```

Snapshot fields (unknown/missing fields fail closed):
every `running[]`/`review_queue[]` item carries `id`,
`age_min` (from dispatch; review age from PR open),
`blocker` (`none` or short text), `owner`, `next_action`,
`files[]`, `contracts[]` owned; review items also
`review_wait_min`. Optional `candidate`: `id`,
`kind=generation|finish`, `files[]`, `contracts[]`, plus
`contract_owner` + `sequenced_after[]` for the contract
exception below. Required `interventions_today` /
`approvals_today` count human load (interventions ≥
approvals); `fatigue_audit_recorded` boolean records
the fatigue audit: approvals are #1/#2/#3
and decision asks per calendar day (Asia/Saigon);
interventions include approvals, counted as a second view.
Ownership paths are canonical, no globs; the checker
normalizes case, `./`, trailing slash, directory prefixes.

## Rules

- Running > 2 or review queue > 3: FAIL. No new dispatch.
- Review queue at 3: generation stops. Leader reviews,
  merges, or closes queued PRs before starting new slices;
  finishing already-running work is allowed.
- Generation candidate while 2 tasks run: FAIL (WIP full).
  Generation candidate must own ≥1 file/contract.
- Slice independence: no two queued slices, and no
  candidate, may overlap files/contracts — review queue
  included. File overlap always serializes. Contract-only
  overlap may proceed only sequenced after the owner slice
  with a named `contract_owner` (checker warns). A task in
  fix-round may sit in both queues under one id and counts
  toward both limits.
- Candidate `kind=finish` names a queued id (review/merge/
  close/fix that item); allowed when generation is stopped,
  overlap-exempt only against its own item, returns
  `candidate-accepted-finish`. Finish ownership must be
  empty or match its own queued item; overlap with any
  other item is rejected. New code is `kind=generation`.
  Sequenced-contract generation returns `sequenced-wait`:
  dispatch only after the owner slice lands, or run in
  parallel only with the exception persisted on the item
  (`contract_owner` + `sequenced_after`), which the
  existing-pair check then honours.
- Queue age and review wait are recorded per item in the
  status board. Age over 1440 min or review wait over
  480 min warns with owner/next action (required fields;
  missing = FAIL). Warning means leader records the
  decision — continue, close, or defer with reason — in
  the status board; warnings never silently bypass limits.
- Blocked items still count toward WIP.
- Human load: interventions and approvals are counted per
  task (measurement row) and per day in the snapshot.
  At 6+ approvals/day or 10+ interventions/day the checker
  warns fatigue/load: batch small decisions, defer
  non-urgent approvals, audit recent approvals for
  rubber-stamping. New generation FAILs until
  `fatigue_audit_recorded: true` (snapshot action
  `fatigue-hold`); finish work still runs.

## Merge / conflict policy

- Merge order: oldest ready PR first (ready = CI green on
  head SHA + QA/Reviewer pass, recorded on the board);
  a PR blocked on high-risk #3 does not block younger
  ready PRs. High-risk exact-artifact approval still
  gates its own merge.
- After each merge, remaining PRs rebase/update and CI must
  be green on the exact new head SHA before merge. Any
  conflict resolution changes content: QA/Reviewer re-check
  the resolved diff before merge.
- Conflict owner is the author slice that lands second, or
  the leader if that session is gone; leader re-checks
  slice independence before re-dispatch.
- No parallel slices on the same files/contracts to
  "save time"; conflict rework counts as rework metric.
- Review queue full means review/merge/close work outranks
  generating new code, however cheap generation feels.

Status board `Now` + `Review queue` tables are the visible
queue; this gate is the rule, the checker is the proof.
