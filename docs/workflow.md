# Workflow

The user gives a raw idea. Muse (orchestrator) discusses it, settles decisions, updates docs, and dispatches role sub-agents. No step hands "one large plan" to a single agent.

## Steps

### 0. Raw idea

- Input: raw idea from the user.
- Output: short note about the idea, questions to clarify.

### 1. Discovery / BA

- The orchestrator + BA discuss unclear points / decisions with the user.
- Output: `docs/srs.md` (target project), decision memo.
- Role card: [docs/roles/ba.md](roles/ba.md).

### 2. Spec freeze — human approval #1

- The user approves the SRS + scope + non-goals.
- After the freeze, do not change scope on your own. A scope change → back to step 1, with a new decision memo.
- This approval is mandatory; do not skip it.

### 3. Architect

- Designs the architecture, API contract, schema, ADRs.
- Splits tasks into bounded tasks: each task is testable immediately when done.
- Output: `docs/architecture.md`, `docs/tasks/*.md`.
- Role card: [docs/roles/architect.md](roles/architect.md).

### 4. Plan approval — human approval #2

- The user approves the architecture + task list + order of work.
- This approval is mandatory before coding.

### 5. Code — via a Muse subagent on the Mac

- Muse dispatches the task to a Muse native subagent, which works on the Mac mini over SSH (`~/workspace/mac-ssh.sh`) with a written brief (exact files, exact commands, exact evidence to return, branch, budget, out of scope). The subagent runs the code, tests, and builds on the Mac; the orchestrator verifies the result itself (diff, tests, negative demos) and never trusts a bare completion claim. Dispatch rules: the `muse_mac_work` skill (`~/workspace/custom-skills/muse_mac_work/SKILL.md`).
- Before dispatching on any project, run the pre-dispatch tooling checklist in [docs/tooling.md](tooling.md): fresh `graphify-out/GRAPH_REPORT.md`, committed `.graphifyignore`, `graphify-out/` ignored, ponytail YAGNI rules in force.
- Each task: one branch, one PR, CI runs.
- The Coder does not expand scope or change the contract on its own.

### 6. QA

- QA writes/runs tests (TDD), runs the real app, attaches a verification artefact.
- Output: test code + `docs/qa/<task-id>.md` + artefact.
- Role card: [docs/roles/qa.md](roles/qa.md).

### 7. Reviewer

- Independent Reviewer, no write permission, checks the diff + CI + QA's artefact.
- Output: review comment, verdict approve / request changes / reject.
- Repeated mistakes → correction→rule loop.
- Role card: [docs/roles/reviewer.md](roles/reviewer.md).

### 8. Release — human approval #3

- The user approves the release: scope, artefacts, log.
- Merge/deploy only after this approval (except L3 of the trust ladder, defined separately).

## Handoffs between steps

- Each step ends with a handoff file following [templates/handoff.md](../templates/handoff.md), not a long chat message.
- A handoff records: what was done, which files hold the output, which decisions were made, what is unfinished, what the risks are.
- The next agent reads only the handoff + status board + output files, not the whole chat.

## Lost worker result — recovery protocol

A worker's completed result can be lost (e.g. fuel F2/F3: an automated
safety review removed the completion result; no branch/code landed).
The system has a rule for this:

- Workers checkpoint progress frequently: push small commits to their
  branch plus a draft handoff as work proceeds — never hold one big
  result until the end.
- If a result is lost, the orchestrator verifies on disk first (a
  result may actually have landed somewhere), then re-dispatches with
  a NARROWED brief (a smaller slice of the original task) — never
  re-run the whole original task.
- Record every loss in `docs/status.md` + `docs/cost-log.md` as a
  session-drop sample (feeds the AXME contingency measurement trigger
  in `docs/tooling.md`).

## Budget and log

- Every task has a token/step/time budget written in the task file itself (see [templates/task.md](../templates/task.md)).
- Actual cost goes into [docs/cost-log.md](cost-log.md).
- Over budget → stop, report to the orchestrator, do not keep running on your own.
