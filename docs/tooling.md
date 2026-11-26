# Project tooling baseline

Every project this team works on must use two tools: **ponytail** (YAGNI / anti-bloat discipline) and **graphify** (codebase knowledge graph for context compression). The correct name is **graphify**, not "gratify" — no such tool exists.

This doc is a checklist. It does not duplicate rules that already live elsewhere — it points at them.

## Tier 1 — Global (Mac, applies to every project)

Source of truth: the `muse_mac_work` skill (`~/workspace/custom-skills/muse_mac_work/SKILL.md`) — it carries the Mac SSH rules, the brief format, and the verification discipline. These rules are NOT in this repo; do not copy them here.

**Dead config (do not follow).** The old global rules file `~/.config/opencode/AGENTS.md` and `~/.config/opencode/opencode.json` on the Mac belong to the retired OpenCode flow (ADR-0009). The model-routing lines in them are stale, and the LSP configuration in `opencode.json` no longer applies. The rule contents that file held (ponytail, graph-first, two-strike) still bind every worker — the orchestrator puts them in the brief — but the files themselves are dead config, not a source of truth.

**Drift rule.** The `muse_mac_work` skill is documented here as the baseline, but its rule contents must be a PINNED COPY of the relevant ai-coworkers rules — the same wording, copied once, with the source noted — not a second set edited independently. If a rule changes, change it in ai-coworkers first, then re-copy it to the skill. Two independently edited copies will drift apart, and a worker will follow whichever copy it read.

Already in place (verified 2026-11-24 — do not re-add):

- **Ponytail** — "Surgical changes, minimal code (Karpathy + Ponytail)". YAGNI rules bind every worker.
- **Karpathy ladder** — "Think before coding".
- **Compiler Grounding** — after every edit, run the compiler/checks; no guessing.
- **Graph-first navigation (graphify)** — if the project has `graphify-out/GRAPH_REPORT.md`, read it FIRST, before grep/search.
- **Two-strike circuit breaker**.

The skill is where these rules live. This repo only records that the baseline exists and that every project must satisfy it; it does not restate the rules.

## Tier 2 — Repo (ai-coworkers shared rules + per-project files)

### Pre-dispatch checklist (orchestrator runs this before dispatching any task on a project)

1. **Graph exists and is fresh — generate first if there is none.** The project must have `graphify-out/GRAPH_REPORT.md`. If the graph is missing, or older than the last significant code change, generate/regenerate it first — do not start broad work from a stale or missing graph. The binary is `~/.local/bin/graphify` (uv tool install, graphifyy v0.9.106); `~/.local/bin` reaches PATH only in interactive shells (via `~/.zshrc:154`), so non-interactive SSH must use the full path or `export PATH="$HOME/.local/bin:$PATH"` first. The `gmap` alias (`graphify extract . --code-only && graphify cluster-only . --no-label`) is interactive-shell only — do not write "run gmap" as if it works everywhere. A worker that starts broad work without reading the graph is working blind — stop it and point at the graph.
2. **`.graphifyignore` committed.** The project must have a `.graphifyignore` excluding generated/irrelevant paths. It is COMMITTED to the project's repo. If it is missing, create one before the first graph run.
3. **`graphify-out/` ignored, never committed.** `graphify-out/` (`GRAPH_REPORT.md`, `graph.json`, `graph.html`, `cache/`) is build output. It stays out of git; it is read from the working copy on the Mac, not from the repo.
4. **Ponytail rules apply.** The worker's brief carries the ponytail YAGNI rules: smallest change that fully solves the task, no speculative abstraction, no rewriting working code, no new dependency for a few lines, no scope expansion. The Reviewer rejects a diff that violates them.
5. **Per-project spec stays in the project's repo.** Architecture/spec/task files for a project live in that project's `docs/`, not in ai-coworkers. ai-coworkers holds only the shared rules.

### Current state (verified 2026-11-24)

- The `graphify` CLI IS installed on the Mac — `~/.local/bin/graphify` (uv tool install, graphifyy v0.9.106, commands `graphify` + `graphify-mcp`). It is NOT on the non-interactive SSH PATH: `which graphify` fails there because `~/.local/bin` enters PATH only via `~/.zshrc:154` (interactive shells). Use the full path or export PATH first.
- All three projects now have a graph:
  - fuel-mobile-app (`Code/MitelAI/fuel-mobile-app`): `.graphifyignore` tracked; `graphify-out/` exists (GRAPH_REPORT.md, graph.json, graph.html, cache/, manifest.json) and is git-ignored. This is the reference example of the baseline done right.
  - aeroponics-project: `.graphifyignore` COMMITTED; `graphify-out/` exists — 455 code files, 6600 nodes, 14519 edges, 280 communities, 88% extracted / 12% inferred, built from commit `bfd7d8f`, 0 tokens. `graph.html` is the aggregated community view (above the 5000-node limit for a node-level view). `.gitignore` has `graphify-out/` (uncommitted change).
  - techdailyvn-render (pilot): `.graphifyignore` created 2026-11-24 (uncommitted); `graphify-out/` exists — 93 nodes, 131 edges, 9 communities, built from commit `fa35335`, 0 tokens. `.gitignore` has `graphify-out/`.
- Correction: an older memory entry claimed both `.graphifyignore` files were "still uncommitted". That is now wrong for fuel-mobile-app and aeroponics-project — both are tracked (verified 2026-11-24). Only techdailyvn-render's `.graphifyignore` remains uncommitted.

## Vetting (brief)

- **ponytail** (`DietrichGebert/ponytail`, 197,711 stars, MIT, verified 2026-11-24). The core skill is a markdown-only rule file (no scripts, no installs, no network calls). Adopted: the YAGNI mechanics only. NOT adopted: the Claude Code plugin install — Muse has no plugin installer. Vendor benchmark claims (v5: -53% code, -45% tokens, 39 tasks on Opus 5.5) are self-reported by the author, not independently verified — do not cite them as measured results. Local copies in `MitelAI/fuel-management-service/.agents/skills/` (`ponytail`, `ponytail-audit`, `ponytail-help` SKILL.md) were read 2026-11-24 and match the upstream mechanics, with a local adaptation (a hardware calibration-knob note for real sensors). The `/plugin` auto-update flow in ponytail-help is Claude Code-only and does not apply to Muse.
- **graphify** (`safishamsi/graphify`, verified to exist 2026-11-24). A Claude Code skill whose CLI builds a knowledge graph (AST extraction + clustering) and writes `graphify-out/`. Adopted: CLI-only use via the installed CLI at `~/.local/bin/graphify` (`gmap` alias in interactive shells only) + reading `GRAPH_REPORT.md` before broad work. NOT adopted: installing the skill into Muse (its install paths belong to Claude Code). Caveat: the README's "71.5x fewer tokens" is the author's claim, not a result measured for this setup.

## Rejected — not adopted

- **Bernstein, MagiC, Caliber, rulebook-ai**: NOT recommended. Each is a separate orchestration or rule-sync engine; adopting one would contradict ADR-0001 (Muse itself is the orchestrator; no separate orchestrator engine), and none of them has been vetted or measured for this setup. If one is ever proposed again, it needs its own vetting + a decision (ADR), not a quiet install.
- **AXME**: NOT adopted now. It is a contingency only, never an orchestrator — see the session-drop revisit trigger below. Bernstein and MagiC stay dropped entirely.

## Orchestration revisit trigger (concrete)

No separate orchestration engine is adopted now, and "revisit later" is not a trigger. Revisit ONLY if measured data shows it: queue-wait + idle-reviewer time across at least 20 pilot tasks exceeds 30% of wall-clock time waiting on the coder. Then, in order:

1. Try git worktrees FIRST (no new dependency).
2. Only then, a bake-off: the same 5–10 tasks run serial vs the candidate engine, compared on wall-clock time, pass rate, reverts, and token cost from our own cost log — never the vendor's claim.

## Session-drop revisit trigger (AXME contingency only)

AXME is a contingency ONLY, as a stateless transport / message-bus primitive — NEVER an orchestrator, and never a replacement for Muse's dispatch. Install it ONLY if measured data shows the session itself is the failure mode: more than 15% of a 15-task sample fail because of SSH/session disconnects, orphaned background processes, or lost task-completion state — or sequential wall-clock time exceeds 2x the daily working window. Otherwise, keep plain SSH + Muse. If the trigger is ever met, AXME still needs its own vetting + a decision (ADR) before install. Bernstein and MagiC stay dropped entirely — they overlap directly with Muse's orchestration and task-dispatch job.

## Instruction budget (re-measured 2026-11-26, PYR-1.4, manual gate)

Gemini proposed failing ai-coworkers PRs when total loaded instruction tokens exceed 1500. That number was NOT adopted as-is: it was unverified, and this repo has no CI, so nothing can "fail a PR" automatically.

Measured with `scripts/check-instruction-budget.mjs` (estimator: tokens ≈ ceil(chars / 4); words reported for cross-check), re-measured 2026-11-26 after PYR-1.1–1.3 (PYR-1.4), following the reviewer slim that fixed the scope C breach (reviewer 2518 → 2488):

| role | A card | B +workflow | C +templates (capped) | D +principles (capped) |
|------|--------|-------------|------------------------|------------------------|
| ba | 736 | 1774 | 2442 | 4091 |
| architect | 786 | 1825 | 2493 | 4142 |
| reviewer | 782 | 1820 | 2488 | 4137 |
| qa | 763 | 1802 | 2470 | 4119 |

Whole docs/ tree (235 files): 1,953,240 chars / 302,244 words / ~488,310 tokens, as of the 2026-11-26 re-measure — reported for reference only; nobody loads all of it per task, so the cap never applies there.

Why 1500 was not adopted: the measured per-task load (scope C) is 2442–2493 tokens, about 63–66% over 1500. Even scope B alone (role card + workflow) is 1774–1850, so a 1500 cap would fail every role on day one. Cross-check with words × 1.33 gives 2075–2143 for scope C, still over 1500.

**Cap: 2500 tokens on scope C** (role card + workflow + templates), per role. Run `node scripts/check-instruction-budget.mjs --cap 2500` before changing a role card, the workflow, or a template; if it fails, shrink the text — do not raise the cap silently (raising the cap needs a decision, recorded here). Headroom is now thin: the largest scope C load is architect at 2493, only 7 tokens under the cap — the next role-card/workflow/template growth must slim in the same change, or the cap needs a re-decision.

**Cap: 5000 tokens on scope D** (D6, decided 2026-11-26, commit b131139). Scope D is scope C + `docs/principles.md` — the real load when principles.md is must-read (the BA card lists it). 5000 is the measured maximum at decision time (reviewer, 4167) rounded up with ~20% headroom, same method as the scope C cap (max 2172 + ~15% → 2500). The ">4500" trigger arm is superseded by this cap; the instruction-confusion-failure trigger stays as the safety net. The script's `--cap` flag checks scope C only, so check the D column by hand when re-measuring: current max is architect at 4142, 858 tokens under the cap.

This is a MANUAL / LOCAL gate. There is no CI in this repo yet, so the caps are enforced by running the script by hand — never claim CI enforcement.


## Candidate improvements (not mandates)

- **Reviewer rejection cause tags.** Tag each Reviewer rejection by cause: missing context / wrong approach / failed verification. If "missing context" dominates the tags, a context score (Caliber-style) earns its place; until then, no context-score tool. This is a candidate to try, not a rule — do not enforce tags until the orchestrator says so.
