# Reference — Grok Bot

Two talks by Lauren Tan (SpaceXSI), from the same Grok Bot team. Use them as a reference for the mechanism in this repo; do not copy them wholesale.

## Talk 1 — "The Rise Of AI Coworkers" (YC Lightcone)

- Speakers: Lauren Tan + Roman Ugarte.
- Main points: work is organised around bots, not around chats/files; each bot has its own identity, tools, computer, and is always on; one bot per concern, each with its own context + skills; trust ladder read-only → finish a task end-to-end → own a whole outcome (step 3 is still far away); inverted pyramid — invest the most in architecture/API design/lint/static analysis, the least in review; every correction becomes a lint rule or an architecture change; the codebase is memory; the smallest useful loop is teaching an agent to run code like a real user; verification artefacts are video/screenshot/proof, not just diff reading; product judgment becomes the bottleneck when execution is cheap.

## Talk 2 — "All Code Is Slop (Except Mine)" (AI Engineer, 11/11/2026)

- Speaker: Lauren Tan. Video: https://www.youtube.com/watch?v=O_zcc6Xl12g
- Length: 17 minutes.
- Main points:
  - **Poteto / inverse trust pyramid, 5 layers in order:** (1) codebase / API design / architecture — widest, deterministic; (2) lint / type system / compiler / tests; (3) runtime + formal verification; (4) prose rules / skills / AGENTS.md — thin; (5) human at the tip. Rule: the later a mistake is caught, the more it costs — first in tokens, then in human attention.
  - **Enforceable architecture (Dune examples, translated into a pattern — not literal Electron rules):** ban nuance-heavy patterns in product code with lint, not with prose (e.g. useEffect only inside framework APIs); one folder per feature; directory boundaries enforced with a dependency-graph analyser + lint import bans; replace code comments used as guidance with lint rules / diagnostics shown right at the violation point.
  - **Each repeated correction has two fixes:** change the API so the mistake is hard to express, or add a check that catches the mistake and tells the author what to fix.
  - **Runtime verification:** the agent is given the running app + the Chrome DevTools Protocol, a feature map (a user-facing site map of features, shared vocabulary between the requester and the agent) + a reusable CLI/driver to execute a feature; proof artefacts are screenshot/video/state-chart diagrams, not just a test log.
  - **Formal verification is EXPERIMENTAL, not required in Phase 1:** TLA+ for multi-device flows, Lean for algorithm proofs, Bombadil-style property-based UI tests.
  - **Token split (Tan's report, not a rule for this repo):** about 70% of daily tokens go into verification.

## Scale figures — SELF-REPORTED, not independent

- Talk 1: Tan 4,000 PRs/month, team 11,000 PRs in October 2026.
- Talk 2: Tan 3,000 PRs/month, team 11,000 PRs in October 2026, about 227 contributors, about 0.5% revert rate, stable releases almost daily; review load rose from 3 PRs/day (2024) to about 300 PRs/day.
- The two talks report different monthly PR counts for Tan (4,000 vs 3,000) — both are recorded as reported; do not pick one as canonical.
- All figures above are **self-reported**, Tan has unlimited tokens at an AI lab, with no independent verification.
- **Do not copy agent self-merge for a solo founder.** The lesson to take: review must become verification artefacts, not line-by-line diff reading; when review load grows 100×, only artefacts scale.

## pstack

- Tan's open-source skill set (inspired by gstack), teaching agents rigorous engineering through static analysis, lint, and dependency-graph checkers.
- The state-chart skill in pstack: draw a state machine from the user's point of view for a feature, use it to generate tests and to verify.
- See the note in [docs/skills/index.md](../skills/index.md).
