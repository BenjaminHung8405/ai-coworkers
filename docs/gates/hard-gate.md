# Gate — Hard gate (Step 0 preflight + brief)

A code/IT task opened without the ai-coworkers workflow
does not reach the Coder. Origin: Ben, 2026-12-18 09:50 —
code/IT task opened without Step 0 preflight + brief per
the ai-coworkers workflow means the leader blocks Coder
dispatch; the quick one-line ops exception is defined
narrowly below and logged; big work still needs the two
approvals (#1 spec freeze, #2 plan); fuel stays
off-limits, unchanged.

## Trigger

Every code/IT task triggers this gate, in every lane.
The only way past it without Step 0 + brief is the
logged one-line ops exception below; there is no other
bypass, and uncertainty about whether the exception
applies means it does not apply.

## Rule — leader blocks Coder dispatch

Before Coder dispatch, the brief per
`templates/task.md` incl. research-first checklist
(or explicit `N/A` + reason where
[research-first.md](research-first.md) allows it),
lane/roles/approvals must carry the Step 0 preflight
report or a valid citation per
[preflight.md](preflight.md). Missing Step 0 preflight
or missing brief: the leader blocks Coder dispatch. No
silent waiver and no general waiver — proceeding anyway
and noting it later is a breach, not a waiver. The only
waiver in this gate's scope is the pre-existing
harness-gap waiver in [preflight.md](preflight.md)
item 7 (owner + reason + scope + expiry ≤30 days,
harness gap only, recorded in the Step 0 report); it
never waives the Step 0 report/citation or the brief
itself. If work was dispatched without Step 0 + brief
(and is not a logged one-line ops exception), QA marks
it `Not verified` and the Reviewer bounces it, however
green the tests.

## One-line ops exception

A quick one-line op may run without Step 0 + brief only
when every condition holds:

- a read-only check, or ops landing no change in repo:
  no working-tree, index, or commit change — a pre-task
  edit cannot be laundered through the exception, and
  any committed file or code change means open a task
  (Step 0 + brief) first, fast lane included;
- a single command, one step — no compound commands or
  scripts;
- no `git push`, no `gh pr merge`;
- no contract or schema change;
- no auth/billing/data/network/external-behaviour
  change;
- no production, deploy, or flash touch;
- no secret or credential touch;
- no spending;
- not denylist, not fuel — denylist work and fuel are
  off-limits and never an exception.

Uncertainty about whether every condition holds ends
the exception: open the task through Step 0 preflight +
brief instead. If the op grows past one line or one
step, it stops being an exception: stop, open the task
through Step 0 preflight + brief, and only then
continue. Growth is judged by what the op turned into,
not by what it was called at the start.

## Logging

Single home: the `## One-line ops log` section in
[status.md](../status.md). The leader (the board's only
writer) appends one line — date, op, why exception,
result — when the op runs: op + why recorded as it
runs, result filled into the same line right after. A
parent-task checkpoint may link the line; it never
substitutes for it. No log line, no exception: an
unlogged op is treated as work dispatched without the
gate (QA `Not verified`, Reviewer bounce).

The line must be appended to the status board when the
op runs; a dirty-tree line counts as logged. Landing
it is leader board maintenance, not part of the op:
the line may ride the next leader commit, and if no
commit lands within the same session the leader
commits it as board maintenance. That board-
maintenance commit/push of the log line is neither
Coder dispatch nor a second exception. The exception
op itself still lands no working-tree, index, or
commit change; the leader's log line in `status.md`
is the sole board change, landed only by this route.

## Approvals and boundaries unchanged

This gate adds no approval and removes none. Big work
still needs Ben's #1 spec freeze and #2 plan approval
(workflow Steps 2 and 4) on top of Step 0 + brief.
Fuel remains off-limits, unchanged, exception included.

Attestation (Ben 2026-12-20, OpenAI reference; part of
this gate, not a new gate): at #1 and #2 the leader
records one line in the brief — what Ben understands
he is approving, and what evidence would change the
decision. If Ben cannot state it, the spec/plan is not
legible yet: shorten/restructure before approval, do
not ask Ben to attest to a long report he cannot
restate. Long reports get the same legibility check:
decision + evidence-that-would-change-it up front,
detail behind it. Attestation never substitutes for
QA/Reviewer evidence or Ben's approval itself.
Lane, research-first, selection, checkpoint, and
closure rules are unchanged; this gate only makes
Step 0 + brief a hard precondition for Coder dispatch.

Cost: leader-read when a task opens, detailed text here
outside the H1/H2 caps like research-first and
preflight; workflow/template pointers stay lean and
inside caps, traded against redundant wording —
recorded here, not hidden by the caps.
