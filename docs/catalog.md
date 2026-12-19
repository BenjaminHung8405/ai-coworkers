# Catalog — pullable skills

One entry per skill (spec §4.3 schema). The leader consults this
file at per-task selection; a pulled skill is implemented into
the project first, then used, and the verdict is appended to its
Usage line. This catalog superseded `docs/skills/index.md`,
deleted at RB-6b; a vetting fact discovered later goes in the
catalog entry, not a revived index.

Lifecycle rules (spec §4.3):

- Promote-after-3: an entry pulled 3 times with positive
  verdicts is promoted to core-file candidacy at the next
  catalog review. The Usage line is the evidence, so a pull
  without a recorded verdict cannot count toward promotion.
  Promotion is candidacy, not automatic core status: it still
  needs the review decision, and if it becomes a core file its
  description enters the H2 sub-cap accounting.
- Delete-after-20: an entry never pulled after 20 measured
  tasks is deleted from the catalog.

## Entries

### security-audit

- Source: cloudflare/security-audit-skill @ `c1c8a8c` (license unrecorded; verify at pull)
- Vetting: 2026-11-26, PASS, adopted. Validators 0-dep, read-only. No target code without OS-enforced sandbox (Mac has none): report as needs-validation blocker.
- Use when: task is a security review of code, API, or service.
- Do not use when: general review (`code-review-checklist` wins) or adversarial review (`interrogate`).
- Cost: body ~5.5k tokens + 17 companions (260 KB); Node validators.
- Pull procedure: fetch at pin into project; keep 6-element finding test + second-agent refutation; only `confirmed` gets severity.
- Usage: never pulled

### systematic-debugging

- Source: obra/superpowers @ `22f0b46` (MIT, v7.0.2)
- Vetting: 2026-11-26, adopted: map cross-refs to `tdd-test-writing`; exclude `find-polluter.sh`.
- Use when: hard/unclear bug, or 1 failed fix (4 phases, 3-fix limit, then question architecture); brief bug fields are the pull trigger.
- Do not use when: known behaviour (`tdd-test-writing`) or one safety fact (`blast-radius`).
- Cost: body ~2.5k tokens + 3 refs (27.7 KB dir); markdown only.
- Pull procedure: fetch at pin into project; apply mapping + exclusion above.
- Usage: never pulled

### brainstorming

- Source: obra/superpowers @ `22f0b46` (MIT, v7.0.2)
- Vetting: 2026-11-26: drop visual companion+telemetry; shorten frontmatter; design docs to `docs/`; map `writing-plans` cross-ref.
- Use when: raw-idea intake: governed discovery pre-SRS.
- Do not use when: requirements suit `srs-writing` (core, wins); must beat its interview on real intake.
- Cost: body ~3.7k tokens; no server/network post-adaptation.
- Pull procedure: fetch at pin; apply above; builder-check = native subagent.
- Usage: never pulled

### writing-plans

- Source: obra/superpowers @ `22f0b46` (MIT, v7.0.2)
- Vetting: 2026-11-26, adopted: plan path `docs/plans/`; drop Native inline-execution option (contradicts ADR-0009).
- Use when: large plan outgrows task template; needs Interfaces + Review Focus.
- Do not use when: ADR + task splitting suffices (`adr-writing`, core, wins).
- Cost: body ~2.4k tokens; markdown only.
- Pull procedure: fetch at pin into project; apply exclusions; map cross-refs to `muse_mac_work` + worktrees.
- Usage: never pulled

### receiving-code-review

- Source: obra/superpowers @ `22f0b46` (MIT, v7.0.2)
- Vetting: 2026-11-26, adopted: map "human partner" to Reviewer/orchestrator; GitHub thread-reply optional (feedback via handoffs).
- Use when: review rounds show Coder performative-agreement failures.
- Do not use when: giving review (`code-review-checklist`, core, wins).
- Cost: body ~1.7k tokens; markdown only.
- Pull procedure: fetch at pin into project; apply mapping; keep verify-before-implementing + pushback discipline.
- Usage: never pulled

### using-git-worktrees

- Source: obra/superpowers @ `22f0b46` (MIT, v7.0.2)
- Vetting: 2026-11-26, adopted: drop native-tool section (git worktree is the mechanism); only project's own setup command, never blanket installs; keep check-ignore guard + baseline tests.
- Use when: parallelism trigger fires (>30% coder-wait, ≥20 tasks) or orchestrator chooses worktrees.
- Do not use when: single-coder dispatch (`muse_mac_work` wins); dormant until trigger.
- Cost: body ~1.6k tokens; markdown only.
- Pull procedure: fetch at pin into project; apply exclusions above.
- Usage: never pulled

### writing-skills

- Source: obra/superpowers @ `22f0b46` (MIT, v7.0.2)
- Vetting: 2026-11-26, adopted: trim 703-line body at copy; drop multi-harness refs; `render-graphs.js` optional, never auto-run.
- Use when: new core skill authored (rare, named event); TDD-for-skills pressure testing.
- Do not use when: catalog admission (vet-on-first-pull wins).
- Cost: body ~4.1k tokens + references (109 KB dir); graphviz `dot` only if rendering.
- Pull procedure: fetch at pin into project; apply trims; map TDD background to `tdd-test-writing`.
- Usage: never pulled

### interrogate

- Source: cursor/plugins pstack @ `b7b93c36` (MIT)
- Vetting: 2026-11-26, adopted: adversaries = Muse native subagents (multi-model panel does not map); survivors pass Reviewer finding test.
- Use when: high-risk diff/design needs adversarial review; only proof-by-run findings survive.
- Do not use when: routine review (`code-review-checklist` wins) or a security audit (`security-audit`).
- Cost: body ~0.6k tokens; markdown only.
- Pull procedure: fetch at pin into project; replace arena/model-line steps with native subagents.
- Usage: never pulled

### blast-radius

- Source: cursor/plugins pstack @ `b7b93c36` (MIT)
- Vetting: 2026-11-26, adopted: arena step becomes Muse native subagents or is skipped.
- Use when: small untrusted diff; find one safety fact, prove by running code (proof ladder).
- Do not use when: root cause is unknown (`systematic-debugging` wins) or full adversarial review is needed (`interrogate`).
- Cost: body ~1.0k tokens; markdown only.
- Pull procedure: fetch at pin into project; apply arena adaptation.
- Usage: never pulled

### benchmark-checklist

- Source: cursor/plugins pstack @ `b7b93c36` (MIT)
- Vetting: 2026-11-26, adopted: macOS equivalents for Linux-only `strace`/`pidstat`/`nproc`.
- Use when: reporting speedup/regression (7 questions: limiter, tuning, limits, errors, repeatability, relevance, did-it-happen).
- Do not use when: general outcome recording (measurement log wins); pairs with port bench gate.
- Cost: body ~1.3k tokens; markdown only.
- Pull procedure: fetch at pin into project; apply macOS substitutions.
- Usage: never pulled

### create-verification-skill

- Source: cursor/plugins pstack @ `b7b93c36` (MIT)
- Vetting: 2026-11-26, adopted (pair with maintain-): output path from `.cursor/skills/verify-<app>/` to project's skill location.
- Use when: project needs launch/doctor/drive/evidence/cleanup driver beyond feature-map template.
- Do not use when: kept feature-map template suffices (template wins).
- Cost: body ~1.7k tokens + references (15.8 KB dir); markdown only.
- Pull procedure: fetch at pin; generate verify skill inside project, not ai-coworkers.
- Usage: never pulled

### maintain-verification-skill

- Source: cursor/plugins pstack @ `b7b93c36` (MIT)
- Vetting: 2026-11-26, adopted (pair): only with create-verification-skill; same path adaptation.
- Use when: create- verify skill needs maintenance after app changes.
- Do not use when: no create- pull has happened for that project (nothing to maintain).
- Cost: body ~1.3k tokens; markdown only.
- Pull procedure: fetch at pin into project owning the verify skill.
- Usage: never pulled

### create-formal-verification-skill

- Source: cursor/plugins pstack @ `b7b93c36` (MIT)
- Vetting: 2026-11-26, adopted (pair): only with `statechart` (core); tool choice respects Mac toolchain.
- Use when: second formal-verification site; generate cheapest fitting verifier (TLA+ default).
- Do not use when: modelling one system directly (`statechart` wins).
- Cost: body ~1.4k tokens; verifier toolchain per generated skill.
- Pull procedure: fetch at pin into project; prove generated skill by breaking the property.
- Usage: never pulled

### maintain-formal-verification-skill

- Source: cursor/plugins pstack @ `b7b93c36` (MIT)
- Vetting: 2026-11-26, adopted (pair): only with `statechart`; Mac toolchain constraint as create-.
- Use when: a formal model needs re-pinning after system changes (first-pull candidate: PYR-4.4 model after SCHED-FIX merges).
- Do not use when: no formal skill in project yet (create- first).
- Cost: body ~1.7k tokens; verifier toolchain per model.
- Pull procedure: fetch at pin into project owning the model.
- Usage: never pulled

### correct

- Source: cursor/plugins pstack @ `b7b93c36` (MIT)
- Vetting: 2026-11-26, adopted: rule table in role card / repo `AGENTS.md`, not Cursor file; one commit per mistake class.
- Use when: a mistake class repeats; fix at highest level (architecture, types, lint, test, docs last), proven on a real past mistake.
- Do not use when: single correction (registry + gates win).
- Cost: body ~0.65k tokens; markdown only.
- Pull procedure: fetch at pin into project; apply rule-table placement.
- Usage: never pulled

### show-me-your-work

- Source: cursor/plugins pstack @ `b7b93c36` (MIT)
- Vetting: 2026-11-26, adopted: cross-vendor review dropped (Reviewer reads trail); `log.sh` + TSV vetted clean (append-only, CSV-injection guard).
- Use when: genuinely unattended long run needs decision-trail TSV + evidence pointers.
- Do not use when: normal dispatch (handoff + measurement log win).
- Cost: body ~1.65k tokens + TSV template and `log.sh` (8.0 KB dir).
- Pull procedure: fetch at pin into project; drop `agent-transcripts/` + cross-model step.
- Usage: never pulled

### modern-web-guidance

- Source: GoogleChrome/modern-web-guidance @ `2b4aa13a` (Apache-2.0, CLI 1.0.2)
- Vetting: 2026-11-26: CLI `@1.0.2` only, never `@latest` (re-verify at pull); `DISABLE_TELEMETRY=1`; shorten frontmatter; web UI only; MCP/chrome-extensions unvetted; Step 4 disclosure adapted to handoff/QA-report format; no `npx skills`/plugin.
- Use when: web UI API correctness, fallbacks, Baseline data.
- Do not use when: taste/process (`hallmark`/`ui-ux-pro-max`), backend/infra.
- Cost: body ~2.7k + ~1.7k/guide median tokens; Node 22+, `npx` at pin.
- Pull procedure: copy/adapt SKILL.md only; guides in pinned CLI; legacy-scan read-only QA, findings via Reviewer test.
- Usage: never pulled

### design-taste-frontend

- Source: Leonxlnx/taste-skill @ `d1a2bb4` (MIT, v2.5.1)
- Vetting: 2026-11-26: web-UI only; drop Stop hook/plugin/installers; shorten frontmatter; gate: explicit QA, ≤3 rounds, waivers in `.taste-skill/waivers.json` with reason; 0-dep, network: documented hosts only.
- Use when: public landing/marketing page (Ben, 2026-11-26).
- Do not use when: app screens/redesign/audit (`hallmark`); one builder/job.
- Cost: body ~7.3k tokens; assets at pull (36.6 MB/1631 files); Node+Chrome, opt. ffmpeg.
- Pull procedure: fetch at pin (SKILL.md+scripts+refs+assets); project system overrides.
- Usage: never pulled

### hallmark

- Source: Nutlope/hallmark @ `04977e1` (MIT, v2.0.0)
- Vetting: 2026-11-26: drop installers/hooks/plugin/`agents/`; shorten frontmatter; signals 8/9 disabled; 0-dep, Wikimedia photos only.
- Use when: broad default: new pages, app screens, redesign/audit (Floor/Reflex/Finish gates).
- Do not use when: public landing/marketing (`design-taste-frontend` wins); one builder per job.
- Cost: body ~4.5k tokens; 7.0 MB/180 files re-fetched at pull; render tier needs `puppeteer-core` + Chrome, else static only.
- Pull procedure: fetch at pin into project (SKILL.md + scripts + refs); slash verbs = brief instructions; project design system overrides.
- Usage: never pulled

### astryx

- Source: meta/astryx @ `286b4a1` (MIT, CLI 0.7.17)
- Vetting: 2026-11-26: exact pin `@astryxdesign/*`; per-project, prefer pnpm, no global/`init --user`; `--ignore-scripts` till postinstall inspected; local MCP only; fonts per project; no swizzle unless prop cannot express need; re-evaluate at 1.0. Trial `1735c22` green, unmerged, Ben stopped.
- Use when: new React 19 UI component library under taste/process.
- Do not use when: React 18/Flutter; taste/process alone (`hallmark`/`ui-ux-pro-max`).
- Cost: pointer ~1.4k tokens; CLI+packages; React 19+, Node ≥22.13.
- Pull procedure: install on task demand only, never proactively; codemods clean-tree, diff reviewed.
- Usage: never pulled

### ui-ux-pro-max

- Source: nextlevelbuilder/ui-ux-pro-max-skill @ `a0d04109` (MIT, Basic/free version only — Premium excluded)
- Vetting: 2026-11-26: upstream only (vendored copy overwrote `MASTER.md`, unsanitised slug; re-check `safe_slug`); stdlib-only; no `--persist`/`--force` without Ben; replace `${CLAUDE_PLUGIN_ROOT}` with `<skill-dir>`; drop `/plugin`+`npx`, `cli/`, `.claude-plugin/`, `design`/`brand`/`banner`, Premium, `__pycache__`.
- Use when: searchable design data/process beyond builders.
- Do not use when: building page (`hallmark`/`design-taste-frontend` win), API correctness (`modern-web-guidance`); project system overrides.
- Cost: body ~4.5k tokens; 3.4 MB/48 files.
- Pull procedure: lean copy at pin from upstream only, never whole repo; apply exclusions/replacement; re-check slug first.
- Usage: never pulled

### antialgorithm

- Source: mankidev/antialgorithm @ `8e00a8e` (MIT, v1.1.0)
- Vetting: 2026-12-17 PASS w/ scope: no network; local Python scripts (seed/moves history, SVG check/rough; numpy/Pillow/rsvg). Standing design-system/rules win.
- Use when: Architect creative direction (UI/poster/naming) risks the default/generic pick: name it, move off it for a project-specific reason.
- Do not use when: technical/farmer/academic UI correctness; no random seed/hand-drawn SVG unless justified. Builders (`hallmark` etc.) still implement.
- Cost: body ~2.5k tokens + visuals ~2k; scripts optional.
- Pull procedure: fetch SKILL.md (+visuals.md if visual) at pin into project; record rejected default + reason in brief; scripts only if justified, `ANTIALGORITHM_HISTORY` project-local.
- Usage: never pulled

## Candidate notes

Not entries: a candidate becomes a full entry only when a source
and a when-to-use exist (spec §4.3 admission); vetting runs on
first pull, never ahead of a real task.

### rust-anything (candidate)

- Source: design on branch `skills/rust-anything` @ `8cb5e51`; pinned upstream `43c0a4c4`, v5.3.0, MIT, 14 markdown files, CLI built from source on VM, npm 5.2.0 skew.
- Status: execution held by Ben ("chưa khoan"); upstream 24 days old at pin; no current migration, so nothing is vendored.
- First pull: only for a measured-hot port candidate (port the measured-hot 5%, verified), gated by `benchmark-checklist`; vet + adapt then.

### agent-desktop (candidate)

- Source: not recorded — absent from the repo record; no vetting row, no pin, no license. Cannot fill Source or Use when; not an entry until both exist.
- First pull: a real desktop-automation task names it; supply source + trigger, then vet on that task. No pilot task.

### app-store-compliance (candidate)

- Source: not recorded — absent from the repo record; no vetting row, no pin, no license. Cannot fill Source; not an entry until source + when-to-use exist.
- First pull: plausible, since store submission is a recurring real task class; plausibility is not vetting. Vet on that submission task.

### last30days (candidate)

- Source: not recorded — absent from the repo record; no vetting row, no pin, no license. Cannot fill Source or Use when; not an entry until both exist.
- First pull: a real task names it; supply source + trigger, then vet on that task. No pilot task.

### RPI (candidate)

- Source: HumanLayer RPI skill (research → design → implement in fresh sessions); no pin or license recorded, so Source is incomplete and it is not yet an entry.
- Use when: a real task pulls it despite overlap with the harness workflow; vet on first pull only — standalone vetting repeats the banking error.

### cloudflare-platform (candidate)

- Source: cloudflare/skills (13 skills), unvetted, no pin recorded; per-skill only — no pack entry (spec §4.3).
- Starting vetting input: external Waxell scan scored 11 findings, highest severity high, mostly installs of unpinned packages; vet scripts before running any.
- First pull: a Cloudflare task pulls one named skill; pin + vet that skill then.

### muse4ai (candidate)

- Source: andrew-babo/muse4ai, MIT, Electron desktop app; 2,585 stars, 52 commits, created 2026-11-03, v2.1.0-beta.2 public beta (observed 2026-12-12, no pin). Reference only (Ben, 2026-12-12): not a skill, unvetted; do not install, adopt, or clone.
- What: each Muse account becomes an "AI employee" (files); external agents assign via MCP/REST/CLI; local-first, drives a logged-in Muse session.
- Not adopted: no macOS; conflicts ADR-0009; duplicates Muse identity/memory/skills.
- Risks: 5-week-old repo, beta, unsigned installer; session-driving breaks if Muse changes the site; README puts Muse ToS compliance on the user, no commercial use; login sessions + API keys on disk (pain 15).
- Reference ideas: task codes + per-task file history; per-agent API keys, read→generate→staff scopes; profile transfer backup–verify–attach–record, failure leaves state unchanged.
- First pull: Ben owns multiple Muse accounts and wants external agents to assign work, or a macOS build exists and a real task needs it; vet on first pull then.

## Parked

### agentic-tools (parked)

- Source: meta-quest/agentic-tools, 13 skills, Apache-2.0, Meta Quest / Horizon OS via metavr CLI + MCP; not vetted, no pin recorded, not copied.
- Trigger: revisit only if a Quest / Horizon OS project starts; no vetting until then. Requires a Quest device with Developer Mode.

## Source index — rejected / retired

One line each: name, source+pin, verdict, reason.
Re-proposal must answer the recorded reason first.

- pstack poteto-mode — cursor/plugins @ `b7b93c36`: rejected whole (Cursor machinery, duplicates harness); mine playbooks.
- Lauren Tan/Grok Bot 12 prompts — via Ben 2026-12-19, secondary, verbatim unverified: reference (not rejected); 8/12 covered; gaps LAUREN-AC.
- pstack tdd — cursor/plugins @ `b7b93c36`: rejected, duplicates `tdd-test-writing`, narrower.
- pstack architect — cursor/plugins @ `b7b93c36`: rejected, duplicates `adr-writing`, far less complete.
- pstack no-comments — cursor/plugins @ `b7b93c36`: rejected, needs Cursor-only agent type; idea covered by ponytail + `correct`.
- pstack swarm — cursor/plugins @ `b7b93c36`: rejected, duplicates Muse dispatch; Cursor machinery unmapped.
- pstack arena — cursor/plugins @ `b7b93c36`: rejected, multi-model contradicts Muse-only (ADR-0009).
- pstack principle-* (23) — cursor/plugins @ `b7b93c36`: rejected as files (aphorisms); mine one-liners into role cards if a gap is found.
- pstack sharpen — cursor/plugins @ `b7b93c36`: folded into `reframe` 2026-11-26; standalone dir removed.
- superpowers test-driven-development — obra/superpowers @ `22f0b46`: rejected, duplicates `tdd-test-writing`, narrower.
- superpowers verification-before-completion — obra/superpowers @ `22f0b46`: rejected as standalone, duplicates harness verification discipline.
- superpowers diagnosing-superpowers — obra/superpowers @ `22f0b46`: rejected, Superpowers-specific, does not port.
- superpowers executing-plans — obra/superpowers @ `22f0b46`: rejected, inline execution contradicts Muse-only (ADR-0009).
- superpowers subagent-driven-development — obra/superpowers @ `22f0b46`: rejected as standalone, duplicates `muse_mac_work` + workflow.
- superpowers dispatching-parallel-agents — obra/superpowers @ `22f0b46`: rejected as standalone, duplicates `muse_mac_work` parallel dispatch.
- superpowers requesting-code-review — obra/superpowers @ `22f0b46`: rejected as standalone, duplicates `code-review-checklist` + workflow.
- superpowers finishing-a-development-branch — obra/superpowers @ `22f0b46`: rejected, menu-and-wait contradicts standing merge/push authority.
- superpowers using-superpowers — obra/superpowers @ `22f0b46`: rejected, SessionStart bootstrap does not exist in Muse.
- codex-security — openai/codex-security @ `256cddf5`: declined by Ben 2026-11-26, paid API key + code sent to external API; sets §4.3 admission decline.
- opencode_mac_dispatch — self-written, retired 2026-11-24: replaced by `muse_mac_work` (ADR-0009).
- Exact — Expo team, no pin: not adopted as framework (would mean rewriting apps); pattern only for PYR-4.2.
- RTK / Caveman / Headroom — no pin: evaluated, no action; 3.7% measured saving vs 60–90% promised; measure first (D3).
- socratic-tutor — janestreet/agent_skills, no pin: dropped, tutoring skill with no ai-coworkers role; personal VM decision if wanted, not catalog.

## Source index — core, harness, removed

Accounted here so no vetting row is deleted by omission; core
files stay files, harness rules stay always-on, removed skills
get no entry.

- statechart — pstack @ `b7b93c36`: KEEP core file; proven PYR-4.4 (7 of 12 rules failed); ADR-0011 gates use.
- srs-writing / adr-writing / code-review-checklist / tdd-test-writing — self-written: KEEP core files, define Steps 1/3/7/6.
- vn-law-check — self-written 2026-12-10: KEEP core on self-written rule; re-argue if unused after 20 measured tasks.
- muse_mac_work — self-written (ADR-0009): KEEP, seventh core file; dispatch harness, not a banked capability.
- ponytail — DietrichGebert/ponytail @ `ebd8654c`: harness rule via brief, no plugin; not a catalog entry.
- graphify — safishamsi/graphify: harness CLI-only via full path; not a catalog entry.
- pstack how — @ `b7b93c36`: REMOVE, orchestrator exploration is default dispatch shape.
- pstack why — @ `b7b93c36`: REMOVE, answer-from-record is a harness rule, not a skill.
- pstack reflect — @ `b7b93c36`: REMOVE, duplicates memory system + handover.
- pstack reframe (absorbed sharpen) — @ `b7b93c36`: REMOVE, covered by core + `brainstorming`.
- pstack technical-writing — @ `b7b93c36`: REMOVE, English-docs guidance; deliverables Vietnamese, docs lint-gated.
- pstack unslop — @ `b7b93c36`: REMOVE, English-prose rules; no recorded prose failure traces to its absence.

## Source index — references

What each of the 14 `docs/references/` files changed (spec §3),
not summaries; files left at RB-6a, conclusions stay here.

- grok-bot — inverted pyramid ordering: invest in deterministic layers, prose thinnest; correction becomes a check, not a rules line.
- pstack — per-skill adoption criteria (§3.4): checkable procedure, no harness duplication, ports without vendor machinery.
- factory-workstreams — proposals A/B/D done and kept as gates; C bounded experiment; E (RPI) demoted to candidate.
- horthy-slop — review is the bottleneck; measure review rounds, keep human review; context engineering named.
- lloyd-factory — factory as measured infrastructure; roles/skills/gates/decisions kept in repo, not in heads.
- schmid-seven-needs — four questions adopted in §4.3: when to select, what to run, how to read result, where to record.
- pocock-fundamentals — fundamentals matter more as generation gets cheap; design degradation is the bottleneck.
- yan-cognition — throughput claims self-reported, not cited as measured; codebase/team structure unlocks agents.
- code-mode — token-saving execution pattern noted; vendor claim, not adopted as a skill or measured result.
- jev — suspended: free route off, paid TypeSafe needs explicit approval; typed decisions only, not a chat/coding model.
- other-videos — context only, not engineering evidence; marketing claims never cited as measured results.
- project-initiation-2026 — feeds workflow Step 0 + ADR-0012; bottleneck moved upstream to spec, downstream to review.
- fast-anything — port only measured-hot 5%, verified on recorded calls, reversible; rust-anything first-pull test.
- vibe-coding-rust-slop — trend-driven adoption is the failure mode gates prevent; never trend-driven, only measured.
