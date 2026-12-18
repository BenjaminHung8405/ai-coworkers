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

Before Coder dispatch, the brief (per
`templates/task.md`) must carry the Step 0 preflight
report or a valid citation per
[preflight.md](preflight.md), plus the brief itself:
goal, scope, DO NOT TOUCH, acceptance, selection record,
checkpoint, budget. Missing Step 0 preflight or missing
brief: the leader blocks Coder dispatch. No silent
waiver — proceeding anyway and noting it later is a
breach, not a waiver; any waiver is explicit in the
brief with owner, reason, scope, and expiry, or it does
not exist. If work was dispatched without Step 0 +
brief (and is not a logged one-line exception), QA
marks it `Not verified` and the Reviewer bounces it,
however green the tests.

## One-line ops exception

A quick one-line op may run without Step 0 + brief only
when every condition holds:

- a single command or a read-only check, one step;
- no code or file change beyond a trivial, reversible
  one;
- no contract or schema change;
- no production, deploy, or flash touch;
- no secret or credential touch;
- no spending;
- not fuel — fuel is off-limits and is never an
  exception.

If the op grows past one line or one step, it stops
being an exception: stop, open the task through Step 0
preflight + brief, and only then continue. Growth is
judged by what the op turned into, not by what it was
called at the start.

## Logging

Every one-line exception leaves one log line — date,
op, why exception, result — in the task checkpoint or
status board, or in the brief if one exists. No log
line, no exception: an unlogged op is treated as work
dispatched without the gate (QA `Not verified`,
Reviewer bounce).

## Approvals and boundaries unchanged

This gate adds no approval and removes none. Big work
still needs Ben's #1 spec freeze and #2 plan approval
(workflow Steps 2 and 4) on top of Step 0 + brief.
Fuel remains off-limits, unchanged, exception included.
Lane, research-first, selection, checkpoint, and
closure rules are unchanged; this gate only makes
Step 0 + brief a hard precondition for Coder dispatch.

Cost: leader-read when a task opens, detailed text here
outside the H1/H2 caps like research-first and
preflight; workflow/template pointers stay lean and
inside caps, traded against redundant wording —
recorded here, not hidden by the caps.
