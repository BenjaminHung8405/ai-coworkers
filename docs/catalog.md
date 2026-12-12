# Catalog — pullable skills

One entry per skill (spec §4.3 schema). The leader consults this
file at per-task selection; a pulled skill is implemented into
the project first, then used, and the verdict is appended to its
Usage line. This catalog supersedes `docs/skills/index.md` at
RB-6; from RB-2 onward the index is frozen (no edits — a vetting
fact discovered during execution goes in the catalog entry).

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
- Vetting: 2026-11-26, adopted: map TDD/verification cross-refs to `tdd-test-writing`; exclude `find-polluter.sh` (runs `npm test` per file).
- Use when: hard bug needs root-cause work (4 phases, 3-fix limit, then question architecture).
- Do not use when: tests for known behaviour (`tdd-test-writing` wins) or one safety fact (`blast-radius`).
- Cost: body ~2.5k tokens + 3 refs (27.7 KB dir); markdown only.
- Pull procedure: fetch at pin into project; apply mapping + exclusion above.
- Usage: never pulled

### brainstorming

- Source: obra/superpowers @ `22f0b46` (MIT, v7.0.2)
- Vetting: 2026-11-26, adopted: drop visual-companion server + telemetry; shorten frontmatter; design docs to repo `docs/`.
- Use when: raw-idea intake needs governed discovery before an SRS.
- Do not use when: requirements already suit `srs-writing` (core, wins); must beat its interview on a real intake to earn promotion.
- Cost: body ~3.7k tokens (15.7 KB); no server/network after adaptation.
- Pull procedure: fetch at pin into project; apply exclusions; builder-check = Muse native subagent.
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

- Source: GoogleChrome/modern-web-guidance @ `2b4aa13a` (Apache-2.0 CLI, pinned 1.0.2)
- Vetting: 2026-11-26, conditions: CLI `@1.0.2` only, never `@latest` (re-verify at pull); `DISABLE_TELEMETRY=1`; shorten frontmatter; web UI only; MCP/chrome-extensions unvetted.
- Use when: web UI needs platform-API correctness, fallbacks, Baseline data.
- Do not use when: taste/process (`hallmark`/`ui-ux-pro-max` win) or backend/infra.
- Cost: body ~2.7k tokens + median ~1.7k/guide; Node 22+, `npx` at pin.
- Pull procedure: copy/adapt SKILL.md only into project; guides stay in pinned CLI; legacy-scan read-only QA, findings via Reviewer test.
- Usage: never pulled

### design-taste-frontend

- Source: Leonxlnx/taste-skill @ `d1a2bb4` (MIT, v2.5.1)
- Vetting: 2026-11-26, conditions: drop Stop hook/plugin/installers; shorten frontmatter; gate = explicit QA step, ≤3 rounds, waivers recorded; 0-dep, network confined to documented hosts.
- Use when: building a public landing/marketing page (selection rule, Ben 2026-11-26).
- Do not use when: app screens/redesign/audit (`hallmark` wins); one builder per job.
- Cost: body ~7.3k tokens; assets re-fetched at pull (36.6 MB, 1631 files); Node + Chrome, optional ffmpeg.
- Pull procedure: fetch at pin into project (SKILL.md + scripts + refs + assets); project design system overrides.
- Usage: never pulled

### hallmark

- Source: Nutlope/hallmark @ `04977e1` (MIT, v2.0.0)
- Vetting: 2026-11-26, conditions: drop installers/hooks/plugin/`agents/`; shorten frontmatter; signals 8/9 disabled, not copied; 0-dep, photos Wikimedia-only.
- Use when: broad default: new pages, app screens, redesign/audit (Floor/Reflex/Finish gates).
- Do not use when: public landing/marketing (`design-taste-frontend` wins); one builder per job.
- Cost: body ~4.5k tokens; 7.0 MB/180 files re-fetched at pull; render tier needs `puppeteer-core` + Chrome, else static only.
- Pull procedure: fetch at pin into project (SKILL.md + scripts + refs); slash verbs = brief instructions; project design system overrides.
- Usage: never pulled

### astryx

- Source: meta/astryx @ `286b4a1` (MIT, CLI 0.7.17 pinned)
- Vetting: 2026-11-26, conditions: exact pin `@astryxdesign/*`, never `@latest`/`^`/`~`; per-project only; `--ignore-scripts` until postinstall inspected; local MCP only; re-evaluate at 1.0. Trial (not a pull): `trial/astryx-setup` `1735c22`, doctor 22/0/0, build green, unmerged; Ben stopped it.
- Use when: new UI in a React 19 project needs the component library beneath taste/process skills.
- Do not use when: React 18/Flutter (React 19 required), or taste/process alone (`hallmark`/`ui-ux-pro-max` win).
- Cost: pointer ~1.4k tokens; CLI + project packages; React 19+, Node ≥22.13.
- Pull procedure: install into project only when a task calls for it, never proactively; codemods on clean tree, diff reviewed.
- Usage: never pulled

### ui-ux-pro-max

- Source: nextlevelbuilder/ui-ux-pro-max-skill @ `a0d04109` (license unrecorded; verify at pull)
- Vetting: 2026-11-26, adopted: upstream only (vendored copy overwrote `MASTER.md`, no slug sanitisation; upstream `safe_slug` confirmed, re-check at pull); stdlib-only; never `--persist`/`--force` without Ben.
- Use when: design task needs searchable design data/process beyond builders.
- Do not use when: building the page (`hallmark`/`design-taste-frontend` win) or API correctness (`modern-web-guidance`); project design system overrides.
- Cost: body ~4.5k tokens; 3.4 MB/48 files re-fetched at pull.
- Pull procedure: fetch at pin from upstream into project; re-check slug sanitisation before writes.
- Usage: never pulled
