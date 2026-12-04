# Task

## ID

`PYR-2.5`

## Goal (1 sentence)

Wire the correction→rule loop into CI so a new rule lands in CI in the same task that creates it, never as a note.

## Input

- Plan: `docs/plans/inverted-pyramid.md` §6 Phase 2, PYR-2.5 (line 160). Acceptance: (1) process recorded in `docs/workflow.md` or the Reviewer card; (2) first rule landed in CI with its task. Depends on PYR-2.2/2.3.
- Loop as currently stated (principle, not mechanism): `docs/principles.md` §2; `docs/workflow.md` Step 7; `docs/roles/reviewer.md` Escalation; `docs/gates/ci.md`; `docs/gates/verification.md` item 4.
- CI as built (PYR-2.2): `.github/workflows/ci.yml`, 3 jobs on `ubuntu-latest`, push on any branch + PR to main — `instruction-budget`, `markdown-lint`, `secret-scan`. Ruleset `main-ci-gate` requires exactly those 3 checks on main. Docs: `docs/ci.md`, `docs/gates/ci.md`.

## Output (file + schema)

- File: this task file (design only — see §7 for what the Coder builds from it).
- Content / schema: mechanism decision (§1); rule definition (§2); first-rule verdicts with evidence (§3); exact process wording + measured budget impact (§4); ruleset consequence (§5); implementation checklist (§7).

## Acceptance criteria

- [ ] (1) Process recorded in `docs/workflow.md` AND the Reviewer card, with the full mechanism in `docs/gates/ci.md` — met by §4 + §7 of this design once implemented.
- [ ] (2) First rule landed in CI with its task — **NOT met by this task. No candidate survives (§3). The mechanism + registry land with the first-rule slot marked "awaiting next repeat"; criterion (2) is met by the next repeat's task, not this one.** The plan row's acceptance is not rewritten: it stays the test, and this task reports partial against it.
- [ ] `correction-rules` job runs on every push; a temporary demo rule fails ONLY that job (negative demo, §7); the merged tree has the runner + an empty registry and the job is green with 0 rules.
- [ ] Instruction budget still PASS after the wording change (§4 numbers, re-measured by the Coder).
- [ ] Ruleset `main-ci-gate` updated to require `correction-rules` (§5) — or, if the update is still pending at merge, the status row says so explicitly and the job is advisory-only until then.
- [ ] `docs/status.md` PYR-2.5 row added (in progress now, flipped to done at landing).

## Red-Before-Green (mandatory)

- Failing check recorded BEFORE any implementation: the Coder first runs the new runner against a temporary rule that always fails (see §7, demo step 1) and records its exact exit code + output. No workflow change is pushed before that failure is observed locally.
- No implementation code until the test fails first.

## Out of scope / DO NOT TOUCH (mandatory)

- Files / paths this task must NOT touch: the fuel repo (company project, Ben 2026-12-03 — PYR-2.3 dependency is moot, see §6); the techdailyvn-render repo; `templates/*` (no template change — the handoff already records the loop in free text); `docs/plans/inverted-pyramid.md` (acceptance stays as the test); pre-existing untracked `docs/handoffs/FIX-MQTT-*.md`; any rule that invents a repeat that never happened (§3 fallback).
- Do not weaken a check, lower a threshold, or add an exception to make CI pass (`docs/gates/ci.md`).

## Dependencies

- Blocked by: PYR-2.2 (done 2026-12-03, PR #1 merged `b395106`).
- PYR-2.3: NOT applied 2026-12-03 (fuel is a company project, Ben: do not touch). The PYR-2.2/2.3 dependency is therefore moot: this design wires the loop into the ai-coworkers CI only.
- Blocks: PYR-3.3 (first custom checkers from the correction→rule backlog — the registry built here is its intake).

## Budget

| Item | Limit |
|----------|----------|
| Tokens (estimated) | Set at dispatch by the orchestrator |
| Max steps / tool calls | Set at dispatch by the orchestrator |
| Max fix rounds | 2 |
| Time | Set at dispatch by the orchestrator |

Over budget → stop, report to the orchestrator, do not keep running on your own.

## Actual cost (fill in when done)

- Actual tokens:
- Actual fix rounds:
- Actual time:
- Recorded in `docs/cost-log.md`: [ ] done

## Role performing it

- Role: Architect (design, this file) → Coder (implement §7) → QA (negative demo) → Reviewer (verify registry + wording)
- Trust ladder level: L2 (CI + independent verification; merge only after Ben's approval, workflow Step 8)

## Notes / risks

- Scope C is at 2478/2500 (architect) before this task. Every word added to `docs/workflow.md` or a role card costs all roles. The wording in §4 is exact — do not paraphrase it; re-measure with the budget script after applying.
- The `fe0732c` MD034 anomaly (§6) is an open enforcement question, not a design input. Do not redesign the merge flow around it in this task.

---

## 1. Mechanism decision: (a) a NEW CI job — chosen

Add a fourth job, `correction-rules`, to `.github/workflows/ci.yml`. It runs repo-owned check scripts from a registry directory (see §2). The job fails if any check fails; the failure output names the rule id.

```yaml
correction-rules:
  name: correction-rules
  runs-on: ubuntu-latest
  steps:
    - uses: actions/checkout@v6
    - uses: actions/setup-node@v6
      with:
        node-version: 26
    - name: Correction rules (registry checks)
      run: node scripts/check-correction-rules.mjs
```

No new action pins (checkout v6 + setup-node v6, Node 26 — same as the `instruction-budget` job). No extra permissions (top-level `contents: read` suffices; the job only reads the checkout). Default checkout depth (no history needed — see the note below).

Why (a):

- **Attribution.** A failure is attributable to the rule, not to a host job: the check name is `correction-rules`, the runner output names the rule id (`CR-NNN: FAIL …`). A reviewer reading a red run knows immediately it is a correction rule, not prose lint or a budget breach.
- **Separation of concerns.** Correction rules are repo invariants (some may not be markdown at all — e.g. a check over task files, scripts, or status rows). The `markdown-lint` job is prose style via a third-party action; the `instruction-budget` job is a token cap; the `secret-scan` job is a third-party scanner. None of them owns invariants.
- **Scales.** Each new rule is one script + one registry row; the job runs all of them. No workflow edit is needed per rule (only the ruleset never changes after §5).
- **Literally what the plan asks.** "A rule lands in CI" becomes a required check with that name — visible in the ruleset, not a step buried inside another job's log.

Why (b) — a new step inside the `markdown-lint` job — was rejected:

- Failure would be reported under the check name `markdown-lint`, so a red run is ambiguous (prose lint or correction rule?) until someone reads the step log. The Reviewer's "which check failed" question must be answerable from the check name alone.
- The host job has no Node setup step (the lint action bundles its own runtime); adding `setup-node` + a script step changes that job's shape for an unrelated concern.
- A future rule that needs different tooling (e.g. git history — `fetch-depth: 0`, as `secret-scan` already needs) would force changes to the lint job. A dedicated job absorbs that without touching the other three.
- The only advantage of (b) — no ruleset change — is not a real saving: it trades a one-time, explicit ruleset update (§5) for permanent misattribution. Rejected.

Consequence of (a): the ruleset must be updated to require the 4th check (§5). Until it is, the new job runs but does not gate `main`.

Note on history: the initial job uses default checkout depth. If a future rule needs git history (e.g. "cited SHA exists"), that rule's registry entry must declare it, and the job's checkout must then set `fetch-depth: 0`. Do not pre-emptively fetch full history for an empty registry.

## 2. What counts as a rule

A rule is all three of the following, landed together in the same task that creates it. Any one alone is not a rule.

1. **The check.** A deterministic, repo-owned script at `scripts/correction-rules/CR-NNN-<slug>.mjs` (Node, no dependencies, no network, no writes, runs in seconds). Exit 0 = pass; non-zero = fail, printing `CR-NNN: FAIL — <what is wrong> <file:line>`. It must be runnable locally with one command (`node scripts/correction-rules/CR-NNN-<slug>.mjs`) and in CI via the runner. It checks repo content at the pushed SHA only.
2. **The registry entry.** One row in `docs/correction-rules/registry.md`: rule id (`CR-NNN`, sequential, assigned by the Reviewer at proposal time); the originating mistake (2nd occurrence — the loop triggers on the 2nd repeat, per `docs/roles/reviewer.md` and `docs/principles.md` §2) with evidence (commit SHAs and/or file:line and/or cost-log row); the check script path; the negative demo (which seeded violation fails it, and the demo branch + run that proved it). The runner enforces registry↔script correspondence (see §7): a script without a registry row fails the job, and a registry row without a script fails the job.
3. **The same-task landing.** The check + registry entry + the fix for the originating mistake land in the same branch as the task that created them. Never as a note, never deferred to a later task. The task's branch contains all three; the demo branch is deleted after verification (PYR-2.2 pattern).

Roles:

- **Reviewer proposes.** In the review comment + handoff, with file:line + evidence (per the Reviewer card finding test). The proposal names the rule id, the repeat evidence, and the seeded violation for the demo.
- **Coder implements** the check in the same task (same branch as the fix).
- **QA verifies** the negative demo: the seeded violation fails the `correction-rules` job locally and on the demo branch, and fails ONLY that job (other jobs green). Then the demo branch is deleted.
- **Reviewer verifies** the registry entry is complete before approving. No artefact = no pass (`docs/gates/verification.md`).

What is NOT a rule (record it instead, do not invent a proxy check):

- A repeat that is **not CI-expressible**: agent environment (e.g. the Mac SSH PATH — §3), local branch state (CI sees pushed content, not which local branch a commit was made on), or prose meaning that needs human judgment about the true state (e.g. status-board staleness — §3). For these, the Reviewer records the verdict ("not CI-expressible, reason") in the registry's rejected-candidates section and in `docs/memory/reviewer.md`, and the fix is a process/API change (`docs/principles.md` §2 option 1), not a check.
- A check for a mistake that never repeated. One occurrence is fixed + recorded in the handoff/cost-log; the loop triggers on the 2nd.
- A weakened or scoped-down proxy that would not have caught the historical instances it claims to fix (§3, status-board lead).

Retirement: a rule is removed only by a recorded decision (ADR or decision memo) with reason + approver, with script + registry row removed in the same task. Never remove a rule just to make CI pass.

## 3. First rule: verdicts — no candidate survives

Each candidate was checked against the repo record (`git log`, `docs/cost-log.md`, `docs/status.md`, `docs/memory/reviewer.md`, `docs/qa/`). Verdicts:

### 3.1 Bare URLs tripping markdownlint MD034 — FALLS (already enforced)

- Record: the first lint run (PYR-2.2, `docs/ci.md`) found 47 MD034 bare URLs in 68 files, fixed in `a2abf18` (wrapped in `<>`). One bare URL was later reintroduced in `fe0732c` (the ai-coworkers ruleset URL in the PYR-2.2 status row, line 76) and fixed in `600c53f` (wrapped in `<>`). Verified locally with the repo's own config and pinned linter (`npx markdownlint-cli2@0.20.0`): `fe0732c:docs/status.md` fails with exactly 1 error, `MD034/no-bare-urls` at line 76:322; `600c53f`, `cc7fafd`, and HEAD pass with 0 errors on `docs/status.md`.
- So the violation class did repeat (bulk fix, then one reintroduction). But MD034 already covers it — a new rule would add nothing to detection. The reintroduction is an enforcement question (§6), not a coverage gap. FALLS.

### 3.2 Status commit made on local main instead of the branch — FALLS (not CI-expressible)

- Record: one instance is proven in the object database — dangling commit `a6576a6` (branch `docs/pyr-2-4-fix-status`, branch since deleted) and `fe0732c` (main) share tree `c5743994`, the same message, and the same author timestamp: the same status change was committed once on the branch and once on main. A second instance ("first push said 'Everything up-to-date'") is asserted in the brief but has no trace in the repo record (`git log`, `docs/` grep) and is not verifiable from repo sources.
- Either way it FALLS as a CI rule: a CI job checks the pushed content, not which local branch a commit was made on. The duplicate lives on a deleted branch / local reflog, invisible to CI. A "no duplicate-tree commit" check would need full-history fetch and would false-positive on legitimate cherry-picks and rebases. FALLS.

### 3.3 Non-interactive SSH on the Mac missing Homebrew from PATH — FALLS (not CI-expressible)

- Record: real and repeated — `docs/cost-log.md` row 2026-11-25 (Task 7/8 pushes: pre-push hook calls `npm`, non-interactive SSH has no Homebrew PATH, pushes rejected as "verify failed"); `docs/status.md` Recent bugs table (same row); `docs/memory/reviewer.md` (the only row in its Repeated finding → rule table). The fix already exists where the failure lives: `scripts/pre-push.sh` exports `/opt/homebrew/bin` when npm is missing (techdailyvn-render commit `77378f6`); the same note is in the statechart and modern-web-guidance skill adaptations.
- It FALLS as a CI rule: CI runs on `ubuntu-latest`, not on the Mac; no repo-content check can observe the agent's SSH environment. There is no repo artifact in ai-coworkers to check (no shell script here invokes node/npm — the workflow uses `setup-node`). FALLS.

### 3.4 Status-board staleness / wrongness — FALLS (real repeat class, not CI-expressible in a form that would have caught it)

- Record: the repeat class is genuine — four correction commits to `docs/status.md` in two days:
  - `a5a37f4` (2026-12-03 11:05): corrected the stale PYR-2.2-smart-irrigation row in the Inverted-pyramid section ("done (branch, not merged)" → "done + merged 2026-11-29").
  - `3a71f16` (2026-12-03 11:05): corrected the second stale PYR-2.2-smart-irrigation row, in the Tasks table (same stale claim, same cause).
  - `55bab11` (2026-12-03 18:31): corrected the PYR-2.4 row ("local main is 3 commits ahead" → "6 commits ahead").
  - `cc7fafd` (2026-12-04 07:49): corrected the PYR-2.4 ruleset note ("not set yet" → "SET 2026-12-04").
- The checkable proxies do not catch any of the four:
  - *Completeness* ("every done row cites a SHA and, for CI tasks, a run URL; no row empty"): all four stale rows were non-empty and already cited SHAs. The check would have PASSED on every one of them. It guards against empty/fabricated evidence, which never occurred.
  - *Cross-consistency* (summary Status line vs Phase 2 table must agree): the stale rows AGREED with each other — both said "branch, not merged" while the merge had already happened. Agreement is not truth.
  - *Staleness detection proper* ("row prose matches the true state") needs to know the true state (merged? how many commits ahead? ruleset set?), which is exactly the human judgment the row is supposed to record. No deterministic repo-content check expresses it without false positives.
  - And a completeness rule false-positives on the current board: PYR-2.1 (done, decision task) cites no SHA in its Evidence cell, and PYR-2.2-smart-irrigation (done) cites SHAs but no run URL (its runs live in the smart-irrigation repo). Scoping exemptions for those guts the rule.
- Verdict: FALLS in its strong form. The weakened completeness form is not adopted either — it would be a rule for a mistake that never happened, dressed up as the fix for a repeat it would not have caught. Do not land it and call it the first rule.

### 3.5 Other repeats searched — none found

- `docs/memory/reviewer.md` lists exactly one rule produced by the loop so far (the PATH hook, §3.3 — fixed outside CI). `docs/qa/` holds fuel-only reports (pump stale-offline, tank permission) with no ai-coworkers CI repeat class. `docs/status.md` Recent bugs table has only the two rows above (§3.2 branch collision is process, not repo content; §3.3 PATH). PYR-1.3 stale statechart cross-refs (`9a23018`) and the repo-drift fix (`4976ff2`) are single instances, not repeats. No other class has repeated.

### 3.6 Honest fallback (adopted)

**No surviving first-rule candidate.** The mechanism + registry land with the first-rule slot marked "awaiting next repeat", and the registry records the four rejected candidates above with their verdicts so they are not re-litigated. Acceptance criterion (2) is NOT met by this task; it is met by the next repeat's task, which lands its rule in CI with that task.

What would NOT meet acceptance (stated so it is not mistaken for it later):

- Landing a synthetic or completeness rule (e.g. "done rows must cite a SHA") and calling it the first rule.
- Landing the mechanism with an empty registry and calling the task done.
- Recording the next repeat as a note in a guidance file instead of a check (`docs/principles.md` §2: a note is not enforcement).

Precedent for the honest fallback: PYR-3.3's acceptance already anticipates it — "If no class has repeated yet, record 'backlog empty' and let checker #1 come from the next repeat."

## 4. Process wording (exact) + budget impact (measured)

Acceptance (1) needs the process in `docs/workflow.md` or the Reviewer card. It goes in both, because the roles that must act on it do not all load the same files: scope C is per-role (own card + workflow + templates), so the Coder and QA never load `reviewer.md`. The workflow line carries the binding rule every role sees; the Reviewer card carries the trigger + roles; the full mechanism lives outside scope C in `docs/gates/ci.md` (§2 of this design) and `docs/ci.md` (§7).

### 4.1 Exact wording

`docs/workflow.md`, Step 7, line 55 — replace:

```text
- Repeated mistakes → correction→rule loop.
```

with:

```text
- Repeated mistake (2nd time) → correction→rule loop: rule lands in CI in the same task (see [docs/gates/ci.md](gates/ci.md)).
```

`docs/workflow.md`, Step 7, line 57 — slimming that offsets the growth (no requirement removed: the line is under Step 7 Reviewer, so "review" is redundant, and the "Detail: see Step 0" pointer is boilerplate also carried by the Steps list). Replace:

```text
- Review is the bottleneck: plan review capacity; measure DORA + adoption. Detail: see Step 0.
```

with:

```text
- Review is the bottleneck: plan capacity; measure DORA + adoption.
```

`docs/roles/reviewer.md`, Escalation, line 60 — replace:

```text
- The same mistake repeats a 2nd time → trigger the correction→rule loop: propose a concrete lint rule / constraint / test and record it in the handoff (see [docs/principles.md](../principles.md)).
```

with:

```text
- The same mistake repeats a 2nd time → trigger the correction→rule loop: propose a concrete check (id, evidence, demo); Coder lands it in CI in the same task, QA proves it with the demo (see docs/gates/ci.md).
```

Notes on the wording: the reviewer bullet drops the `principles.md` link (the loop's principle stays there; `docs/gates/ci.md` cross-refers to `principles.md` §2, so there is one pointer, not two) and uses the plain path `docs/gates/ci.md` instead of link markup — a deliberate budget choice (see §4.2: the link-markup variant failed). The workflow line keeps link markup.

### 4.2 Measured budget impact

Measured with `node scripts/check-instruction-budget.mjs --cap 2500 --cap-d 5000` on main `cc7fafd` (baseline) and on a scratch copy with the exact wording above (variant 3). Script-measured char deltas: `docs/workflow.md` +56, `docs/roles/reviewer.md` +13.

| Role | Scope C before | Scope C after | Delta | Headroom |
|------|---------------|--------------|-------|----------|
| BA | 2428 | 2442 | +14 | 58 |
| Architect | 2478 | 2492 | +14 | 8 |
| Reviewer | 2474 | 2491 | +17 | 9 |
| QA | 2455 | 2469 | +14 | 31 |

Scope D max 4127 → 4141 (cap 5000). PASS on all roles. Largest scope C load: architect 2492.

Warning, measured: the first variant (link markup in the reviewer bullet, no shortening) FAILED — reviewer 2501, breach by 1 token. The wording above is exact; do not paraphrase it, and re-measure after applying. Headroom after this task is 8 tokens on architect: the next task that touches `docs/workflow.md` or a role card will need its own slimming.

The new wording also lints clean: `markdownlint-cli2@0.20.0` on the two changed files, 0 errors (measured on the scratch copy).

## 5. Ruleset update — YES, required

Add `correction-rules` as a 4th required check to ruleset `main-ci-gate` (<https://github.com/BenjaminHung8405/ai-coworkers/settings/rules/28644172>), alongside `instruction-budget`, `markdown-lint`, `secret-scan`. No other ruleset change (target stays `main`, no PR requirement, block force pushes ON, restrict deletions ON, bypass list empty).

- **Needs the browser + a GitHub sudo code from Ben, arranged by the parent agent. Do not assume it.** The Coder cannot do this step (no `gh` auth on the Mac, no ruleset tool).
- **Sequence (chicken-and-egg, do it in this order):** (1) land the workflow + runner + registry on `main` via the existing 3-check flow (branch green → push the same SHA to `main`, Ben's approval per workflow Step 8); (2) then update the ruleset to require the 4th check; (3) verify with the next push that the run shows 4 checks and the ruleset lists 4, and record the date + URL in `docs/ci.md` and the status row. Updating the ruleset first would block step (1): the merge SHA would lack a green `correction-rules` run.
- Between the merge and the ruleset update, the new job runs but is advisory-only. The status row must say so until the update is verified.

## 6. Open question (flagged, not resolved): the `fe0732c` MD034 anomaly

`fe0732c` (2026-12-03 19:09) reached `main` with an MD034 violation (§3.1), about 2.5 hours after the ruleset was recorded as "Set 2026-12-03 … Active" in `docs/ci.md` (`83a4153`, 16:35). Under the documented ruleset behaviour (direct pushes of unverified SHAs are rejected, GH013), that push should have been declined or the branch run should have been red. The repo record does not explain it (possible causes: the ruleset was in fact created later than the 16:35 record; or required checks do not gate direct pushes in this repo the way they were observed to in smart-irrigation). This is flagged for the parent agent to verify GitHub-side (browser / Actions history); it is not resolved here and does not change the mechanism decision — both options (a) and (b) rely on the same gating. The Coder must not assume the anomaly is understood; if the parent's check shows direct pushes bypass required checks, that finding goes into `docs/ci.md` as a correction to the gating claim, in a separate task.

## 7. Implementation checklist (Coder)

Work on branch `pyr-2-5` (this design is its first commit). One branch, one task, CI on every push.

**Create:**

1. `scripts/check-correction-rules.mjs` — the runner. Repo-owned Node, no dependencies. Behaviour: glob `scripts/correction-rules/CR-*.mjs`, run each with `node`, print one line per rule (`CR-NNN: PASS` / `CR-NNN: FAIL — <reason>`), exit 1 if any fail. With zero rule scripts, exit 0 printing `0 correction rules — registry awaiting next repeat`. Registry correspondence (both directions, fail the job on mismatch): every script's `CR-NNN` id must appear as a substring in `docs/correction-rules/registry.md`, and every `CR-\d+` token in that file must have a matching script — except the literal "awaiting next repeat" slot row, which must contain no `CR-NNN` token (that is the convention that makes the reverse check work).
2. `docs/correction-rules/registry.md` — the human registry. Table columns: Rule | Originating mistake + evidence | Check | Negative demo | Status | Landed (task). Initial content: one slot row, "awaiting next repeat" (no `CR-NNN` token in it), plus a "Rejected candidates" section recording §3.1–§3.4 with one line each (verdict + pointer to this task file for the evidence). Nothing else.

**Change:**

1. `.github/workflows/ci.yml` — add the `correction-rules` job exactly as in §1 (checkout v6, setup-node v6, Node 26, `node scripts/check-correction-rules.mjs`). No other job changes. No new pins.
2. `docs/gates/ci.md` — add a "Correction→rule loop in CI" section containing §2 of this design (trigger, roles, rule definition, registry, same-task rule, negative demo, non-expressible handling, retirement) and a pointer to `docs/principles.md` §2. Outside scope C — no budget impact.
3. `docs/ci.md` — add a "Correction-rules job" section: the job, the runner + registry paths, the empty-registry behaviour, how to add a rule (script + registry row + demo), and the local run commands (`node scripts/check-correction-rules.mjs`, plus per-rule `node scripts/correction-rules/CR-NNN-<slug>.mjs`). Outside scope C.
4. `docs/workflow.md` — apply the two line replacements in §4.1 exactly (lines 55 and 57). Re-measure; must match §4.2.
5. `docs/roles/reviewer.md` — apply the line 60 replacement in §4.1 exactly. Re-measure; must match §4.2.
6. `docs/status.md` — add the PYR-2.5 row (§8) and update the Inverted-pyramid "Status" summary line to mention "PYR-2.5 in progress 2026-12-04" (both places, per the existing pattern — the duplication is noted as a staleness risk in §3.4, not fixed here).

**Negative demo (QA verifies, then the demo branch is deleted):**

1. On a demo branch (e.g. `demo/pyr-2-5-correction-rules`, branched from `pyr-2-5`): add a temporary rule `scripts/correction-rules/CR-000-demo.mjs` that always exits 1, plus its registry row. Push; verify in the Actions run that `correction-rules` FAILS and the other three jobs pass. Verify locally too (`node scripts/check-correction-rules.mjs` exits 1 naming `CR-000-demo`). Then delete the demo branch. `CR-000-demo` is reserved and must never be merged — it is the mechanism's demo, not a first rule (§3.6).
2. On `pyr-2-5` itself (the merged tree): the runner exits 0 with 0 rules; all 4 jobs green on the branch run (the 4th is advisory until §5 is done).

**Local gates (all must pass before push):**

1. `node scripts/check-instruction-budget.mjs --cap 2500 --cap-d 5000` — PASS, matching §4.2 (max 2492).
2. `npx --yes markdownlint-cli2@0.20.0 "**/*.md"` — 0 errors (new files included; wrap every URL in `<>` — see §3.1).
3. `gitleaks detect` — no leaks.
4. `node scripts/check-correction-rules.mjs` — exit 0, 0 rules (and exit 1 with the temp demo rule present, demo step 1).
5. YAML valid (`.github/workflows/ci.yml` — the GitHub run is the authority).

**Then:** merge per workflow Step 8 (Ben's approval), flip the status row to done (§8), record the cost-log row, and hand the ruleset update (§5) to the parent agent. When the first real repeat arrives, its task follows §2 and lands `CR-001` — and also adds its row to `docs/memory/reviewer.md` (that file's stated purpose).

## 8. Status board

Add to `docs/status.md`, Phase 2 table (step 8 of §7), in progress now:

```text
| PYR-2.5 | Wire the correction→rule loop into CI: new `correction-rules` job + registry, first rule slot awaiting next repeat | Architect (design) → Coder → QA → Reviewer | in progress 2026-12-04 | Branch `pyr-2-5`, design <design SHA> (docs/tasks/pyr-2-5.md) | Mechanism (a) chosen: new `correction-rules` job + runner + registry; no surviving first-rule candidate (§3 of the task file); ruleset update to add `correction-rules` still pending (browser + Ben sudo code) | 2026-12-04 |
```

(The Coder fills in `<design SHA>` with this file's commit.) Flip to done at landing, with: merge SHA, branch run (green, 4 jobs — 4th advisory until the ruleset update), demo branch + run that proved the job fails, and the ruleset-update state (done with date/URL, or still pending).
