# Reference — Slop Code Bench and the software factory (Dex Horthy)

Dex Horthy, CEO of Factory (formerly CEO and co-founder of HumanLayer),
"12 Rules for a Software Factory That Doesn't Ship Slop" (AI Engineer).
Horthy coined the term "context engineering" and wrote *12-Factor Agents*.
He uses benchmark data to argue that software factories are not new — they
are good engineering with agents doing the building — and that reviewing
work still matters.

- Video: <https://www.youtube.com/watch?v=-NFMsM2y0Vk>
- Manifesto: <https://slopmanifesto.com>

## The evidence: SlopCodeBench

- **SlopCodeBench** (Orlanski et al., 2026, University of Wisconsin) is a
  benchmark for how well agents **evolve a codebase over time**: 36 problems
  built up over 196 checkpoints. Each checkpoint adds requirements the agent
  did not see in advance, so it has to extend its own earlier code, and
  hidden tests check the new behaviour and everything from earlier
  checkpoints.
- **No agent solved any of the 36 problems end to end.** The best October
  2026 run passed **16.3% of checkpoints strictly** (every current and
  earlier test). GPT 5.5 scored about 15%; Astra scored 16.3%.
- **Pharos study:** about **30% of PRs merging without review**, with longer
  comments, more incidents per PR, and more bugs per developer.
- Horthy's reading: coding agents are good at writing code from nothing and
  **bad at keeping it in shape**. They "brute force a solution one way, but
  forget how it fits into the rest of the application" — the result is code
  duplication, cohesion problems, and God objects.

## Why factories, and why review is the bottleneck

- Software factories are **not new**: the term dates to 1968, and a 2022
  team already ran one — a tracker, builders, CI checks, human review,
  staged rollouts, user feedback, pagers. The agentic version swaps the
  human builder for an agent.
- Building now takes minutes, but **review still takes hours or days, so
  review becomes the bottleneck**.
- The tempting next step is the **lights-out factory**: stop reading the code
  and let it merge. Horthy's thesis is that this **does not work yet**.
  Reinforcement learning needs a verifier, and **maintainability has no fast
  oracle**: the cost of a bad abstraction shows up months later, not at test
  time.
- **His own experiment (July 2025):** Horthy tried shipping unread code —
  the model wrote it, humans reviewed nothing. Four months later they shut
  the system down and threw it out. Production broke, and no matter how much
  they prompted Opus 4.1, the model could not find the root cause. He notes
  the problem would develop even faster now, because newer models produce
  code much faster than a year ago.
- He also argues today's coding models are most likely trained in a way that
  makes codebases **worse over time**: they are optimised to do well on
  SWE-bench-style benchmarks, which reward reproducing a known fix but cannot
  measure poor architecture decisions.

## The 12 practices (condensed)

1. **Plan before you build.** 20–30 minutes of planning saves hours of
   review. Plan in proportion to how painful a later change would be: argue
   about architecture up front, not button colours.
2. **Know your enemy: models don't maintain code.** See SlopCodeBench above.
3. **Align visually.** Have the agent show plans and change breakdowns as
   pictures and structured views, not walls of prose.
4. **Let agents test.** Give agents **back pressure**: let them run the app,
   use a browser, call endpoints, and record what they see.
5. **Fight slop with lint rules.** Encode known agent anti-patterns as lint
   rules.
6. **Forward pressure and back pressure.** Triggers start work (forward
   pressure); feedback lets the agent climb toward an outcome without a
   human in each step (back pressure).
7. **Feed users straight into the factory.** A support ticket or a 3 a.m.
   page should arrive with the pull request the agent thinks fixes it.
8. **Let agents experiment.** Use feature flags to ship several variants and
   let real users supply the feedback models cannot get by looking at a UI.
9. **Evals.** Measure the factory's output, not just whether tests pass.
10. **A unified forge.** One system of record for the work, not scattered
    chats and tools.
11. **What you can't buy.** Some things (judgment, ownership, taste) are not
    purchasable as a product.
12. **Reviewing still matters.** The Anti-Slop Manifesto
    (<https://slopmanifesto.com>) is the public form of this argument.

## The fix practitioners converge on: hand-write the scaffold

- The best-received fix in practitioner discussion is **writing structure, a
  spec, or a plan before the agent runs** (88 of 126 coded comments
  positive, mostly in plan-mode and spec-driven threads).
- The concrete form: a **scaffold written by hand before any agent runs** —
  folders, project or crate names, Markdown files describing each boundary, a
  quick diagram, core files, and key type signatures.
- The split: **the conversation is for WHAT you want; the scaffolding is for
  HOW you want it.** Keep the scaffold out of the merge (delete the notes at
  merge time); it exists to steer the agent, not to ship.

## What transfers to this repo

- **Direct support for the L3 caution.** SlopCodeBench is the strongest
  evidence in this repo's references for why auto-merge is gated so tightly
  (see [docs/trust-ladder.md](../trust-ladder.md) and
  [ADR-0005](../decisions/ADR-0005-l3-threshold.md)): agents degrade their
  own code as requirements change, and no fast oracle exists for
  maintainability. Do not copy Cognition-style self-driving merges (see
  [yan-cognition.md](yan-cognition.md)) for a solo founder.
- **Review must become cheaper, not skipped.** The whole repo is built
  around this: verification artefacts instead of line-by-line diff reading,
  visual alignment (screenshots/video), and lint rules against slop.
- **Plan before building + hand-written scaffold.** The BA/Architect phases
  and the frozen spec are this repo's version of the scaffold. The
  orchestrator (with the user) writes the structure; agents fill it in.
- **Back pressure = verification artefacts.** Letting the agent run the app,
  use a browser, call endpoints, and record what it sees is exactly what
  [docs/gates/verification.md](../gates/verification.md) requires.
- **Correction → lint rule.** Horthy's "fight slop with lint rules" is the
  same loop as this repo's principle 5 (correction becomes a rule).
- **Field corroboration.** A developer-side report of the same failure
  mode — trend-driven Rust adoption, unreadable LLM code nobody can
  review, motivation loss — is in
  [vibe-coding-rust-slop.md](vibe-coding-rust-slop.md). It is anecdotal,
  not measured evidence; it matches SlopCodeBench, it does not replace it.
