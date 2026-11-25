# Handoff

## Task

- ID: pilot-step4-measurement
- Role that just worked: Orchestrator (Muse)
- Next role: Orchestrator (Muse) — Step 4 measurement continues on real work (pilot paused)

## What was done

- 9 pilot maintenance tasks on techdailyvn-render, all DONE + MERGED (2026-11-24–25). Each was independently verified by the orchestrator (diff read, own test run, mutation demo re-run) before merging without asking (standing rule: done + verified → merge, no user sign-off).
- Goal reframe (user, 2026-11-25 09:29): the goal is to set up and complete the ai-coworkers SYSTEM. techdailyvn-render is only the pilot that produces Step 4 measurement data — not the thing to perfect. The pilot-task conveyor is paused while the system itself is completed.
- Repo drift fixed 2026-11-25: Architect role card (OpenCode → Muse subagent), README Jev line (SUSPENDED), stale OpenCode/OmniRoute descriptions in 5 reference files, status board + per-role memory populated (they were empty templates).
- Step 3 DONE 2026-11-25: the 4 role skills written as files (`docs/skills/*/SKILL.md`, mirrored to `~/workspace/custom-skills/`); instruction budget still PASS (largest scope C reviewer 2279 < 2500).

## Outputs — which files

| File | Content |
|------|----------|
| pilots/README.md | Per-task record, Tasks 1–9 |
| docs/cost-log.md | Cost rows pilot-task-1..9 |
| docs/status.md | Status board (populated 2026-11-25) |
| docs/memory/ba.md, architect.md, qa.md, reviewer.md | Per-role memory (populated 2026-11-25) |

## Decisions settled

- ADR-0009 Muse-only execution (user decision 2026-11-24): drop OpenCode CLI, OpenCode Zen, OpenRouter, OmniRoute entirely.
- Goal reframe (user decision 2026-11-25 09:29): complete the ai-coworkers system; the pilot is measurement only.
- ADR-0010 L3 pure-move carve-out (user decision 2026-11-25): pure behaviour-preserving moves qualify for L3 auto-merge regardless of line/file count, given byte-identical characterization proof; ADR-0005 denylist still applies.
- Step 4 reframed (user decision 2026-11-25 09:57, confirmed 10:00): the pilot runs only when a tuning need arises. Step 4 measurement continues on real work — the same metrics (session-drop rate, wall-clock waiting on coder, first-try CI green rate, review rounds, tokens/task, repeated-finding rule rate, verification-artefact rate) are measured on real tasks, and the AXME / parallelism triggers are evaluated when the real-task samples reach 15 / 20.

## Decision trace (mandatory for non-trivial architectural changes)

- Muse-only execution satisfies ADR-0009; tooling baseline ADR-0008; L3 threshold ADR-0005; verification order ADR-0007; pilot order ADR-0006; L3 pure-move carve-out ADR-0010.

## Unfinished / remaining risks

- Step 4 samples on the pilot stay 9/15 session-drop, 9/20 parallelism — pilot paused (user 2026-11-25 09:57); the samples are completed on real work, not by grinding pilot tasks. 0 session-drop failures in 9 trials bounds the true rate only at ~33% (rule of three).
- Step 3 gap: closed 2026-11-25 — 4 skills written as files (`docs/skills/*/SKILL.md`).
- L3 pure-move carve-out: decided 2026-11-25 — ADR-0010.
- Instruction-budget scope D uncapped (known gap, 3,748–3,821 tokens).
- No handoff file was written per pilot task — briefs lived in /tmp (ephemeral). This consolidated handoff backfills the record; future work writes its handoff file into this directory.

## What the next role needs to do

- Use the system on real work. Measure the same metrics on real tasks (first-try CI green rate, review rounds, tokens/task, repeated-finding rule rate, verification-artefact rate, orchestrator overload); evaluate the AXME trigger (>15% session-drop failures in a 15-task sample) and the parallelism trigger (>30% wall-clock waiting on coder across ≥20 tasks) when the real-task samples reach 15 / 20. Run pilot tasks only if a tuning need arises.

## Out of scope / DO NOT TOUCH (mandatory)

- techdailyvn-render production behaviour (render/upload logic) — pilot tasks are maintenance only, no new features.
- ADRs — historical records; supersede, do not rewrite (ADR-0002's OpenCode sentence stays, superseded by ADR-0009).
- Aeroponics / mushroom — not pilot material (hardware / faulty).

## Verification artefact (if any)

- techdailyvn-render main: `npm run verify` 85/85, graph 151 nodes / 234 edges (commit `a7ec3d5`).
- Red-Before-Green (mandatory): each task's mutation demo is recorded in pilots/README.md (failing test + exact failure output before revert).

## Cost of this task

- Tokens: n/a (not reported by the orchestrator runs)
- Fix rounds: n/a
- Time: 9 tasks, 2026-11-24–25
