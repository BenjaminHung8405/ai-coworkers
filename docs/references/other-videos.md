# Reference — other videos

Short entries for videos that are useful context but are not engineering evidence for the mechanism in this repo. Do not cite their marketing claims as measured results.

## Hung Kescy — A Beginner's Guide to Building AI Agents to Automate Your Entire Workflow from A to Z

- Video: https://www.youtube.com/watch?v=Kml4bT44fS4
- Format: Hung Kescy (AI consultant and trainer for businesses, 3,000+ students) interviewed by Truong Phuong Nee. Beginner-friendly, ~2 hours, 4 stages: the nature of AI → delegation mindset → AI agent anatomy → skills (automating tasks).
- Content: 5 levels of AI usage, delegation mindset, 3 habits of working with AI, agent anatomy, tool connection demo, packaging automated skills.
- What aligns with this repo: its 6-part agent spec — **role, tools, rules, scenario playbook, decision logic, guardrails** — aligns with the role cards in `docs/roles/`. Its autonomy-dial idea (draft-only → full automation) maps roughly to the trust ladder in [docs/trust-ladder.md](../trust-ladder.md), but is coarser.
- What does **not** transfer: the "5–10x efficiency" claim is an **unverified marketing claim**, not a measured result. This video is about delegation mindset and onboarding; it is less directly applicable to the engineering mechanism (gates, verification, enforceable architecture) than the Tan talks (see [docs/references/grok-bot.md](grok-bot.md)).

## KJ Rainey — Claude COWORK Full Course: Zero To Working AI Employee (2026)

- Video: https://www.youtube.com/watch?v=C9gKWTzRukM
- Format: creator course, 1h 28m. Claude's Cowork desktop agent (file access, plugins, scheduled tasks, Dispatch from phone), Opus vs Sonnet model choice, first project, free starter-pack skills via Skool, creating basic and advanced skills, real use cases.
- What aligns with this repo: practical reference for **skill authoring** and project organisation — how a desktop agent organises projects, files, and skills. Useful when writing the skills in `docs/skills/index.md`.
- What does **not** transfer: the "10–15x productivity" claim is an **unverified marketing claim**. It is a creator course with a Skool upsell attached, not engineering evidence. Cowork is Claude's product, not this repo's setup (Muse orchestrator + OpenCode on the Mac); do not copy its product mechanics into this repo's mechanism.
