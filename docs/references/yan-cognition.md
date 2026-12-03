# Reference — 40x merged PRs (Walden Yan, Cognition)

Walden Yan, co-founder and Chief Product Officer at Cognition (the company
behind Devin), "40x More Merged PRs With 2.7x the Engineers" (AI Engineer,
18/11/2026). Yan explains what Cognition changed internally — in the
codebase and in how engineering teams are structured — to unlock a large
throughput increase.

- Video: <https://www.youtube.com/watch?v=U92J5mCDLMc>

## The headline numbers — SELF-REPORTED, not independent

- Merged PR throughput grew **40× in about a year** while engineering
  headcount grew **2.7×** in the same period — so output per engineer grew
  more than 10×, by Yan's account.
- Yan claims the PRs are just as high quality, if not higher quality, than
  they were a year ago.
- **Cognition sells Devin, an AI software engineer.** These numbers come
  from a vendor describing its own product's effect on its own team. They
  are not independently verified, and the company has a reason to publish
  flattering numbers. Do not cite 40× or 10× as a measured result, and do
  not use them to set expectations for this repo's pilot.
- One more datapoint from the same talk, also self-reported: in one week
  Cognition merged 659 Devin PRs into its own codebase, up from 154 in an
  earlier week.

## Self-driving by default

- The basic idea of Cognition's software factory: **by default, everything
  should be self-driving.** PRs go from an initial bug report to final
  merge, monitoring, and maintenance **without a single human involved**.
- Human judgment still enters through **escalations** — often it is needed,
  and that is where humans come in. But the default process is run end to
  end by Devin.
- This is the opposite end of the trust ladder from this repo: Cognition
  runs at what would be L3-and-beyond by default, with a large team, its own
  agent product, and full-time factory engineering. See the caution in
  [horthy-slop.md](horthy-slop.md) (SlopCodeBench: no agent solved any
  problem end to end; maintainability has no fast oracle) before treating
  self-driving as a target.

## Small pods with vertical ownership

- Cognition broke larger teams into **smaller pods, often 2–3 engineers**.
  Each pod gets swarms of agents and **more vertical responsibility**: its
  own work queues, customer reports, QA, and product decisions.
- The role of the software engineer changes: around March 2026 the team was
  told that picking tickets off a Linear board and implementing them is no
  longer the job — the job is owning outcomes and directing agents.

## Working entirely from Slack

- Much of the workflow runs from Slack. A customer can send a bug report and
  a video in Slack; Cognition forwards it to an internal channel and tags
  Devin. **Devin produces a PR, then sends back a video showing the fix and
  its evidence.** Yan says this lets him handle most development without
  opening an IDE or GitHub.
- The video-as-evidence pattern is the same as this repo's verification
  artefacts — proof the fix works, in a form a non-reader can check.

## Every service runs locally so agents can test

- Cognition did a large migration so **every service runs locally** (Docker
  Compose) with **mocked versions of every third-party service**, inside
  disposable virtual machines that are **rebuilt every hour**.
- That is what makes self-driving possible at all: agents can run the whole
  system and test changes without live services and without waiting on
  shared environments.
- **Devin also maintains its own testing skills as the codebase changes** —
  the agent updates the verification skill when the app changes, the same
  job as pstack's `/maintain-verification-skill` (see
  [pstack.md](pstack.md)).

## Agents that improve the factory

- Agents inspect development data and improve the software factory itself —
  the same self-improvement loop as in [lloyd-factory.md](lloyd-factory.md),
  implemented at Cognition with Devin.

## Give agents jobs, not tasks

- Yan's broader proposal: give agents **measurable jobs** instead of
  isolated coding tasks — for example reducing P99 latency, tuning inference
  on new GPUs, or maintaining an app.
- Two examples:
  - **Tuning inference on new GPUs:** an agent was given the job of
    improving inference throughput on Nvidia's new Vera Rubin GPUs, whose
    kernels were not ready when the hardware arrived.
  - **An Android app in 44 days:** one engineer gave Devin a single
    high-level prompt — "go manage the entire Android application" — to keep
    it at parity with the iOS app, with hooks to monitor the iOS app and user
    feedback. Over 44 days it produced a working application; on most days
    there was **not a single human message** to the agent, and on those days
    it was merging **40–50 PRs a day**.
- **Measure everything, let agents optimise.** The factory is tuned against
  measured outcomes, not against opinions about which model or workflow is
  best.

## What transfers to this repo

- **Jobs, not tasks — at pilot scale.** This repo already frames work as
  outcomes with acceptance criteria (see [templates/task.md](../templates/task.md)).
  Yan's point sharpens it: a task should name a **measurable outcome**
  (e.g. "sanitize output is byte-identical before/after", "render is
  1080×1920 in under 10 s") rather than a procedure ("refactor the file").
  The pilot tasks in [pilots/README.md](../pilots/README.md) are written
  this way.
- **Local-first testability is a prerequisite for autonomy.** Cognition's
  hourly-rebuilt VMs with mocked services are the industrial version of this
  repo's requirement that the pilot's `npm run verify` runs locally with no
  real Google Sheets or TikTok calls. No agent gets more autonomy than the
  local test setup can verify.
- **Video evidence.** Devin returning a video of the fix is the same
  verification-artefact idea this repo requires from Reviewer/QA — proof in
  a form that can be checked without reading the diff.
- **What does NOT transfer:** self-driving by default, 40–50 PRs/day with
  no human message, and pod-scale agent swarms. Those assume a large team,
  a dedicated agent product, full-time factory engineering, and an
  acceptance of risk this repo explicitly rejects for a solo founder
  (trust ladder L1 → L2 → L3, measured promotion, no auto-merge until the
  criteria in [docs/trust-ladder.md](../trust-ladder.md) are met).
