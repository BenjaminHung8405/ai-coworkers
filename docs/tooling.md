# Project tooling baseline

Every project this team works on must use two tools: **ponytail** (YAGNI / anti-bloat discipline) and **graphify** (codebase knowledge graph for context compression). The correct name is **graphify**, not "gratify" — no such tool exists.

This doc is a checklist. It does not duplicate rules that already live elsewhere — it points at them.

## Tier 1 — Global (Mac, applies to every project)

Source of truth: `~/.config/opencode/AGENTS.md` and `~/.config/opencode/opencode.json` on the Mac mini. These files are NOT in this repo; do not copy them here.

**Drift rule.** The global AGENTS.md is documented here as the baseline, but its rule contents must be a PINNED COPY of the relevant ai-coworkers rules — the same wording, copied once, with the source noted — not a second set edited independently. If a rule changes, change it in ai-coworkers first, then re-copy it to the global file. Two independently edited copies will drift apart, and a worker will follow whichever copy it read.

Already in place (verified 2026-11-24 — do not re-add):

- **Ponytail** — global AGENTS.md §2, "Surgical changes, minimal code (Karpathy + Ponytail)". YAGNI rules bind every worker.
- **Karpathy ladder** — §1, "Think before coding".
- **Compiler Grounding** — after every edit, run the compiler/checks; no guessing.
- **Graph-first navigation (graphify)** — §3: if the project has `graphify-out/GRAPH_REPORT.md`, read it FIRST, before grep/search.
- **Two-strike circuit breaker** — §8.
- **LSPs** — `dart`, `clangd`, `typescript` (typescript-language-server) in opencode.json.

The global file is where these rules live. This repo only records that the baseline exists and that every project must satisfy it; it does not restate the rules.

## Tier 2 — Repo (ai-coworkers shared rules + per-project files)

### Pre-dispatch checklist (orchestrator runs this before dispatching any task on a project)

1. **Graph exists and is fresh — generate first if there is none.** The project must have `graphify-out/GRAPH_REPORT.md`. If the graph is missing, or older than the last significant code change, generate/regenerate it first — do not start broad work from a stale or missing graph. The binary is `~/.local/bin/graphify` (uv tool install, graphifyy v0.9.106); `~/.local/bin` reaches PATH only in interactive shells (via `~/.zshrc:154`), so non-interactive SSH must use the full path or `export PATH="$HOME/.local/bin:$PATH"` first. The `gmap` alias (`graphify extract . --code-only && graphify cluster-only . --no-label`) is interactive-shell only — do not write "run gmap" as if it works everywhere. A worker that starts broad work without reading the graph is working blind — stop it and point at the graph.
2. **`.graphifyignore` committed.** The project must have a `.graphifyignore` excluding generated/irrelevant paths. It is COMMITTED to the project's repo. If it is missing, create one before the first graph run.
3. **`graphify-out/` ignored, never committed.** `graphify-out/` (`GRAPH_REPORT.md`, `graph.json`, `graph.html`, `cache/`) is build output. It stays out of git; it is read from the working copy on the Mac, not from the repo.
4. **Ponytail rules apply.** The worker's brief inherits the global AGENTS.md YAGNI rules: smallest change that fully solves the task, no speculative abstraction, no rewriting working code, no new dependency for a few lines, no scope expansion. The Reviewer rejects a diff that violates them.
5. **Per-project spec stays in the project's repo.** Architecture/spec/task files for a project live in that project's `docs/`, not in ai-coworkers. ai-coworkers holds only the shared rules.

### Current state (verified 2026-11-24)

- The `graphify` CLI IS installed on the Mac — `~/.local/bin/graphify` (uv tool install, graphifyy v0.9.106, commands `graphify` + `graphify-mcp`). It is NOT on the non-interactive SSH PATH: `which graphify` fails there because `~/.local/bin` enters PATH only via `~/.zshrc:154` (interactive shells). Use the full path or export PATH first.
- fuel-mobile-app (`Code/MitelAI/fuel-mobile-app`): `.graphifyignore` tracked; `graphify-out/` exists (GRAPH_REPORT.md, graph.json, graph.html, cache/, manifest.json) and is git-ignored. This is the reference example of the baseline done right — and the only project with a graph so far (verified twice 2026-11-24).
- aeroponics-project: `.graphifyignore` tracked; `graphify-out/` ignored but never generated (no graph yet).
- techdailyvn-render (pilot): no `.graphifyignore`, no `graphify-out/`. Baseline NOT yet applied — generate the graph first when the next task starts there.
- Correction: an older memory entry claimed both `.graphifyignore` files were "still uncommitted". That is now wrong — both are tracked (verified 2026-11-24).

## Vetting (brief)

- **ponytail** (`DietrichGebert/ponytail`, 197,711 stars, MIT, verified 2026-11-24). The core skill is a markdown-only rule file (no scripts, no installs, no network calls). Adopted: the YAGNI mechanics only. NOT adopted: the Claude Code plugin install — Muse has no plugin installer. Vendor benchmark claims (v5: -53% code, -45% tokens, 39 tasks on Opus 5.5) are self-reported by the author, not independently verified — do not cite them as measured results. Local copies in `MitelAI/fuel-management-service/.agents/skills/` (`ponytail`, `ponytail-audit`, `ponytail-help` SKILL.md) were read 2026-11-24 and match the upstream mechanics, with a local adaptation (a hardware calibration-knob note for real sensors). The `/plugin` auto-update flow in ponytail-help is Claude Code-only and does not apply to Muse.
- **graphify** (`safishamsi/graphify`, verified to exist 2026-11-24). A Claude Code skill whose CLI builds a knowledge graph (AST extraction + clustering) and writes `graphify-out/`. Adopted: CLI-only use via the installed CLI at `~/.local/bin/graphify` (`gmap` alias in interactive shells only) + reading `GRAPH_REPORT.md` before broad work. NOT adopted: installing the skill into Muse (its install paths belong to Claude Code). Caveat: the README's "71.5x fewer tokens" is the author's claim, not a result measured for this setup.

## Rejected — not adopted

- **Bernstein, MagiC, AXME, Caliber, rulebook-ai**: NOT recommended. Each is a separate orchestration or rule-sync engine; adopting one would contradict ADR-0001 (Muse itself is the orchestrator; no separate orchestrator engine), and none of them has been vetted or measured for this setup. If one is ever proposed again, it needs its own vetting + a decision (ADR), not a quiet install.

## Orchestration revisit trigger (concrete)

No separate orchestration engine is adopted now, and "revisit later" is not a trigger. Revisit ONLY if measured data shows it: queue-wait + idle-reviewer time across at least 20 pilot tasks exceeds 30% of wall-clock time waiting on the coder. Then, in order:

1. Try git worktrees FIRST (no new dependency).
2. Only then, a bake-off: the same 5–10 tasks run serial vs the candidate engine, compared on wall-clock time, pass rate, reverts, and token cost from our own cost log — never the vendor's claim.

## Candidate improvements (not mandates)

- **Reviewer rejection cause tags.** Tag each Reviewer rejection by cause: missing context / wrong approach / failed verification. If "missing context" dominates the tags, a context score (Caliber-style) earns its place; until then, no context-score tool. This is a candidate to try, not a rule — do not enforce tags until the orchestrator says so.
