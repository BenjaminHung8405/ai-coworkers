# ADR-0009 — Muse-only execution: drop OpenCode, OpenCode Zen, OpenRouter, OmniRoute

- **Status:** Accepted 2026-11-24
- **Date:** 2026-11-24
- **Deciders:** user (solo founder), Muse (orchestrator)

## Context

The worker layer was OpenCode CLI on the Mac, routed through an external model provider. Both providers failed on the same day, 2026-11-24:

- **OmniRoute failed first.** Its auto-fallback pool exhausted every model during the Task 1 dispatch: OpenRouter 402 (out of credits), Groq 413 (TPM limit), Qwen 401 (public beta closed) and 404 (model does not exist). The switch to OpenCode Zen free models (`opencode/deepseek-v4.1-flash-free` default) was a same-day workaround, not a fix.
- **The Zen free pool failed next.** During the Task 4 dispatch, the free pool returned HTTP 429 `FreeUsageLimitError` twice in one day — first on `opencode/deepseek-v4.1-flash-free`, then on `opencode/mimo-v2.6-flash-free`. The limit is account/pool-wide, not per-model: switching models does not help. The orchestrator finished the Task 4 tests itself, per the dispatch skill (two failed attempts → do it yourself, no third dispatch).
- Two different external providers failing within hours leaves no reliable free route for the worker layer. The user decided 2026-11-24 to drop the whole external-worker flow and use Muse only.

## Decision

- **Muse-only execution.** Drop OpenCode CLI, OpenCode Zen, OpenRouter, and OmniRoute entirely. No code work goes through them. Do not reintroduce any of them without the user's word.
- **Chain:** Muse (orchestrator, VM) → Muse native subagents (workers) → Mac over SSH (`~/workspace/mac-ssh.sh`, Tailscale `100.104.108.42`) → code and tests run on the Mac.
- **Worker-layer rules are unchanged.** Briefs, the verification discipline (orchestrator checks the diff, runs the tests, re-runs negative demos, never trusts a bare completion claim), and the trust ladder are the same. The dispatch skill is `muse_mac_work` (`~/workspace/custom-skills/muse_mac_work/SKILL.md`), which replaces the retired `opencode_mac_dispatch`.

## Consequences

- The worker layer is Muse native subagents via SSH; briefs and the verification discipline are unchanged.
- The `opencode_mac_dispatch` skill is RETIRED, replaced by `muse_mac_work`. `mac-ssh-tty.sh` (PTY) is no longer needed for anything — it existed for `opencode run`, which is retired.
- The OmniRoute + OpenCode Zen config on the Mac (`~/.config/opencode/opencode.json`, provider blocks, model defaults) is dead config, not to be used. Removal is optional housekeeping. The global rules file `~/.config/opencode/AGENTS.md` is also dead config: its model-routing section is stale, and the rules it held (ponytail, graph-first) still bind every worker through the brief.
- The free-only model rule is MOOT for coding work: all work runs on Muse. There is no external model pool to choose or pay for.
- The Jev free route (OpenCode Zen System One endpoint) is SUSPENDED with this switch — it runs through opencode.ai Zen, which the user dropped. The `jev_decisions` skill is marked suspended, not deleted. Jev paid direct (TypeSafe, $0.042/1M input, output free) needs explicit user approval.
- STOP Zen / AIWeb2API entirely remains in force (a different product from OpenCode Zen — that confusion no longer matters, since both are dropped).
- The cost-log "Coder (OpenCode, ...)" role label becomes "Coder (Muse subagent)" from Task 5 on. Past rows keep their historical labels.
- If a future free external route is proposed, it needs its own vetting + ADR — do not quietly re-add one.
