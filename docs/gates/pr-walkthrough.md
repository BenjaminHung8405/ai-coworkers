# Gate — PR walkthrough (Reviewer)

The Reviewer presents verification as a walkthrough in a fixed order:
product change, then code architecture, then the semantic diff grouped
by importance. This replaces the previous free-form practice of walking
the git log commit by commit and reading the code back. No written
git-log / read-back rule existed — the practice was free-form — so this
file makes the order mandatory rather than replacing written text.

The walkthrough is the presentation order. It does not replace proof:
the Reviewer still runs the tests and checks the runnable artefact
(see [verification.md](verification.md)). A well-ordered walkthrough
with no artefact still fails the gate.

## 1. The order (mandatory)

1. **Product change** — what the user gets (§2).
2. **Code architecture** — how the change is structured (§3).
3. **Semantic diff, grouped by importance** (§4):
   1. contracts first,
   2. then logic,
   3. then tests and docs.

A review ordered by git log, or narrating files top to bottom, does
not satisfy this gate (§6).

## 2. Part 1 — Product change

State what the user gets before any code is discussed.

- The task goal in one sentence, with the task file id.
- Behaviour before → behaviour after, as the user sees it.
- Which acceptance criteria the change satisfies, and which it does not.
- Scope: what changed, and what was deliberately not changed.

Evidence each part must carry:

- Task file (`docs/tasks/<task-id>.md`) and its acceptance criteria.
- The runnable artefact showing the behaviour
  ([verification.md](verification.md)) — not a description of it.
- The explicit out-of-scope list from the task file.

## 3. Part 2 — Code architecture

State how the change is structured before any line-level diff.

- The modules or components touched, and where the change sits in the
  architecture.
- Boundaries crossed (or not crossed) and data flow through the change.
- Why this shape and not the obvious alternative; cite the ADR when
  one exists.

Evidence each part must carry:

- A file map grouped by component, not by commit order.
- The architecture document / ADR links for the touched area.
- The contract or schema references for the touched boundaries (§4.1).

## 4. Part 3 — Semantic diff, grouped by importance

Group the diff by what it means, not by which file or commit it came
from. Every group names its files with `file:line` references.

### 4.1 Contracts first

Anything another component, user, or task depends on:

- API schema and interfaces, shared types, persisted formats.
- Behaviour contracts (what a caller may assume, what a callee must do).
- CI gates and thresholds the change touches.

Evidence each item must carry:

- The contract diff, quoted — not "the contract changed".
- A schema check or test proving the contract still holds.
- For a contract change: who agreed to it. The handoff must state the
  change and notify the Reviewer; do not merge until the Reviewer
  agrees (see [templates/handoff.md](../templates/handoff.md)).

If no contract changed, say so in one line and name the contract files
checked — a bare "no contract change" with no check does not count.

### 4.2 Logic

The implementation itself:

- Algorithms, state transitions, error handling, edge cases.
- Concurrency or ordering assumptions, if any.
- What fails, and how it fails, for the negative case.

Evidence each item must carry:

- `file:line` references to the changed code.
- The tests covering the changed branches, with pass/fail counts.
- The negative demo or failing case, where the task has one.

### 4.3 Tests and docs

Proof and record:

- Tests added or changed, with results (counts, not "tests pass").
- Docs updated (architecture, ADR, task file, contract).
- Handoff, cost-log, and status-board entries made or deferred.

Evidence each item must carry:

- The test log (counts + command), linked, not pasted in full.
- The QA report (`docs/qa/<task-id>.md`) and its artefact links.
- The handoff file for this step.

## 5. Findings and verdict (unchanged rules)

The walkthrough changes the order, not the finding rules. These still
apply, as written in the reviewer card (`docs/roles/reviewer.md`):

- One item per finding: `file:line`, problem, evidence, severity,
  smallest proposed fix.
- A finding names the actor/code, the boundary/contract violated, and
  the concrete observable consequence. A missing best practice that
  violates no contract is a hardening note, not a finding.
- Verdict at the end, one line: Approve / Request changes / Reject +
  conditions for passing on retry.
- No approval when CI is red, or when QA has no verification artefact.

## 6. What does NOT satisfy this gate

- A review ordered by git log (commit by commit), or narrating files
  top to bottom without grouping by importance.
- A read-back ("the code does X, then Y") with no product-change
  statement and no importance grouping.
- A verdict with no contracts section when contracts changed — or a
  claim of "no contract change" that names no contract file checked.
- A walkthrough with no runnable artefact behind it
  ([verification.md](verification.md)).

## 7. Relation to other gates

- [verification.md](verification.md) is the proof rule (run it, attach
  the artefact). This file is the presentation rule (walk it in this
  order). Both must hold.
- Validation videos for UI PRs are rejected (decision D7, see
  [factory-workstreams.md](../references/factory-workstreams.md) "What
  does NOT transfer"): too heavy and too token-costly. Screenshots
  remain the artefact. The walkthrough structure is adopted without
  video.
- A repeated mistake found during the walkthrough still triggers the
  correction→rule loop (see [ci.md](ci.md)): the Reviewer proposes
  the rule, the Coder lands it in CI in the same task, QA proves it
  with the negative demo.
