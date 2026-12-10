# Plan — Complete the inverted pyramid for ai-coworkers

- Date: 2026-11-26
- Status: plan — Phase 1 complete 2026-11-26; Phase 2 authorized for smart-irrigation 2026-11-29 (Ben) and PYR-2.2-smart-irrigation DONE + merged (smart-irrigation `main` `3e9f957`: GitHub Actions green run #1 + red negative-demo run #2 verified, median wall time 12s). PYR-2.3 (fuel GitLab CI) and PYR-2.4 (techdailyvn-render CI) still pending; Phases 3–6 not started. Phase 3 complete 2026-12-10 on the fuel-free path (render + aeroponics). Phase 4 reframed 2026-12-10 (Ben decision): fuel rows superseded, aeroponics replaces fuel as the Layer 3 pilot — see the Phase 4 note.
- Owner: Orchestrator (Muse)
- Source of the idea: Lauren Tan's inverted pyramid — Lightcone podcast "The Rise Of AI Coworkers" (15/11/2026, Y Combinator) and the TechArk reel summary (25/11/2026); see [docs/references/grok-bot.md](grok-bot.md). User decision 2026-11-26: complete the pyramid for ai-coworkers, plan first, then one layer at a time.

## 0. Summary

The pyramid is already the repo's stated principle ([docs/principles.md](principles.md) §1, "Inverted pyramid — Poteto, 5 layers"), but only one of its layers is actually built. This plan makes the pyramid real: measurable done-criteria per layer, a current-state assessment grounded in the repos as they are today, a phased execution sequence, bounded tasks, and the decisions the user must make. No layer is implemented by this plan — it is the plan only.

## 1. Vision and scope

**Vision.** An agent's mistake is caught by the lowest layer that can catch it — architecture, then static analysis, then runtime verification, then prose, then a human. The human at the tip reviews verification artefacts (tests, video/screenshots, state charts), not lines of diff. When a mistake repeats, the fix goes down a layer (a check or an API change), never up into a longer prompt.

**Scope.** The pyramid applies twice:

1. **To the system itself (ai-coworkers repo):** its own CI, its own checks, its own trust ladder.
2. **To the projects it builds (pilot: aeroponics-project):** the project's architecture guardrails, CI, feature maps, drivers, and review load.

A second project (techdailyvn-render) follows in Phase 2/4; aeroponics-project is the Layer 3 pilot (Phase 4) and a candidate for Phase 6. New projects entering the system get the pyramid from day one via the starter kit (Phase 6).

**What "complete" means.** All five layer criteria in §3 are met on the aeroponics pilot, the mechanisms are templated for new projects (§6), and Layer 5 measurement is running with at least one scope promoted to L3 — or a recorded assessment that no scope qualifies yet, with reasons. Layer 5 is asymptotic: it shrinks by measurement, never by declaration.

## 2. The layer model — one model, two tellings

The repo already has a five-layer model ([docs/principles.md](principles.md) §1). The reel tells it in four layers. This plan uses the repo's five layers as canonical and maps the reel onto them. There is no separate four-layer pyramid to build.

| Repo layer (canonical) | Reel layer | What it catches | Property |
|---|---|---|---|
| 1 — Codebase / API design / architecture | 1 — Codebase | Mistakes that cannot be written (API shape, feature boundaries) | Widest, deterministic |
| 2 — Lint / type system / compiler / tests | 2 — Static analysis | Mistakes a check can catch (lint, types, tests, coverage, security scan) | Deterministic, runnable in CI |
| 3 — Runtime + formal verification | (part of the reel's self-verification) | Mistakes only running the real app shows (flows, states, devices) | Runs the real app like a user |
| 4 — Prose rules / skills / AGENTS.md | 3 — Prose (rules, skills, AGENTS.md) | Guidance only — what a check cannot yet express | Thin, not enforceable |
| 5 — Human | 4 — Human review (smallest layer) | Judgment, product decisions, approvals | Most expensive, at the tip |

Two consequences of this mapping:

- The reel's "agent runs the app like a real user and sends back video" is repo Layer 3, not Layer 2. It is a first-class layer, not a QA nicety.
- The reel's "push every recurring fix down" is already the repo's correction→rule process ([docs/principles.md](principles.md) §2): on the 2nd occurrence of a mistake, change the API so the mistake is hard to express, or add a check — a note in a guidance file is not enforcement.

## 3. Target state per layer — measurable done-criteria

Each criterion is measured the way stated, in the file stated. A layer is done when all its criteria hold.

### Layer 1 — Codebase / architecture

| # | Done-criterion | Measured by |
|---|---|---|
| 1.1 | Feature boundaries are enforced by a machine on the render + aeroponics pilots: a dependency-graph checker + import bans fail CI on a cross-feature import (render R1–R4, aeroponics R1–R7). A seeded violation is blocked (negative demo). | CI log + the seeded-violation demo, recorded in the task file |
| 1.2 | At least 2 named architecture boundaries are enforced per pilot (render R1–R4 and aeroponics R1–R7). Each is named in that pilot `docs/architecture.md`. | The checker config + CI |
| 1.3 | Zero architecture rules in either pilot `docs/architecture.md` are enforced by prose alone without a recorded reason. Every rule either has a checker or is explicitly marked prose-only with a reason. | Doc audit against the checker config |

### Layer 2 — Lint / type / compiler / tests (hosted CI)

| # | Done-criterion | Measured by |
|---|---|---|
| 2.1 | Hosted CI runs on every push and PR for ai-coworkers and techdailyvn-render, running the checks in [docs/gates/ci.md](gates/ci.md): build, lint, type-check, test, coverage, security scan. | CI runs on the hosting platform |
| 2.2 | Branch protection requires green CI for merge. CI fails → no merge, no review pass (per [docs/gates/ci.md](gates/ci.md)). A seeded failing commit is blocked (negative demo per repo). | Branch rules + the negative demo |
| 2.3 | The instruction-budget check (`scripts/check-instruction-budget.mjs`, cap 2500 on scope C) runs in ai-coworkers CI, not only by hand. | CI log |
| 2.4 | First-try green rate ≥90% over a 20-PR window per repo. Below that, flakiness is investigated, not tolerated. | CI history |
| 2.5 | Median CI wall time is recorded per repo (baseline for later cost decisions). | CI history |

### Layer 3 — Runtime verification

| # | Done-criterion | Measured by |
|---|---|---|
| 3.1 | Feature maps cover ≥80% of user-facing features on aeroponics (features in the map / features in the app, counted from the map). | `docs/feature-map.md` in the aeroponics repo |
| 3.2 | A reusable driver/CLI exists for the top 10 aeroponics features (one command per feature; the agent does not invent a new way to run it each time). | The driver script + feature map |
| 3.3 | 100% of UI tasks in a 10-task window carry a screenshot artefact of the real app running (not just a test log). | `docs/status.md` + `docs/cost-log.md` artefact-completeness count |
| 3.4 | The statechart skill is used on ≥1 multi-state aeroponics feature (model + check + diagram as QA artefact). Formal methods stay opt-in per ADR-0007 — no task may demand them. | The QA report for that task |

### Layer 4 — Prose

| # | Done-criterion | Measured by |
|---|---|---|
| 4.1 | Every pstack skill vetted "Use (with conditions)" is either copied into `docs/skills/` + mirrored, or explicitly deferred with a recorded reason. | [docs/skills/index.md](skills/index.md) vetting log |
| 4.2 | The fuel comment-language conflict is decided by the user and applied (see §8, D5). | fuel `.agent/AGENTS.md` §1 |
| 4.3 | Zero known stale cross-references in ai-coworkers docs (checked by a doc-audit task; the known stale item — [docs/gates/verification.md](gates/verification.md) calling statechart "not vetted in detail, not mandatory" — was fixed by PYR-1.3 on 2026-11-26, see the audit list in [ADR-0011](../decisions/ADR-0011-statechart-opt-in-path.md)). | The audit task's list |
| 4.4 | Instruction budget scope C ≤2500 tokens for every role after each prose change, enforced by CI (after Phase 2). Scope D has a decided cap or a recorded trigger (see §8, D6). | CI log + [docs/tooling.md](tooling.md) |

### Layer 5 — Human (trust ladder)

| # | Done-criterion | Measured by |
|---|---|---|
| 5.1 | ≥1 scope promoted to L3 under [docs/trust-ladder.md](trust-ladder.md) (40 merged L2 PRs in scope, CI green first try, 100% artefacts, 0 reverts in 7 days, 0 escaped defects in 14 days, coverage ≥70%), with the 60-day 1-in-5 sample review running. | `docs/status.md` + `docs/cost-log.md` per-scope counters |
| 5.2 | First-pass acceptance rate, fix rounds, and escaped-defect rate are reported monthly from the cost log (currently most token fields are "n/a" — see §4). | `docs/cost-log.md` monthly summary |
| 5.3 | Verification token share is measured and reported monthly (Tan reports ~70% for her team — that is a report, not a rule for this repo; see [docs/gates/verification.md](gates/verification.md)). No fixed share is set until the measurement exists. | `docs/cost-log.md` |
| 5.4 | Human approvals #1 (spec freeze), #2 (plan), #3 (release) remain — they are decisions, not line review. No approval step is removed by this plan. | [docs/workflow.md](workflow.md) |

## 4. Current state per layer — what is actually true today

Verified against the repos on 2026-11-26 (ai-coworkers HEAD `bba4d88`; fuel-mobile-app HEAD `2dd1685`). Do not take the summary in the task brief as evidence; the evidence is below.

### Layer 1 — not systematic

- Conventions exist only as prose: fuel `.agent/AGENTS.md` §2 (feature-based Clean Architecture, `lib/features/<feature>/{data,domain,presentation}`) and §3 (Riverpod v2, `Either<Failure, T>` error handling). Nothing enforces them.
- `analysis_options.yaml` in fuel includes only `package:flutter_lints/flutter.yaml` — no custom rules, no `custom_lint`, no import bans. Verified by read.
- A graphify graph exists for fuel-mobile-app ([docs/tooling.md](tooling.md), verified 2026-11-24), but no enforcement is derived from it — the graph is read before broad work, never checked in CI.
- Gap: every architecture rule is currently prose-only (criterion 1.3 fails everywhere).

### Layer 2 — half done; the hosted half is missing

- Local gates exist: techdailyvn-render has a pre-push hook running `npm run verify` (pilot-task-2); fuel runs `flutter analyze` + `flutter test` (109 `*_test.dart` files) by hand on the Mac; the instruction-budget script runs by hand.
- **No hosted CI anywhere.** Verified: ai-coworkers has no `.github/` directory at all; fuel-mobile-app has no `.github/workflows/` and no `.gitlab-ci.yml` (its remote is GitLab, `ssh://git@gitlab.mitelai.com:8222/fuelmet/fuel-mobile-app.git`).
- Consequence: [docs/gates/ci.md](gates/ci.md) ("CI fails → no merge") is currently unenforceable; the Reviewer card's input "CI results" does not exist; the QA card's rule "Tests must run in CI. A test that only runs on one person's machine is not done." is currently violated by every task; the trust ladder's L3 criteria ("CI green on the first try") cannot be counted.
- **ADR-0003 was decided but not followed in order.** ADR-0003 ("CI first", 2026-11-22) set the build order: Step 1 CI gate → Step 2 roles → Step 3 skills → Step 4 measure. In practice Steps 2–4 were built first and CI stayed manual/local. This plan treats Phase 2 as paying that debt, not as a new idea.

### Layer 3 — specified, followed ad hoc

- The rule exists ([docs/gates/verification.md](gates/verification.md)): no artefact = no pass; UI tasks need screenshot/video, not just a test log. It is followed ad hoc: fuel live phone QA (TC-01–TC-04, scrcpy on physical phone "mr.ben", 2026-11-25) produced real artefacts, but there is no feature map in any project repo (the template in [docs/feature-map.md](feature-map.md) is unfilled) and no reusable driver/CLI — each verification invents its own adb/scrcpy commands.
- Formal verification: ADR-0007 (2026-11-24) dropped TLA+/Lean from the roadmap, kept experimental only. Since then the pstack statechart skill (TLA+ harness) was vetted and adopted 2026-11-26 (commit `bba4d88`, toolchain on the Mac, test run byte-identical to shipped outputs). Tension: the adoption reintroduces a TLA+ tool the ADR dropped. This plan keeps ADR-0007 standing — statechart is available and opt-in, no task may demand it — and records the tension as decision D4 (§8). [docs/gates/verification.md](gates/verification.md) called the statechart skill "not vetted in detail, not mandatory" until PYR-1.3 fixed it on 2026-11-26 (see [ADR-0011](../decisions/ADR-0011-statechart-opt-in-path.md)).

### Layer 4 — the most complete, with known gaps

- In use: 7 skills (srs-writing, adr-writing, code-review-checklist, tdd-test-writing, security-audit, ui-ux-pro-max, statechart), 4 role cards, workflow, templates, vetting log, instruction budget (scope C measured 2099–2172, cap 2500, PASS).
- Gaps: 15 pstack skills vetted "Use (with conditions)" are not yet copied (interrogate, technical-writing, why, how, blast-radius, benchmark-checklist, create/maintain-verification-skill, create/maintain-formal-verification-skill, unslop, reflect, correct, sharpen, reframe, show-me-your-work); the fuel comment-language conflict is undecided (`.agent/AGENTS.md` §1: `rules.md` English vs `instructions.md` + `MASTER.md` Vietnamese; 1,214 Vietnamese `//` comment lines in `lib/`); instruction budget scope D is uncapped (real BA load ~3748 tokens); the 5-layer vs 4-layer telling was unreconciled until this plan (§2).

### Layer 5 — specified, not yet measurable

- The trust ladder ([docs/trust-ladder.md](trust-ladder.md)) is fully specified, including the L3 threshold decided 2026-11-24 (40 merged L2 PRs in one scope) and demotion rules. No scope has started counting: counting requires CI-green-first-try, and there is no CI.
- The orchestrator independently verifies 100% of tasks; the user decides many points (including every skill adoption in this week's batch). That is correct for now — the sample is small (9 pilot tasks + fuel F1/UX/QA) and the measurement the ladder needs does not exist yet.
- `docs/cost-log.md` records fix rounds, gate passes, and reverts, but token fields are "n/a (not reported by subagent)" in most rows, and the monthly summary is empty. Verification token share is unmeasured.

## 5. Phased execution

Order rationale: finish the cheapest layer first (prose gaps), then pay the ADR-0003 debt (hosted CI — the critical path, because Layers 1, 3 and 5 all depend on it), then enforce architecture, then systematise runtime verification, then operate the trust ladder, then template it for new projects. Phase 1 is independent and can start immediately; Phases 3–5 depend on Phase 2; Phase 4's feature maps can start in parallel with Phase 2.

| Phase | What | Why this order |
|---|---|---|
| 0 | This plan + user approval | Workflow step 4: plan approval is mandatory before coding |
| 1 | Finish Layer 4 gaps | Cheapest; closes the layer the system already leads with; unblocks nothing else but costs little |
| 2 | Layer 2 — hosted CI | ADR-0003's unpaid debt; Layers 1, 3, 5 are unenforceable without it |
| 3 | Layer 1 — codebase guardrails on the render + aeroponics pilots (fuel-free) | Needs CI to enforce (Phase 2); the checker is the first machine-enforced architecture |
| 4 | Layer 3 — runtime verification, systematic | Feature maps + drivers + artefact enforcement; partly parallel with Phase 2 |
| 5 | Layer 5 — trust ladder, operational | Needs CI history (Phase 2) + artefact measurement (Phase 4); mostly measurement, not construction |
| 6 | Templating for new projects | Only after the pilot proves the stack; then a new project enters with all 5 layers on day one |

## 6. Task breakdown

Tasks are listed here only — they are NOT written into the task queue yet. Each follows [templates/task.md](../templates/task.md): bounded, one branch per task, Red-Before-Green, DO NOT TOUCH, budget, role, trust-ladder level. Acceptance criteria are the test for "done"; a task is not done until `docs/status.md` is updated.

### Phase 1 — Finish Layer 4 gaps

| ID | Task | Role | Acceptance criteria | Depends on |
|---|---|---|---|---|
| PYR-1.1 | Adopt the remaining vetted pstack markdown-only skills (interrogate, technical-writing, why, how, blast-radius, benchmark-checklist, unslop, reflect, correct, sharpen (folded into reframe 2026-11-26), reframe, show-me-your-work, create/maintain-verification-skill, create/maintain-formal-verification-skill) — copy/adapt each per its vetting-log conditions, frontmatter, mirrors byte-identical, log rows to "adopted". | Coder (Muse subagent; follows the 2026-11-26 adoption pattern) | Each skill in `docs/skills/<name>/` + mirror; instruction budget still PASS after each copy (`scripts/check-instruction-budget.mjs --cap 2500`); log updated | — |
| PYR-1.2 | Resolve the fuel comment-language conflict. | BA + Architect (decision) → Coder (apply) | User decision recorded; fuel `.agent/AGENTS.md` §1 updated and source files reconciled in the same commit | D5 (§8) |
| PYR-1.3 | Fix stale prose cross-references: [docs/gates/verification.md](gates/verification.md) statechart note ("not vetted in detail, not mandatory"); record the ADR-0007 vs statechart-adoption tension (D4) as a note or ADR. | Architect | Zero items left on the audit list produced by this task; ADR-0007 standing confirmed or superseded in writing | D4 (§8) |
| PYR-1.4 | Instruction-budget re-measure after PYR-1.1–1.3 (scope C per role; scope D real load). Decide scope D: cap it or keep the trigger. | QA / Architect | Table in [docs/tooling.md](tooling.md) updated; scope D decision recorded | D6 (§8) |

### Phase 2 — Layer 2, hosted CI (the critical path)

| ID | Task | Role | Acceptance criteria | Depends on |
|---|---|---|---|---|
| PYR-2.1 | Decide CI hosts and runners: GitHub Actions for ai-coworkers; GitLab CI for fuel — confirm runner availability on gitlab.mitelai.com (shared runners vs a Mac-hosted runner). Record as decision memo / ADR. | Architect (+ user) | Decision recorded with host, runner, and cost/plan notes | D1 (§8) |
| PYR-2.2 | Hosted CI for ai-coworkers: on every push + PR — markdown lint (if any), instruction-budget check, secret scan. Branch protection requires green CI. | Coder | CI runs on a push; a seeded failing commit is blocked (negative demo); budget check runs in CI, not by hand | PYR-2.1 |
| PYR-2.3 | Hosted CI for fuel-mobile-app (GitLab): `flutter analyze`, `flutter test`, build, coverage threshold (set by the Architect per [docs/gates/ci.md](gates/ci.md)), secret scan. | Coder | Pipeline green on `main`; a seeded breaking test is blocked (negative demo); coverage threshold recorded in fuel `docs/architecture.md` | PYR-2.1 |
| PYR-2.4 | Hosted CI for techdailyvn-render: `npm run verify` (the existing local gate) + secret scan, on every push + PR. | Coder | CI runs on a push; a seeded failing verify is blocked (negative demo) | PYR-2.1 |
| PYR-2.5 | Wire the correction→rule loop into CI: a new lint rule produced by the loop lands in CI in the same task that creates it, never as a note. First example from the next repeat. | Reviewer / Architect | Process recorded in [docs/workflow.md](workflow.md) or the Reviewer card; first rule landed in CI with its task | PYR-2.2/2.3 |

### Phase 3 — Layer 1, codebase guardrails (render + aeroponics, fuel-free)

| ID | Task | Role | Acceptance criteria | Depends on |
|---|---|---|---|---|
| PYR-3.1 | Dependency-graph checker for fuel: enforce feature-folder boundaries (no cross-feature imports except through `core`/domain interfaces); runs in CI; allowlist recorded in the checker config. | Architect (design) → Coder (implement) | Checker in CI; a seeded cross-feature import fails CI (negative demo); the 2 named boundaries of criterion 1.2 are enforced | PYR-2.3 |
| PYR-3.2 | Freeze fuel architecture as enforced rules: write the boundaries + import bans into fuel `docs/architecture.md` (create it if missing), with the checker as the enforcement. | Architect | Architecture doc lists each boundary + its checker; prose-only rules are marked with a reason (criterion 1.3) | PYR-3.1 |
| PYR-3.3 | First custom checkers from the correction→rule backlog: take the 2–3 most repeated mistake classes from `docs/cost-log.md` / `docs/status.md` and turn each into a check (lint rule, architecture constraint, or test). If no class has repeated yet, record "backlog empty" and let checker #1 come from the next repeat. | Coder + Reviewer | Each checker in CI, fails on a seeded violation (negative demo); the rule + its originating mistake recorded in the cost log | PYR-2.3 |
| PYR-3.4 | Guardrail template for new projects (checker skeleton + boundary checklist), in ai-coworkers docs — feeds Phase 6. | Architect | Template file exists; the fuel checker is cited as the worked example | PYR-3.1 |

### Phase 4 — Layer 3, runtime verification, systematic

> **Reframe 2026-12-10 (Ben decision):** Phase 4 reframed from fuel to aeroponics/render — fuel is a company project and off-limits. The original fuel rows for PYR-4.1, PYR-4.2, and PYR-4.4 (see git history) are superseded by the aeroponics rows below; PYR-4.3 and PYR-4.5 are unchanged. Phase 3 was completed on the same fuel-free path (render + aeroponics).

| ID | Task | Role | Acceptance criteria | Depends on |
|---|---|---|---|---|
| PYR-4.1 | Feature maps for aeroponics: top user-facing features in the vocabulary the user uses, with entry points, steps, end states ([docs/feature-map.md](feature-map.md) template). Top features (aeroponics repo survey 2026-12-10): (1) Login — entry /login, submit credentials, end state logged in to /dashboard or error shown. (2) Irrigation dashboard — entry /dashboard (tab Tưới), live node/group state via WebSocket, end state live states visible, stale flagged. (3) Scheduled irrigation — entry /dashboard schedule-bundle section, edit control slots then PUT schedule-bundle, end state bundle applied and schedule convergence confirmed. (4) Manual pump override — entry PumpControl on /dashboard, pick node/group then command ON/OFF, end state pump RUNNING/OFF confirmed by flow evidence. (5) Fault reset — entry node fault card, acknowledge then POST fault-reset, end state latch cleared and node back to normal. (6) Season — entry SeasonPanel, create/end season, end state active season set or ended. (7) Treatment recipe — entry TreatmentPanel, create/version/publish treatment, end state published version assigned. (8) Node-to-group/slot assignment — entry AssignGroupModal / slot section, assign node, end state node assigned to group/slot. (9) Water monitoring — entry /dashboard/nuoc (tab Nước), pH/EC/TDS/ORP plus per-node flow and calibration, end state readings and flow totals visible. (10) Alerts — entry AlertBanner, alert delivered and acknowledged. | BA | Map in the aeroponics repo; coverage counted (criterion 3.1, ≥80%; denominator = all user-facing features in the app, mapped / all; the 10 named features are the required core and must all be mapped) | — (parallel with Phase 2) |
| PYR-4.2 | Reusable driver/CLI for the aeroponics top features (from PYR-4.1). One command per feature. Driver surface (grounded in the aeroponics repo — no phone app exists, so no adb/scrcpy): backend REST API (NestJS, /api/* — node, group, season, treatment, control-slot schedule-bundle, pump-command override) plus WebSocket (/ws) for live state, and Playwright against the Next.js UI (the repo already has playwright.config.ts) for UI flows; MQTT topics (aeroponics/v1/node/{id}/command, ack, telemetry, flow, fault) observed through the backend, never by talking to the gateway directly — no vm06 access. The Exact pattern note from the fuel row is dropped: it concerned cross-platform native apps and does not apply to an API plus web-UI driver. | Coder | Each driver command runs the feature and captures API state plus screenshot; commands listed in the feature map | PYR-4.1 |
| PYR-4.3 | Artefact enforcement, measured: QA report template requires artefact links; Reviewer rejects without an artefact (already the rule — now counted: artefact-completeness % per 10-task window in `docs/status.md`); decide artefact storage for videos (D7). Note (2026-12-10): this row cannot complete until real use starts — it needs 10 real tasks to measure, the same standing limitation as the trust ladder. | QA + Reviewer | Completeness counted for the next 10 tasks; storage decision recorded | D7 (§8) |
| PYR-4.4 | Statechart on one multi-state aeroponics feature (opt-in, ADR-0007 + ADR-0011): model + TLC check + diagram as QA artefact, using the adopted statechart skill. Candidate (not a commitment): node pump control — the six-macro-state FSM in aeroponics-project docs/STATE_MACHINE_MATRIX.md (BOOT_OFF, SCHEDULE_SPRAY, SCHEDULE_COOLDOWN, OVERRIDE_RUN, OVERRIDE_HOLD_OFF, FAULT_LATCH) plus the evidence pipeline (dispatch, RF ACK, gate feedback, current, flow). Eligibility per ADR-0011: criterion 1 (concurrent writers on shared state — the ESP32 gateway virtual FSM/lease/fault latch and the NestJS backend commands, fault-reset, and schedule all write node/group state) and criterion 2 (multi-device sync — gateway, backend, and ATmega8 node must agree on pump state via MQTT). No trial-report deadline is set here; it is set when PYR-4.4 is scheduled, per D4/ADR-0011. | QA + Architect | Model checked (exit 0), diagram attached to the QA report | PYR-1.1 (skill in place) |
| PYR-4.5 | Feature map + driver for techdailyvn-render (Playwright/CDP render verification). | Coder | Map + driver commands in the render repo; one feature verified end-to-end by the driver | — |

### Phase 5 — Layer 5, trust ladder, operational

| ID | Task | Role | Acceptance criteria | Depends on |
|---|---|---|---|---|
| PYR-5.1 | Measurement instrumentation: cost log records actual tokens (currently "n/a" in most rows), fix rounds, first-pass acceptance, and verification token share; `docs/status.md` gains per-scope L2 counters. | Orchestrator / Architect | Next 10 tasks have complete cost rows; counters exist and are updated per task | — |
| PYR-5.2 | L3 candidacy assessment: pick the first scope (e.g. docs/tests-only changes), start counting clean L2 PRs toward the 40 threshold; record the baseline (0 counted so far — counting could not start without CI). | Reviewer | Baseline + scope recorded in `docs/status.md`; counting rule written down | PYR-2.2 |
| PYR-5.3 | Verification-sampling rules: define when the orchestrator may sample-verify instead of verifying 100% (which task types, which evidence threshold), and the 1-in-5 sample review for L3 (already in [docs/trust-ladder.md](trust-ladder.md)). Needs user approval — sampling is a reduction in oversight. | Architect (+ user) | Rules recorded; no sampling starts before approval | D8 (§8) |
| PYR-5.4 | Monthly verification-cost report: verification token share + review rounds + reverts, from the cost log; decide whether a cap is needed (D3). | QA / Orchestrator | First monthly report filed; cap decision recorded or explicitly deferred with a trigger | PYR-5.1, D3 (§8) |

### Phase 6 — Templating for new projects

| ID | Task | Role | Acceptance criteria | Depends on |
|---|---|---|---|---|
| PYR-6.1 | Pyramid starter kit: CI template, guardrail template (from PYR-3.4), feature-map template (exists — wire it in), prose sync checklist. Update [docs/tooling.md](tooling.md) pre-dispatch checklist + [docs/workflow.md](workflow.md) so a new project enters with all 5 layers. | Architect | Kit files exist; tooling.md + workflow.md updated; a dry run on a scratch repo passes the checklist | PYR-2.2–2.4, PYR-3.4, PYR-4.1 |
| PYR-6.2 | Apply the kit end-to-end to one more project (candidate: aeroponics-project — has a graph, no CI; see D2). | Coder | All 5 layers present on that project per the checklist; CI green | PYR-6.1, D2 (§8) |

## 7. Risks

| # | Risk | Mitigation |
|---|---|---|
| R1 | CI host/runner unknown: GitLab runner availability on gitlab.mitelai.com is unverified; GitHub Actions minutes for a private repo are finite. | PYR-2.1 decides before any CI is built; fallback is a Mac-hosted runner. Do not build CI on an assumed runner. |
| R2 | A custom checker false-positives and blocks all work. | [docs/gates/ci.md](gates/ci.md) already allows a bypass only with a recorded decision (ADR/decision memo, reason + approver + expiry). Keep it; never bypass silently. |
| R3 | Prose growth inflates context: every new skill description costs context on every turn (see [docs/skills/index.md](skills/index.md) rule 7). | Short frontmatter descriptions (already a rule); instruction budget re-measured in PYR-1.4 and enforced in CI (criterion 2.3). |
| R4 | Hosted CI cannot do device QA: the physical phone cannot run in GitHub/GitLab hosted runners. | Split the gate: hosted CI covers build/lint/test; device QA stays on the Mac + phone (Phase 4 drivers). Do not claim hosted CI covers device verification. |
| R5 | Shrinking review too fast: sampling or L3 promotion before the evidence supports it. | Never skip levels ([docs/trust-ladder.md](trust-ladder.md)); demotion rules exist (1 revert → back to L2, counter resets); sample review 1-in-5 for the first 60 days of L3. |
| R6 | The Mac is a single point of execution (SSH/session drops; the F2/F3 loss mode). | Recovery protocol in [docs/workflow.md](workflow.md) stands; the AXME session-drop trigger in [docs/tooling.md](tooling.md) is unchanged by this plan. |
| R7 | Scope creep: "complete the pyramid" is unbounded without a fence. | The done-criteria in §3 are the fence. Anything outside them is a new decision, not part of this plan. |
| R8 | Token cost of verification: Tan's team reports ~70% of tokens on verification. This setup has not measured it. | Measure first (PYR-5.1/5.4); no cap until the measurement exists. Evidence for measure-first: token tools RTK/Caveman/Headroom promised 60–90% cuts; one measurement on 614M real tokens found only 3.7% combined bill saving — tools, not skills; no action (see index vetting log). |

## 8. Open questions — decisions needed from the user

| # | Decision | Why it blocks | Default if undecided |
|---|---|---|---|
| D1 | CI hosts and runners: GitHub Actions for ai-coworkers (private repo — minutes/plan?); GitLab CI for fuel — are shared runners available on gitlab.mitelai.com, or must a runner be hosted (e.g. on the Mac)? | PYR-2.1, and all of Phase 2 with it | DECIDED 2026-11-26: GitLab CI for fuel uses the existing instance shared runner #1 (vm25-docker-runner, docker/linux/vm25, Online Idle); toggle Turn on instance runners for this project enabled. GitHub Actions for ai-coworkers uses GitHub-hosted runners (default, no self-hosted runner). No Mac-hosted runner needed to start. |
| D2 | Which projects beyond fuel? techdailyvn-render is in Phase 2/4 already; is aeroponics-project the Phase 6 target, or another project? | PYR-6.2 | DECIDED 2026-11-26: fuel is the default test/pilot project; render stays in Phase 2/4; Phase 6 target still open. (Superseded 2026-12-10: fuel off-limits per Ben; aeroponics is the Layer 3 pilot; Phase 6 target still open.) |
| D3 | Token-cost budget: is there a cap (or a trigger) for verification/review token share, or measure-only indefinitely? | PYR-5.4 | DECIDED 2026-11-26 (delegated to Nibbles): measure + trigger, NO hard cap. Measure verification token share monthly (PYR-5.1/5.4). Trigger: share above 70% over a rolling 10-task window (70% is the level reported by Lauren Tan, the only available anchor) forces a mandatory push-down review with a concrete action recorded in status.md; no task is blocked. Trigger is provisional, recalibrate after the first 20 measured tasks; a hard cap only after baseline exists. |
| D4 | ADR-0007 tension: formal verification was dropped from the roadmap, but the statechart skill (TLA+) is now adopted. Confirm statechart stays opt-in/experimental and no task may demand it — or supersede ADR-0007? | PYR-1.3, PYR-4.4 | DECIDED 2026-11-26: Option C - ADR-0007 stands, with an amendment defining an opt-in path (PYR-1.3 writes it). Eligibility must be checkable, e.g. 2+ actors/devices writing one shared state, not just Architect decides. A negative trial on a feature that does not meet the criteria does not count as evidence against statechart (recorded in advance). Trial report deadline set when PYR-4.4 is scheduled. |
| D5 | Fuel comment-language conflict: English (`rules.md`) or Vietnamese (`instructions.md` + `MASTER.md`)? | PYR-1.2; criterion 4.2 | DECIDED 2026-11-26: English. rules.md stands; instructions.md + MASTER.md to be updated (PYR-1.2); new comments in English; existing Vietnamese comments left as-is, no mass rewrite. |
| D6 | Instruction-budget scope D: cap it (at what number?) or keep it uncapped with a trigger (scope D >4500 tokens or an instruction-confusion failure)? | PYR-1.4; criterion 4.4 | DECIDED 2026-11-26: cap scope D at 5000 tokens per role (measured max 4167 + ~20% headroom, same method as scope C cap). The above-4500 arm is superseded by the cap; the instruction-confusion-failure trigger stays as the safety net. Reviewer scope C breach (+18 over the 2500 cap) is PYR-1.4 separate job, not absorbed here. |
| D7 | Artefact storage for videos: where do QA videos live (repo, Drive, Mac only)? Videos are large; the repo is not a video store. | PYR-4.3 | DECIDED 2026-11-26: NO QA videos - too heavy and too token-costly. Screenshots remain the artefact; the storage question is moot; PYR-4.3 keeps artefact enforcement, storage part dropped. |
| D8 | Verification sampling: may the orchestrator sample-verify instead of verifying 100% of tasks, and under what evidence threshold? | PYR-5.3 | DECIDED 2026-11-26: no sampling now (no CI yet; 100% verification is the only gate). Sampling 1-in-5 only for scopes that earned L3 per the trust-ladder thresholds; auto-revoke to 100% on any revert or escaped defect; never sample contract/API changes, security-sensitive changes, brand-new scopes, or post-failure tasks. |

## 9. What this plan deliberately does not do

- It does not implement any layer (plan only, per the user's decision 2026-11-26).
- It does not add roles, change role cards, or change templates (including `templates/handoff.md`).
- It does not reintroduce OpenCode, Zen, OpenRouter, or OmniRoute (ADR-0009 stands).
- It does not adopt the rejected pstack pieces (poteto-mode as a whole, tdd, architect, no-comments, swarm, arena, principle-* as separate files) — see [docs/skills/index.md](skills/index.md).
- It does not set a verification token-share rule (measure first, §3 Layer 5 criterion 5.3).
- It does not remove any human approval step (workflow approvals #1–#3 remain).
