# Reference — The self-improving software factory (Zach Lloyd, Warp)

Zach Lloyd, founder and CEO of Warp (former principal engineer at Google,
engineering lead on Google Docs as it scaled to hundreds of millions of
users), "How to Build a Software Factory That Improves Itself" (AI
Engineer). Lloyd argues for moving from engineers prompting agents on their
laptops to sandboxed cloud software factories — and for treating the factory
itself as infrastructure that can be measured and improved.

- Video: <https://www.youtube.com/watch?v=nKjPBAw_N_0>
- Talk page: <https://ai.engineer/talks/nKjPBAw_N_0-build-software-factory-that-improves-itself>

## From interactive prompting to a software factory

- **Interactive prompting** is the current default: individual engineers run
  tools such as Claude Code or Codex directly on laptops, prompting agents
  conversationally within a local environment. Each laptop has its own
  tools, permissions, and configuration. Someone has to start each job and
  keep it moving.
- **A local agent may also inherit access its assignment never required** —
  a security problem, not just an inconvenience.
- In the alternative Lloyd calls a **software factory**, a person submits a
  feature or reports a bug. The work passes through triage, a specification,
  implementation, review, and verification. Some steps need a person; others
  suit an agent running in an isolated cloud environment. A reviewer can see
  what went into a step and what came out after the person who started it
  has gone home.
- The business's job becomes **defining the rules of human-agent
  interaction, then measuring and improving that loop over time**.

## The factory is infrastructure, not a product

- A factory should be built and consumed as **infrastructure you own — not
  a product you rent, and certainly not a purchased "AI teammate"**.
- It is **open, works with your existing tools, and is defined in code**:
  the repository records which agent handles a step, which tools it may use,
  the instructions it gets, the model it calls, and where it runs. The same
  repository can hold benchmarks and the events that start a job. Someone
  reviewing a change can see precisely which part of tomorrow's workflow
  will differ from today's.
- **Own your data and compute.** A team might want to keep its data on its
  own infrastructure, pay for inference through an existing account, or
  replace a model when another proves better for its work. Those decisions
  should be visible to the people responsible for the result. A stable record
  also gives an engineer two versions of a workflow they can test against
  each other.
- The platform must be **agnostic about compute and inference providers** —
  teams plug in their preferred sandboxes and models while keeping a unified
  system of record.

## Measure on your own data, not public benchmarks

- **Public benchmarks are "noise" for your codebase.** Public coding
  benchmarks such as SWE-bench and Terminal-bench, and informal model claims
  on social media, are unreliable proxies for performance on any specific
  codebase. Teams should build **benchmarks from their own past tasks** to
  compare cost and quality across models.
- Warp's example (Warp's own numbers — **vendor data, not independent**):
  replaying Warp's own past work, GLM 53 Flash hit **93% correct for $2**
  against GPT 56's **95% at triple the cost**. The 95%-correct model can be
  the wrong choice once cost is counted. A cheap open-weight model can win
  on a team's own workload even when it loses on a public leaderboard.
- While subscription-based coding agents are cost-effective for small teams,
  scaling requires a transition to a centralised, API-driven infrastructure
  to manage costs and maintain quality control.

## Factory engineering is a separate discipline

- Lloyd distinguishes the **product engineer** shipping a customer feature
  from the **factory engineer** who improves the prompts, skills, and
  routing that many such features will use. The primary focus shifts from
  writing code directly to designing and maintaining the automated systems
  that produce software.
- Warp gives product engineers familiar entry points: a task can arrive
  through **Slack, a Linear ticket, or a GitHub review comment**. In the
  demo, an orchestrator selects the next step, and a dashboard brings the
  runs and their artifacts together.

## Scoring runs and the self-improvement loop (Warp Factories demo)

- **Visibility into every agent run.** The dashboard starts with ordinary
  operating questions: cycle time, spend, pull requests, and the number of
  times a person had to intervene. Behind the charts, a team can inspect
  what an agent received, the conversation as it worked, and the change it
  left behind — much more to go on than a green check beside a pull request.
- **LLM-judged scores.** Warp runs model-based evaluators on the traces.
  One evaluator looks for **redundant tests**: a task can produce passing
  code and an unnecessary test, so a passing test suite alone would miss the
  behaviour the reviewer cares about. Storing the evaluator's judgment with
  the run lets an engineer inspect the cases where it claims to have found
  the problem.
- **The self-improvement loop.** A scoring agent found **37 instances of
  agents beginning implementation without reading the relevant skills already
  in the repository**. Its suggested fix was a pull request against the
  factory itself — changing the factory definition so the failure stops
  recurring. By defining the factory in code, autonomous agents can analyse
  historical performance and failure modes and propose structural
  improvements directly to the factory's own configuration.
- Lloyd notes this infrastructure is **overkill for small teams**; it
  provides essential rigor for growth-stage companies aiming to scale
  agentic development.

## What transfers to this repo

- **This repo IS the factory definition, in code.** The whole point of
  keeping roles, skills, gates, and decisions in this repo (instead of in
  chat memory) is Lloyd's argument: the definition is versioned, reviewable,
  and testable. The orchestrator + Muse subagents setup is this repo's
  small-scale factory (Muse-only execution since 2026-11-24, ADR-0009;
  OpenCode/OmniRoute retired); Warp Factories is the growth-stage
  product version.
- **Measure on your own tasks.** Step 4 (measure before adding roles) and
  [docs/cost-log.md](../cost-log.md) are this repo's version of Lloyd's
  replay benchmarks. Do not pick models or harnesses from public
  leaderboards; pick them from measured cost-vs-correctness on this repo's
  own pilot tasks.
- **The self-improvement loop, at solo scale.** The correction → rule loop
  (a repeated Reviewer/QA finding becomes a lint rule / architecture
  constraint / test) is the same mechanism as Warp's scoring agent proposing
  a PR against the factory — just done by the orchestrator and the Reviewer
  instead of by a scoring agent. The 37-instances example is a concrete
  pattern to watch for: if agents repeatedly skip reading the skills, the
  fix belongs in the factory definition (brief, routing, or a gate), not in
  another reminder.
- **LLM-judged scores as a supplement, not a replacement.** An evaluator
  that catches redundant tests is a useful extra check on top of the CI
  gate; it does not replace the gate or the Reviewer's verification
  artefacts.
- **What does NOT transfer yet:** the cloud sandbox, the dashboard, and the
  automated scoring loop are infrastructure for a team at scale. For a solo
  founder, the Mac mini + this repo + the cost log are the proportionate
  equivalent. Do not build a dashboard before the pilot is measured.
- **Security note to keep:** Lloyd's warning about local agents inheriting
  the signed-in user's privileges applies to this repo's setup too — the
  Muse subagent worker runs on the Mac mini with the user's credentials. Keep the
  trust ladder's limits (no merge/deploy at L2, no credentials in agent
  prompts) as the mitigation.
