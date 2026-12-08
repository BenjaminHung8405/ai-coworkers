# Reference — Factory Workstreams: stop prompting, start delegating

Factory's Workstreams product replaces one-off agent prompts with delegated,
long-running projects: a human gives an orchestrator agent a broad direction,
and the orchestrator breaks the work down, spins up worker agents across
cloud or local machines, tracks shared context in a shared file system,
creates recurring automations, and returns pull requests for human review.
This repo uses the same orchestrator model — Muse as orchestrator, native
subagents as workers, the Mac as the execution machine — so the talk is a
useful external check on it: it confirms two mechanisms this repo already
has, names one it does not yet have, and draws the line where human review
stays necessary.

- Source video: Ross Cefalu & Dex Horthy (Factory), "Stop Prompting, Start
  Delegating", AI Engineer channel, 01:01:25, English.
  <https://youtu.be/OU0iA4Xo3Xw>
- Workshop resource: HumanLayer skills repository.
  <https://github.com/humanlayer/skills>
- The figures below (22 merged PRs, 100 PRs a day, 30–50 agents) are the
  speakers' own reported experience from running Workstreams, not
  independently measured results. Do not cite them as measured results.

## The orchestrator

Workstreams is the evolution of Factory's Missions product (launched in
January), which ran agents autonomously for days or even weeks at a time.
A workstream is a chat with an orchestrator agent, and the orchestrator
decides how everything gets implemented. The human developer guides the
workstream, provides direction, and sets up the scaffolding, but should
not have to think about how to break down PRs or what to do first — that
is the orchestrator's job, like an engineering manager delegating to a
team.

The orchestrator's only job is coordination: it creates agents, asks what
they are doing, receives messages, interrupts agents, and creates
automations. It does no implementation work itself, and it stays always
available so the human can ask questions without interrupting anything.

Less prescriptive direction produces better results: a directional goal
instead of detailed instructions avoids constraining agents with human
biases. The speakers report their best results come from giving a goal
and letting the system reach its own conclusions, within guardrails.

## Five core workflows, plus custom

1. **Core development partner.** A standing workstream that knows how the
   developer likes bugs fixed and which bugs matter. The bottleneck
   becomes the volume of PRs, not the fixing.
2. **Vulnerability discovery and remediation.** Recurring scans of the
   codebase for the latest vulnerabilities, plus triage of bug reports;
   simple fixes are auto-merged, and the engineer is the final gate on a
   PR.
3. **Migrations.** The most hands-off use case, running for weeks at a
   time: move a codebase to another language or modernise a legacy
   service, with heavy upfront planning and automated validation loops.
   The human is as out of the loop as possible.
4. **Automated research and discovery.** Define an objective function and
   let the agent hill-climb on it — UI/UX, performance, anything that
   reduces to optimising a set of numbers. Agents do not get tired, and
   they are good at hill-climbing.
5. **AI development automation.** Every PR goes through a workstream with
   each senior engineer's own review preferences (for example, no
   performance regressions in UI files). A generic review bot cannot
   encode personal preferences.
6. **Custom.** Orchestrators built on open standards, customised to
   behave and delegate however the team wants.

## Setup: three choices

1. **Compute** — BYOM machines, Factory's ephemeral cloud sandboxes, or
   local, combinable in any way (for example, a local orchestrator
   delegating to a home Mac Mini and to cloud sandboxes for simple
   tasks).
2. **Confirm the goal** — best done by chatting with the orchestrator
   about what the work is trying to achieve.
3. **How involved the human wants to be** — talk only to the orchestrator
   and trust it, or jump into each agent's session ("founder mode").
   There is no single right way; it depends on the work and on what the
   person enjoys.

Machines matter at scale: the best results come from fanning work out
across 10–40 cloud sandboxes, each agent running on its own machine.
Scalable compute is the key to orchestration at scale.

## Shared file system and automations

The shared file system is the source of truth for a long project: plans,
specifications, notes, handoffs, learnings, and outputs. Agents write to
it, the orchestrator writes to it, humans read it, and agents are
prompted to treat it as the source of truth — and to communicate with
each other through it. The speakers liken it to a Notion project shared
across humans and agents. The review workflow keeps a folder per teammate
with learned preferences and common mistakes, so the orchestrator can pull
that in on every PR.

Automations are recurring or event-triggered work inside a workstream:
scan the codebase for vulnerabilities every day, sweep bug reports and
triage the most important issues, or ping a working agent every 30
minutes instead of polling it. Agents can create automations for each
other and message each other about them.

## Pull requests and review

The output of a workstream is a list of pull requests, reviewed in the
app. Factory builds walkthroughs for review: what the product change is,
how the code architecture hangs together, then a semantic diff that walks
through each change in an order that makes sense — schema changes first,
API next, web app last — instead of GitHub's alphabetical file order.
For UI changes the agent runs the app and sends a video of what the new
change looks like, so the reviewer gets visual evidence without reading
every line.

In the live demo, Dex Horthy walks through a workstream that had run for
about two weeks: research documents, a product requirements document,
technical design work, merged pull requests (22 merged), draft pull
requests, and automation triggers. Planning documents matter more the
bigger the team: on a 50-engineer team with autonomous pods, a written
spec is what lets everyone chime in before the work is built.

## The self-improving loop

Repeated review feedback is recorded in a detection-patterns file in the
shared file system, and an automation turns it into skills that change
how agents are told to work — so the same comment never has to be made
twice. Repeated human comments on PRs are turned into lint rules
instead: Factory has an open-source Oxlint rules repo, and a Jev plugin
lets you write a rule in natural language and run it. The example given
is a lint rule banning `useEffect` hooks outright: writing around it is
annoying for a human, but agents handle it well, so the team can be far
more opinionated about codebase hygiene than a human team would accept.
The point is a software factory that gets smarter over time and lowers
the load on human reviewers.

The RPI skill in the HumanLayer skills repository works the same way:
it researches a change, works through design choices, creates artifacts
such as PRDs and technical designs, and implements the result in fresh
sessions by default. It is the planning half of this loop, packaged as a
reusable skill.

## Stated limits

- **PR review is the main bottleneck.** A workstream can produce 100 PRs
  in a day; at that volume the team needs another workstream to handle
  the review load.
- **Worktrees stop scaling past roughly 30–50 agents.** (Cloud sandboxes
  are Factory's answer at that scale.)
- **AI review catches local issues but cannot replace architectural
  judgment.** Some files matter and still deserve deep human
  understanding; the rest is noise the agents understand better.
- **Specs and code must be kept aligned**, or the planning documents
  that make delegation work go stale.
- Workstreams work with Droid inside the Factory system. The
  orchestration concepts are generalisable, but they are not portable to
  other harnesses as-is.

## What transfers to this repo

- **Orchestrator as engineering manager — already aligned.** Muse as
  orchestrator, native subagents as workers, the Mac as the execution
  machine is the same shape (see
  [ADR-0009](../decisions/ADR-0009-muse-only-execution.md)). No action.
- **Shared file system as source of truth — already aligned, unwritten.**
  `docs/` already plays this role (`docs/status.md`, `docs/cost-log.md`,
  handoffs, QA files), but no written rule says so. See proposal D
  below.
- **Correction→rule loop — already aligned, narrower.** PYR-2.5 built
  the loop: a repeated mistake becomes a check in CI
  (`scripts/check-correction-rules.mjs`, registry in
  [docs/correction-rules/registry.md](../correction-rules/registry.md)).
  Factory's version produces lint rules; ours currently produces CI
  scripts only. See proposal A below.
- **Worktree scaling limit — already aligned.** The
  `using-git-worktrees` skill is adopted and dormant until the
  parallelism trigger fires. No action.
- **Measurement before caps — already aligned.** Decision D3 measures
  the verification token share monthly with a >70% trigger for a
  push-down review. Factory's review-bottleneck observation is the same
  concern, measured at the token level here. No action.

## Adoption proposals (proposals only)

Nothing in this section changes the plan until Ben decides it does.

- **A. Extend the correction→rule loop to lint rules (highest value).**
  The registry accepts lint rules (Oxlint for TS/JS, custom rules for
  Dart) in addition to CI scripts, proven by a negative demo as before.
  This fills PYR-3.3 — first custom checkers from the correction→rule
  backlog — without fuel, since PYR-3.3 is currently blocked on its
  PYR-2.3 (fuel) dependency. In other words, Phase 3 can reopen on
  ai-coworkers itself and techdailyvn-render instead of fuel.
- **B. PR walkthrough template for the Reviewer.** Present verification
  as product change → code architecture → semantic diff grouped by
  importance (contracts first, then logic, then tests and docs), instead
  of the current free-form git-log and read-back verification. Add as a
  section in the reviewer card or `templates/review.md`.
- **C. Direction-first briefs — design tension, needs Ben's decision, do
  not implement unilaterally.** Factory reports less prescriptive
  direction yields better results. This repo is heavily prescriptive:
  the scope C instruction budget is at 2492 of 2500, and the role cards,
  workflow, and templates prescribe the how, not just the what.
  Proposal: run an experiment on one task class — brief as goal plus
  guardrails plus acceptance only — and measure first-pass acceptance
  against prescriptive briefs. Ties into the PYR-5.1 measurement work.
- **D. Shared-context contract (small docs task).** Write down which file
  is the source of truth for what, and who reads and writes each
  (`docs/status.md`, `docs/cost-log.md`, handoffs, QA files, per-role
  memory). The practice already exists; only the written rule is
  missing.
- **E. Vet the RPI skill (humanlayer/skills) as a candidate.** Follow the
  mandatory vetting process in [docs/skills/index.md](../skills/index.md)
  — read the SKILL.md and its scripts, record the outcome in the vetting
  log. Do not adopt without vetting.

## What does NOT transfer

- **Validation videos for UI PRs — rejected.** Decision D7 says no QA
  videos: too heavy and too token-costly; screenshots remain the
  artefact. The walkthrough structure (proposal B) is adoptable without
  video.
- **Flexible compute (BYOM / cloud sandboxes) — not applicable.**
  ADR-0009 (Muse-only execution via Mac over SSH) is decided; the
  execution architecture does not change because a vendor offers a
  different one.
- **"The orchestrator never does work itself" — open question for Ben,
  not decided.** Currently Muse sometimes implements directly (for
  example, the fuel UX proposals were done by the orchestrator). Do not
  change this practice without Ben's word.

## Status

Reference and proposal only, recorded 2026-12-08. No plan task was
created or changed by this file. Phase 3 direction — including proposal
A as a fuel-free path — awaits Ben's decision.
