---
name: astryx
description: "Meta's React 19 design system (174 components, 7 themes) via the astryx CLI; use for new UI in React 19 projects."
---

# Astryx

> **Muse adaptation:** Adapted from meta/astryx `plugins/astryx/skills/astryx/SKILL.md` @ pinned main `286b4a1` (2026-11-26, MIT), adopted 2026-11-26 as a skill in ai-coworkers (vetting: docs/skills/index.md). All `@astryxdesign/*` packages are pinned to one exact version, **0.7.17** — never `@latest`, never `^` or `~`, never upgrade one package independently. This skill is KNOWLEDGE stored in ai-coworkers; it installs nothing into any project by itself.

## Key rule — knowledge, not an install

This skill records *when and how* to use Astryx. Installing Astryx into a project happens ONLY when a project task calls for Astryx — never proactively, never as a side effect of adopting this skill. A project that does not use Astryx keeps its current UI stack unless the user asks for Astryx.

## What Astryx is

Meta's React 19+ design system and UI library: 174 components, 7 themes (neutral, butter, chocolate, matcha, stone, gothic, y2k), dark mode, public beta since June 2026. Requires React 19+ (`react`/`react-dom` >= 19.0.0) and Node >= 22.13 for the CLI. Its docs, components, templates, and themes are all reachable through the `astryx` CLI (`@astryxdesign/cli`).

## When to use it

New UI work in React 19 projects ONLY:

- aeroponics-ui (Next.js 15.3, React 19.0.0)
- mushroom-ui (Next.js 16.2.12, React 19.0.0)

Do NOT use for the React 18 frontends (fieldhub-project, print-cost) or for Flutter (fuel) — Astryx requires React 19+.

Inside a project that has its own Astryx text (an `astryx-project` skill, or an Astryx block in AGENTS.md or CLAUDE.md), follow that text: it knows the project's version and setup.

Use it when you build or change UI, pick components, or style or theme an app.

## How to install (per project only)

- Per-project install only. Prefer pnpm (installed on the Mac); use npm only if the project has no pnpm setup.
- In a new project, add `@astryxdesign/core` and `@astryxdesign/cli`; in an existing app that doesn't use Astryx, keep its current UI stack unless the user asks for Astryx, and then add both. To a project that already has `@astryxdesign/core`, add `@astryxdesign/cli` at the same version.
- Pin ALL `@astryxdesign/*` packages to one exact version: **0.7.17** as validated (core, CLI, theme packages — no `^` or `~`, never `@latest`, never upgrade one package independently).
- Install with `--ignore-scripts` until the postinstall scripts in core + CLI are inspected — they were skipped in the trial and remain uninspected.
- NEVER install globally (`npm i -g` / `pnpm add -g` are forbidden). NEVER run `astryx init --user` (it writes outside the project). Project-local `astryx init` only, and follow the agent docs it writes; the WORKFLOW below is for that project.
- If `astryx` is not found, install `@astryxdesign/cli` as a project devDependency at the pinned version 0.7.17 — never global.
- No swizzle unless a prop cannot express the need (swizzle ejects component source and needs the StyleX compiler, `@astryxdesign/build`).
- MCP: local `mcp stdio` server only if the tooling supports it; never the hosted docs MCP for project work.
- Upgrade codemods only on a clean tree, with the diff reviewed.
- Re-evaluate when Astryx leaves beta (1.0).

## Fonts

The neutral theme at 0.7.17 ships its fonts as local woff2 files in the package (Figtree) — no Google Fonts fetch at runtime (verified in the trial: zero `http` references in the theme CSS). Re-check if a different theme is ever used.

## Trial evidence (2026-11-26)

Validated on aeroponics-ui before adoption: branch `trial/astryx-setup`, commit `1735c22`, report `aeroponics-project/docs/trials/astryx-trial-2026-11-26.md` — the branch is NOT merged. `astryx doctor` after setup: 22 pass / 0 warn / 0 fail. One isolated trial route (`/astryx-trial`, not linked from navigation); `next build` green; production server returns HTTP 200 for the route. No existing page was rewritten; no swizzle. Ben stopped the trial 2026-11-26 ("đã đủ") — no mushroom-ui trial was run; mushroom-ui remains eligible for new UI work under this skill, not pre-installed.

## Using the CLI

To make a page, run `astryx build "<what the page is for>"` first, as the WORKFLOW below says. Start with `astryx search '<what you need>'` for anything else.

Then read `astryx component <Name>` or `astryx docs <topic>`, not the package's files.

In a project, the project's version of Astryx answers automatically.

## WORKFLOW — start every page from a template, never from scratch

1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.

Before you deliver an Astryx page, re-read each file; replace any raw /, imported .css/@apply, or hardcoded #hex/px with the component or a token. Then build the project and deliver that build, not a description of it.
