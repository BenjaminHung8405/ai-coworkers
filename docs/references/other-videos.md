# Reference — other videos

Short entries for videos that are useful context but are not engineering evidence for the mechanism in this repo. Do not cite their marketing claims as measured results.

## Index of all video references in this repo

| Video | File |
|---|---|
| Lauren Tan, "The Rise Of AI Coworkers" (YC Lightcone) + "All Code Is Slop (Except Mine)" (AI Engineer) + Grok Bot Q&A (live on X) | [grok-bot.md](grok-bot.md) |
| Philipp Schmid, "7 Things Your AI Coworker Needs" (Google DeepMind) | [schmid-seven-needs.md](schmid-seven-needs.md) |
| Eric, "Pstack: How a Cursor Engineer Ships Code With AI" (Lauren Tan's pstack) | [pstack.md](pstack.md) |
| Matt Pocock, "Software Fundamentals Matter More Than Ever" | [pocock-fundamentals.md](pocock-fundamentals.md) |
| Dex Horthy, "12 Rules for a Software Factory That Doesn't Ship Slop" | [horthy-slop.md](horthy-slop.md) |
| u/Old_Tax4792, "Vibe-coding Rust slop at work is killing my motivation" (r/rust, via Hỏi Dân IT) | [vibe-coding-rust-slop.md](vibe-coding-rust-slop.md) |
| EL4CTEO, "fast-anything: Don't rewrite it in Rust. Rewrite the 5% that's slow" (via Hỏi Dân IT) | [fast-anything.md](fast-anything.md) |
| Việt Nguyễn, "Code Mode: Tính năng giúp Claude Code tiết kiệm 90% token" | [code-mode.md](code-mode.md) |
| Zach Lloyd, "How to Build a Software Factory That Improves Itself" (Warp) | [lloyd-factory.md](lloyd-factory.md) |
| Walden Yan, "40x More Merged PRs With 2.7x the Engineers" (Cognition) | [yan-cognition.md](yan-cognition.md) |
| IBM Technology (Martin Keen), "What Is Jev? The AI Model That Doesn't Generate Text" + LangChain × TypeSafe, "Jev Explained" | [jev.md](jev.md) |
| Ross Cefalu & Dex Horthy, "Stop Prompting, Start Delegating" (Factory Workstreams) | [factory-workstreams.md](factory-workstreams.md) |
| Hung Kescy, "A Beginner's Guide to Building AI Agents…" | below in this file |
| KJ Rainey, "Claude COWORK Full Course" | below in this file |

## Hung Kescy — A Beginner's Guide to Building AI Agents to Automate Your Entire Workflow from A to Z

- Video: <https://www.youtube.com/watch?v=Kml4bT44fS4>
- Format: Hung Kescy (AI consultant and trainer for businesses, 3,000+ students) interviewed by Truong Phuong Nee. Beginner-friendly, ~2 hours, 4 stages: the nature of AI → delegation mindset → AI agent anatomy → skills (automating tasks).
- Content: 5 levels of AI usage, delegation mindset, 3 habits of working with AI, agent anatomy, tool connection demo, packaging automated skills.
- What aligns with this repo: its 6-part agent spec — **role, tools, rules, scenario playbook, decision logic, guardrails** — aligns with the role cards in `docs/roles/`. Its autonomy-dial idea (draft-only → full automation) maps roughly to the trust ladder in [docs/trust-ladder.md](../trust-ladder.md), but is coarser.
- What does **not** transfer: the "5–10x efficiency" claim is an **unverified marketing claim**, not a measured result. This video is about delegation mindset and onboarding; it is less directly applicable to the engineering mechanism (gates, verification, enforceable architecture) than the Tan talks (see [docs/references/grok-bot.md](grok-bot.md)).

## KJ Rainey — Claude COWORK Full Course: Zero To Working AI Employee (2026)

- Video: <https://www.youtube.com/watch?v=C9gKWTzRukM>
- Format: creator course, 1h 28m. Claude's Cowork desktop agent (file access, plugins, scheduled tasks, Dispatch from phone), Opus vs Sonnet model choice, first project, free starter-pack skills via Skool, creating basic and advanced skills, real use cases.
- What aligns with this repo: practical reference for **skill authoring** and project organisation — how a desktop agent organises projects, files, and skills. Useful when writing the skills in `docs/skills/index.md`.
- What does **not** transfer: the "10–15x productivity" claim is an **unverified marketing claim**. It is a creator course with a Skool upsell attached, not engineering evidence. Cowork is Claude's product, not this repo's setup (Muse orchestrator + Muse subagents on the Mac); do not copy its product mechanics into this repo's mechanism.
