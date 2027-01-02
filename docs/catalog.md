# Catalog — pullable skills

One entry/skill (§4.3); leader consults/task; implement pulled skill pre-use; verdict→Usage. Supersedes skills/index.md; later vetting→entry.
Pack-index=Ben-approved §4.3 deviation: index only, pull 1. Pull/Not when=procedure/do-not-use. Lifecycle: 3 positive pulls=core candidacy at review (not automatic; H2 sub-cap if core); never pulled/20 measured tasks=deleted.
Cap 6400 (Ben 2026-12-22): +3 mobile pack-index+3 refs; compression didn't offset within 6000.

## Entries

### security-audit

- Source: cloudflare/security-audit-skill@`c1c8a8c` (license unrecorded; verify@pull)
- Vetting: 2026-11-26 PASS adopted; validators 0-dep, read-only; no target code w/o OS sandbox (Mac: none)=blocker
- Use when: security review of code/API/service
- Not when: general (`code-review-checklist` wins)/adversarial (`interrogate`) review
- Cost: ~5.5k tok+17 companions (260 KB); Node validators
- Pull: fetch pin; 6-element finding test+2nd-agent refutation; only `confirmed` gets severity
- Usage: never pulled

### systematic-debugging

- Source: obra/superpowers@`22f0b46` (MIT, v7.0.2)
- Vetting: 2026-11-26: cross-refs→`tdd-test-writing`; exclude `find-polluter.sh`
- Use when: hard/unclear bug/1 failed fix (4 phases, 3-fix limit, then arch.); brief bug fields=trigger
- Not when: known behaviour (`tdd-test-writing`)/1 safety fact (`blast-radius`)
- Cost: ~2.5k tok+3 refs (27.7 KB dir); md only
- Pull: fetch pin→project; apply mapping+exclusion
- Usage: never pulled

### brainstorming

- Source: obra/superpowers@`22f0b46` (MIT, v7.0.2)
- Vetting: 2026-11-26: drop visual companion+telemetry; short frontmatter; design docs `docs/`; map `writing-plans`
- Use when: raw-idea intake, governed discovery pre-SRS
- Not when: requirements suit `srs-writing` (core wins); must beat its interview on real intake
- Cost: ~3.7k tok; no server/network post-adaptation
- Pull: fetch pin; apply above; builder-check=native subagent
- Usage: never pulled

### writing-plans

- Source: obra/superpowers@`22f0b46` (MIT, v7.0.2)
- Vetting: 2026-11-26: plans `docs/plans/`; drop Native inline execution (ADR-0009)
- Use when: large plan outgrows task template; Interfaces+Review Focus
- Not when: ADR+task splitting suffices (`adr-writing`, core, wins)
- Cost: ~2.4k tok; md only
- Pull: fetch pin; apply exclusions; cross-refs→`muse_mac_work`+worktrees
- Usage: never pulled

### receiving-code-review

- Source: obra/superpowers@`22f0b46` (MIT, v7.0.2)
- Vetting: 2026-11-26: "human partner"→Reviewer/orchestrator; GitHub reply optional (handoffs)
- Use when: review rounds show Coder performative-agreement failures
- Not when: giving review (`code-review-checklist`, core, wins)
- Cost: ~1.7k tok; md only
- Pull: fetch pin; apply mapping; verify-before-implementing+pushback
- Usage: never pulled

### using-git-worktrees

- Source: obra/superpowers@`22f0b46` (MIT, v7.0.2)
- Vetting: 2026-11-26: drop native-tool section (git worktree=mechanism); project setup, no blanket installs; check-ignore+baseline tests
- Use when: parallelism trigger (>30% coder-wait, ≥20 tasks)/orchestrator chooses worktrees
- Not when: single-coder dispatch (`muse_mac_work` wins); dormant till trigger
- Cost: ~1.6k tok; md only
- Pull: fetch pin→project; apply exclusions
- Usage: never pulled

### writing-skills

- Source: obra/superpowers@`22f0b46` (MIT, v7.0.2)
- Vetting: 2026-11-26: trim 703-line body; drop multi-harness refs; `render-graphs.js` optional, no auto-run
- Use when: new core skill authored (rare, named event); TDD-for-skills pressure testing
- Not when: catalog admission (vet-on-1st-pull wins)
- Cost: ~4.1k tok+refs (109 KB dir); graphviz `dot` only if rendering
- Pull: fetch pin→project; apply trims; map TDD background→`tdd-test-writing`
- Usage: never pulled

### interrogate

- Source: cursor/plugins pstack@`b7b93c36` (MIT)
- Vetting: 2026-11-26: adversaries=Muse subagents (multi-model unmapped); survivors pass Reviewer test
- Use when: high-risk diff/design: adversarial review; only proof-by-run findings survive
- Not when: routine review (`code-review-checklist` wins)/security audit (`security-audit`)
- Cost: ~0.6k tok; md only
- Pull: fetch pin; arena/model-line steps→native subagents
- Usage: never pulled

### blast-radius

- Source: cursor/plugins pstack@`b7b93c36` (MIT)
- Vetting: 2026-11-26: arena step→Muse subagents/skipped
- Use when: small untrusted diff; 1 safety fact, proven by running it
- Not when: root cause unknown (`systematic-debugging`)/full adversarial review (`interrogate`)
- Cost: ~1.0k tok; md only
- Pull: fetch pin→project; apply arena adaptation
- Usage: never pulled

### benchmark-checklist

- Source: cursor/plugins pstack@`b7b93c36` (MIT)
- Vetting: 2026-11-26: macOS equivalents: Linux-only `strace`/`pidstat`/`nproc`
- Use when: speedup/regression report (7 Qs: limiter/tuning/limits/errors/repeatability/relevance/did-it-happen)
- Not when: general outcome recording (measurement log wins); pairs port bench gate
- Cost: ~1.3k tok; md only
- Pull: fetch pin→project; apply macOS substitutions
- Usage: never pulled

### create-verification-skill

- Source: cursor/plugins pstack@`b7b93c36` (MIT)
- Vetting: 2026-11-26 (pair): output `.cursor/skills/verify-<app>/`→project skill location
- Use when: launch/doctor/drive/evidence/cleanup driver beyond feature-map template
- Not when: feature-map template suffices (template wins)
- Cost: ~1.7k tok+refs (15.8 KB dir); md only
- Pull: fetch pin; generate verify skill in project, not ai-coworkers
- Usage: never pulled

### maintain-verification-skill

- Source: cursor/plugins pstack@`b7b93c36` (MIT)
- Vetting: 2026-11-26 (pair) only with create-verification-skill; same path adaptation
- Use when: create- verify skill: maint. after app changes
- Not when: no create- pull yet for project (nothing to maintain)
- Cost: ~1.3k tok; md only
- Pull: fetch pin→project owning verify skill
- Usage: never pulled

### create-formal-verification-skill

- Source: cursor/plugins pstack@`b7b93c36` (MIT)
- Vetting: 2026-11-26 (pair) only with `statechart` (core); tool choice respects Mac toolchain
- Use when: 2nd formal-verification site; cheapest fitting verifier (TLA+ default)
- Not when: modelling 1 system directly (`statechart` wins)
- Cost: ~1.4k tok; verifier toolchain/generated skill
- Pull: fetch pin→project; prove generated skill by breaking property
- Usage: never pulled

### maintain-formal-verification-skill

- Source: cursor/plugins pstack@`b7b93c36` (MIT)
- Vetting: 2026-11-26 (pair) only with `statechart`; Mac toolchain constraint as create-
- Use when: formal model re-pin after system changes (1st pull: PYR-4.4 after SCHED-FIX)
- Not when: no formal skill in project yet (create- 1st)
- Cost: ~1.7k tok; verifier toolchain/model
- Pull: fetch pin→project owning model
- Usage: never pulled

### correct

- Source: cursor/plugins pstack@`b7b93c36` (MIT)
- Vetting: 2026-11-26: rule table in role card/repo `AGENTS.md`, not Cursor file; 1 commit/mistake class
- Use when: mistake class repeats; fix highest level (arch./types/lint/test, docs last), proven on past mistake
- Not when: single correction (registry+gates win)
- Cost: ~0.65k tok; md only
- Pull: fetch pin→project; apply rule-table placement
- Usage: never pulled

### show-me-your-work

- Source: cursor/plugins pstack@`b7b93c36` (MIT)
- Vetting: 2026-11-26: cross-vendor review dropped;`log.sh`+TSV vetted (append-only,CSV guard)
- Use when: unattended long run: decision-trail TSV+evidence pointers
- Not when: normal dispatch (handoff+measurement log win)
- Cost: ~1.65k tok+TSV template/`log.sh` (8.0 KB dir)
- Pull: fetch pin→project; drop `agent-transcripts/`+cross-model step
- Usage: never pulled

### modern-web-guidance

- Source: GoogleChrome/modern-web-guidance@`2b4aa13a` (Apache-2.0, CLI 1.0.2)
- Vetting: 2026-11-26: CLI `@1.0.2` only,no `@latest` (re-verify@pull);`DISABLE_TELEMETRY=1`;short frontmatter;web UI;MCP/chrome-ext unvetted;Step 4 disclosure=handoff/QA;no `npx skills`/plugin
- Use when: web UI API correctness, fallbacks, Baseline data
- Not when: taste/process (`hallmark`/`ui-ux-pro-max`), backend/infra
- Cost: ~2.7k+~1.7k/guide median tok; Node 22+, `npx`@pin
- Pull: copy/adapt SKILL.md only; guides in pinned CLI; legacy-scan read-only QA, findings via Reviewer test
- Usage: never pulled

### design-taste-frontend

- Source: Leonxlnx/taste-skill@`d1a2bb4` (MIT, v2.5.1)
- Vetting: 2026-11-26: web-UI;drop Stop hook/plugin/installers;short frontmatter;gate: explicit QA,≤3 rounds,waivers `.taste-skill/waivers.json`+reason;0-dep,documented hosts
- Use when: public landing/marketing page (Ben 2026-11-26)
- Not when: app screens/redesign/audit (`hallmark`); 1 builder/job
- Cost: ~7.3k tok; assets@pull (36.6 MB/1631 files); Node+Chrome, opt. ffmpeg
- Pull: fetch pin (SKILL.md+scripts+refs+assets); project system overrides
- Usage: never pulled

### hallmark

- Source: Nutlope/hallmark@`04977e1` (MIT, v2.0.0)
- Vetting: 2026-11-26: drop installers/hooks/plugin/`agents/`;short frontmatter;signals 8/9 off;0-dep,Wikimedia
- Use when: broad default: new pages/app screens/redesign/audit (Floor/Reflex/Finish gates)
- Not when: public landing/marketing (`design-taste-frontend` wins); 1 builder/job
- Cost: ~4.5k; 7.0MB/180 files@pull; render: puppeteer-core+Chrome else static
- Pull: fetch pin (SKILL.md+scripts+refs); slash verbs=brief instructions; project system overrides
- Usage: never pulled

### astryx

- Source: meta/astryx@`286b4a1` (MIT, CLI 0.7.17)
- Vetting: 2026-11-26: pin `@astryxdesign/*`;per-project,prefer pnpm,no global/`init --user`;`--ignore-scripts` till postinstall inspected;local MCP;fonts/project;no swizzle unless prop can't express need;re-eval 1.0. Trial `1735c22` green,unmerged,Ben stopped
- Use when: new React 19 UI component lib under taste/process
- Not when: React 18/Flutter; taste/process alone (`hallmark`/`ui-ux-pro-max`)
- Cost: pointer ~1.4k tok; CLI+packages; React 19+, Node ≥22.13
- Pull: install on task-demand only, never proactively; codemods clean-tree, diff reviewed
- Usage: never pulled

### ui-ux-pro-max

- Source: nextlevelbuilder/ui-ux-pro-max-skill@`a0d04109` (MIT, Basic/free only — Premium excluded)
- Vetting: 2026-11-26: upstream only (vendored overwrote `MASTER.md`,unsanitised slug;re-check `safe_slug`);stdlib;no `--persist`/`--force` w/o Ben;`${CLAUDE_PLUGIN_ROOT}`→`<skill-dir>`;drop `/plugin`+`npx`,`cli/`,`.claude-plugin/`,`design`/`brand`/`banner`,Premium,`__pycache__`
- Use when: searchable design data/process beyond builders
- Not when: building page (builders win), API correctness (`modern-web-guidance`); project system overrides
- Cost: ~4.5k tok; 3.4 MB/48 files
- Pull: lean copy@pin, upstream only, no whole repo; exclusions/replacement; re-check slug 1st
- Usage: never pulled

### antialgorithm

- Source: mankidev/antialgorithm@`8e00a8e` (MIT, v1.1.0)
- Vetting: 2026-12-17 PASS scoped: no network;local Python (seed/moves,SVG;numpy/Pillow/rsvg); design-system wins
- Use when: creative direction (UI/poster/naming) risks generic pick: name it, move off, project reason
- Not when: technical/farmer/academic UI; no random seed/hand-drawn SVG unless justified. Builders implement
- Cost: ~2.5k tok+visuals ~2k; scripts optional
- Pull: fetch SKILL.md (+visuals.md)@pin; rejected default+reason in brief; scripts if justified, `ANTIALGORITHM_HISTORY` local
- Usage: never pulled

### openui

- Source: thesysdev/openui@`10e7c709` (MIT, 2024-12-02, ~26k stars; framework OSS, Gateway/Cloud paid optional)
- Vetting: 2026-12-26 catalog-only (Ben;no install/scaffold);React/Vue/Svelte/Angular/SwiftUI/Compose renderers+channels;controlled render,registered components,Zod contracts;vendor claim ≤67% fewer tok vs JSON,unmeasured
- Use when: real agent UI/ticket-status-approval dashboard/generative-UI project; pilot 1 screen, measure tok/render errors/action control
- Not when: ordinary UI (catalog UI skills win); ag-ui=protocol candidate, not entry; generated UI/action ≠ authorization, server authz/gates remain
- Cost: runtime+renderer at pull; Gateway/Cloud spend needs approval
- Pull: vet@1st pull at pin in project; register components/actions, server authz; verdict→Usage
- Usage: never pulled

### mobile-android-ios-ops

- Source: Ben-supplied 2026-12-20, adapted in-repo (SKILL.md+audit+checklist), mirrored custom-skills; not core
- Vetting: DROP overridden Ben 09:55;smart-quotes fixed,MASVS/Six Sigma=measurement targets,dry-run/sample/SPKI tested
- Use when: mobile audit/store release/SPKI/staged rollout/perf; real task naming 1
- Not when: claiming MASVS L2 certification; gitleaks wins secret scan; project fastlane wins release lanes
- Cost: ~0.6k tok+script/checklist on demand
- Pull: vet@1st pull vs project; verdict→Usage
- Usage: never pulled

### deslop-please

- Source: deterministic-machines/deslop-please@`c5f5958` (MIT, ~2.1k stars)
- Vetting: 2027-01-02 update,catalog-only (Ben,no install): structural linter,deep modules/narrow interfaces;module-cycle/tangle/field-leak/shallow-module/time-in-test/repeated-work(Rust)/repeated-logic/wide-dir/long-file;Rust/TS/JS/Go/Python/Swift/Java/Kotlin/C++
- Use when: refactor/architecture/duplicated-logic review;deterministic evidence beyond ponytail/graphify/Reviewer
- Not when: style/format lint;gate before pilot false-positive measurement
- Cost: binary/cargo@pull+findings triage
- Pull: vet@1st-pull pin;no `curl|sh`/`--ignore`/`--update-allow`;allow hand-kept+reason;true/false positives→Usage pre-gate
- Usage: never pulled

### emilkowalski-skills

- Source: emilkowalski/skills@`82d613b` (MIT, ~20 skills, mature, ~67k stars)
- Vetting: 2026-12-20 catalog-only (Ben 21:05;pack §4.3): motion/UI taste;overlaps design,top `animate`/`review-animations`/`animation-performance`/`break-ui`/`mobile-native`
- Use when: UI animation build/review, frame-drop diagnosis, worst-case-data stress, mobile-native feel
- Not when: whole-pack install; general design (builders win); project design-system overrides
- Cost: 1 skill body/pull
- Pull: vet-on-1st-pull 1 named skill, copy/adapt@pin, no `npx skills`/plugin; verdict→Usage
- Usage: never pulled

### fast-anything

- Source: EL4CTEO/fast-anything@`54f0e8d` (MIT OR Apache-2.0, 2026-11-21, ~8k stars, V4 preview)
- Vetting: 2026-12-20 catalog-only (Ben,no install): profile→trial private copy→built-in/agent edits→verify (checks+output+noise)→apply/undo;V1 Rust-port never select;replay Python/Node only
- Use when: measured-hot path dominates+`benchmark-checklist` gate passes
- Not when: unmeasured/trend rewrite; I/O-bound; secrets/production data capture (pain 15); untrusted project (unsandboxed)
- Cost: CLI+Node ≥24.14@pull; trial/verify time
- Pull: vet@1st pull exact pin; no global `npm i -g`/plugin/MCP; agent step→Muse subagent; disposable data; speedup+verify→Usage
- Usage: never pulled

### mattpocock-skills

- Source: mattpocock/skills@`6634aff` (MIT, ~39 skills, mature)
- Vetting: 2026-12-20 catalog-only (Ben,pack §4.3): `grill-with-docs`/`grilling`,`diagnosing-bugs`,`improve-codebase-architecture`,`domain-modeling`,`prototype`,`research`
- Use when: discovery/domain model, hard-bug loop, arch. deepening, prototype
- Not when: pack/plugin/`npx skills`; `in-progress/`; core srs/tdd/review win overlap
- Cost: 1 skill body/pull
- Pull: vet@1st pull 1 named skill, copy/adapt@pin, map setup/cross-refs→harness; verdict→Usage
- Usage: never pulled

### anthropics-skills

- Source: anthropics/skills@`c82f95b` (no repo license; per-folder LICENSE, most Apache-2.0, docx/pdf/pptx/xlsx source-available; verify@pull)
- Vetting: 2026-12-20 catalog-only (Ben,pack §4.3): demo/education disclaimer upstream;`skill-creator`,`mcp-builder`,`webapp-testing`,`doc-coauthoring`,`frontend-design`
- Use when: skill authoring/eval, MCP build, webapp testing, doc co-authoring
- Not when: plugin marketplace install; document skills w/o license check; Claude-sandbox assumptions unverified
- Cost: 1 skill+scripts/deps@pull
- Pull: vet@1st pull 1 folder@pin incl. LICENSE+scripts, copy/adapt, test in project; verdict→Usage
- Usage: never pulled

### addyosmani-agent-skills

- Source: addyosmani/agent-skills@`6d9652e` (MIT, 26 skills, mature)
- Vetting: 2026-12-20 catalog-only (Ben,pack §4.3): `source-driven-development`,`doubt-driven-development`,`api-and-interface-design`,`deprecation-and-migration`,`observability-and-instrumentation`,`performance-optimization`,`security-and-hardening`,`browser-testing-with-devtools`
- Use when: lifecycle slice: checklist beyond harness gates
- Not when: pack/plugin/`npx skills`; lifecycle commands/personas dup workflow; core wins overlap; copy needed `references/`
- Cost: 1 skill+refs@pull
- Pull: vet@1st pull 1 named skill+refs, copy/adapt@pin; verdict→Usage
- Usage: never pulled

### flutter-agent-plugins

- Source: flutter/agent-plugins@`4525385` (BSD-3-Clause, official; ~25-31 skills+rules+Dart/Flutter MCP: analyzer/runtime/hot reload/inspector/driver)
- Vetting: 2026-12-22 catalog-only (Ben,pack §4.3,no install);`flutter-fix-layout-issues`,`flutter-add-widget-test`,`flutter-add-integration-test`,`flutter-build-responsive-layout`,`dart-fix-runtime-errors`
- Use when: Flutter layout overflow/test/responsive/runtime; fuel mobile only when Ben assigns
- Not when: whole plugin; standing rules (context+design-system conflict); MCP w/o running-app-access vet; `mobile-android-ios-ops` wins audit/release, project system wins
- Cost: 1 skill body/pull
- Pull: vet@1st pull 1 named skill, copy/adapt@pin; no plugin/`npx` bulk; verdict→Usage
- Usage: never pulled

### android-skills

- Source: android/skills@`8e780ad` (Apache-2.0, official; ~30 skills: LLM-weak spots)
- Vetting: 2026-12-22 catalog-only (Ben,pack §4.3,no install);`r8-analyzer`,edge-to-edge,AGP upgrade,Play publishing,testing
- Use when: Android native build/R8/edge-to-edge/Play; fuel Android only when Ben assigns
- Not when: basic Compose (deprioritized upstream); whole-pack install
- Cost: 1 skill body/pull
- Pull: vet@1st pull 1 named skill, copy/adapt@pin; no plugin/`npx` bulk; verdict→Usage
- Usage: never pulled

### expo-skills

- Source: expo/skills@`759923e` (MIT, official; framework+EAS skills)
- Vetting: 2026-12-22 catalog-only (Ben,pack §4.3,no install)
- Use when: Expo/RN project only;`expo-router`,`expo-animation`,`expo-native-ui`,`expo-data-fetching`,`expo-upgrade`
- Not when: non-Expo; EAS paid skills w/o explicit spending approval; bulk install
- Cost: 1 skill body/pull
- Pull: vet@1st pull 1 named skill, copy/adapt@pin; no plugin/`npx` bulk; verdict→Usage
- Usage: never pulled

### humanizer

- Source: blader/humanizer@`4440bf2` (MIT; full pin+adaptation `docs/references/humanizer-thesis.md`)
- Vetting: 2027-01-02 catalog-only (Ben,no install); English-prose, 26 patterns (Wikipedia Signs of AI writing); may add facts (README)
- Use when: Vietnamese thesis/academic copyedit AFTER facts/citations correct; checklist only, per ref
- Not when: drafting/fact-fixing; evading AI detection/obscuring provenance (never); numbers/terms/citations/certainty unchanged
- Cost: SKILL.md 21.7KB@pull; md only
- Pull: vet@1st pull, copy/adapt@pin per ref; strict no-added-facts, diff-audit edits; verdict→Usage
- Usage: never pulled

### rea

- Source: morluto/rea@`ec47190` (MIT REA-authored; third-party/commercial/provider)
- Vetting: 2027-01-02 catalog-only (Ben,no install/setup/npx); MCP stdio/CLI;native/JS-Electron/web/.NET/Android/firmware/runtime
- Use when: lawful authorized RE,target+question+stop; gates `docs/tasks/catalog-rea.md`
- Not when: unauthorized/DRM/license/auth bypass;source/docs/logs suffice;prod/credentials/user data
- Cost: Node+providers@pull; setup writes MCP+skill (approval)
- Pull: vet-on-1st-pull exact pin (not `@latest`): authorization,sandbox,licenses,Frida/memory bounds,supply-chain,harmless pilot; evidence→Usage
- Usage: never pulled

## Candidate notes

Not entries till source+trigger (§4.3); vet@1st pull.

### rust-anything (candidate)

- Source: branch `skills/rust-anything`@`8cb5e51`; upstream `43c0a4c4` v5.3.0 MIT, 14 md, CLI from source, npm skew
- Status: Ben-held ("chưa khoan"); upstream 24d@pin; nothing vendored
- First pull: measured-hot port only (hot 5% verified), `benchmark-checklist` gate; vet+adapt then

### agent-desktop / app-store-compliance / last30days (candidates)

- Source: none (no pin/license); not entries till source+trigger
- First pull: real task names 1 (desktop/store/need); vet then; no pilot

### RPI (candidate)

- Source: HumanLayer RPI (research→design→implement); no pin/license
- Use when: real task pulls it; vet then

### cloudflare-platform (candidate)

- Source: cloudflare/skills (13), unvetted, no pin; per-skill (§4.3); vet scripts 1st (Waxell 11)
- First pull: Cloudflare task, 1 named skill; pin+vet then

### muse4ai (candidate)

- Source: andrew-babo/muse4ai MIT Electron v2.1.0-beta.2 (2026-12-12, no pin); ref only (Ben), not skill, unvetted; no install/adopt/clone
- Not adopted: no macOS; conflicts ADR-0009. Risks: beta, unsigned, ToS on user, sessions+keys on disk (pain 15)
- First pull: multi-account+external assignment/macOS build+real task; vet then

## Parked

### agentic-tools (parked)

- Source: meta-quest/agentic-tools,13,Apache-2.0,Quest/Horizon metavr+MCP;unvetted,no pin
- Trigger: Quest/Horizon project; no vetting till then; needs Dev Mode

## Source index — rejected / retired

pstack=cursor/plugins@`b7b93c36`, superpowers=obra/superpowers@`22f0b46`; re-proposal answers reason 1st.

- pstack rejected: poteto-mode whole (Cursor machinery, dup harness; mine playbooks); tdd (dups `tdd-test-writing`, narrower); architect (dups `adr-writing`, far less complete); no-comments (Cursor-only agent type; ponytail+`correct` cover); swarm (dups Muse dispatch; Cursor unmapped); arena (multi-model vs ADR-0009); principle-* 23 as files (aphorisms; mine 1-liners if gap); sharpen folded into `reframe` 2026-11-26, dir removed
- Lauren Tan 12 prompts — Ben 2026-12-19, secondary unverified: ref; 8/12 covered; LAUREN-AC
- superpowers rejected: test-driven-development (dups `tdd-test-writing`, narrower); verification-before-completion (dups harness verification); diagnosing-superpowers (Superpowers-specific, no port); executing-plans (inline vs ADR-0009); subagent-driven-development (dups `muse_mac_work`+workflow); dispatching-parallel-agents (dups `muse_mac_work`); requesting-code-review (dups `code-review-checklist`); finishing-a-development-branch (menu-and-wait vs merge authority); using-superpowers (no SessionStart bootstrap)
- codex-security@`256cddf5`: declined Ben 2026-11-26, paid key+code external; §4.3 precedent
- opencode_mac_dispatch — self-written, retired 2026-11-24: replaced: `muse_mac_work` (ADR-0009)
- Exact — Expo, no pin: not framework (app rewrite); pattern only PYR-4.2
- RTK/Caveman/Headroom — no pin: no action; 3.7% measured vs 60–90% promised (D3)
- socratic-tutor — janestreet, no pin: dropped, no role; personal VM decision

## Source index — core, harness, removed

No vetting row deleted by omission; removed: no entry.

- statechart — KEEP core; proven PYR-4.4 (7/12 rules failed); ADR-0011 gates use
- srs-writing/adr-writing/code-review-checklist/tdd-test-writing — self-written: KEEP core, Steps 1/3/7/6
- vn-law-check — self-written 2026-12-10: KEEP core; re-argue if unused after 20 tasks
- muse_mac_work — self-written (ADR-0009): KEEP, 7th core; dispatch harness, not banked
- ponytail — DietrichGebert/ponytail@`ebd8654c`: harness rule via brief, no plugin
- graphify — safishamsi/graphify: harness CLI-only, full path
- pstack REMOVE: how (exploration=default dispatch); why (answer-from-record=harness); reflect (dups memory+handover); reframe+sharpen (core+`brainstorming`); technical-writing (English-docs; deliverables Vietnamese); unslop (English-prose; no failure traces to absence)

## Source index — references

References (§3); conclusions here

- grok-bot—inverted pyramid: deterministic 1st, prose thinnest; correction=check. pstack—adoption (§3.4): checkable, no harness dup/vendor machinery. factory-workstreams—A/B/D gates, C experiment, E candidate. horthy-slop—review bottleneck, measure rounds. lloyd-factory—measured infra; roles/skills/gates/decisions in repo. schmid-seven-needs—§4.3: select/run/read/record. pocock-fundamentals—fundamentals; design degradation bottlenecks. yan-cognition—throughput self-reported, unmeasured. code-mode—token-saving vendor claim, unadopted/unmeasured. jev—suspended: free off, paid TypeSafe approval; typed decisions only. other-videos—context, not evidence. project-initiation-2026—Step 0+ADR-0012; bottleneck spec/review
- freehand—microsoft/FreeHand (MIT alpha): minimal-harness contrast (~200-word prompt, 1 bash tool); ref only, no pull/install: no sandbox, dups Muse
- spec-kit—GitHub Spec Kit: ref only, no catalog/install; clarify/checklist/converge→BA/Architect/QA; harness wins
- swift-ios-skills—dpearson2699/swift-ios-skills@`0f7263c`, license unclear (NOASSERTION): ref only, verify pre-pull
- qa-skills mobile-testing—petrkindlmann/qa-skills@`5087a34` MIT, mobile/testing-core overlap; ref only (Appium/Detox/Maestro/Patrol)
- testland qa-mobile—testland/qa@`cfa6817` MIT, mobile/testing-core overlap; ref only (Maestro/a11y/device matrix)
- mobile-development—`docs/references/mobile-development.md`; ref only, no install
- blood—`docs/references/blood.md`; ref only, no install/pull
- firmware-iiot: mandatory-on-trigger non-core skill+gate; exempt pull-vet/delete; approvals govern
- vibe-coding-rust-slop—trend adoption=failure gates prevent; only measured
