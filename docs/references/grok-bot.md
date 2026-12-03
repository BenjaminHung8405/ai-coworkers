# Reference — Grok Bot

Two talks by Lauren Tan (SpaceXSI), from the same Grok Bot team. Use them as a reference for the mechanism in this repo; do not copy them wholesale.

## Talk 1 — "The Rise Of AI Coworkers" (YC Lightcone)

- Speakers: Lauren Tan + Roman Ugarte.
- Main points: work is organised around bots, not around chats/files; each bot has its own identity, tools, computer, and is always on; one bot per concern, each with its own context + skills; trust ladder read-only → finish a task end-to-end → own a whole outcome (step 3 is still far away); inverted pyramid — invest the most in architecture/API design/lint/static analysis, the least in review; every correction becomes a lint rule or an architecture change; the codebase is memory; the smallest useful loop is teaching an agent to run code like a real user; verification artefacts are video/screenshot/proof, not just diff reading; product judgment becomes the bottleneck when execution is cheap.

## Talk 2 — "All Code Is Slop (Except Mine)" (AI Engineer, 11/11/2026)

- Speaker: Lauren Tan. Video: <https://www.youtube.com/watch?v=O_zcc6Xl12g>
- Length: 17 minutes.
- Main points:
  - **Poteto / inverse trust pyramid, 5 layers in order:** (1) codebase / API design / architecture — widest, deterministic; (2) lint / type system / compiler / tests; (3) runtime + formal verification; (4) prose rules / skills / AGENTS.md — thin; (5) human at the tip. Rule: the later a mistake is caught, the more it costs — first in tokens, then in human attention.
  - **Enforceable architecture (Dune examples, translated into a pattern — not literal Electron rules):** ban nuance-heavy patterns in product code with lint, not with prose (e.g. useEffect only inside framework APIs); one folder per feature; directory boundaries enforced with a dependency-graph analyser + lint import bans; replace code comments used as guidance with lint rules / diagnostics shown right at the violation point.
  - **Each repeated correction has two fixes:** change the API so the mistake is hard to express, or add a check that catches the mistake and tells the author what to fix.
  - **Runtime verification:** the agent is given the running app + the Chrome DevTools Protocol, a feature map (a user-facing site map of features, shared vocabulary between the requester and the agent) + a reusable CLI/driver to execute a feature; proof artefacts are screenshot/video/state-chart diagrams, not just a test log.
  - **Formal verification is EXPERIMENTAL, not required in Phase 1:** TLA+ for multi-device flows, Lean for algorithm proofs, Bombadil-style property-based UI tests.
  - **Token split (Tan's report, not a rule for this repo):** about 70% of daily tokens go into verification.

## Scale figures — SELF-REPORTED, not independent

- Talk 1: Tan 4,000 PRs/month, team 11,000 PRs in October 2026.
- Talk 2: Tan 3,000 PRs/month, team 11,000 PRs in October 2026, about 227 contributors, about 0.5% revert rate, stable releases almost daily; review load rose from 3 PRs/day (2024) to about 300 PRs/day.
- The two talks report different monthly PR counts for Tan (4,000 vs 3,000) — both are recorded as reported; do not pick one as canonical.
- All figures above are **self-reported**, Tan has unlimited tokens at an AI lab, with no independent verification.
- **Do not copy agent self-merge for a solo founder.** The lesson to take: review must become verification artefacts, not line-by-line diff reading; when review load grows 100×, only artefacts scale.

## pstack

- Tan's open-source skill set (inspired by gstack), teaching agents rigorous engineering through static analysis, lint, and dependency-graph checkers.
- The state-chart skill in pstack: draw a state machine from the user's point of view for a feature, use it to generate tests and to verify.
- Full write-up: [pstack.md](pstack.md). See also the note in [docs/skills/index.md](../skills/index.md).

## Grok Bot Q&A with Lauren Tan (Matt Palmer + Lauren Tan, live on X, 20/11/2026)

About 86 minutes of live viewer questions, posted by Matt Palmer on
20/11/2026. Practical operations of running a bot team — not engineering
evidence, but directly relevant to how this repo's roles, skills, and
schedules are operated day to day.

- Video: <https://www.youtube.com/watch?v=doLKqG8TefU>

### How many bots should you have?

- Lauren runs about **12 bots**, but added: "I think you can get a lot done
  with just a single main bot."
- The curve the team described: from no bots, to too many bots, to treating
  bots like tools. **A problem you solve again and again gets a bot;
  one-off jobs don't.**
- Short-lived work, like coding, can go to projects or Cursor Cloud Agents —
  helpers that do a task and then go away.
- **Mark one bot primary (the star) and treat it as your chief of staff.**
  The lead bot never does work itself; it splits tasks for worker bots that
  launch cloud agents.

### Routines are the biggest usage cost

- To see where usage goes: click your picture, open settings, then usage and
  billing; under the Grok Bot usage section you can filter by bot.
- **Routines can use up quite a lot of usage.** Consolidate them, remove
  some, or make them run less often. A routine that runs once a day but does
  a ton of work can equal chatting with your bot for **15, 20, or 30
  minutes**. Context costs too: a giant document or a massive CSV handed to
  an agent goes into context.
- Harness optimisations shipped that week gave about **7% more usage out of
  the plan and up to 15% more on routine runs** (the team's report).

### Webhooks, not timers

- A routine runs on a schedule, every hour or every couple of hours. A
  **webhook** is different: an outside service triggers your bot when
  something happens. Their example was Linear, which they think has a native
  webhook integration. The bot then doesn't wake up just to check; a routine
  that checks your calendar when nothing changed still uses usage.
- They admitted webhooks are "a little bit hard to find" and suggested asking
  your bot to help move some routines over. They also said they are looking
  at a new MCP events spec, so a bot only wakes up when an actual thing
  happens.
- This repo's equivalent: prefer event-driven hooks over polling crons, and
  keep scheduled jobs lean (see the schedule discussion in
  [schmid-seven-needs.md](schmid-seven-needs.md)).

### Skills and long-term memory

- **Ask the bot to write skills for itself as you teach it a task**, so it
  repeats the task the same way next week. Keep those skills in a **private
  GitHub repository** so they outlive any one bot. A skill should include the
  inputs it needs, the steps in order, what a correct result looks like, and
  what it should ask before doing — kept under one page.
- **A routine can review your bots' chats and suggest new skills, bots, or
  slower routines.** The team itself runs such a review routine.
- This is the same "correction → rule" loop as this repo's principles, and
  the same reason skills live in files in this repo rather than in chat.

### Credentials, email, and phone

- Credentials live in the **Vault**. A bot can get its own email address at
  **mail.grokbot.com** (ask your bot for one).
- Bots can join meetings on your behalf (Google Meet or Zoom) and can place
  phone calls through a voice agent with a live transcript; calls are
  approved on a confirmation card naming who is being called and why.

### Reported limits (third-party, unconfirmed by xAI)

- Reported by Daily Dose of Data Science and **not confirmed by xAI**:
  50 bots and group chats per account, 50 routines per bot, 20 most recent
  run records retained, a 10-minute cap on teach-by-demonstration recording,
  2–6 bots per group chat.
- Phone calls (from Matt Palmer's own demo notes): up to 85 minutes per
  call, 50 calls in any 24 hours, no numbers in Washington or Illinois.
- The weekly token allowance is not disclosed by xAI for any tier, and
  overage is billed at raw model rates with no spend cap (per third-party
  reviews). Do not plan a budget on these numbers; measure actual usage in
  [docs/cost-log.md](../cost-log.md).
