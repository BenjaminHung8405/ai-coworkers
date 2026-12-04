# Workflow

The user gives a raw idea. Muse discusses it, settles decisions, updates docs, and dispatches role sub-agents. No step hands "one large plan" to a single agent.

## Steps

### 0. Initiation — raw idea to charter

- Sponsor + one decider per decision (DACI); outcome OKRs (baseline → target) + non-goals; 1-page charter; RACI/DACI; Definition of AI Use; data/privacy; kickoff + 24h summary.
- Output: note, questions, signed charter, RACI/DACI, AI-use agreement. Detail: [initiation reference](references/project-initiation-2026.md).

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
- Default: modular monolith (DDD contexts, vertical slices); extract only on measured pressure (Strangler Fig). C4 as code; append-only ADRs; API-first (OpenAPI 3.1, AsyncAPI); Well-Architected lens; golden path. Detail: see Step 0.
- Splits tasks into bounded, immediately testable tasks.
- Output: `docs/architecture.md`, `docs/tasks/*.md`.
- Role card: [docs/roles/architect.md](roles/architect.md).

### 4. Plan approval — human approval #2

- The user approves the architecture + task list + order of work.
- This approval is mandatory before coding.

### 5. Code — via a Muse subagent on the Mac

- Dispatch to a Muse subagent on the Mac over SSH (`~/workspace/mac-ssh.sh`) with a written brief (files, commands, evidence, branch, budget, out of scope). The orchestrator verifies the result itself (diff, tests, negative demos); never trust a bare claim. Rules: the `muse_mac_work` skill.
- Before dispatching, run the tooling checklist in [docs/tooling.md](tooling.md).
- Each task: one branch, one PR, CI runs. The Coder does not expand scope or change the contract on its own.
- Agentic loop: Explore → Plan (`SPEC.md`) → Code → Commit; `CLAUDE.md` <200 lines; procedures in skills; a check to run, with evidence; deterministic rules only for no-exception cases; fresh-context review; human merge approval mandatory. Detail: see Step 0.

### 6. QA

- QA writes/runs tests (TDD), runs the real app, attaches a verification artefact.
- Output: test code + `docs/qa/<task-id>.md` + artefact.
- Role card: [docs/roles/qa.md](roles/qa.md).
- Responsible-engineer rule: merger owns the next master CI run + verification. Detail: see Step 0.

### 7. Reviewer

- Independent Reviewer, no write permission, checks the diff + CI + QA's artefact.
- Output: review comment, verdict approve / request changes / reject.
- Repeated mistake (2nd time) → correction→rule loop: rule lands in CI in the same task (see [docs/gates/ci.md](gates/ci.md)).
- Role card: [docs/roles/reviewer.md](roles/reviewer.md).
- Review is the bottleneck: plan capacity; measure DORA + adoption.

### 8. Release — human approval #3

- The user approves the release: scope, artefacts, log.
- Merge/deploy only after this approval (except L3 of the trust ladder, defined separately).

## Handoffs between steps

- Each step ends with a handoff file ([templates/handoff.md](../templates/handoff.md)): what was done, files, decisions, unfinished work, risks. The next agent reads only the handoff + status board + output files, not the whole chat.

## Lost worker result — recovery protocol

A worker's result can be lost (e.g. fuel F2/F3).

- Checkpoint: small commits + a draft handoff as work proceeds — never hold one big result.
- If a result is lost, verify on disk first, then re-dispatch with a NARROWED brief — never re-run the whole task.
- Record every loss in `docs/status.md` + `docs/cost-log.md` as a session-drop sample (AXME trigger in `docs/tooling.md`).

## Budget and log

- Budget per task is in the task file; actual cost in [docs/cost-log.md](cost-log.md). Over budget → stop and report.
