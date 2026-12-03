# AI Coworkers

This repo is the **source of truth** for setting up a multi-agent software team (AI Coworkers), orchestrated by Muse.

It is not `MEMORY.md`. `MEMORY.md` is only the assistant's personal memory — not versioned, not reviewable, and sub-agents cannot read it reliably. Every decision, role, skill, workflow, and gate for this team lives here, in files, with versions and diffs.

## Model

- **Orchestrator: Muse** (muse.ai). The user works only with Muse. Muse discusses unclear points / decisions with the user, writes and updates documentation in the repo's `docs/`, then dispatches the right role sub-agent.
- **Coder: a Muse native subagent on the Mac mini** (over SSH, `~/workspace/mac-ssh.sh`). Muse dispatches the subagent with a written brief and verifies the result itself (diff, tests, negative demos). Execution is Muse-only — dropped 2026-11-24: OpenCode CLI, OpenCode Zen, OpenRouter, OmniRoute (see [ADR-0009](docs/decisions/ADR-0009-muse-only-execution.md)). Do not reintroduce any of them without the user's word.
- **Phase 1 — exactly 4 roles:** BA, Architect, Reviewer, QA (tester = QA: writes tests + verifies).
- **Not Phase 1:** UX/UI, Security, DevOps, Data, Planner, Docs-Keeper, a separate Coder. These are on-demand specialists, only considered at Step 4 once measured.

## Core principles

1. **CI gate first.** Build/lint/type-check/test/coverage/security scan must actually block before any talk of agents.
2. **Frozen spec → ADR → test-first → CI → independent reviewer → human approval.** Technical debt is prevented with artefacts and gates, not by adding more agents.
3. **Codebase is memory.** Standards, API contracts, and lint rules live in the repo, not in chat prompts.
4. **Verification artefacts, not just diff reading.** Reviewer/QA must run the real app like a user and attach runnable proof.
5. **Correction becomes a rule.** A repeated mistake must become a lint rule / architecture constraint / test, not a note.

Details: [docs/principles.md](docs/principles.md)

## Trust ladder

| Level | Permission | Note |
|-------|-----------|------|
| L1 | Read-only | Read the repo, no writing |
| L2 | Branch/PR only | Write a branch + PR, no merge/deploy |
| L3 | Auto-merge small maintenance tasks | Only when measurable criteria are met |

Details and promotion/demotion criteria: [docs/trust-ladder.md](docs/trust-ladder.md). The L3 threshold was decided 2026-11-24 — see that file and [ADR-0005](docs/decisions/ADR-0005-l3-threshold.md).

## Build order

1. Step 1: CI gate
2. Step 2: Registry of the 4 roles
3. Step 3: Skills for the 4 roles
4. Step 4: Measure (tokens, gate pass rate, review rounds, reverts) before considering additional roles

## Repo map

```text
README.md
docs/
  principles.md            Principles (5-layer inverted pyramid, correction→rule, ...)
  feature-map.md           Feature-map template (user-facing feature map)
  workflow.md              End-to-end workflow
  tooling.md               Project tooling baseline (ponytail + graphify, pre-dispatch checklist)
  trust-ladder.md          3 permission levels
  roles/
    ba.md                  BA role card
    architect.md           Architect role card
    reviewer.md            Reviewer role card
    qa.md                  QA role card (= tester)
  skills/
    index.md               Sub-agent ≠ Skill ≠ Connector; skill sources, vetting rules
  gates/
    ci.md                  CI gate
    verification.md        Verification artefact
  decisions/
    ADR-0001-muse-as-orchestrator.md
    ADR-0002-four-roles-phase-1.md
    ADR-0003-ci-first.md
    ADR-0004-file-based-handoffs.md
    ADR-0005-l3-threshold.md
    ADR-0006-pilot-task-order.md
    ADR-0007-formal-verification-experimental.md
    ADR-0008-tooling-baseline.md
    ADR-0009-muse-only-execution.md
  status.md                Shared status board
  cost-log.md              Token / fix-round cost log
  memory/
    ba.md / architect.md / reviewer.md / qa.md   Per-role memory
  references/
    grok-bot.md            Grok Bot video reference (YC Lightcone + AI Engineer + Q&A)
    schmid-seven-needs.md  Philipp Schmid — 7 things a coworker needs
    pstack.md              Lauren Tan's pstack skill pack (via Eric's video)
    pocock-fundamentals.md Matt Pocock — software fundamentals
    horthy-slop.md         Dex Horthy — SlopCodeBench, 12 factory rules
    vibe-coding-rust-slop.md  Field report: trend-driven Rust adoption + unreadable LLM code
    fast-anything.md         EL4CTEO fast-anything — port only the slow 5% to Rust, verified
    code-mode.md           Anthropic Code Mode token savings (Claude Code)
    lloyd-factory.md       Zach Lloyd — self-improving software factory (Warp)
    yan-cognition.md       Walden Yan — 40x merged PRs (Cognition)
    jev.md                 Jev (TypeSafe System One decision model) — free Zen route — SUSPENDED 2026-11-24 (ADR-0009)
    other-videos.md        Short entries + index of all video references
templates/
  task.md                  Task template (with budget, Red-Before-Green, DO NOT TOUCH)
  handoff.md               Handoff template between agents (Red-Before-Green, DO NOT TOUCH, decision trace)
  decision-memo.md         Decision memo template (decision trace)
scripts/
  check-instruction-budget.mjs   Measure per-task instruction tokens; cap 2500 on role card + workflow + templates (manual gate, no CI yet)
pilots/
  README.md                Pilot selection criteria and rules
```

## How to use

1. The user gives a raw idea.
2. Muse (orchestrator) discusses unclear points and settles decisions with the user.
3. Muse updates the spec/architecture/tasks in the target project's repo `docs/`.
4. Muse dispatches a role sub-agent using the role card in `docs/roles/`; the agent reads skills in `docs/skills/`; its output is files, handed off with `templates/handoff.md`.
5. Every task must have a token/step/time budget, recorded in `docs/cost-log.md`.

## References

- [docs/references/grok-bot.md](docs/references/grok-bot.md) — Lauren Tan, Grok Bot: "The Rise Of AI Coworkers" (YC Lightcone), "All Code Is Slop (Except Mine)" (AI Engineer), and the Grok Bot Q&A with Matt Palmer.
- [docs/references/schmid-seven-needs.md](docs/references/schmid-seven-needs.md) — Philipp Schmid, "7 Things Your AI Coworker Needs" (Google DeepMind).
- [docs/references/pstack.md](docs/references/pstack.md) — Lauren Tan's pstack skill pack, via Eric's "Pstack: How a Cursor Engineer Ships Code With AI".
- [docs/references/pocock-fundamentals.md](docs/references/pocock-fundamentals.md) — Matt Pocock, "Software Fundamentals Matter More Than Ever".
- [docs/references/horthy-slop.md](docs/references/horthy-slop.md) — Dex Horthy, "12 Rules for a Software Factory That Doesn't Ship Slop" (SlopCodeBench).
- [docs/references/vibe-coding-rust-slop.md](docs/references/vibe-coding-rust-slop.md) — u/Old_Tax4792, "Vibe-coding Rust slop at work is killing my motivation" (r/rust, via Hỏi Dân IT) — field report corroborating Horthy from the developer's side.
- [docs/references/fast-anything.md](docs/references/fast-anything.md) — EL4CTEO, "fast-anything: Don't rewrite it in Rust. Rewrite the 5% that's slow" (via Hỏi Dân IT) — the disciplined opposite of the slop report: measured, verified, reversible Rust ports.
- [docs/references/code-mode.md](docs/references/code-mode.md) — Anthropic Code Mode token savings (Claude Code-specific; principle transfers, feature does not).
- [docs/references/lloyd-factory.md](docs/references/lloyd-factory.md) — Zach Lloyd, "How to Build a Software Factory That Improves Itself" (Warp).
- [docs/references/yan-cognition.md](docs/references/yan-cognition.md) — Walden Yan, "40x More Merged PRs With 2.7x the Engineers" (Cognition, self-reported).
- [docs/references/jev.md](docs/references/jev.md) — Jev (TypeSafe AI System One decision model): typed decisions + calibrated confidence; free Zen route SUSPENDED 2026-11-24 with the Muse-only switch (ADR-0009) — paid TypeSafe direct needs explicit approval.
- [docs/references/other-videos.md](docs/references/other-videos.md) — short entries (Hung Kescy, KJ Rainey) and the index of all video references.
- Earlier detailed plan: artifact "Phương án tối ưu Muse Orchestrator" (2026-11-22 version, corrected to 4 roles + CI first).
