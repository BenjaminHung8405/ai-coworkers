# Memory — Architect

The Architect's own memory. Record architecture decisions, trade-offs, patterns chosen/rejected, and lessons from past tasks. Do not record long chat — conclusions + file links only.

## Architecture decisions settled

| Date | Decision | Link to ADR |
|------|------------|----------|
| 2026-11-24 | Muse-only execution: drop OpenCode CLI, OpenCode Zen, OpenRouter, OmniRoute; Muse orchestrator → Muse native subagents → Mac over SSH | ADR-0009 |
| 2026-11-24 | Tooling baseline: ponytail YAGNI + graphify knowledge graph on every project | ADR-0008 |
| 2026-11-24 | L3 auto-merge threshold: per-scope rolling window, 40 merged L2 PRs + 0 revert/hotfix in 7 days + 0 escaped defect in 14 days + coverage ≥70% | ADR-0005 |
| 2026-11-24 | Formal verification: TLA+/Lean dropped from the roadmap, experimental only; property tests first | ADR-0007 |

## Patterns chosen / rejected

| Pattern | Chosen or rejected | Reason |
|---------|---------------|-------|
| Extract pure functions verbatim + characterize before change | Chosen | Tasks 1, 7, 8, 9 — byte-identical golden outputs prove the move preserves behaviour |
| Hosted CI for the pilot | Rejected (deferred) | Local bare remote + pre-push hook is the gate until a separate decision to create a private remote |
| Separate LangGraph orchestrator | Rejected | Muse native orchestration was chosen (ADR-0001) |

## Lessons

- The instruction-budget cap (2,500 tokens, scope C) was MEASURED, not guessed: scope B alone is 1,475–1,548 tokens, so a 1,500 cap was rejected. Scope D (BA card lists principles.md as must-read) is 3,748–3,821 and still uncapped — known gap.
- ADR-0002's execution sentence ('dispatches OpenCode') is historical and stays as written; ADR-0009 supersedes it. ADRs are not rewritten.
