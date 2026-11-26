# Skills — index

## Sub-agent ≠ Skill ≠ Connector

- **A sub-agent is a "person":** it has a role, a brief, its own context, and its output is a file.
  Examples: Reviewer, QA, BA, Architect.
- **A skill is the SOP that person reads to do the job right:** a playbook, checklist, process, criteria.
  Examples: the TDD skill for QA, the review checklist skill for the Reviewer, the security-audit skill for Security/Reviewer.
  A skill does not run on its own. A skill is not a person.
- **A connector is access to an external service:** e.g. GitHub, Gmail, the Cloudflare API.
  A connector grants access; it does not replace the Reviewer reading code or QA writing tests.
  A skill can guide the correct use of a connector, but a skill does not replace a connector.

Each specialised sub-agent aggregates the skills that fit its specialised work.

## A skill is written through to its destination

Learned from Philipp Schmid (Google DeepMind, `7 Things Your AI Coworker Needs` — see [docs/references/schmid-seven-needs.md](../references/schmid-seven-needs.md)): a skill must state **when to select it, which script to run, how to interpret the result, and where to record it**. A skill that stops at general guidance is unfinished. Check every skill against these four questions before it enters the repo; a skill that cannot answer one of them goes back for revision.

## Skill sources — prefer large platforms

Prefer skills from large, reputable platforms, because they have a clear author, broad review, and updates that track the real product:

- Cloudflare: `security-audit`, `cloudflare/skills` (13 skills).
- Other large platforms/frameworks when they have an official skill for the exact job (test framework, lint, deploy, etc.).
- Only then aggregate marketplaces: agentskill.sh / skills.sh (over 69,000 skills per search results on 2026-11-22), pstack, etc.

Reputable does not mean install blindly. Every skill must be vetted before it enters the repo.

## Rules for bringing a skill in (mandatory)

1. Read the original `SKILL.md` and its companion files; understand what it requires: which tools, which permissions, which scripts.
2. Vet the scripts: read the accompanying script code, check which packages it installs (are versions pinned?), which networks it calls, which files it writes, which code it runs.
3. Only copy/adapt the `SKILL.md` (and vetted scripts) into `~/workspace/custom-skills/` — in Muse, this is where custom skills live.
4. **Do not install via the Claude Code plugin (`/plugin`) or `npx skills` in Muse.** Those mechanisms belong to Claude Code, not Muse.
5. Record it in the vetting log below: source, version/commit, vetting date, findings (if any), use / do-not-use decision.
6. Sourcing per task: agents may source candidate skills per task from GitHub and agentskill.sh (a discovery directory, not a trust signal), preferring large reputable publishers. Match each candidate to the agent/role that will use it (a UI skill goes to the roles doing UI work, a security skill to the Reviewer) — do not collect skills indiscriminately for every agent. Every candidate must pass the vetting above before use, and every vetting outcome is recorded in the vetting log. Discovery is not trust.
7. Keep every skill's frontmatter `description` short and trigger-focused: enabled skills' descriptions occupy context on EVERY turn, even when unused — only the body loads on demand. Bodies stay lean; long content goes in `references/`.

## Vetted example (template)

### Cloudflare `security-audit` — for Security / Reviewer

- Repo: `cloudflare/security-audit-skill`.
- Content: security guidance and vulnerability review for codebases, APIs, services, CLI tools, libraries, and daemons.
- Finding test (the core rule): a candidate only counts as a vulnerability when it names the lower-trust principal, the input/action they control, the control that was defeated, the boundary crossed, the affected principal/resource, and the concrete observable result. A missing best practice that violates no boundary is only a hardening note.
- Every candidate goes to a second agent to be refuted; only records marked `confirmed` get a severity.
- Do not run the audit target's code without a full OS-enforced sandbox.
- Status: repo ~76,000 stars, ~118,000 installs (November 2026), latest commit `c1c8a8c` (2026-09-14). These figures come from catalog reports, not independent measurement.
- Vetting 2026-11-26: PASS on the merits (see vetting log). Adopted 2026-11-26 (Ben approved the copy): `SKILL.md` + 14 companion files + 2 Node validators + `report-schema.json` in `docs/skills/security-audit/`, mirrored in `~/workspace/custom-skills/security-audit/`. No target code is executed in this setup (the Mac has no OS-enforced sandbox); report the missing sandbox as a needs-validation blocker, per the skill.
- How to bring it into Muse: copy/adapt `SKILL.md` + companion files + the 2 Node validators (adopted 2026-11-26) into `~/workspace/custom-skills/security-audit/`; do not use `npx skills add`.

### Cloudflare `skills` collection — 13 skills

- Repo: `cloudflare/skills`.
- Covers: the Cloudflare platform overall, Agents SDK, Durable Objects, Workers, Cloudflare One / Zero Trust, Email Service, migrations, etc.
- Use when a role needs to work with the Cloudflare platform (deploy, WAF, Workers). Do not use this collection as a substitute for a code-review or test skill.
- How to bring it in: as above — read, vet, copy/adapt each needed skill individually; do not install the whole plugin.

### pstack — Lauren Tan's skill set (vetted 2026-11-26)

- Repo: `cursor/plugins`, `pstack/` directory (MIT, plugin v0.15.48). Author: Lauren Tan (poteto; SpaceX, React core team). Pinned commit vetted: `b7b93c36` (2026-11-26, merge PR #1349). The clone was inspected read-only in /tmp and deleted; no script from the source was executed.
- Content: `poteto-mode` (main entry: 22 markdown playbooks + 23 markdown `principle-*` skills) plus ~30 individual skills: statechart, interrogate, arena, swarm, tdd, technical-writing, architect, why, how, blast-radius, benchmark-checklist, create/maintain-verification-skill, create/maintain-formal-verification-skill, no-comments, unslop, reflect, correct, sharpen, reframe, show-me-your-work, and others not vetted here (teach, bro, ketchup, ketchup-video, in-your-own-words, recall, automate-me, figure-it-out, typescript-best-practices, make-bot-ui, poteto-help, setup-pstack).
- What does NOT port to Muse: the plugin install (`/plugin marketplace add cursor/plugins`, `/add-plugin pstack`), the `poteto-agent` / `comment-sicko` custom agent types (`agents/`), per-role model routing to Opus 5.5 / Fable 5.2 / Gemini 4 Neon via `~/.cursor/rules/pstack-models.mdc` (`setup-pstack` writes it), the `cursor-team-kit` plugin (`/deslop`, `control-ui`, `control-cli`), Cursor automations (`automations/benny`), bugbot, and the generated harness trees (`node scripts/generate-pstack-harness-trees.mjs`). In this setup ALL work runs on Muse (ADR-0009) — multi-model routing does not map; every "run N models" step becomes N Muse native subagents, or is dropped.
- Verdicts (detail in the vetting log below): worth adopting later, with adaptation — statechart, interrogate, technical-writing, why, how, blast-radius, benchmark-checklist, create/maintain-verification-skill, create/maintain-formal-verification-skill (only with statechart), unslop, reflect, correct, sharpen, reframe, show-me-your-work. Rejected — poteto-mode as a whole (Cursor machinery + duplicates the roles/workflow/ponytail discipline), tdd (duplicates tdd-test-writing, narrower), architect (duplicates adr-writing), no-comments (depends on the Cursor-only comment-sicko agent), swarm + arena (multi-model/cloud core does not map to Muse-only; dispatch already covered by muse_mac_work), the 23 principle-* skills as separate files (markdown-only aphorisms duplicating ponytail and the verification discipline).
- How to bring one in: copy/adapt the individual SKILL.md (+ vetted scripts only) into `docs/skills/<name>/` + mirror `~/workspace/custom-skills/<name>/`, with Agent Skills frontmatter (name + short description); translate every Cursor/Claude-Code reference (Task tool params, model slugs, `.cursor/` paths) to the Muse equivalent; never `/plugin` or `npx skills`.
- Status: vetted 2026-11-26; statechart adopted 2026-11-26 (see log row; toolchain: tla2tools.jar v1.7.4 at ~/.local/share/statechart/, system Java 21, Node 26.10 via Homebrew PATH; test run byte-identical to shipped expected outputs). No other pstack skill copied yet — do not use any other pstack skill until its individual copy lands (the log rows below say which are cleared).

### ponytail — YAGNI discipline for every worker

- Repo: `DietrichGebert/ponytail` (197,711 stars, MIT, verified 2026-11-24).
- Content: "lazy senior dev" rules — smallest change that fully solves the task; no speculative abstraction, no rewriting working code, no new dependency for a few lines; never cut validation, error handling, security, or accessibility. Levels: lite / full (default) / ultra.
- The rules were in the retired global `~/.config/opencode/AGENTS.md` (§2); that file is dead config now (ADR-0009). The rules still bind every worker — the orchestrator puts them in the brief. See [docs/tooling.md](../tooling.md) for the baseline.
- Status: vetted 2026-11-24 — core SKILL.md is markdown-only (no scripts, no installs, no network). Vendor benchmark claims (-53% code, -45% tokens) are self-reported, not independently verified.
- How to bring it in: do NOT install the Claude Code plugin. The rules already bind every worker through the brief; a role card may cite the ponytail rules by name.

### graphify — knowledge graph before broad work

- Repo: `safishamsi/graphify` (verified to exist 2026-11-24).
- Content: builds a knowledge graph from a codebase (AST extraction + clustering) and writes `graphify-out/` with `GRAPH_REPORT.md`, `graph.json`, `graph.html`, `cache/`. The worker reads `GRAPH_REPORT.md` FIRST, before grep/search, so broad work starts from the graph instead of re-reading the whole tree.
- Status: vetted 2026-11-24 — CLI-only adoption. Do NOT install the Claude Code skill (its install paths belong to Claude Code). The CLI is installed at `~/.local/bin/graphify` (graphifyy v0.9.106) but NOT on the non-interactive SSH PATH — use the full path or export PATH first. The "71.5x fewer tokens" claim is the author's, not measured here.
- How to bring it in: run the existing `gmap` alias on the Mac to regenerate the graph; commit `.graphifyignore`, never commit `graphify-out/`. See [docs/tooling.md](../tooling.md).

### muse_mac_work — Mac code work with Muse subagents (Muse-only execution)

- Location: `~/workspace/custom-skills/muse_mac_work/SKILL.md`.
- Content: the dispatch playbook for Muse-only execution. The orchestrator splits a task, writes a brief (exact files, commands, evidence, branch, budget, out of scope), and dispatches a Muse native subagent (`subagent.spawn`) as the worker; the worker operates on the Mac over SSH (`~/workspace/mac-ssh.sh`, Tailscale) and returns evidence. The orchestrator verifies the result itself — diff, tests, negative demos — and never trusts a bare completion claim. Safe file transfer (scp, or python via stdin — never TTY stdin redirect); read the graph before broad work and refresh it after a merge.
- Status: written 2026-11-24 (ADR-0009). Replaces the retired `opencode_mac_dispatch` — same verification discipline, no OpenCode. There is no OpenCode, no OmniRoute, no OpenRouter in this setup; do not reintroduce any of them without the user's word.

### srs-writing — SRS writing for the BA (Step 1, Discovery)

- Location: `docs/skills/srs-writing/SKILL.md` (repo copy); mirrored to `~/workspace/custom-skills/srs-writing/SKILL.md` (where Muse loads custom skills).
- Content: interview before writing (Grill-Me style, never guess), ubiquitous language, SRS structure (goals, users, scope, non-goals, numbered R-001… requirements each with measurable acceptance criteria + priority, NFRs), decision memos + ADRs for business decisions, spec-freeze rule (no silent edits after approval #1). BA deliverables to the user stay Vietnamese.
- Status: written for this setup 2026-11-25. Markdown-only, no scripts. Decision: Use (BA role card cites it in Must-read).

### adr-writing — ADR writing and task splitting for the Architect (Step 3)

- Location: `docs/skills/adr-writing/SKILL.md` (repo copy); mirrored to `~/workspace/custom-skills/adr-writing/SKILL.md`.
- Content: ADR format (context, decision, consequences, rejected alternatives — an ADR without alternatives is not done), ADRs immutable (supersede, never rewrite), architecture document + API contract, task splitting (bounded, testable immediately, one branch per task, budget fields + DO NOT TOUCH scope lock per `templates/task.md`).
- Status: written for this setup 2026-11-25. Markdown-only, no scripts. Decision: Use (Architect role card cites it in Must-read).

### code-review-checklist — review checklist for the Reviewer (Step 7)

- Location: `docs/skills/code-review-checklist/SKILL.md` (repo copy); mirrored to `~/workspace/custom-skills/code-review-checklist/SKILL.md`.
- Content: independent verification (read the diff, run tests/build/lint yourself in a sandbox, check QA's artefact — never approve on a red CI or a missing artefact), no write access on the branch under review, the finding test (actor/code + boundary violated + concrete consequence, else a hardening note), verdict + rejection cause tags (`missing-context` / `wrong-approach` / `failed-verification`), correction→rule on the 2nd repeat.
- Status: written for this setup 2026-11-25. Markdown-only, no scripts. Decision: Use (Reviewer role card cites it in Must-read).

### tdd-test-writing — TDD and test writing for QA (Step 6)

- Location: `docs/skills/tdd-test-writing/SKILL.md` (repo copy); mirrored to `~/workspace/custom-skills/tdd-test-writing/SKILL.md`.
- Content: Red-Before-Green (failing test + exact failure output BEFORE implementation), characterization tests for existing code (golden outputs, quirks recorded not fixed), fast-check property tests for pure functions (100 runs, fixed literals for boundaries, never weaken a false property — report the counterexample), spawn-only tests for modules that run `main()` on import, mutation demo (break one thing, exact expected tests fail, revert byte-identical), verification artefact from running the real app.
- Status: written for this setup 2026-11-25. Markdown-only, no scripts. Decision: Use (QA role card cites it in Must-read).

### ui-ux-pro-max — UI/UX design skill

- Repo: `nextlevelbuilder/ui-ux-pro-max-skill` (MIT, Basic/free version only — Premium excluded).
- Content: searchable local design data (styles, palettes, font pairings, UX guidelines, charts, stacks incl. Flutter) + Python BM25 search (`scripts/search.py` + `core.py` + `design_system.py`) + design-system generator. Upstream main counts (2026-11-26): 80 styles (51 active), 194 palettes, 74 font pairings, 141 UX guidelines, 105 icons, 17 GSAP presets, 25 chart types, 23 stacks.
- Vetting 2026-11-26: PASS with conditions. Scripts (vetted from the fuel vendored copy, same upstream lineage): stdlib-only Python, no network, no subprocess, no installs, no eval/exec; reads local CSVs relative to the script directory; writes only under `--output-dir` when `--persist` is passed. Conditions: (a) take the copy from upstream main (pinned commit `a0d04109`), NOT the stale fuel vendored copy — the fuel copy's `persist()` overwrites `MASTER.md` unconditionally and does not sanitize the project slug (path traversal via `-p` possible); re-check upstream `design_system.py` for slug sanitization + skip-if-exists/`--force` at copy time; (b) never copy `__pycache__/*.pyc`; (c) replace `${CLAUDE_PLUGIN_ROOT}` with the skill's own directory path (Muse has no such variable); (d) drop `/plugin` + `npx` install routes, exclude `cli/`, `.claude-plugin/`, `design`/`brand`/`banner` subskills, Premium; (e) a project's own design system (e.g. fuel `MASTER.md`) overrides this skill's generic guidance — same precedence rule as fuel's `AGENTS.md` §8; (f) never `--persist`/`--force` without explicit user authorization.
- Status: adopted 2026-11-26 (Ben approved the copy). Lean copy in `docs/skills/ui-ux-pro-max/` + mirror `~/workspace/custom-skills/ui-ux-pro-max/`: `SKILL.md` (frontmatter description as above, `${CLAUDE_PLUGIN_ROOT}` replaced with `<skill-dir>`) + `data/` + `references/` + `scripts/{search,core,design_system,reasoning_contract,preview}.py` (`reasoning_contract.py` + `preview.py` included because `design_system.py` imports them; `validate_data.py` + `scripts/tests/` not copied). Copy-time re-check 2026-11-26 on upstream `design_system.py` @ `a0d04109`: `safe_slug()` sanitizes the project slug (`[^a-z0-9_-]+` → `-`, `../../etc` impossible) and `persist_design_system(force=False)` skips writing when `MASTER.md` exists (`skipped_exists`); overwrite only with `--force` — both fuel-copy defects are fixed upstream. A project's own design system (e.g. fuel `MASTER.md`) overrides this skill's generic guidance. Never `--persist`/`--force` without explicit user authorization.

### RETIRED — opencode_mac_dispatch

- **RETIRED 2026-11-24 (ADR-0009). Do not use.**
- It was the dispatch skill for OpenCode CLI on the Mac (via `mac-ssh-tty.sh`, OpenCode Zen free models). The whole flow it served was dropped by user decision 2026-11-24: the OmniRoute pool failed that day (OpenRouter 402, Groq 413, dead Qwen endpoints), then the OpenCode Zen free pool 429'd twice (deepseek-v4.1-flash-free + mimo-v2.6-flash-free, FreeUsageLimitError).
- Replaced by `muse_mac_work` (above) — same verification discipline, Muse native subagents over SSH, no OpenCode.

## Vetting warning — even a large vendor's skill must be vetted

Example: the Cloudflare plugin (`cloudflare/skills`) scored 11 findings in a Waxell scan, the highest severity high, mostly "installs unpinned packages". That is not a flaw in the skill's content, but a risk in its accompanying install scripts/commands.

Lesson: the author's reputation reduces risk, it does not remove risk. Always vet scripts before running them.

## Vetting log

| Skill | Source | Version / commit | Vetting date | Findings | Decision |
|-------|--------|------------------|--------------|----------|----------|
| security-audit | cloudflare/security-audit-skill | c1c8a8c (2026-09-14) | 2026-11-26 | Validators: 0 dependencies, Node built-ins only (fs/path/util), read-only, no network, no installs; no package.json. Skill forbids installing dependencies and requires an OS-enforced sandbox for running target code — the Mac has none, so no target code is executed in this setup (report the missing sandbox as a needs-validation blocker, per the skill). Finding test matches reviewer.md (skill states 6 elements, role card 3 — compatible). | Vetted — adopted 2026-11-26 (Ben approved the copy; files in `docs/skills/security-audit/` + mirror, see section above) |
| ui-ux-pro-max | nextlevelbuilder/ui-ux-pro-max-skill | main @ a0d04109 (2026-11-26) | 2026-11-26 | Scripts stdlib-only, no network/subprocess/installs; reads local CSVs; writes only under --output-dir with --persist. Fuel vendored copy's persist() overwrites MASTER.md unconditionally + no slug sanitization — copy must come from upstream main, re-check design_system.py at copy time. | Vetted — adopted 2026-11-26 (Ben approved the copy; lean copy in place, see section above; design_system.py re-check: safe_slug + skip-if-exists confirmed upstream) |
| cloudflare (platform) | cloudflare/skills | _not recorded_ | _not vetted_ | 11 Waxell findings (unpinned packages) — per external scan | _undecided_ |
| pstack poteto-mode (whole) | cursor/plugins (pstack) | main @ b7b93c36 (2026-11-26) | 2026-11-26 | SKILL.md + 22 playbooks + 23 principles are markdown-only, but the skill is wired to Cursor: poteto-agent type, Task model slugs (Opus 5.5 / Fable 5.2 / Gemini 4 Neon), pstack-models.mdc, cursor-team-kit (/deslop, control-ui/cli), automations/benny, bugbot. Scripts: watch-pr GitHub watcher (commander 14.0.0 pinned; bootstrap.ts auto-installs via Bun --frozen-lockfile, network). Playbooks duplicate the roles/workflow/ponytail discipline. | Rejected as a whole — mine individual playbooks/principles selectively if a gap is found; do not copy |
| pstack statechart | cursor/plugins (pstack) | main @ b7b93c36 (2026-11-26) | 2026-11-26 | SKILL.md markdown + ~30-file TypeScript harness (Node built-ins only; devDep fast-check 4.5.3 pinned). First run installs TLC + Java via mise and needs network: tla2tools.jar v1.7.4 URL + sha256 pinned, Java Temurin 25. Spawns Java/TLC subprocesses; writes report.md/chart.mmd/tlc.out to a new --out dir; dynamically imports the agent-written view module. Mac: Node 26.10 via Homebrew (not on SSH PATH), no mise/bun/deno, Java 21 present (tool wants 25). Chart images need pele@1.9.0 (pinned npm package, API at pele.run — network); Mermaid text works without it. Unique value: TLA+ model check + shortest bug paths as Mermaid. Adoption 2026-11-26: copied SKILL.md + references/render.md + 31 runtime harness files (test/ fixtures excluded) into docs/skills/statechart/ + mirror; frontmatter added; mise install bypassed — tla2tools.jar v1.7.4 downloaded to ~/.local/share/statechart/ (sha256 936a262061c914694dfd669a543be24573c45d5aa0ff20a8b96b23d01e050e88 verified), system Java 21 works (no Temurin 25 needed), Node 26.10 via /opt/homebrew/bin PATH export. Test run 2026-11-26 on shipped Counter example: exit 0, report.md + chart.mmd byte-identical to the skill's shipped expected outputs. Pele not set up (optional). | Adopted 2026-11-26 (Ben approved the copy despite the execution-risk flag on the source clone; toolchain set up + test run passed — see section) |
| pstack interrogate | cursor/plugins (pstack) | main @ b7b93c36 (2026-11-26) | 2026-11-26 | Markdown-only, no scripts. Adversaries try to break a diff; only findings proven by a run survive. Compatible with reviewer.md finding test (proof-by-run is a stricter superset: actor/boundary/consequence + command + output). Depends on arena Phases A/B/F and the `interrogate reviewers` model line — multi-model panel does not map. | Use with conditions — adversaries = Muse native subagents (no model routing); every surviving finding must pass the Reviewer finding test |
| pstack tdd | cursor/plugins (pstack) | main @ b7b93c36 (2026-11-26) | 2026-11-26 | Markdown-only, no scripts. Bug-fix regression tests only, only when the user asks or the test path is cheap. | Rejected — duplicates tdd-test-writing (Red-Before-Green, characterization, property tests, mutation demo, verification artefact) and is narrower |
| pstack technical-writing | cursor/plugins (pstack) | main @ b7b93c36 (2026-11-26) | 2026-11-26 | Markdown-only (Diataxis + Google style + STE + Global English). No overlap; applies to repo docs, RFCs, PR/commit text. Cites unslop. | Use with conditions — repo docs (English) and PR/commit text; user-facing deliverables stay in the user's language per role cards |
| pstack architect | cursor/plugins (pstack) | main @ b7b93c36 (2026-11-26) | 2026-11-26 | Markdown-only, 5 lines: sketch two shapes, pick the one where each state has one owner. | Rejected — duplicates adr-writing (ADR format, architecture doc + API contract, task splitting), which is far more complete |
| pstack why | cursor/plugins (pstack) | main @ b7b93c36 (2026-11-26) | 2026-11-26 | Markdown-only. Answer from the record (commits/PR discussions), cite, mark inferences. No overlap. | Use |
| pstack how | cursor/plugins (pstack) | main @ b7b93c36 (2026-11-26) | 2026-11-26 | Markdown-only. Spawn one read-only exploration subagent, present its output. Maps to a Muse native subagent. No overlap (graphify reads the graph; this explains). | Use with conditions — Task/generalPurpose becomes a Muse native subagent, read-only |
| pstack blast-radius | cursor/plugins (pstack) | main @ b7b93c36 (2026-11-26) | 2026-11-26 | Markdown-only. Proof ladder (said so, cited line, walked failure, ran it, reproduced in the app); find the one safety fact and prove it by running code. No overlap. Step 6 says 'run it as an arena'. | Use with conditions — translate the arena step to Muse subagents (or skip); unslop coupling optional |
| pstack benchmark-checklist | cursor/plugins (pstack) | main @ b7b93c36 (2026-11-26) | 2026-11-26 | Markdown-only. 7 questions (limiter, tuning, limits, errors, repeatability, relevance, did-it-happen) + report format. No overlap. Some commands are Linux-only (strace, pidstat). | Use with conditions — substitute macOS equivalents for strace/pidstat |
| pstack create- + maintain-verification-skill | cursor/plugins (pstack) | main @ b7b93c36 (2026-11-26) | 2026-11-26 | Markdown-only + feature-map example. Generates a project-local verify skill (launch/doctor/drive/evidence/cleanup + feature map) and a maintenance loop. Output path is `.cursor/skills/verify-<app>/`. Directly supports the QA verification-artefact discipline. | Use with conditions — adapt output path to the target project's skill location (e.g. fuel `.agent/skills/`); maintain- only together with create- |
| pstack create- + maintain-formal-verification-skill | cursor/plugins (pstack) | main @ b7b93c36 (2026-11-26) | 2026-11-26 | Markdown-only. Picks the cheapest fitting verifier (TLA+ default for ordering questions), generates a project-local verify skill, proves it by breaking the property. Depends on /statechart for reading TLA+ results. | Use with conditions — only together with statechart; tool choice must respect the Mac toolchain |
| pstack no-comments | cursor/plugins (pstack) | main @ b7b93c36 (2026-11-26) | 2026-11-26 | Markdown-only, but the whole skill is a wrapper around spawning the Cursor-only `comment-sicko` agent type; also cites poteto-mode model routing. | Rejected — depends on a Cursor-only agent type; the idea (delete dead comments, encode constraints in structure) is already covered by ponytail + correct |
| pstack unslop | cursor/plugins (pstack) | main @ b7b93c36 (2026-11-26) | 2026-11-26 | Markdown-only numbered rule catalog (rules 3-33). No overlap; technical-writing and blast-radius cite it. Written for English prose. | Use with conditions — apply to English repo docs/PR text; Vietnamese user-facing prose needs its own judgment |
| pstack reflect | cursor/plugins (pstack) | main @ b7b93c36 (2026-11-26) | 2026-11-26 | Markdown-only. Mines the transcript for durable learnings into skill edits, with approval. Paths are Cursor (`.cursor/skills/`, `plugins/cache/`); says 'never open a PR or push' (conflicts with this repo's standing push authority). Fills a real gap (no retrospective learning loop). | Use with conditions — adapt paths to docs/skills/ + ~/workspace/custom-skills/; drop the never-push rule; transcript mining maps to session summary/memory |
| pstack correct | cursor/plugins (pstack) | main @ b7b93c36 (2026-11-26) | 2026-11-26 | Markdown-only. Fix repeated mistake classes at the highest level (architecture, types, lint, test, docs last), prove each check fails on a real past mistake, keep a rule table. Overlaps code-review-checklist's correction-to-rule, but adds the ladder + proof requirement. | Use with conditions — rule table goes in the role card / repo AGENTS.md, not a Cursor instruction file; one commit per mistake class |
| pstack swarm | cursor/plugins (pstack) | main @ b7b93c36 (2026-11-26) | 2026-11-26 | Markdown-only process, but model selection via pstack-models.mdc, `environment: cloud` (Cursor cloud workers), model slugs. | Rejected — duplicates the Muse-native dispatch (muse_mac_work + orchestrator verification); Cursor cloud/model machinery does not map |
| pstack arena | cursor/plugins (pstack) | main @ b7b93c36 (2026-11-26) | 2026-11-26 | Markdown-only process, but the core is multi-model panels (fable/opus/gemini runners + cross-vendor judge). | Rejected — multi-model core does not map to Muse-only execution (ADR-0009); pick/graft/verify pattern already covered by Reviewer + QA |
| pstack sharpen | cursor/plugins (pstack) | main @ b7b93c36 (2026-11-26) | 2026-11-26 | Markdown-only, 12 lines: 4 questions + rewrite the prompt deeper, prototype what an experiment can settle. No overlap. | Use — small enough to fold into an existing skill rather than a standalone file |
| pstack reframe | cursor/plugins (pstack) | main @ b7b93c36 (2026-11-26) | 2026-11-26 | Markdown-only. Teach expert terms, borrow from neighboring fields, rewrite the description; requires opening + confirming every linked citation. No overlap (BA discovery gap). | Use |
| pstack show-me-your-work | cursor/plugins (pstack) | main @ b7b93c36 (2026-11-26) | 2026-11-26 | Markdown-only + TSV template + log.sh helper (clean bash: append-only, strips tabs/newlines, CSV-injection guard; no network/installs). Decision trail with evidence pointers. Cross-model review step and `agent-transcripts/` path are Cursor-specific. | Use with conditions — drop the cross-vendor review (no second vendor in Muse-only; Reviewer reads the trail instead) |
| pstack principle-* (23 skills) | cursor/plugins (pstack) | main @ b7b93c36 (2026-11-26) | 2026-11-26 | Markdown-only aphorisms, no scripts. Several duplicate ponytail (Laziness Protocol, Subtract Before You Add, Minimize Reader Load) and the verification discipline (Prove It Works, Sequence Verifiable Units, Test Behavior Not Implementation, Fix Root Causes). | Rejected as separate skill files — mine individual principles as one-liners into role cards if a gap is found |
| ponytail | DietrichGebert/ponytail | main @ ebd8654c (2026-11-24) | 2026-11-24 | None in core SKILL.md (markdown-only, no scripts) | Use (rules via the brief; no plugin install) |
| graphify | safishamsi/graphify | v1 (README + skill read 2026-11-24) | 2026-11-24 | CLI at ~/.local/bin/graphify; not on non-interactive PATH; skill is Claude Code-only | Use (CLI-only via full path / gmap alias) |
| muse_mac_work | written for this setup (ADR-0009) | SKILL.md written 2026-11-24 | 2026-11-24 | None (markdown-only dispatch playbook; no scripts, no installs) | Use (Muse-only dispatch) |
| opencode_mac_dispatch | written for this setup (retired) | SKILL.md retired 2026-11-24 | 2026-11-24 | Flow dropped: OmniRoute pool failed, then Zen free pool 429'd twice | RETIRED — replaced by muse_mac_work |
| srs-writing | written for this setup (ai-coworkers) | SKILL.md written 2026-11-25 | 2026-11-25 | None (markdown-only, no scripts) | Use |
| adr-writing | written for this setup (ai-coworkers) | SKILL.md written 2026-11-25 | 2026-11-25 | None (markdown-only, no scripts) | Use |
| code-review-checklist | written for this setup (ai-coworkers) | SKILL.md written 2026-11-25 | 2026-11-25 | None (markdown-only, no scripts) | Use |
| tdd-test-writing | written for this setup (ai-coworkers) | SKILL.md written 2026-11-25 | 2026-11-25 | None (markdown-only, no scripts) | Use |

A row that is not vetted must not be used. Fill in all fields before adding a skill to a role card.
