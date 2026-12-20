# Catalog — pullable skills

One entry per skill (§4.3). Leader consults per task; pulled
skill implemented into project first, then used; verdict→Usage.
Superseded `docs/skills/index.md`; later vetting facts go in entry.

Pack-index entries = Ben-approved §4.3 deviations: index only, pull one skill. Pull/Not when = Pull procedure/Do not use when. Lifecycle (§4.3): 3 positive recorded pulls = core candidacy
at review (not automatic; H2 sub-cap if core). Never pulled
after 20 measured tasks = deleted.

## Entries

### security-audit

- Source: cloudflare/security-audit-skill @ `c1c8a8c` (license unrecorded; verify at pull)
- Vetting: 2026-11-26, PASS adopted. Validators 0-dep read-only. No target code w/o OS sandbox (Mac none): blocker.
- Use when: task is a security review of code, API, or service.
- Not when: general review (`code-review-checklist` wins) or adversarial review (`interrogate`).
- Cost: body ~5.5k tokens + 17 companions (260 KB); Node validators.
- Pull: fetch at pin; 6-element finding test + second-agent refutation; only `confirmed` gets severity.
- Usage: never pulled

### systematic-debugging

- Source: obra/superpowers @ `22f0b46` (MIT, v7.0.2)
- Vetting: 2026-11-26, adopted: map cross-refs to `tdd-test-writing`; exclude `find-polluter.sh`.
- Use when: hard/unclear bug or 1 failed fix (4 phases, 3-fix limit, then architecture); brief bug fields = trigger.
- Not when: known behaviour (`tdd-test-writing`) or one safety fact (`blast-radius`).
- Cost: body ~2.5k tokens + 3 refs (27.7 KB dir); markdown only.
- Pull: fetch at pin into project; apply mapping + exclusion above.
- Usage: never pulled

### brainstorming

- Source: obra/superpowers @ `22f0b46` (MIT, v7.0.2)
- Vetting: 2026-11-26: drop visual companion+telemetry; short frontmatter; design docs `docs/`; map `writing-plans`.
- Use when: raw-idea intake: governed discovery pre-SRS.
- Not when: requirements suit `srs-writing` (core wins); must beat its interview on real intake.
- Cost: body ~3.7k tokens; no server/network post-adaptation.
- Pull: fetch at pin; apply above; builder-check = native subagent.
- Usage: never pulled

### writing-plans

- Source: obra/superpowers @ `22f0b46` (MIT, v7.0.2)
- Vetting: 2026-11-26, adopted: plan path `docs/plans/`; drop Native inline execution (ADR-0009).
- Use when: large plan outgrows task template; needs Interfaces + Review Focus.
- Not when: ADR + task splitting suffices (`adr-writing`, core, wins).
- Cost: body ~2.4k tokens; markdown only.
- Pull: fetch at pin; apply exclusions; cross-refs → `muse_mac_work` + worktrees.
- Usage: never pulled

### receiving-code-review

- Source: obra/superpowers @ `22f0b46` (MIT, v7.0.2)
- Vetting: 2026-11-26, adopted: "human partner" → Reviewer/orchestrator; GitHub reply optional (handoffs).
- Use when: review rounds show Coder performative-agreement failures.
- Not when: giving review (`code-review-checklist`, core, wins).
- Cost: body ~1.7k tokens; markdown only.
- Pull: fetch at pin; apply mapping; verify-before-implementing + pushback.
- Usage: never pulled

### using-git-worktrees

- Source: obra/superpowers @ `22f0b46` (MIT, v7.0.2)
- Vetting: 2026-11-26, adopted: drop native-tool section (git worktree = mechanism); project setup only, no blanket installs; check-ignore + baseline tests.
- Use when: parallelism trigger (>30% coder-wait, ≥20 tasks) or orchestrator chooses worktrees.
- Not when: single-coder dispatch (`muse_mac_work` wins); dormant until trigger.
- Cost: body ~1.6k tokens; markdown only.
- Pull: fetch at pin into project; apply exclusions above.
- Usage: never pulled

### writing-skills

- Source: obra/superpowers @ `22f0b46` (MIT, v7.0.2)
- Vetting: 2026-11-26, adopted: trim 703-line body; drop multi-harness refs; `render-graphs.js` optional, never auto-run.
- Use when: new core skill authored (rare, named event); TDD-for-skills pressure testing.
- Not when: catalog admission (vet-on-first-pull wins).
- Cost: body ~4.1k tokens + references (109 KB dir); graphviz `dot` only if rendering.
- Pull: fetch at pin into project; apply trims; map TDD background to `tdd-test-writing`.
- Usage: never pulled

### interrogate

- Source: cursor/plugins pstack @ `b7b93c36` (MIT)
- Vetting: 2026-11-26, adopted: adversaries = Muse subagents (multi-model panel unmapped); survivors pass Reviewer test.
- Use when: high-risk diff/design needs adversarial review; only proof-by-run findings survive.
- Not when: routine review (`code-review-checklist` wins) or a security audit (`security-audit`).
- Cost: body ~0.6k tokens; markdown only.
- Pull: fetch at pin; arena/model-line steps → native subagents.
- Usage: never pulled

### blast-radius

- Source: cursor/plugins pstack @ `b7b93c36` (MIT)
- Vetting: 2026-11-26, adopted: arena step → Muse subagents or skipped.
- Use when: small untrusted diff; one safety fact, proven by running code.
- Not when: root cause unknown (`systematic-debugging`) or full adversarial review (`interrogate`).
- Cost: body ~1.0k tokens; markdown only.
- Pull: fetch at pin into project; apply arena adaptation.
- Usage: never pulled

### benchmark-checklist

- Source: cursor/plugins pstack @ `b7b93c36` (MIT)
- Vetting: 2026-11-26, adopted: macOS equivalents for Linux-only `strace`/`pidstat`/`nproc`.
- Use when: speedup/regression report (7 Qs: limiter/tuning/limits/errors/repeatability/relevance/did-it-happen).
- Not when: general outcome recording (measurement log wins); pairs port bench gate.
- Cost: body ~1.3k tokens; markdown only.
- Pull: fetch at pin into project; apply macOS substitutions.
- Usage: never pulled

### create-verification-skill

- Source: cursor/plugins pstack @ `b7b93c36` (MIT)
- Vetting: 2026-11-26, adopted (pair): output `.cursor/skills/verify-<app>/`→project skill location.
- Use when: launch/doctor/drive/evidence/cleanup driver beyond feature-map template.
- Not when: kept feature-map template suffices (template wins).
- Cost: body ~1.7k tokens + references (15.8 KB dir); markdown only.
- Pull: fetch at pin; generate verify skill inside project, not ai-coworkers.
- Usage: never pulled

### maintain-verification-skill

- Source: cursor/plugins pstack @ `b7b93c36` (MIT)
- Vetting: 2026-11-26, adopted (pair): only with create-verification-skill; same path adaptation.
- Use when: create- verify skill needs maintenance after app changes.
- Not when: no create- pull has happened for that project (nothing to maintain).
- Cost: body ~1.3k tokens; markdown only.
- Pull: fetch at pin into project owning the verify skill.
- Usage: never pulled

### create-formal-verification-skill

- Source: cursor/plugins pstack @ `b7b93c36` (MIT)
- Vetting: 2026-11-26, adopted (pair): only with `statechart` (core); tool choice respects Mac toolchain.
- Use when: second formal-verification site; cheapest fitting verifier (TLA+ default).
- Not when: modelling one system directly (`statechart` wins).
- Cost: body ~1.4k tokens; verifier toolchain per generated skill.
- Pull: fetch at pin into project; prove generated skill by breaking the property.
- Usage: never pulled

### maintain-formal-verification-skill

- Source: cursor/plugins pstack @ `b7b93c36` (MIT)
- Vetting: 2026-11-26, adopted (pair): only with `statechart`; Mac toolchain constraint as create-.
- Use when: formal model re-pin after system changes (first pull: PYR-4.4 after SCHED-FIX).
- Not when: no formal skill in project yet (create- first).
- Cost: body ~1.7k tokens; verifier toolchain per model.
- Pull: fetch at pin into project owning the model.
- Usage: never pulled

### correct

- Source: cursor/plugins pstack @ `b7b93c36` (MIT)
- Vetting: 2026-11-26, adopted: rule table in role card/repo `AGENTS.md`, not Cursor file; one commit/mistake class.
- Use when: mistake class repeats; fix highest level (architecture/types/lint/test, docs last), proven on real past mistake.
- Not when: single correction (registry + gates win).
- Cost: body ~0.65k tokens; markdown only.
- Pull: fetch at pin into project; apply rule-table placement.
- Usage: never pulled

### show-me-your-work

- Source: cursor/plugins pstack @ `b7b93c36` (MIT)
- Vetting: 2026-11-26, adopted: cross-vendor review dropped; `log.sh`+TSV vetted (append-only, CSV guard).
- Use when: genuinely unattended long run needs decision-trail TSV + evidence pointers.
- Not when: normal dispatch (handoff + measurement log win).
- Cost: body ~1.65k tokens + TSV template and `log.sh` (8.0 KB dir).
- Pull: fetch at pin into project; drop `agent-transcripts/` + cross-model step.
- Usage: never pulled

### modern-web-guidance

- Source: GoogleChrome/modern-web-guidance @ `2b4aa13a` (Apache-2.0, CLI 1.0.2)
- Vetting: 2026-11-26: CLI `@1.0.2` only, never `@latest` (re-verify pull); `DISABLE_TELEMETRY=1`; short frontmatter; web UI only; MCP/chrome-ext unvetted; Step 4 disclosure=handoff/QA; no `npx skills`/plugin.
- Use when: web UI API correctness, fallbacks, Baseline data.
- Not when: taste/process (`hallmark`/`ui-ux-pro-max`), backend/infra.
- Cost: body ~2.7k + ~1.7k/guide median tokens; Node 22+, `npx` at pin.
- Pull: copy/adapt SKILL.md only; guides in pinned CLI; legacy-scan read-only QA, findings via Reviewer test.
- Usage: never pulled

### design-taste-frontend

- Source: Leonxlnx/taste-skill @ `d1a2bb4` (MIT, v2.5.1)
- Vetting: 2026-11-26: web-UI only; drop Stop hook/plugin/installers; short frontmatter; gate: explicit QA, ≤3 rounds, waivers `.taste-skill/waivers.json` + reason; 0-dep, documented hosts only.
- Use when: public landing/marketing page (Ben, 2026-11-26).
- Not when: app screens/redesign/audit (`hallmark`); one builder/job.
- Cost: body ~7.3k tokens; assets at pull (36.6 MB/1631 files); Node+Chrome, opt. ffmpeg.
- Pull: fetch at pin (SKILL.md+scripts+refs+assets); project system overrides.
- Usage: never pulled

### hallmark

- Source: Nutlope/hallmark @ `04977e1` (MIT, v2.0.0)
- Vetting: 2026-11-26: drop installers/hooks/plugin/`agents/`; short frontmatter; signals 8/9 off; 0-dep, Wikimedia only.
- Use when: broad default: new pages, app screens, redesign/audit (Floor/Reflex/Finish gates).
- Not when: public landing/marketing (`design-taste-frontend` wins); one builder per job.
- Cost: body ~4.5k; 7.0MB/180 files at pull; render needs puppeteer-core+Chrome else static.
- Pull: fetch at pin (SKILL.md+scripts+refs); slash verbs=brief instructions; project system overrides.
- Usage: never pulled

### astryx

- Source: meta/astryx @ `286b4a1` (MIT, CLI 0.7.17)
- Vetting: 2026-11-26: exact pin `@astryxdesign/*`; per-project, prefer pnpm, no global/`init --user`; `--ignore-scripts` till postinstall inspected; local MCP only; fonts/project; no swizzle unless prop cannot express need; re-eval 1.0. Trial `1735c22` green, unmerged, Ben stopped.
- Use when: new React 19 UI component library under taste/process.
- Not when: React 18/Flutter; taste/process alone (`hallmark`/`ui-ux-pro-max`).
- Cost: pointer ~1.4k tokens; CLI+packages; React 19+, Node ≥22.13.
- Pull: install on task demand only, never proactively; codemods clean-tree, diff reviewed.
- Usage: never pulled

### ui-ux-pro-max

- Source: nextlevelbuilder/ui-ux-pro-max-skill @ `a0d04109` (MIT, Basic/free version only — Premium excluded)
- Vetting: 2026-11-26: upstream only (vendored overwrote `MASTER.md`, unsanitised slug; re-check `safe_slug`); stdlib-only; no `--persist`/`--force` w/o Ben; `${CLAUDE_PLUGIN_ROOT}`→`<skill-dir>`; drop `/plugin`+`npx`,`cli/`,`.claude-plugin/`,`design`/`brand`/`banner`,Premium,`__pycache__`.
- Use when: searchable design data/process beyond builders.
- Not when: building page (builders win), API correctness (`modern-web-guidance`); project system overrides.
- Cost: body ~4.5k tokens; 3.4 MB/48 files.
- Pull: lean copy at pin from upstream only, never whole repo; apply exclusions/replacement; re-check slug first.
- Usage: never pulled

### antialgorithm

- Source: mankidev/antialgorithm @ `8e00a8e` (MIT, v1.1.0)
- Vetting: 2026-12-17 PASS scoped: no network; local Python (seed/moves, SVG; numpy/Pillow/rsvg). Design-system wins.
- Use when: creative direction (UI/poster/naming) risks generic pick: name it, move off, project reason.
- Not when: technical/farmer/academic UI; no random seed/hand-drawn SVG unless justified. Builders still implement.
- Cost: body ~2.5k tokens + visuals ~2k; scripts optional.
- Pull: fetch SKILL.md (+visuals.md) at pin; rejected default+reason in brief; scripts if justified, `ANTIALGORITHM_HISTORY` local.
- Usage: never pulled

### mobile-android-ios-ops

- Source: Ben-supplied 2026-12-20, adapted in-repo (SKILL.md+audit+checklist), mirrored custom-skills; not core.
- Vetting: DROP overridden Ben 09:55; smart-quotes fixed, MASVS/Six Sigma = measurement targets, dry-run/sample/SPKI tested.
- Use when: mobile audit/store release/SPKI/staged rollout/perf. Trigger: real mobile task naming one.
- Not when: claiming MASVS L2 certification; gitleaks wins secret scan; project fastlane wins release lanes.
- Cost: body ~0.6k tokens + script/checklist on demand.
- Pull: vet on first pull vs project, record verdict in Usage.
- Usage: never pulled

### deslop-please

- Source: deterministic-machines/deslop-please @ `a2945f2` (MIT, v0.3.0, created 2026-11-22, ~2k stars)
- Vetting: 2026-12-20 catalog-only (Ben 21:05, no install): structural linter, deep modules/narrow interfaces; cycle/tangle/field-leak/shallow/wide-dir/long-file/time-in-test; 9 languages.
- Use when: refactor/module-structure review needs deterministic evidence beyond ponytail/graphify/Reviewer.
- Not when: style/format lint; CI gate before false-positive rate measured on that codebase.
- Cost: binary/cargo at pull + findings triage.
- Pull: vet-on-first-pull exact pin, never `curl|sh`/`--ignore`/`--update-allow`; allow hand-maintained + adjacent reason; true/false positives→Usage pre-gate.
- Usage: never pulled

### emilkowalski-skills

- Source: emilkowalski/skills @ `82d613b` (MIT, ~20 skills, mature, ~67k stars)
- Vetting: 2026-12-20 catalog-only (Ben 21:05; Ben pack-index deviation §4.3, per-skill pull): motion/UI taste; overlaps design catalog generally, strongest `animate`/`review-animations`/`animation-performance`/`break-ui`/`mobile-native`.
- Use when: UI task needs animation build/review, frame-drop diagnosis, worst-case-data stress, mobile-native web feel.
- Not when: whole-pack install; general design (catalog builders win); project design system overrides.
- Cost: one skill body at pull.
- Pull: vet-on-first-pull exactly one named skill, copy/adapt at pin, never `npx skills`/plugin; record verdict in Usage.
- Usage: never pulled

### fast-anything

- Source: EL4CTEO/fast-anything @ `54f0e8d` (MIT OR Apache-2.0, created 2026-11-21, ~8k stars, V4 preview)
- Vetting: 2026-12-20 catalog-only (Ben, no install): profile→trial private copy→built-in/agent edits→verify (checks+output+noise)→apply/undo; V1 Rust-port never selected; replay Python/Node only.
- Use when: measured-hot path dominates and `benchmark-checklist` gate passes.
- Not when: unmeasured/trend rewrite; I/O-bound; secrets/production data capture (pain 15); untrusted project (unsandboxed).
- Cost: CLI + Node ≥24.14 at pull; trial/verify time.
- Pull: vet-on-first-pull exact pin; never global `npm i -g`/plugin/MCP; agent step→Muse subagent; disposable data; speedup+verify→Usage.
- Usage: never pulled

### mattpocock-skills

- Source: mattpocock/skills @ `6634aff` (MIT, ~39 skills, mature)
- Vetting: 2026-12-20 catalog-only (Ben; Ben pack-index deviation §4.3, per-skill pull): pull-worthy `grill-with-docs`/`grilling`, `diagnosing-bugs`, `improve-codebase-architecture`, `domain-modeling`, `prototype`, `research`.
- Use when: discovery/domain model, hard-bug loop, architecture deepening, prototype.
- Not when: pack/plugin/`npx skills`; `in-progress/`; core srs/tdd/review win overlap.
- Cost: one skill body at pull.
- Pull: vet-on-first-pull one named skill, copy/adapt at pin, map setup/cross-refs to harness; record verdict Usage.
- Usage: never pulled

### anthropics-skills

- Source: anthropics/skills @ `c82f95b` (no repo license; per-folder LICENSE, most Apache-2.0, docx/pdf/pptx/xlsx source-available — verify folder at pull)
- Vetting: 2026-12-20 catalog-only (Ben; Ben pack-index deviation §4.3, per-skill pull): demo/education disclaimer upstream; pull-worthy `skill-creator`, `mcp-builder`, `webapp-testing`, `doc-coauthoring`, `frontend-design`.
- Use when: skill authoring/eval, MCP build, webapp testing, doc co-authoring.
- Not when: plugin marketplace install; document skills without license check; Claude-sandbox tool assumptions unverified.
- Cost: one skill + scripts/deps at pull.
- Pull: vet-on-first-pull one folder at pin incl. LICENSE + scripts, copy/adapt, test in project env; record verdict Usage.
- Usage: never pulled

### addyosmani-agent-skills

- Source: addyosmani/agent-skills @ `6d9652e` (MIT, 26 skills, mature)
- Vetting: 2026-12-20 catalog-only (Ben; Ben pack-index deviation §4.3, per-skill pull): pull-worthy `source-driven-development`, `doubt-driven-development`, `api-and-interface-design`, `deprecation-and-migration`, `observability-and-instrumentation`, `performance-optimization`, `security-and-hardening`, `browser-testing-with-devtools`.
- Use when: lifecycle slice needs checklist beyond harness gates.
- Not when: pack/plugin/`npx skills`; lifecycle commands/personas dup workflow; core wins overlap; copy needed `references/`.
- Cost: one skill + refs at pull.
- Pull: vet-on-first-pull one named skill + refs, copy/adapt at pin; record verdict Usage.
- Usage: never pulled

## Candidate notes

Not entries until source + when-to-use exist (§4.3); vetting
runs on first pull, never ahead of a real task.

### rust-anything (candidate)

- Source: branch `skills/rust-anything` @`8cb5e51`; upstream `43c0a4c4` v5.3.0 MIT, 14 md, CLI from source, npm skew.
- Status: held by Ben ("chưa khoan"); upstream 24d old at pin; nothing vendored.
- First pull: measured-hot port only (hot 5% verified), `benchmark-checklist` gate; vet+adapt then.

### agent-desktop / app-store-compliance / last30days (candidates)

- Source: none recorded (no pin/license); not entries until source + trigger exist.
- First pull: real task names one (desktop automation / store submission / named need); vet then. No pilot.

### RPI (candidate)

- Source: HumanLayer RPI (research→design→implement); no pin/license, not entry.
- Use when: a real task pulls it; vet then only.

### cloudflare-platform (candidate)

- Source: cloudflare/skills (13), unvetted, no pin; per-skill only (§4.3). Vet scripts first (Waxell 11).
- First pull: Cloudflare task pulls one named skill; pin + vet then.

### muse4ai (candidate)

- Source: andrew-babo/muse4ai MIT Electron, v2.1.0-beta.2 (2026-12-12, no pin). Reference only (Ben): not skill, unvetted, do not install/adopt/clone.
- Not adopted: no macOS; conflicts ADR-0009. Risks: beta, unsigned, ToS on user, sessions+keys on disk (pain 15).
- First pull: multi-account + external assignment, or macOS build + real task; vet then.

## Parked

### agentic-tools (parked)

- Source: meta-quest/agentic-tools, 13, Apache-2.0, Quest/Horizon metavr+MCP; unvetted, no pin.
- Trigger: Quest/Horizon project; no vetting until then. Needs Quest+Dev Mode.

## Source index — rejected / retired

One line each; pstack=`b7b93c36`, superpowers=`22f0b46`. Re-proposal answers reason first.

- pstack poteto-mode — pstack: rejected whole (Cursor machinery, dup harness); mine playbooks.
- Lauren Tan 12 prompts — Ben 2026-12-19, secondary unverified: reference; 8/12 covered; LAUREN-AC.
- pstack tdd — pstack: rejected, duplicates `tdd-test-writing`, narrower.
- pstack architect — pstack: rejected, duplicates `adr-writing`, far less complete.
- pstack no-comments — pstack: rejected, needs Cursor-only agent type; idea covered by ponytail + `correct`.
- pstack swarm — pstack: rejected, dups Muse dispatch; Cursor machinery unmapped.
- pstack arena — pstack: rejected, multi-model vs Muse-only (ADR-0009).
- pstack principle-* (23) — pstack: rejected as files (aphorisms); mine one-liners if gap found.
- pstack sharpen — pstack: folded into `reframe` 2026-11-26; standalone dir removed.
- superpowers test-driven-development — superpowers: rejected, dups `tdd-test-writing`, narrower.
- superpowers verification-before-completion — superpowers: rejected standalone, dups harness verification.
- superpowers diagnosing-superpowers — superpowers: rejected, Superpowers-specific, no port.
- superpowers executing-plans — superpowers: rejected, inline execution vs ADR-0009.
- superpowers subagent-driven-development — superpowers: rejected standalone, dups `muse_mac_work`+workflow.
- superpowers dispatching-parallel-agents — superpowers: rejected standalone, dups `muse_mac_work`.
- superpowers requesting-code-review — superpowers: rejected standalone, dups `code-review-checklist`.
- superpowers finishing-a-development-branch — superpowers: rejected, menu-and-wait vs standing merge authority.
- superpowers using-superpowers — superpowers: rejected, no SessionStart bootstrap in Muse.
- codex-security @`256cddf5`: declined Ben 2026-11-26, paid key+code external; §4.3 precedent.
- opencode_mac_dispatch — self-written, retired 2026-11-24: replaced by `muse_mac_work` (ADR-0009).
- Exact — Expo, no pin: not framework (app rewrite); pattern only PYR-4.2.
- RTK/Caveman/Headroom — no pin: no action; 3.7% measured vs 60–90% promised (D3).
- socratic-tutor — janestreet, no pin: dropped, no role; personal VM decision.

## Source index — core, harness, removed

No vetting row deleted by omission; removed skills get no entry.

- statechart — pstack: KEEP core; proven PYR-4.4 (7/12 rules failed); ADR-0011 gates use.
- srs-writing/adr-writing/code-review-checklist/tdd-test-writing — self-written: KEEP core, Steps 1/3/7/6.
- vn-law-check — self-written 2026-12-10: KEEP core; re-argue if unused after 20 measured tasks.
- muse_mac_work — self-written (ADR-0009): KEEP, 7th core; dispatch harness, not banked capability.
- ponytail — DietrichGebert/ponytail @ `ebd8654c`: harness rule via brief, no plugin; not entry.
- graphify — safishamsi/graphify: harness CLI-only, full path; not entry.
- pstack how — pstack: REMOVE, exploration = default dispatch.
- pstack why — pstack: REMOVE, answer-from-record = harness rule.
- pstack reflect — pstack: REMOVE, dups memory + handover.
- pstack reframe (+sharpen) — pstack: REMOVE, core + `brainstorming` cover.
- pstack technical-writing — pstack: REMOVE, English-docs guidance; deliverables Vietnamese.
- pstack unslop — pstack: REMOVE, English-prose rules; no recorded failure traces to absence.

## Source index — references

References (§3) + reference-only lines; conclusions here.

- grok-bot — inverted pyramid: deterministic first, prose thinnest; correction=check.
- pstack — adoption criteria (§3.4): checkable, no harness dup, no vendor machinery.
- factory-workstreams — A/B/D gates; C experiment; E candidate.
- horthy-slop — review bottleneck; measure rounds.
- lloyd-factory — measured infra; roles/skills/gates/decisions in repo.
- schmid-seven-needs — §4.3 four questions: select/run/read/record.
- pocock-fundamentals — fundamentals matter; design degradation bottlenecks.
- yan-cognition — throughput self-reported, not measured.
- code-mode — token-saving pattern noted; vendor claim, not adopted/measured.
- jev — suspended: free off, paid TypeSafe needs approval; typed decisions only.
- other-videos — context only, not evidence.
- project-initiation-2026 — Step 0+ADR-0012; bottleneck spec/review.
- fast-anything — full entry above.
- freehand — microsoft/FreeHand (MIT alpha): minimal-harness counterpoint (~200-word prompt, one bash tool); reference only, no pull/install: no sandbox, dups Muse (ADR-0009).
- spec-kit — GitHub Spec Kit: reference only, no catalog/install; borrow clarify/checklist/converge into BA/Architect/QA; harness wins.
- vibe-coding-rust-slop — trend-driven adoption is the failure gates prevent; only measured.
