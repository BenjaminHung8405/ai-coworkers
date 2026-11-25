# Memory — QA

QA's own memory. Record test strategy, repeated bugs, flaky tests, and lessons. Do not record long chat — conclusions + file links only.

## Repeated bugs

| Date | Bug | Cause | Test added |
|------|-----|-------------|--------------|
| 2026-11-25 | (none) No repeated bug class across 9 pilot tasks — nothing to encode as a lint rule yet (ADR-0007 item 4) | n/a | n/a |

## Flaky tests

| Test | Symptom | How handled |
|------|-------------|-----------|
| | | |

## Lessons

- Golden outputs are recorded BEFORE the move (Tasks 1, 8): evaluate the original function from source in a `vm` context — never import a module that runs `main()` on import.
- Every task proves its suite is not vacuous with a mutation demo: break one thing, watch exactly the expected tests fail, revert byte-identical.
- Modules that run `main()` on import (`render.mjs`, `upload.mjs`) are tested spawn-only, never imported.
- macOS resolves `/var` → `/private/var`: `realpath` temp dirs in spawn-test setup (Tasks 6, 7).
- Flaky tests: none observed across 9 tasks.
