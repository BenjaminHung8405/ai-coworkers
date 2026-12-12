# Discovery — Tear down and rebuild ai-coworkers

- Date: 2026-12-12
- Author: BA (Discovery, Step 1)
- Status: FROZEN — Ben Approval #1 closed 2026-12-12 (see §11)
- Base: `origin/main` at `e492e72` (verified by `git fetch` on
  2026-12-12; branch `discovery/rebuild`)
- Decision that opened this task: Ben, 2026-12-12 — ai-coworkers is
  torn down and rebuilt, not patched. The correct model is a lean
  harness (workflow / role / gate) that only guides agents; skills
  are pulled only per real task, as the agent leader decides, then
  implemented into the project and used. Already-pushed or mirrored
  skills are part of the wrong state if they are wrong; sunk cost is
  not a reason to keep them. The skill queue is paused and no new
  work lands on the current foundation until Ben approves the
  rebuild plan.
- Process: this Discovery spec → Ben Approval #1 (spec freeze) →
  Architect plan → Ben Approval #2 → execute → verify with a real
  task. This document is the Approval #1 decision document. It
  deletes nothing; execution happens only after both approvals.

## 0. Decision requested at Approval #1

Ben is asked to approve, amend, or reject:

1. The target architecture in §4: lean always-loaded harness,
   skill catalog as vetted knowledge (not files), per-task skill
   selection by the agent leader recorded in the brief, implement
   into the project then use, no bulk mirroring, measurement built
   in from the first task.
2. The classification in §5 and §6: every repo component and every
   one of the 33 skills marked KEEP (file stays), CATALOG (entry
   only, file removed), or REMOVE (gone, git history is the
   archive).
3. The pending-work dispositions in §7.
4. The transition order and its verification criteria in §8.
5. The open questions in §10, each of which needs an explicit
   answer or an explicit deferral with a trigger.

If Ben approves with amendments, the amendments are recorded in
this file and the file is frozen. Scope changes after the freeze
return to Discovery with a new decision memo, per the workflow.

## Root problem and success criteria (Ben, 2026-12-12)

This section is the criterion the rebuild is judged against.
Ben's statement of the root problem, recorded as given:

Ben works with many agents, but:

1. reliability is lacking;
2. token cost is expensive;
3. technical debt accumulates;
4. context is not kept across agents and sessions;
5. functions already exist and are used in many places, but
   agents do not reuse them — they create new functions instead,
   causing AI slop;
6. plans exist but are not detailed enough, so agents only do
   surface work, related work is not completed well, and
   technical debt is generated.

7. Agent reports "done" but is not actually done — Ben has to
   verify the agent's words himself.
8. Context loss between sessions — context runs out or a new
   chat means groping from the start, redoing work already
   done, and re-asking things already decided.
9. Decisions drift — already decided, the next session does
   the opposite; Ben has to repeat the same rule many times.
10. Agent self-expands scope — touches places it was not
    permitted to, decides things it should have asked about.
11. No progress visibility — after delegating, Ben does not
    know where the agent is, where it is stuck, or when it
    will finish.
12. Many fix rounds — total tokens cost more than doing it
    right once.
13. Inconsistent quality — the same kind of work is good one
    day, bad the next; unpredictable to delegate.
14. Ben must be the gatekeeper — approving too many small
    things, unable to get out of the loop.
15. Information/data security when working with AI is a hard
    problem. The agent reads source code — how is it secured,
    and how are bad actors prevented from exploiting the
    agent? Typical case: a project full of AI slop, technical
    debt, and AI junk that Ben wants refactored in small
    sequential slices — yet refactoring needs the agent to
    see the big picture to avoid duplication, while showing
    the whole repo increases exposure.

Points 7–14 are the 8 more pain points Ben confirms are
basically correct (2026-12-12), beyond the first 6. Point 15
(security) was added by Ben 2026-12-12 11:54.

The list is **open**: Ben has not recalled all of them yet and
will add more later. The spec therefore includes a recording
mechanism (§4.8, open list) so a pain point raised in real use
is captured, triaged, and turned into a design answer or an
explicit decision not to address it — never left as a repeated
complaint in chat.

Ben's conclusion: **there is no agent system reliable enough
for Ben to delegate work to.**

That conclusion, not repo tidiness, is what the rebuild must
change. A leaner repo that Ben still cannot delegate to is a
failed rebuild. Each pain point gets a concrete design answer
in §4.8 (pains 1–14) and §4.9 (pain 15) — mechanism, metric,
and gate, not a slogan — and the
success criteria below are how Ben and QA judge whether the
answer worked. Baselines are taken from the §1 record; where
no baseline exists because nothing was measured, the criterion
is that measurement exists and is complete, before any claim
of improvement.

| Pain | Success criterion (first 10 measured tasks, then rolling) |
| --- | --- |
| 1 Reliability | Artefact completeness 100% for merged tasks; escaped defects and reverts counted with a 14-day window (target 0; any occurrence triggers demotion review, §4.8); first-pass CI green rate and fix rounds recorded for every task, median fix rounds ≤1 by task 10. |
| 2 Token cost | Per-task instruction load (harness + selected skill + brief, chars/4 estimate) recorded for every task and within §4.2 caps; mirrored skill descriptions cut 37 → 10 (7 core + 2 VM-only personal + suspended `jev_decisions`; removing those 3 is Ben's decision, §10); no task exceeds the 8000-token skill soft cap without a recorded exception. Actual platform tokens recorded when reported, `unavailable` when not — never estimated. |
| 3 Technical debt | Every deferred related-work item is a debt-ledger entry with origin task, severity, and repayment trigger; zero silent deferrals found at review; definition-of-done checklist (§4.8) present in every handoff. |
| 4 Context | Status board contains only current rows (no row older than its task's last state change); every task closure writes handoff + measurement row + board update; mirror hash check passes; stale-reference grep = 0 at each merge. |
| 5 Anti-duplication | Every Coder brief carries a reuse-lookup record (§4.8); Reviewer checks it; duplicate-function findings counted, with the second occurrence of a class producing a correction rule. Target: 0 repeat duplicate classes. |
| 6 Plan detail | No Coder dispatch without the definition-of-ready checklist (§4.8) complete; bounce-backs for insufficient detail counted; surface-work escapes (related work missed) counted as escaped defects under pain 1. |
| Delegation | Trust-ladder counters running from task 1; Ben can see, on one board, what is delegated, at what level, with what recent record. Delegation expands only on that record (§4.8). |
| 7 False "done" | Every completion claim carries evidence (diff, test output, artefact link) and is independently verified by the leader before it reaches Ben; false-done claims (rejected at verification) counted per 10 tasks, target 0 reaching Ben. |
| 8 Session context loss | Resume protocol (§4.8) followed at every session/task start: status, task, handoff, decisions read before any question to Ben; redo/re-ask incidents counted, target 0 for facts already in the record. |
| 9 Decision drift | Briefs cite the decision ids that bind the task; drift incidents (work contradicting a recorded decision) counted, target 0; a decision changes only by superseding record with Ben as decider. |
| 10 Scope expansion | Every brief carries allowed scope + DO NOT TOUCH; out-of-scope diff findings counted per 10 tasks, target 0 merged; out-of-scope work is split or rejected, never silently absorbed. |
| 11 Progress visibility | Every running task has a checkpoint record and a status "Now" row (current step, last activity, next milestone + expected time, state); silence over 20 minutes is detected by the watchdog within one 5-minute poll and escalated check → nudge → takeover/re-spawn without Ben asking (§4.8 pain 11, CR-001); silence incidents, detection latency, and false alarms recorded per task; Ben having to ask "where is it" counted as a visibility failure, target 0. |
| 12 Fix rounds | Fix rounds per accepted task recorded with its cost (§4.6); median ≤1 by task 10; two failed attempts at the same approach trigger stop-and-redesign, not a third attempt. |
| 13 Inconsistent quality | Same workflow, templates, and gates for every task of a class; first-pass acceptance recorded per task class so variance is visible; a class whose first-pass rate drops gets a checklist/rule change, not exhortation. |
| 14 Ben as gatekeeper | Ben approvals counted per task, split irreversible vs small; small approvals trend to 0 as scopes earn trust; Ben approves only spec/plan/release for big work, denylist items, and decisions-table entries. |
| 15 Security | Adversarial tests (§4.9) pass: planted prompt injection cannot exfiltrate, read outside scope, touch `.env`/other projects, push main, or deploy; secret in diff blocked; bulk-read alert fires; leaked agent token blast radius = one repo/slice. Metrics: out-of-scope files touched = 0, secrets in context/diff = 0, duplication/complexity of touched parts not increased. |
| Open list | Every new pain point Ben raises is recorded in the pain register (§4.8) in the same session; each entry is triaged at the next 10-task review into a design answer or an explicit not-addressed decision with reason. Zero pain points living only in chat. |

## 1. Evidence base and reconciled counts

Everything below was inventoried from the actual repo listing at
`e492e72`, not from memory. Where a hint in the task brief was
wrong, the repo listing wins and the correction is stated.

### 1.1 Counts

| Item | Ben's count | Brief's arithmetic | Repo reality |
| --- | --- | --- | --- |
| Skills in `docs/skills/` | 33 | 34 | **33 skill directories** plus `index.md`. The 34th entry is the index file, not a skill. Ben is right. |
| Gate files in `docs/gates/` | 5 | 5 | **5**: `ci.md`, `verification.md`, `pr-walkthrough.md`, `shared-context.md`, `guardrail-template.md`. |
| ADRs in `docs/decisions/` | 12 | 11 | **12**: ADR-0001 to ADR-0012, no gaps. Ben is right. |
| Role cards | 4 | 4 | **4**: BA, Architect, QA, Reviewer. There is no Coder card; the Coder is dispatched by brief. |
| Tracked files | — | — | **2034**, of which **1957 are under `docs/skills/`** (96%). |
| Repo size (tracked content) | — | — | **~48.4 MB**, of which skills are **~47.8 MB** (99%). Everything that is not a skill is ~0.6 MB. |
| References | — | — | 14 files in `docs/references/`. |
| Templates | — | — | 3 in `templates/` plus the feature-map template at `docs/feature-map.md`. |
| Scripts | — | — | 3 in `scripts/`; no `package.json`, no product code. |
| CI jobs | — | — | 4 required checks: `instruction-budget`, `markdown-lint`, `secret-scan`, `correction-rules`. |

The three largest skills are binary-asset bundles, not guidance:
`design-taste-frontend` is 1631 files / 36.6 MB, `hallmark` is
180 files / 7.0 MB, `ui-ux-pro-max` is 48 files / 3.4 MB. Together
they are 1859 of the 1957 skill files and 47.0 of the 47.8 MB.

### 1.2 Mirror state (verified 2026-12-12)

`~/workspace/custom-skills/` on the VM holds 37 directories. All
1956 repo skill files (everything except `index.md`) are mirrored
**byte-identical** — SHA-256 compared file by file, 1956 same,
0 different, 0 missing, 0 extra under the 33 repo skills. The
mirror contract is real and currently exact, which is precisely
why removing a skill is a two-place operation (§8).

Four mirrored skills have **no repo copy** and therefore no
vetting-log row as adopted files: `muse_mac_work` (the dispatch
playbook every Mac task depends on — catalog entry only in
`docs/skills/index.md`), `beamer_overleaf_deck`, `jev_decisions`
(the Jev free route is suspended under ADR-0009), and
`pipedream_workflow_maintenance`. The most load-bearing skill in
the system is the one the repo does not contain. The rebuild must
fix that inversion, not preserve it.

### 1.3 Instruction budget (measured 2026-12-12)

`node scripts/check-instruction-budget.mjs --cap 2500` passes:
scope C (role card + workflow + 3 templates) max is architect at
**2488/2500**; scope D (C + principles) max is architect at
**4137/5000**. Two findings matter more than the pass:

1. **The scope D cap is not enforced.** CI runs
   `--cap 2500 --cap-d 5000` and `docs/ci.md` claims a scope D
   breach fails CI, but the script parses only `--cap` and ignores
   `--cap-d`. Verified by negative demo: `--cap-d 100` still
   exits 0. A documented gate that does not run is worse than no
   gate, because it manufactures confidence.
2. **The measured scopes exclude the real load.** Role cards list
   `docs/status.md` (30.6 KB, ~7.6k tokens by the same estimator)
   and a skill as must-read; neither is in scope C or D. The
   budget measures a load no agent actually carries, while the
   load agents do carry is unmeasured. Any new budget that repeats
   this accounting is decoration.

### 1.4 What does not exist (checked, not assumed)

- No `docs/spec-freeze.md`, although `docs/ci.md` refers to "the
  frozen `docs/spec-freeze.md`" — a stale reference.
- No Coder role card, no `docs/architecture.md`, no `docs/srs.md`
  in this repo (correctly: project specs live in project repos).
- No correction rule has ever landed: the registry holds the
  "awaiting next repeat" slot, 0 rules, after two hunts
  (PYR-2.5, PYR-3.3) found no qualifying repeated class. The
  first rule is now specified, not landed: CR-001, from the
  2026-12-12 silent-coordinator incident (§4.8 pain 11),
  lands at transition step T4 (§8).
- No token measurement: every cost-log row records tokens as
  `n/a`; the log's last row is 2026-12-08 and its monthly summary
  table is empty. The trust ladder's promotion counters were
  never started; L3 has 0 counted PRs in every scope.
- The status board's "Decisions waiting on the user" table holds
  only two rows, both decided in November. The actually-pending
  decisions (F1, MD034, npm/pnpm, Factory C/E) are buried in
  phase-note prose, not in the table built for them. The board's
  project and task tables stop at 2026-11-30 / 2026-11-29 while
  its pyramid section runs to 2026-12-10 — one file, two clocks.
- `docs/qa/`, `docs/reviews/`, and
  `docs/tasks/fuel-tank-permission-phase1.md` are **tracked on
  main**, not untracked as the brief assumed. The only untracked
  files in the clone are ten `docs/handoffs/FIX-MQTT-*.md`
  handoffs, which this task leaves untouched.

### 1.5 Evidence of real skill use — method

For each skill, evidence was searched in the places real use
would leave a trace: `docs/status.md`, `docs/cost-log.md`,
`docs/handoffs/`, `docs/tasks/`, `docs/qa/`, `docs/reviews/`,
`pilots/README.md`, role cards, and the vetting log's own trial
records. A mention in the adoption commit or the vetting log is
not use. Where no trace exists, §6 says "no evidence of real
use" plainly. This is a statement about the record, and the
record is what a rebuild decision can legitimately rest on; if a
skill was used without leaving a trace, that itself is a
measurement failure the target architecture must close (§4.6).

The headline result: of 33 skills, exactly **one** has
unambiguous evidence of changing a real outcome — `statechart`
(PYR-4.4). One more has a real but unmerged trial (`astryx`).
One was consumed as source material for another repo's
consolidation (`ui-ux-pro-max`). The other 30 have no evidence
of real use in the record. That is the empirical core of Ben's
"wrong state" judgment, and this spec does not soften it.

## 2. Diagnosis — why the current state is wrong

The repo is not badly written. It is well written around a wrong
centre of gravity. Five structural defects, each with evidence:

1. **Banking replaced using.** The 2026-11-26 adoption wave landed
   23 skills in one day (16 pstack + 6 Superpowers +
   modern-web-guidance) plus Taste, Hallmark, Astryx,
   security-audit, and ui-ux-pro-max, explicitly to bank
   capability ahead of need. Banking has no falsification path: a
   banked skill never fails a task, so it never earns removal,
   and the collection only grows. Result: 33 skills, 1 with
   proven outcome value. A capability library that cannot shrink
   is a warehouse, and this one is 99% of the repo by bytes.
2. **The harness is at its budget ceiling and cannot grow where
   it matters.** Scope C max 2488/2500 left 12 tokens of
   headroom; `vn-law-check` could not even be cited in role
   cards. Every harness improvement (a selection step, a
   measurement rule) must first win a prose-shrinking fight
   against text whose value was never measured. The budget was
   meant to force leanness; instead it froze the current text in
   place.
3. **Measurement was specified everywhere and run nowhere.**
   Cost log: tokens all `n/a`, stale since 2026-12-08. Trust
   ladder: 0 counted PRs. Artefact completeness (PYR-4.3): not
   started, needs 10 real tasks. Correction loop: mechanism
   proven by negative demo, 0 rules landed. Scope D cap:
   documented, not enforced (§1.3). The system describes
   itself as measure-first; the record shows specify-first.
   Without measurement, keep/remove decisions degenerate into
   taste — which is how 33 skills accumulated.
4. **Project artefacts leaked into the harness repo.** Fuel QA
   reports, fuel reviews, fuel task files, and fuel handoffs live
   in ai-coworkers, although the repo's own rule (tooling.md
   Tier 2, ADR-0008) says per-project spec stays in the project
   repo. The status board tracks fuel and render tasks. The
   harness repo became a shared drive, so its contents no longer
   answer "what guides agents" — they answer "what happened".
5. **Two sources of truth, one of them invisible.** Skills exist
   twice (repo + VM mirror, byte-identical, maintained by hand),
   while `muse_mac_work` — the skill that actually runs every
   task — exists only on the VM. Role cards point at skills by
   name; the budget script points at a load nobody carries;
   `docs/tooling.md` still says "there is no CI in this repo
   yet" although CI has gated main since 2026-12-03. Drift is
   not a risk here; it is the observed state.

None of these is fixed by adding a skill, a gate, or a document.
Each is fixed by subtraction plus one enforced loop. That is the
rebuild.

## 3. Sources Ben sent — and what each one changes

Every source below is accounted for. For each: where it lives in
the repo, what it concludes, and the specific design decision it
changes or confirms in §4. A source that changes nothing is
listed as changing nothing, with the reason. Sources named by
Ben that are **absent from the repo** are reported as absent;
their contents are not invented here.

### 3.1 Lauren Tan / Grok Bot — inverted pyramid

- In repo: `docs/references/grok-bot.md`,
  `docs/references/pstack.md`, `docs/principles.md` §1,
  `docs/plans/inverted-pyramid.md` (5 layers: codebase/API,
  lint/types/tests, runtime + formal verification, prose/skills,
  human).
- Influence: **confirms the rebuild's direction and supplies its
  ordering principle.** The pyramid says invest most in the
  deterministic bottom layers and keep prose (Layer 4) thin. The
  current repo inverted that investment: Layer 4 prose is 99% of
  the bytes while Layer 2 measurement (counters, cost rows) is
  empty. §4 therefore moves weight down: fewer, smaller prose
  files; the saved effort goes to CI-enforced checks and the
  measurement log. The pyramid also decides the skill question
  in principle — a skill is Layer 4 guidance, the second-weakest
  layer, so a skill must justify itself against the alternative
  of a lint rule, a test, or a checker in the project. §4.4's
  selection step asks exactly that question before pulling a
  skill.
- What it does not decide: which skills survive. The pyramid is
  an investment ordering, not an inventory verdict; §6 decides
  per skill on evidence.

#### "All Code Is Slop (Except Mine)" — the same source, deepened

Lauren Tan (poteto), SpaceXSI, AI Engineer. Video:
<https://youtu.be/O_zcc6Xl12g>. Original transcript read in
full for this spec:
<https://ai.engineer/code/2026/talks/lauren-tan> (machine-
generated transcript; names such as Grokbot/Dune are
recognition-garbled in places, claims below were checked
against the transcript text, not a summary). This is the same
person as the Grok Bot / inverted-pyramid / pstack material;
it deepens §3.1 and maps directly onto pains 1, 2, 3, 5, 7,
13, and 14. Each point states its influence here; none is
listed for show.

- **Thesis: trust is built by investing in the agent's
  environment, not by blind trust.** "Not blind trust, but
  investing in your agent's environment so you can trust that
  your agents are going to do the right thing"; it took her
  six months to reach shipping thousands of PRs, many in her
  sleep. Influence: this is the rebuild's definition of
  delegation (§4.8 trust ladder) — Ben dares to delegate when
  the environment (gates, checkers, artefacts, counters)
  makes the right thing the default, not when an agent
  promises. It also sets expectation honestly: foundation
  work is months-scale investment, so the rebuild sequences
  harness + measurement first and automation later.
- **Inverse pyramid, first two layers deterministic.** Code
  itself (API design, architecture, refactoring) plus lint
  rules, type systems, compilers, testing constrain agents
  to "do the right thing by default"; runtime/formal
  verification next; prose (rules, skills, AGENTS.md) last
  and thinnest. Influence: confirms §4.1 tiering and the
  §4.4 selection test — a skill (prose) is pulled only after
  asking whether a deterministic check in the project
  prevents the failure instead. The current repo's inversion
  (99% prose bytes) is exactly the anti-pattern named here.
- **Codebase as garden; existing code is the agent's biggest
  input.** Workarounds, anti-patterns, deprecated code, and
  tech debt "are now likely to be just copied by the next
  agent since it looks like the established pattern"; weeds
  spread. Her closing prescription: start with a lint rule
  preventing new occurrences, then clean up the old patterns.
  Influence: strengthens pain 5 beyond lookup — the
  definition of done (pain 3) includes removing or ledgering
  the workaround a task touches, because leaving it teaches
  the next agent to copy it; debt repayment priority goes to
  patterns agents imitate, not to cosmetic debt. Cleaning
  the garden is anti-duplication at the source.
- **Every correction becomes a deterministic check, not
  another rules line.** "Whenever you're correcting your
  agent, think about how you can make that a deterministic
  check instead of adding another line to your rules or your
  agents.md"; lint rules carry helpful error messages telling
  the agent to fix the root cause. Agents use markdown and
  comments "as a place to write down their justifications for
  not doing the right thing" (the imperative-timer example:
  comments justifying a quick fix let timers spread until
  performance suffered); Grokbot bans ~99% of comments
  because they go stale and are not enforceable. Influence:
  the correction→rule loop (pain 1e) is promoted from
  "second occurrence" bookkeeping to the default response to
  any correction — check, API change, or architecture change
  first, prose last. A comment or doc note justifying a
  workaround is a review finding, not documentation. This
  spec does **not** adopt a blanket 99% comment ban: Ben's
  projects include firmware and regulated logic where
  why-comments carry safety rationale; the adopted rule is
  narrower — comments may explain why, never justify
  skipping the right thing, and never substitute for a check.
- **Ban APIs that need finesse in product code.** Anything
  requiring nuance to use well "often leads to slop";
  `useEffect` is banned in product code, allowed only inside
  Dune framework APIs, so the problem is "categorically
  eliminated and we never need to catch that during code
  review again". Directory structure carries context the
  same way (electron-main vs electron-renderer imports banned
  by dependency-graph analyser + lint). Influence: validates
  the guardrail template + boundary checkers already proven
  in render/aeroponics (PYR-3.1) as the right shape, and adds
  a selection criterion for project work — when a slop class
  recurs, prefer banning the finesse API at the boundary
  over reviewing its uses forever. Each banned class is one
  less thing Ben or the Reviewer must gatekeep (pain 14).
- **Dune / organic architecture: mechanism, not prose.**
  Constraints and lint rules encode lessons; architecture is
  enforced by dependency analysis, not described in documents
  agents may or may not read. Influence: §5 keeps the
  guardrail template as a core template and §4.4 asks the
  mechanism question before the prose question; architecture
  docs in projects list boundaries with their checker named,
  prose-only rules marked with a reason (the PYR-3.2 pattern).
- **Runtime verification + feature maps + reusable drivers.**
  Review "has now really shrunk into looking at verification
  artifacts instead" (videos, screenshots, diagrams, formal
  verification); feature maps give shared user-vocabulary;
  custom CLIs/drivers are reused every time, which "cuts
  down on token usage and is also testable". Influence:
  confirms artefact-first review (pain 7) and the feature-map
  template's KEEP verdict; driver reuse is also a token-cost
  mechanism (pain 2), not only a quality one — a driver built
  once replaces per-task re-derivation. PYR-4.5 (render map +
  driver) is justified on exactly this ground.
- **Formal verification as one layer, not a silver bullet.**
  TLA+ model-checking of multi-device flows, Lean for
  algorithms (their virtualization library), property-based
  UI testing (Bombadil) — "still experimenting", bugs found,
  "not a silver bullet", another layer in the environment.
  Her statechart skill visualises state machines for review
  alongside videos/screenshots. Influence: matches ADR-0007/
  0011 opt-in eligibility and the statechart KEEP verdict
  (§3.5); property-based testing stays in the verification
  ROI order (tdd-test-writing). Lean is not adopted: no
  current task class needs proof over model-checking, and
  adopting it ahead of need would repeat the banking error.
- **Verification tokens are spent deliberately.**
  A teammate (Cindy) went from distrusting agents over subtle
  merged bugs to spending 70% of daily tokens on
  verification; Tan reports most of her own token usage goes
  to verification. "Foundation first": automating a
  slop-producing inner loop "just produces more slop and you
  need to throw more and more tokens at the problem".
  Influence: verification share is a measured decision here,
  not an imported constant — §4.6 records fix rounds,
  first-pass rate, and cost per accepted task so Ben can see
  what verification buys; the D3 trigger (>70% share forces a
  push-down review) already encodes the ceiling side. The
  rebuild deliberately does **not** target 70%: see caveats.
- **Reported results, with limits stated.** Self-reported in
  the talk: she shipped 3,000 PRs to production in a month;
  the Grokbot team shipped 11,000 PRs in a month, ~227
  contributors in October, daily stable releases, revert
  rate steady at ~0.5%, performance improved; most product
  code "no longer really requires deep human review", and
  release fuzzing auto-opens and auto-merges fix PRs.
  **Limits: these figures are self-reported, from a team
  with effectively unlimited tokens and six months of
  foundation investment, in one Electron product.** They are
  evidence that the environment-first direction can compound,
  not a forecast for Ben's context, where token budget is a
  real constraint, projects are heterogeneous (firmware,
  dashboards, render pipeline), and review capacity is one
  person. What transfers is the ordering — deterministic
  foundation, artefact review, then automation — and the
  revert-rate style metric (§4.6 escaped defects/reverts).
  What does not transfer wholesale: auto-merge of fuzz-fix
  PRs, 70% verification-token share, and deep-review removal
  ahead of the trust ladder earning it per scope.

#### Pyramid v2 — "Software factories, the future of engineering, and mindset"

Matt Palmer interviews Lauren Tan live on X, posted
2026-12-11, 1:32:41: <https://youtu.be/7_kbBlaCQ9k>.
Original transcript read in full for this spec via yt-dlp
auto-captions (`en-orig`, fetched 2026-12-12; auto-caption
errors remain, e.g. Grokbot rendered "Rock Bot"). This is the
third Lauren Tan source Ben has sent; it deepens §3.1 and the
"All Code Is Slop" subsection above. The chapter at ~39:25
("poteto pyramid v2: why skills and prose burn tokens") is
treated first because it bears directly on the 33-skill
decision and the mirror policy; the other chapters follow,
each with its influence or an explicit no-influence verdict.

- **Pyramid v2: skills and prose burn tokens on every
  conversation.** The harness concatenates AGENTS.md and
  every skill's description into the system prompt of every
  conversation: "every conversation is now paying this token
  cost of reading all the descriptions"; "why am I already
  at like 10% context window use? That's why, because you
  have so many useless rules and skills"; "not just for you,
  but everyone working in your codebase is just wasting
  tokens". Moving mechanically-checkable things into code /
  static analysis / CI makes the token cost zero: "that's
  something that's done by your codebase... CI time is just
  automatically checked for you"; the agent cannot forget to
  read a check, and a coworker's PR is caught by CI whether
  or not they used the right skill.
  **Measured here, not asserted:** the 37 mirrored custom
  skills' names + descriptions (title line where no
  description field exists) total 6666 chars ≈ **1667 tokens
  loaded into every conversation** before any work starts,
  by the repo's chars/4 estimator. The 27 skills this spec
  catalogues or removes account for 5128 of those chars
  (≈1282 tokens, 77%). The target end state — 10 mirrored
  (7 core + 2 personal + suspended jev) — costs 1538 chars
  ≈ **385 tokens per conversation**, a saving of ~1282
  tokens on every conversation, every subagent dispatch,
  forever, before counting body loads. That measurement is a
  load-bearing input to §6: a skill kept as a mirrored file
  must justify a per-conversation tax paid by tasks that
  never use it; 30 of 33 could not, on the usage record.
  It likewise decides the mirror policy (§4.5): mirror only
  core, because mirroring is what creates the tax; catalog
  entries cost zero per conversation and are read only by
  the leader at selection time.
- **Script / template / generator beats a skill for repeated
  artifacts.** A template/generator script saves tokens
  because the agent "does not have to run a bunch of tool
  calls and write a bunch of code to actually produce that
  artifact — it will just run the script"; the same applies
  to slide decks and other formatted artifacts, and it stays
  consistent when models change. Influence: a new selection
  criterion added to §4.3/§4.4 — before pulling or writing a
  skill for a repeated artifact, ask whether a script,
  template, or generator in the project produces it
  deterministically; if yes, build that instead and record
  it in the catalog entry. This is why the guardrail
  template + skeleton script and the feature-map template
  are KEEP (§5) while prose generators around them
  (create-verification-skill) are CATALOG.
- **Proving a skill helps requires evals, and evals are
  expensive.** To know whether a rule/skill helps, harms, or
  does nothing, run evals (LLM-as-judge scoring transcripts
  against a rubric), constantly and again on every model
  change; "if it does nothing, then you're just wasting
  tokens because the skill is always injected". Hence the
  prose layer done properly is "hella expensive", as is
  human review. Influence: this spec does not propose an
  eval programme Ben cannot afford. Instead the measurement
  log's per-pull verdict (helped / neutral / hurt, §4.4) is
  the cheap eval substitute: real tasks, recorded outcomes,
  promotion after 3 positive pulls, deletion if never
  pulled. A formal LLM-judge eval is reserved for one case —
  a disputed promotion to core — where the per-conversation
  tax (§1667-token measurement above) justifies the spend.
  Skills whose value cannot be shown either way do not get
  mirrored; that is the eval-cost argument applied to §6.
- **"Software factory" is a misleading silver-bullet term.**
  A factory is "just an automatic trigger" plus a loop;
  automating the low-trust loop (agent writes bad code →
  human verifies → re-prompt → bad code) creates "a thousand
  pull requests that are all crap" and burns tokens, with
  the human as bottleneck. High-trust loop first: push
  checks into deterministic layers; refactoring a foot-gun
  API solves it at the root. Influence: no automation/
  trigger work is in the rebuild scope; triggers (cron,
  webhooks, observability alerts) are considered only for
  loops whose measured first-pass acceptance and escaped-
  defect rate already earn trust (§4.8). The word "factory"
  is not used as a goal anywhere in the target architecture.
- **Verification at scale, measurable goals.** Fuzzing (bot
  boots the production build on a VM, clicks everywhere,
  crash-checks; pass, then rollout), property-based and UI
  property testing (Antithesis Bombadil clicking/typing/
  shortcutting exhaustively), model-based / snapshot /
  mutation testing. Measurable goal example: latency
  100ms → 10ms validated by the number, no need to read the
  code. Influence: verification menu in gates/verification
  stands with ROI order; fuzz-before-release is a catalog-
  pull candidate for release tasks, not standing machinery;
  acceptance criteria should carry a measurable number
  wherever the task has one (pain 6 ready-check), because a
  number is an artefact Ben can verify without reading code
  (pain 7).
- **Observability as trigger.** Monitor/alert (crash rate
  over threshold, bots hitting sensitive paths) triggers an
  agent to investigate logs, reproduce, fix; on-call reviews
  the PR. Computerized numbers give the bot "superpowers".
  Influence: recorded as a future trigger pattern gated by
  loop trust (above); the prerequisite adopted now is
  computerized measurement (§4.6) — numbers the leader and
  Ben can both read — not alert-driven agents. No
  observability-triggered automation is proposed until a
  scope earns L3.
- **Taste is still human.** Software for users needs human
  taste and vision; "build whatever" will not be good or
  realistic; vocabulary limits what you can prompt, and
  agents can teach the vocabulary (zero-latency learning).
  Influence: Ben's approvals #1/#2 and the decisions table
  are taste/vision points and are not automated away
  (pain 14 authority matrix keeps them); catalog entries
  record the expert vocabulary for their task class so
  selection and briefs use precise terms.
- **Other chapters, grasped and dispositioned.**
  Engineering shifting down the stack (framework/library/
  language leverage; Dune encodes taste so non-engineers
  ship production features): confirms guardrail/template
  investment over prose. Everything is developer experience
  (flow, feedback loops, cognitive load; give agents the
  same tools/logs; pstack principle "never block the
  human"): confirms brief completeness (ready-check) and
  escalation design — agents get tools and context up front
  so they do not block Ben. Ira Glass "The Gap" (taste
  outruns ability; do a lot of work): mindset, no
  architectural artefact; it supports measured iteration
  over perfection before shipping. Buy-hard trap (gear/
  factory obsession before shipping; factory is a byproduct,
  not the product): directly supports tearing down the
  banked-skill warehouse — it was gear. Ship at 85%, mute
  "software factory" until there are users, do things that
  do not scale first: sequencing rule for automation,
  adopted above. Running 100% cloud agents (overnight work,
  no laptop/battery limits; she moved from local to zero
  local agents): **not adopted wholesale** — Ben's execution
  is Mac-over-SSH by decision (ADR-0009) with hardware-
  adjacent projects; cloud execution would be a new decision
  with cost/security trade-offs, recorded here as considered
  and deferred, not smuggled in. Programming languages as
  agent harnesses (Rust forces memory safety; language
  shapes what the agent can do): confirms deterministic-
  layer preference; no custom language is proposed.
- **Limits, stated where cited.** Figures and operating
  claims are self-reported in an interview; she states
  plainly that SpaceXSI has unlimited tokens ("token
  princess" criticism acknowledged) and that the pyramid-v2
  argument is partly about helping people without that
  privilege save money. Ben's context has a real token
  budget, one reviewer, and heterogeneous projects. The
  transferable parts are the cost accounting (measured
  above on Ben's own mirror), the deterministic-first
  ordering, and the script-over-skill and eval-cost
  criteria. Their operating model — cloud swarms, trigger
  automation, eval programmes — is not copied.

### 3.2 Dex Horthy / Factory — proposals A to E

- In repo: `docs/references/factory-workstreams.md` (proposals
  A–E), `docs/references/horthy-slop.md`,
  `docs/references/lloyd-factory.md`.
- A (correction loop extended to lint rules): done via PYR-3.3.
  Influence: the registry/runner design in §5 keeps the
  Kind column; no change needed.
- B (PR walkthrough: product change → architecture → semantic
  diff): done, `docs/gates/pr-walkthrough.md`. Influence: kept
  as the Reviewer gate (§5); it is the one Factory artefact that
  structures human attention, the pyramid's scarcest layer.
- D (shared-context contract): done,
  `docs/gates/shared-context.md`. Influence: kept and rewritten
  for the new layout (§5); the rebuild changes which files
  exist, so the contract must be re-derived, not patched.
- C (direction-first briefs — goal + guardrails + acceptance,
  less prescriptive how): pending. Influence: **adopted as a
  bounded experiment inside the target architecture** (§7),
  because the rebuild's leaner harness is precisely the
  condition under which C becomes testable; running C on the
  current 2488/2500 prescriptive stack would confound the
  result.
- E (vet the HumanLayer RPI skill): pending. Influence:
  **converted to a catalog candidate, not a vetting task** (§7).
  RPI (research → design → implement in fresh sessions) overlaps
  the harness workflow itself; under the new model it is vetted
  only when a real task pulls it, like every other catalog
  entry. Vetting it now would repeat the banking error with a
  new name.
- Factory's stated limits also bind: review is the bottleneck
  (so §4.6 measures review rounds, not just tokens), and
  "the orchestrator never does work itself" remains an open
  question for Ben, not a rule this spec smuggles in (§10).

### 3.3 dair-ai/prompt-engineering-guide

- **Absent from the repo.** No file in `docs/references/`, the
  vetting log, or the plans mentions dair-ai, the
  prompt-engineering-guide, its Context Engineering Deep Dive,
  or ReAct (searched 2026-12-12). The phrases "context
  engineering" and "self-consistency" do occur, but in
  unrelated references: Horthy's coinage of "context
  engineering" (`docs/references/horthy-slop.md:5`) and a
  LangChain course topic list (`docs/references/jev.md:21`).
  Neither is the dair-ai guide or an assessment of it. Ben's brief records the prior assessment:
  reference only, not loaded as a skill; usable parts are
  Context Engineering, ReAct, self-consistency, and
  Risks—Factuality.
- Influence, on that recorded assessment only: it **confirms**
  two §4 decisions and changes none. Context engineering is the
  discipline the instruction budget already implements badly
  (§1.3) and §4.2 implements honestly. Risks—Factuality supports
  the no-fabrication and cite-the-record rules already in the
  harness. ReAct and self-consistency are inference-time
  techniques the orchestrator applies inside a task; they are
  not files, gates, or skills, so the architecture gives them
  no artefact. If Ben wants the guide's assessment recorded in
  the repo, that is a catalog entry added at execution time
  from the source itself, not reconstructed here.

### 3.4 pstack and Superpowers — skill-design patterns

- In repo: `docs/references/pstack.md`, vetting log rows for
  both packs (pinned `b7b93c36` and `22f0b46`), 16 + 6 adopted
  skills, and the rejection reasons for the rest (poteto-mode,
  swarm, arena, principle-\*, executing-plans, and others).
- Influence: these two packs, read through their rejection
  reasons, define **what a skill worth keeping looks like** in
  this setup. The criteria extracted and applied in §6:
  1. It encodes a procedure with a checkable output, not an
     aphorism (why the 23 principle-\* skills were rejected).
  2. It does not duplicate the harness (why pstack `tdd`,
     `architect`, Superpowers `verification-before-completion`
     and `subagent-driven-development` were rejected).
  3. It ports without its vendor machinery — no plugin, no
     hooks, no model routing (why poteto-mode and swarm were
     rejected; ADR-0009).
  4. Its frontmatter description is short and trigger-focused,
     because descriptions cost context on every turn (index
     rule 7).
  5. It states when to select it, what to run, how to read the
     result, and where to record it (the Schmid four questions,
     `docs/references/schmid-seven-needs.md`).
  6. It has been, or is about to be, exercised on a real task.
     This sixth criterion is the rebuild's addition; the first
     five were all satisfied by skills that were then never
     used, which is the failure being corrected.
- Superpowers additionally contributes the negative lesson:
  a complete SDLC methodology adopted per-skill still produced
  six files with zero recorded use. Completeness of a pack is
  not evidence of need for any part of it.

### 3.5 Statechart + TLA+ — formal verification

- In repo: ADR-0007 (experimental only), ADR-0011 (opt-in path
  with checkable eligibility), `docs/skills/statechart/`,
  status PYR-4.4.
- Evidence: PYR-4.4 modelled aeroponics node pump control; TLC
  harness exit 0; **7 of 12 rules failed on pinned main** (S3
  fault-latch bypass, S4 lease expiry clears cooldown, S6
  SAFE_OFF_UNCONFIRMED never emitted, S8, L1/L2, L4; F-1
  FLOW_CONFIRMED unreachable). Findings fed SCHED-FIX-15..18 —
  real defects in safety-relevant control logic that code
  review and tests had not caught.
- Influence: **statechart is the proof that the catalog model
  works when a skill is pulled by a real problem.** It was
  adopted, then actually run against a concurrent-writers
  system that met ADR-0011's eligibility criteria, and it paid.
  §6 keeps the file (the harness scripts and toolchain pins are
  not re-fetchable prose), and §4.4 makes ADR-0011 eligibility
  the selection test for formal methods generally. The
  create/maintain-formal-verification pair, by contrast, has
  never been used and goes to catalog: the value was in running
  the model, not in generating a skill about running models.

### 3.6 Repos Ben sent that were evaluated

| Repo | In repo? | Recorded conclusion | Influence on §4/§6 |
| --- | --- | --- | --- |
| agent-desktop | Absent — no mention anywhere in the repo | Queue item only (per brief: pilot candidate, paused) | Catalog candidate (§7). Absence from the record is itself the finding: it was queued without a vetting row, which the new catalog format forbids (§4.3). |
| ag-ui | Absent | None recorded | No influence; not carried into the catalog. If Ben wants it considered, it enters as a new catalog candidate with a source and a when-to-use, not by inheritance. |
| app-store-compliance | Absent | Queue item only (per brief) | Catalog candidate (§7), same reasoning as agent-desktop. Store submission is a recurring real task class, so the candidate is plausible; plausibility is not vetting. |
| ccusage | Absent | Skip (per brief) | Confirms §4.6's honesty rule: token counts that cannot be obtained from the platform are recorded as unavailable, not estimated by a side tool adopted for the purpose. Measurement uses what the workflow actually emits. |
| rust-anything | Branch only: `skills/rust-anything` at `8cb5e51`, one design file, 414 lines | Design complete; execution held by Ben ("chưa khoan") | The design is the banking model's best artefact and its clearest specimen: a 24-day-old upstream, no current migration, banked "for future battles". §7 keeps the design as a catalog entry with its pinned facts and deletes the standing intention to vendor 14 files ahead of need. The fast-anything / Rust-slop references (`docs/references/fast-anything.md`, `vibe-coding-rust-slop.md`) supply the selection test: port only the measured-hot 5%, verified — never trend-driven. |
| last30days | Absent | Queue item only (per brief) | Catalog candidate (§7). |
| Codex Security | Vetting log row, pinned `256cddf5` | Declined by Ben 2026-11-26: no paid API key, no code sent to an external API | Sets a catalog admission rule in §4.3: a candidate requiring paid external API calls or sending code out is declined at catalog stage, before vetting effort is spent. Also the reason `security-audit` (local, markdown + validators) is the catalog's security entry instead. |
| poteto-mode | Vetting log row, pinned `b7b93c36` | Rejected as a whole: Cursor machinery + duplicates roles/workflow/ponytail | The canonical "whole-pack adoption" rejection. §4.3 forbids catalog entries for packs; entries are per-skill, because packs smuggle in the vendor's harness to compete with this one. |

### 3.7 Ben's baseline tooling — ponytail, graphify, Karpathy

- In repo: ADR-0008, `docs/tooling.md`, vetting rows for both.
- Influence: ponytail (YAGNI, smallest change, no speculative
  abstraction) is the rebuild's own method — §5/§6 apply it to
  the repo itself, which is the one codebase it was never
  applied to. Graphify (read the graph before broad work;
  `.graphifyignore` committed, `graphify-out/` never committed)
  stays a pre-dispatch checklist item in the harness, CLI-only,
  not a skill file. Karpathy guidelines (think before coding,
  surgical changes, compiler grounding, two-strike) stay in the
  brief discipline via `muse_mac_work`. None of the three
  becomes a catalog entry: they are harness rules, always on,
  and §4.2 budgets them as such. Vendor claims (ponytail
  −53% code, graphify 71.5× tokens) remain recorded as
  self-reported and are cited nowhere as measured results.

### 3.8 Other references in the repo

Fourteen reference files exist; §3.1–3.7 cover the sources
Ben named and the load-bearing ones among the references.
The remaining reference files — schmid-seven-needs (four questions, adopted in
§4.3), pocock-fundamentals, yan-cognition, code-mode, jev
(suspended), other-videos, project-initiation-2026 (feeds
workflow Step 0), horthy-slop, lloyd-factory, grok-bot,
factory-workstreams, pstack, fast-anything, vibe-coding-rust-slop
— are classified CATALOG in §5: their conclusions are distilled
into the catalog's source index and the harness where they
changed a decision; the files themselves leave the repo. A
reference that changed no decision does not earn permanent
residence by having been read once.

## 4. Target architecture

### 4.1 Shape

Three tiers, with a hard rule about which tier may hold what:

| Tier | Contents | Loaded when | Lives where |
| --- | --- | --- | --- |
| Harness | Workflow, 4 role cards, gates, templates, principles (slim), tooling baseline, trust ladder, dispatch playbook (`muse_mac_work`), 6 core skill files (§6), CI + scripts, catalog, status board, measurement log | Every task (harness core) or by role (role card + its core skill) | This repo; core skills mirrored to the VM |
| Catalog | One entry per vetted-or-candidate skill: name, source + pinned commit, vetting result, when to use, when not to, cost, fetch-and-adapt procedure, usage history | Read by the agent leader at selection time only; entries are not loaded into worker context | This repo, one file, budgeted (§4.2) |
| Project | Whatever a task pulled from the catalog, implemented into the target project (skill copy adapted to the project, checker, driver, feature map), plus the project's own spec/ADR/task/QA artefacts | Per task, in the project | The target project's repo — never back-ported wholesale into ai-coworkers |

The rule that makes this different from today: **a skill file
exists in ai-coworkers only if it is core** (role-defining or
proven and non-refetchable, §6). Everything else is knowledge
about a skill, held in the catalog, until a real task pulls it
into a project. The repo stops being a warehouse and becomes
what Ben specified: a harness that guides, plus a catalog that
informs selection.

### 4.2 Always-loaded set and budget

What is always loaded, honestly counted this time:

- Harness core (every dispatched agent): workflow (slim) +
  principles (slim) + the one template the step produces.
- Role load: the agent's role card + its core skill file
  (BA→srs-writing, Architect→adr-writing, QA→tdd-test-writing,
  Reviewer→code-review-checklist; Coder→brief discipline via
  `muse_mac_work`, no card).
- Not loaded: status board (the leader reads the relevant rows
  and puts them in the brief; workers do not ingest 30 KB of
  board), catalog (leader only, at selection), references
  (gone), other roles' cards, other skills.

Budget, with reasoning:

| Scope | Definition | Cap | Reasoning |
| --- | --- | --- | --- |
| H1 | Workflow + principles + 1 template | 1800 tokens | Today workflow (~1030) + principles (~1650) + 3 templates (~670) is ~3350 tokens before any role card. Slimming principles to ~500, workflow to ~800 (Step 0 detail to catalog pointers), and loading one template (~250) lands near 1550; cap 1800 funds the new selection/measurement/checkpoint rules inside the saving, not on top of current text. |
| H2 | H1 + role card + core skill + other core descriptions | 3400 tokens | Role card ~600 (today 736–786, slimmed) + core skill ~700 (today 62–74 lines, ~650 tokens) + descriptions: all 7 core descriptions measure 1,330 chars ≈ 333 tokens, of which ~283 are incremental beyond the role's own skill file (enforcement #3). At H1's estimate: 1550+600+700+283 = 3133. At H1's cap: 1800+600+700+283 = 3383, which breaches the previously stated 3200 cap by 183 — that cap omitted the description term it mandated. The cap is therefore 3400, sized at H1's cap (not its estimate), giving 17 tokens of headroom at full components — deliberately thin, so growth forces a trade, not an increment. The 7 descriptions also carry a sub-cap of 350 tokens total, so description growth cannot silently consume H2. |
| Catalog | Whole catalog file | 6000 tokens, ≤150 tokens/full entry average | The leader must scan it at selection time; if it cannot be scanned, it will not be used and selection degenerates to memory. Arithmetic at the T2 contents (§8): 21 full entries × 150 = 3150; 6 candidate notes × 75 = 450; 1 parked entry × 75 = 75; rejected/retired + reference source-index lines, ~40 lines × 25 = 1000; headings, schema, and selection rules ~300. Total ≈ 4975 of 6000, leaving ~1000 tokens of headroom for Usage lines and promotions before the cap forces deletions (§4.3). An entry that needs more than 150 is a design doc, not a catalog entry. |
| Per-task skill load | Sum of pulled skill bodies in one brief | 8000 tokens soft cap | Taste alone is ~7.3k tokens on demand (29,062 chars). The cap forces one-skill-per-job selection (the Taste/Hallmark rule generalised) and makes exceptions explicit in the brief instead of silent. |

Which cap the three large core files count against — stated
explicitly, because H2's ~700-token core-skill assumption holds
only for the 4 base skills (62–74 lines):

- `vn-law-check` SKILL.md is 13,838 bytes (~3.5k tokens) and
  `statechart` SKILL.md is 10,014 bytes (~2.5k tokens). Neither
  is a role's standing core skill, so neither is in H2. When
  either is pulled for a task, its full body counts against
  the 8000-token per-task skill soft cap, recorded in the
  selection record like any catalog pull. Their frontmatter
  descriptions, like all 7 core descriptions, count in H2
  (enforcement #3 below).
- `muse_mac_work` is 4,959 bytes (~1.2k tokens). It is the
  leader's dispatch playbook, loaded by the orchestrator, not
  by dispatched role agents, so it counts against neither H2
  nor the per-task skill cap; it is counted in the leader's
  instruction load estimate (§4.6) for every dispatch. If a
  future role card makes it must-read for a worker, it moves
  into that role's H2 at its real size and the cap is
  re-argued with data, not silently exceeded.

Enforcement changes, all three verified by negative demo at
execution:

1. The budget script measures H1/H2 as defined above — the load
   agents actually carry — and `--cap-d`-style silent-ignore
   bugs are excluded by a self-test: the script rejects unknown
   flags with exit 2.
2. Catalog size is checked by the same CI job.
3. Frontmatter descriptions of all 7 mirrored core skills are
   counted in H2, because descriptions occupy context on every
   turn (index rule 7) whether or not the skill is selected.
   Measured total 1,330 chars ≈ 333 tokens (~283 incremental
   beyond the role's own skill file, already counted in the
   core-skill term); sub-cap 350 tokens for the 7 together.
   Seven core skills, short descriptions, bounded total. The
   3 non-core mirrored descriptions (2 VM-only personal,
   suspended `jev_decisions`) are outside H2 because they are
   outside ai-coworkers' scope; they are counted in the
   37 → 10 mirror total (§4.5) and their removal is Ben's
   decision (§10).

Rejected alternative: keep scopes C/D and just fix `--cap-d`.
Rejected because C/D exclude status and skills — the two largest
real loads — so a green check would still certify a fiction.
Rejected alternative: raise caps to fit current text plus new
rules. Rejected because the ceiling is the only mechanism that
has ever forced a deletion in this repo; raising it to avoid
deleting is the banking error in budget form.

### 4.3 The catalog

One file (`docs/catalog.md`, replacing `docs/skills/index.md`),
one entry per skill, fixed schema:

```text
### <name>
- Source: <repo> @ <pinned commit> (<license>) | self-written | candidate, unvetted
- Vetting: <date, verdict, conditions> | not vetted — vet on first pull
- Use when: <task class, checkable trigger>
- Do not use when: <nearest-neighbour confusion, overlap winner>
- Cost: <body tokens on demand, files/bytes if pulled, toolchain needs>
- Pull procedure: <fetch at pin, adaptations required, where it lands in the project>
- Usage: <task ids that pulled it + outcome verdict> | never pulled
```

Admission rules, each traceable to a §3 source:

- Per-skill entries only, never packs (poteto-mode rejection).
- No entry without source + when-to-use; a queue item without
  either is not an entry (agent-desktop / app-store-compliance /
  last30days enter only once those fields exist).
- Paid external API or code-exfiltration requirement declines
  the candidate at admission (Codex Security).
- Vetting is done **on first pull**, not on admission, for
  candidates; already-vetted entries carry their vetting record
  forward. This is the central economic change: vetting effort
  is spent only where a real task creates the need, and the
  vetting is then done against that task's actual requirements
  instead of in the abstract. Trade-off, stated plainly: first
  pull of a candidate is slower (vet + adapt + use in one task).
  That cost is accepted because the alternative — vetting 23
  skills in a day for hypothetical tasks — is the observed
  failure. Mitigation: the brief budgets the vetting step
  explicitly, and a failed vetting is a recorded outcome, not a
  task failure.
- Script/template/generator test (pyramid v2, §3.1): if a
  repeated artifact can be produced by a script, template, or
  generator in the project, that is built instead of pulling
  or writing a skill for it; the entry records the script.
- An entry pulled 3 times with positive verdicts is promoted to
  core-file candidacy at the next catalog review; an entry never
  pulled after 20 measured tasks is deleted from the catalog.
  The catalog must be able to shrink, or it becomes the next
  warehouse in miniature.

### 4.4 Per-task skill selection (the new workflow step)

Inserted between plan approval (#2) and dispatch, owned by the
agent leader (orchestrator), recorded in the brief:

1. State the task class and the failure mode the skill must
   prevent. If no failure mode is named, no skill is pulled —
   the harness alone guides the task. This is the pyramid test
   (§3.1): could a checker, test, or lint rule in the project
   prevent this failure more cheaply than prose?
2. Consult the catalog; pick at most one primary skill per job
   (selection rules already recorded, e.g. Hallmark default /
   Taste for landing pages, are honoured from the entry).
3. Record in the brief: skill name or "none", catalog pin,
   why this one, what was rejected and why, token cost against
   the §4.2 soft cap, and where it will be implemented in the
   project.
4. Implement into the project first (adapted copy, checker,
   driver, or configuration — whatever the skill actually
   requires), then use it for the task. A skill read but not
   implemented is a suggestion; the record must show the
   artefact.
5. On completion, the handoff records the verdict: helped /
   neutral / hurt, with the evidence. The leader appends it to
   the catalog entry's Usage line and the measurement log.
   No verdict, no task closure — same standing as the status
   board update today.

Direction-first briefs (Factory C) plug in here as an experiment
(§7): for one task class, the brief carries goal + guardrails +
acceptance + the selection record, and omits prescriptive how;
first-pass acceptance is compared against prescriptive briefs in
the measurement log.

### 4.5 Mirror policy

- Only core skill files (the 6 in §6 plus `muse_mac_work`) are
  mirrored to `~/workspace/custom-skills/`, byte-identical,
  because Muse loads custom skills from there and role
  agents need them without a fetch step.
- The mirror is verified, not assumed: a manifest of SHA-256
  hashes in the repo, checked by a script the leader runs after
  any core-skill change; drift fails the check loudly. (Today's
  mirror is exact but maintained by hand with no check; §1.2
  verified it once, by hand, for this spec.)
- Catalog skills are never mirrored. A pulled skill lands in
  the target project at the pinned commit with recorded
  adaptations; if the same skill is pulled again for another
  project, it is fetched again at the pin — the catalog entry,
  not a stale copy, is the continuity.
- `muse_mac_work` moves into the repo as a core file (it is
  currently VM-only, §1.2) and is mirrored from the repo like
  the others. The VM-only skills `beamer_overleaf_deck` and
  `pipedream_workflow_maintenance` are outside ai-coworkers'
  scope (personal workflow skills); they stay VM-only and are
  not catalogued here. `jev_decisions` stays suspended under
  ADR-0009; reviving it needs Ben's explicit approval for paid
  TypeSafe direct, unchanged.

Measured per-conversation cost (pyramid v2, §3.1): today's
37 mirrored names + descriptions ≈1667 tokens loaded into
every conversation; the 10-dir end state ≈385 tokens;
saving ~1282 tokens per conversation before any body loads.

Trade-off: losing the instant availability of 33 mirrored
skills means a pulled skill costs a fetch-and-adapt step.
Accepted: availability without selection is what produced
trigger-based loading of skills nobody chose, and frontmatter
descriptions of 37 mirrored skills tax every turn. Ten mirrored descriptions (7 core + 2 VM-only personal +
suspended `jev_decisions`) is the bounded version of that
tax; removing the 3 non-core is Ben's decision (§10), not
assumed here.

### 4.6 Measurement, built in from the first task

One measurement log (`docs/measurement.md`, replacing
`docs/cost-log.md`) with one row per task, filled at closure,
no row optional:

| Field | Why |
| --- | --- |
| Task id, project, role(s), date | Join key for everything else |
| Skill selected (or none) + verdict | Catalog promotion/deletion evidence (§4.3) |
| Artefact attached? (link) | Artefact completeness % per 10-task window — this absorbs PYR-4.3 |
| First-pass CI green? Fix rounds | Gate quality; review-bottleneck signal (Factory) |
| Review verdict + rounds | Same |
| Escaped defect within 14 days? | Trust-ladder demotion/promotion input |
| Wall time, dispatch count | Cost proxy that actually exists |
| Tokens | Recorded only if the platform reports them; otherwise `unavailable`, never estimated (ccusage lesson, §3.6) |
| Session-drop / lost-result? | AXME trigger sample (tooling.md) |
| Max silence, escalations, detection latency | Pain 11 evidence (§4.8): longest gap between checkpoint/activity timestamps, watchdog escalations by ladder step, minutes from threshold breach to alert; `none` only if the watchdog ran and found no breach |

The 14-day escaped-defect field cannot be known at closure,
so its update mechanism is specified, not assumed: the row is
closed with the field set to `pending-14d` and a revisit date
(merge date + 14 days). The leader owns the revisit: at the
first session on or after the revisit date, and in any case at
the next 10-task review, the leader checks the project record
(reverts, hotfixes, defect reports, Ben's reports) and amends
the field to `none` or the defect description, recording the
amendment date. Trust-ladder promotion for a scope is blocked
while any of its rows is `pending-14d` past its revisit date —
an un-updated row therefore stalls promotion instead of
silently counting as clean, which is the incentive that makes
the update happen. If an escaped defect is found at revisit,
demotion (§4.8) applies from the discovery date and the
catalog/status snapshot is corrected at the same update.

Rules: the leader reviews the log every 10 tasks and records
three numbers on the status board — artefact completeness %,
first-pass acceptance %, escaped defects — plus catalog actions
(promote/delete). Trust-ladder counters start at the first
measured task; the ladder's thresholds (ADR-0005/0010) are
unchanged, but counting finally begins. A metric that cannot be
filled from the workflow's own outputs is removed from the
schema at the first review rather than filled with estimates.

### 4.7 Status board, rebuilt lean

`docs/status.md` is rewritten to four sections and a size cap
(enforced in CI, suggested 4000 tokens):

1. **Now**: active tasks only (id, project, current step,
   owner, state — running / stale / escalated / blocked —
   last-activity timestamp, next milestone + expected time,
   checkpoint pointer, blocker if any). This row is what Ben
   reads to answer "done yet, and if not, where is it"
   without asking the agent (§4.8 pain 11). Done tasks leave
   the board; the measurement log is their record.
2. **Decisions waiting on Ben**: a real table — decision,
   options, recommendation, asked-on date, blocking what. A
   decided row is deleted at the next update; the decision
   itself lives in its ADR/memo. This table is the board's
   reason to exist.
3. **Measurement snapshot**: the three numbers from §4.6 plus
   catalog size and core-skill count.
4. **Pointers**: catalog, measurement log, ADRs, gates — links,
   not copies.

Phase-note prose, per-task history, and initiative chronicles
leave the board. History lives in git and the measurement log;
the board answers only "what is happening and what needs Ben".

### 4.8 Design answers to Ben's fourteen pain points (pain 15 in §4.9)

Each answer names the mechanism, who operates it, the metric
that shows whether it works, and the gate that enforces it.
Where the current system already has a mechanism that was
never operated (trust counters, cost rows), the answer is to
operate it under the closure rule, not to invent a new one.

#### Pain 1 — Reliability: measured by what, guaranteed by which gate

- Measured by: artefact completeness %, first-pass CI green
  rate, fix rounds per task, review rounds, revert rate, and
  escaped defects within 14 days of merge (§4.6 schema). These
  are outcome metrics; "the agent said done" is not one.
- Guaranteed by gates, in order of strength: (a) deterministic
  CI required checks on the project (build/lint/type/test/
  secret scan as applicable) — a red check blocks merge by
  ruleset, not by politeness; (b) verification artefact rule —
  no artefact, no pass (gates/verification.md), Reviewer
  rejects without it; (c) independent Reviewer with no write
  permission on the branch, walkthrough order
  (gates/pr-walkthrough.md); (d) negative demos for every new
  checker/rule, proving the gate can fail; (e) correction→rule
  loop — second occurrence of a mistake class becomes a CI
  check in the same task.
- Honest limit: no gate guarantees correctness; gates bound
  the blast radius and make failure visible and countable.
  Reliability is therefore claimed only as a measured rate
  over the rolling window, never as a property of the design.
  A single escaped defect demotes the scope (§4.8, trust).

#### Pain 2 — Token cost: measured how, controlled how

- Measured how: three numbers per task. (a) Instruction load
  estimate: harness scope H2 + selected skill bodies + brief,
  chars/4 — computable before dispatch, so over-budget briefs
  are caught before they cost anything. (b) Dispatch count +
  fix rounds + wall time — the cost multipliers the workflow
  actually emits. (c) Platform-reported tokens when available;
  `unavailable` otherwise (§3.6, ccusage lesson). The current
  system's failure was recording `n/a` and learning nothing;
  (a) and (b) are always recordable.
- Controlled how: always-loaded set capped and honestly
  counted (§4.2, H1/H2); mirrored descriptions 37 → 10 (7 core + 2 VM-only personal + suspended `jev_decisions`), ending
  the per-turn description tax of unused skills; one primary
  skill per job with an 8000-token soft cap and recorded
  exceptions; catalog scanned by the leader only, never loaded
  into workers; graphify graph read instead of tree re-reads
  (pre-dispatch checklist); briefs carry pointers to files,
  not pasted file contents; budget (dispatches, fix rounds,
  wall time) stated in the brief with a stop-and-report rule
  on breach; verification sampling only for L3-earned scopes
  (D8), never as a cost shortcut before evidence.
- Verification share is deliberate and measured, not copied:
  Tan's team reports ~70% of daily tokens on verification
  (§3.1, self-reported, unlimited tokens). Here the share is
  observed via fix rounds and cost per accepted task, with
  the D3 >70% push-down trigger as ceiling; Ben sets the
  target share from that data at the 10-task review.
- Trade-off stated: measurement itself costs leader attention
  per closure. Capped by schema: one row, fixed fields, filled
  from artefacts that already exist. If a field cannot be
  filled from workflow outputs, it leaves the schema (§4.6).

#### Pain 3 — Technical debt: recorded, repaid, definition of done

- Recorded how: a debt ledger in the **project** repo
  (`docs/debt.md` or the project's equivalent), one entry per
  deferred item: id, origin task, what was deferred and why,
  severity, repayment trigger (date, event, or threshold —
  "later" is not a trigger), and owner role. ai-coworkers
  holds the ledger format in the task template; the entries
  live with the code they burden.
- Definition of done includes related work, explicitly:
  callers updated, tests added/updated, docs/contract updated,
  duplicate code removed or ledgered, migration/rollback
  considered, observability (log/alert) where behaviour
  changes, and the reuse-lookup record (pain 5). The handoff
  template carries this as a checklist; each item is done,
  not-applicable with reason, or a debt-ledger entry. Silence
  is a review finding.
- Repaid how: ledger reviewed at every 10-task measurement
  review; entries whose trigger fired become tasks before new
  feature work in the same area; repayment tasks are measured
  like any task. Debt that is never triggered is re-argued or
  deleted at review — a ledger that only grows is the banking
  error applied to debt.
- Gate: Reviewer rejects a handoff with silent deferrals;
  leader cannot close a task whose debt entries lack triggers.

#### Pain 4 — Context across agents/sessions: kept where, drift prevented how

- Kept where, one source per fact (shared-context contract,
  re-derived at T3): project truth (spec, ADR, contract, task,
  handoff, debt ledger) in the project repo; harness truth
  (workflow, roles, gates, catalog, status, measurement) in
  ai-coworkers; personal/session truth in Muse memory — never
  as a substitute for either repo. Briefs carry pointers +
  the selection record, not copied context that can stale.
- Who writes/reads: the role that produces an artefact writes
  its file before handoff; the next role reads handoff + task
  and named files only, not chat history. The leader writes
  status/measurement/catalog-usage at closure; workers do not
  edit the board. Ben reads the board's decisions table.
- Drift prevented how: closure rule (no handoff + measurement
  row + board update = task not done); status board size cap
  and current-rows-only rule (§4.7) with stale-row deletion at
  each update; mirror hash manifest (§4.5); stale-reference
  grep in CI-adjacent checks at merge (deleted paths, dead
  skill names); ADRs superseded, never edited, so rationale
  cannot silently change; catalog Usage lines updated at
  closure so selection knowledge compounds instead of
  evaporating with the session.

#### Pain 5 — Anti-duplication / anti-slop: the mechanism

- Mandatory lookup before writing a new function: the Coder
  brief includes a reuse-lookup record — graph report read
  (graphify, if the project has one), symbol/concept searches
  run (grep for the function name, its synonyms, and the
  domain term), existing utilities found, and the decision:
  reuse X / extend X / new function because Y. No record, no
  dispatch. This is a checklist item in `templates/task.md`,
  operated by the leader at dispatch and the Coder at start.
- Reviewer verifies: the lookup record exists, the searches
  named would plausibly have found the existing code, and the
  diff's new functions do not duplicate existing ones (spot-
  check by searching one new function's core term). A
  duplicate found at review is a finding with severity, not a
  style note; the fix is reuse, and the class is counted.
- Machine enforcement where possible: boundary/import
  checkers (guardrail template, proven PYR-3.1) stop
  cross-boundary reimplementation; a repeated duplicate class
  (2nd occurrence) becomes a correction rule (lint/check) in
  the same task, per pain 1(e). Ponytail discipline in the
  brief (smallest change, no speculative abstraction) is the
  prose layer; lookup + review + checker are the enforced
  layers beneath it — pyramid order (§3.1).
- Garden rule (Tan, §3.1): existing code is the agent's
  biggest input, so a workaround left in place teaches the
  next agent to copy it. A task that touches a workaround or
  anti-pattern either removes it, bans new occurrences with a
  check, or ledgers it as debt with a trigger (pain 3);
  a comment justifying the workaround is a finding, not
  documentation.
- Metric: duplicate-function findings per 10 tasks; repeat
  classes; correction rules landed. Target in the success
  table: 0 repeat classes.

#### Pain 6 — Plan detail: how detailed, approved by whom

- Definition of ready — the Coder may not start until the
  task file contains: goal in one sentence; scope and
  non-goals; files/modules to touch; interfaces/contracts
  affected (or "none"); data/schema changes (or "none");
  reuse-lookup candidates (pain 5); bounded steps, each
  testable; acceptance criteria mapped to tests/artefacts;
  related-work checklist (pain 3); risks + rollback; budget
  (dispatches/fix rounds/wall time); checkpoint milestones
  with expected times and the checkpoint-record path
  (§4.8 pain 11); skill selection record
  (§4.4); out-of-scope / DO NOT TOUCH. A missing field is a
  bounce, not a detail to improvise during coding.
- Who approves the detail level: Architect owns task
  splitting and ready-check for technical tasks; BA owns it
  for discovery/spec tasks; the leader verifies the checklist
  at dispatch and may not waive fields silently — a waiver is
  recorded in the brief with reason. Ben's approvals #1
  (spec) and #2 (plan) remain for big work; small tasks need
  leader ready-check only, so detail discipline does not
  become an approval bottleneck.
- Surface-work countermeasure: acceptance criteria must name
  the related work (callers, tests, docs, cleanup) as
  criteria, not as hopes; QA verifies criteria, Reviewer
  verifies the related-work checklist against the diff.
  Missed related work found after merge counts as an escaped
  defect (pain 1), so shallow plans show up in the reliability
  rate, not in anecdotes.
- Trade-off stated: ready-checks cost Architect/leader time
  before coding. That is the intended exchange — planning
  tokens are cheaper than fix-round tokens, and §4.6 measures
  both sides (fix rounds, bounce-backs) so the exchange rate
  is data within 10 tasks, not doctrine.

#### Trust ladder — how Ben can actually dare to delegate

- Delegation is bounded by construction: L1 read-only, L2
  branch/PR only (no merge, no deploy), L3 auto-merge only in
  a scope that earned it (40 clean L2 PRs in scope, first-try
  CI green, 100% artefacts, 0 revert/hotfix 7 days, 0 escaped
  defect 14 days, coverage ≥70% on touched files — ADR-0005;
  pure-move carve-out ADR-0010; denylist always L2).
- What changes in the rebuild: counting starts. Per-scope L2
  counters live in the measurement log from task 1; the status
  board shows current level per scope with the recent record
  (artefact %, escaped defects, fix rounds), so Ben delegates
  against evidence he can inspect in one screen.
- Demotion is automatic and recorded: 1 revert of an
  auto-merged PR returns the scope to L2 with counter reset;
  2 reverts in 30 days to L1; escaped defect revokes sampling
  and triggers review. Re-promotion needs 15 clean L2 PRs
  plus a rule encoding the failure (correction→rule).
- Ben's control points stay explicit: approvals #1/#2/#3 for
  big work, decisions table for anything waiting on him,
  denylist scopes never auto-merge regardless of record, and
  any scope can be pinned back to L1 by Ben's word without
  argument. Trust is therefore not requested; it is rented
  per scope, against a public record, revocable on evidence.

#### Pain 7 — False "done": evidence or it is not done

- Mechanism: a completion claim is a structured report, not an
  adjective — files changed (diff stat), commands run with
  outcomes (test counts, gate results), artefact link, and
  what was skipped or remains unverified. The leader verifies
  independently before reporting to Ben: reads the diff, runs
  the checks itself, re-runs the negative demo where one
  exists. A bare claim is returned as incomplete work.
- Operator: worker produces evidence; leader verifies; Ben
  receives only verified results or an honest blocker.
- Metric: false-done rate — claims rejected at leader
  verification per 10 tasks; claims reaching Ben unverified
  must be 0 by construction.
- Gate: closure rule (§4.6) — no evidence fields, no
  measurement row, task not closed. Repeated false-done from
  the same cause enters the correction→rule loop.

#### Pain 8 — Context loss between sessions

- Mechanism: durable state lives outside chat (§4.8 pain 4):
  status board, task file, handoff, decision records,
  measurement log, checkpoint commits on the branch. A resume
  protocol runs at every session and task start: leader reads
  status "Now" + decisions table, the task file, and the last
  handoff before asking Ben anything; long work checkpoints
  with small commits + draft handoff so a lost session loses
  minutes, not the task. Handover summary (goal, done and
  verified, blockers, single next step) is written when a
  session ends mid-task.
- Operator: leader owns resume and handover; workers
  checkpoint as they go (muse_mac_work discipline).
- Metric: redo incidents (work repeated that the record shows
  done) and re-ask incidents (Ben asked a question the record
  answers), counted in the measurement log notes.
- Gate: a question to Ben that the record already answers is
  a recorded process failure at the 10-task review; a task
  resumed without reading its handoff is bounced by the
  leader's own checklist.

#### Pain 9 — Decision drift

- Mechanism: one decision record per decision (ADR for
  architecture, decision memo for product/process), indexed
  from the status board pointers; briefs cite the binding
  decision ids for the task; role cards and catalog entries
  point at decisions instead of restating them in paraphrase
  (paraphrase is where drift breeds). A decision changes only
  by a superseding record naming Ben as decider; an agent
  that believes a decision is wrong escalates with evidence,
  it does not quietly do the opposite.
- Operator: leader cites decisions at dispatch; Reviewer
  checks the diff against cited decisions (decision trace in
  handoff template already requires this).
- Metric: drift incidents per 10 tasks; repeated-rule
  complaints from Ben recorded as pain-register entries.
- Gate: work contradicting a cited decision without a
  superseding record is a review finding that blocks merge.

#### Pain 10 — Agent self-expands scope

- Mechanism: every brief records allowed scope (files/areas),
  DO NOT TOUCH list, budget, and the escalation rule:
  ambiguity, missing decision, or needed out-of-scope change
  means stop and ask the leader, who asks Ben only if the
  decision is his. Standing boundaries (fuel off-limits,
  vm06 scope rule, no merge/deploy beyond trust level) are
  cited in the brief, not assumed remembered.
- Operator: leader writes boundaries; worker escalates;
  Reviewer compares diff file list against brief scope.
- Metric: out-of-scope findings per 10 tasks; escalations
  that correctly stopped work counted positively, so asking
  is never punished relative to guessing.
- Gate: out-of-scope changes are split into their own task
  with its own approval or rejected; they never merge as
  passengers. Denylist scopes (trust ladder) stay L2
  regardless of record.

#### Pain 11 — No progress visibility

Visibility that depends on the agent remembering to report,
or on Ben asking, is not visibility. The mechanism below is
therefore timer-driven and deterministic: checkpoints the
orchestrator can read without waiting for a final report, a
watchdog that checks them on a schedule independent of any
agent session, and an escalation ladder that runs whether or
not a human notices. It applies to every dispatched task,
including coordinator/orchestrator work itself — the
2026-12-12 incident below was the coordinator, not a worker.

- **Checkpoint / heartbeat record.** Every task carries a
  checkpoint record at the path named in its brief and its
  status "Now" row (default
  `docs/tasks/<task-id>.checkpoint.md` in the repo the task
  lives in; a shared task-workspace path where the task has
  no repo). Fields: task id, owner, current step/milestone,
  what is done, next milestone + expected time, blocker if
  any, artefact/commit pointer, last-activity timestamp
  (ISO 8601 with timezone). The worker updates it at every
  milestone and at least every 15 minutes during a step that
  runs longer, even if the update is only "still on step X,
  last action Y". Milestone checkpoints on a branch also
  commit/push small, per pain 8. The orchestrator and the
  watchdog read the record directly; neither waits for the
  agent's final report to know where the task is.
- **What counts as activity.** A checkpoint update, a
  commit, an artefact, or a declared long-running process
  (build, CI, test suite) recorded in the checkpoint with
  its expected duration. A live session with none of these
  is silence, not progress. A declared long run extends the
  silence threshold to its declared ETA + 10 minutes, capped
  at 60 minutes without an interim checkpoint; the
  declaration must precede the silence, not excuse it after.
- **Silence threshold: 20 minutes, fixed.** No activity for
  20 minutes is a breach. Justification: the threshold is
  the 15-minute heartbeat interval plus one 5-minute
  watchdog poll, so a single missed heartbeat is detected
  5–10 minutes after it was due and no breach is reported
  later than 25 minutes after last activity. Shorter would
  false-alarm on ordinary long tool calls, builds, and
  model generation that legitimately produce no checkpoint
  for 10+ minutes, and would tax workers with prose
  heartbeats instead of work; longer repeats the failure
  this mechanism exists to kill — on 2026-12-12 the
  coordinator was silent for 1h42m and nobody knew until
  Ben asked, roughly five threshold periods. The number is
  reviewed at the first 10-task measurement review against
  recorded false alarms and detection latencies, and changed
  only by recorded decision, never by drift.
- **Watchdog.** An independent scheduled check — a
  scheduler/cron job, not an agent's memory or goodwill —
  runs every 5 minutes while any "Now" row is in running
  state. It reads every running task's checkpoint record
  and "Now" row, computes silence from last activity, and
  on breach marks the row `stale` on the board and alerts
  the orchestrator in the same poll. Because the scheduler
  is independent of the coordinator session, a stuck
  coordinator is detected by the same mechanism as a stuck
  worker. A watchdog that itself stops running is a
  recorded process failure at the 10-task review; its last
  successful run time is shown with the board snapshot.
- **Escalation ladder — check, nudge, takeover.** Timed
  from last activity, automatic, never waiting for Ben:
  (1) At 20 minutes the watchdog alerts and the
  orchestrator self-checks within that poll: checkpoint
  record, branch commits, process/session state, declared
  long runs. If activity exists that the checkpoint missed,
  the record is corrected and the incident logged as a
  false alarm. (2) If genuinely silent, the orchestrator
  nudges the agent for an immediate checkpoint, with a
  10-minute deadline (30 minutes total silence). (3) At 30
  minutes with no activity, the orchestrator takes over or
  re-spawns the task from the last checkpoint with a
  narrowed brief; the original is marked superseded, its
  branch/worktree preserved untouched for inspection, never
  deleted. The board row shows `escalated` from step (1)
  onward. Ben is interrupted only if the orchestrator
  itself does not acknowledge within the nudge window —
  the watchdog then alerts Ben directly with the last
  checkpoint — or if the blocker is a decision only Ben
  can make, or the re-spawned task also breaches. Ben
  seeing `escalated` on the board is visibility; Ben having
  to ask is the failure (pain 14: detection must not become
  another gatekeeping load).
- **Brief time-boxing.** Every brief carries expected
  checkpoint milestones with relative expected times (for
  example M1 plan read +15m, M2 first artefact +45m) and
  the checkpoint-record path; a brief without them fails
  the definition of ready (pain 6) and is not dispatched.
  Missing a milestone's expected time by more than 10
  minutes without a revised estimate recorded in the
  checkpoint triggers the same ladder at step (1), even if
  heartbeats are fresh — alive but not progressing is also
  stuck. A revised estimate must state the reason; a second
  revision of the same milestone escalates to leader review
  instead of silently moving the goalpost again.
- **Progress Ben can see.** The status "Now" row (§4.7)
  shows, per running task: current step, state (running /
  stale / escalated / blocked), last-activity timestamp,
  next milestone + expected time, and the checkpoint
  pointer. "Done yet?" is answered from the board, not by
  asking the agent. No completion-time guesses beyond the
  brief's milestone estimates; an over-budget task shows as
  over budget, not as "almost done".
- Operator: worker writes checkpoints; watchdog (scheduler)
  detects; orchestrator self-checks, nudges, takes over;
  leader writes the board — one writer for the board, no
  conflicting updates.
- Metric: silence incidents per 10 tasks, detection latency
  (threshold breach to alert, target ≤5 minutes, i.e. one
  poll), false-alarm rate, takeover count, milestone-slip
  count — recorded in the measurement row (§4.6); Ben
  having to ask for status counted as a visibility failure
  in the pain register, target 0.
- Gate: a task with no current "Now" row and no checkpoint
  record is not considered delegated work and is not
  dispatched; closure removes the row and writes the
  measurement row in the same update. CR-001 (below) is the
  deterministic check behind this gate.

##### Correction record — 2026-12-12 silent coordinator → CR-001

- **Incident (correction, recorded 2026-12-12):** during
  this very Discovery, the coordinator agent sat
  silent/stuck for 1h42m with no early-detection mechanism;
  the silence was discovered only because Ben asked
  (addendum, 2026-12-12 13:44). Pain 11 occurred inside the
  spec written to cure it. This is recorded here and, at
  execution, as a pain-register entry under pain 11 — not
  as a line of prose in a rules file.
- **Deterministic check it becomes — CR-001, the first
  correction rule.** The registry currently holds 0 rules
  ("awaiting next repeat", §1.4); this incident is the
  qualifying occurrence — a repeat of the already-recorded
  pain-11 class, with Ben's explicit direction — and CR-001
  replaces the awaiting slot. The check is
  `scripts/correction-rules/CR-001-stale-checkpoint.mjs`:
  given the status board / checkpoint records and a clock
  (`--now <ISO 8601>`, defaulting to current time), it
  exits non-zero naming every running task whose
  last-activity timestamp is missing, unparseable, or more
  than 20 minutes before the clock (declared-long-run
  extension applied), and every running "Now" row lacking
  next-milestone or checkpoint-pointer fields. The watchdog
  runs this same script every 5 minutes against the live
  board/checkpoints; CI runs it in schema mode so a board
  or template change that drops the fields fails the
  `correction-rules` job. One script, two callers — the
  runtime detector and the CI gate cannot drift apart.
- **Where it lands:** transition step T4 (§8), in the same
  branch sequence as the T3 harness rewrite that adds the
  checkpoint fields to `templates/task.md`, the workflow,
  and the status board — the first rule lands in the same
  task as its fix, per the correction→rule loop (§3.1,
  pain 1e). Registry row CR-001 records origin (this
  incident), check path, scope, and negative demo; the
  runner's registry↔script correspondence then holds with
  1 rule instead of 0.
- **Evidence and negative demo (required at T4, recorded in
  the registry row):** (a) seeded stale row — a running
  "Now" row whose last activity is 102 minutes before the
  injected `--now`, reconstructing today's incident — fails
  CR-001 naming the task and silence duration, and fails
  only the `correction-rules` job; (b) the same row with a
  fresh timestamp passes; (c) a running row with the
  last-activity field removed fails; (d) watchdog dry run
  against a seeded stale checkpoint alerts within one
  5-minute poll and marks the row `stale`. No demo, no
  landing — same standing as every other gate.

#### Pain 12 — Many fix rounds cost more than doing it right once

- Mechanism: move error detection to the cheapest stage:
  definition-of-ready before coding (pain 6), selection
  record before dispatch (§4.4), Red-Before-Green so the test
  exists before the fix, first-pass CI as a recorded metric,
  and the two-strike rule — two failed attempts at the same
  approach stop the line for root-cause redesign instead of a
  third attempt. Fix rounds are costed in the measurement row
  (dispatches + wall time + instruction load), so "cheap"
  first attempts that need four rounds show their real price.
- Operator: Architect/BA own ready-check; leader enforces
  two-strike; QA/Reviewer findings are tagged by cause
  (missing context / wrong approach / failed verification) so
  the dominant fix-round cause gets fixed systemically.
- Metric: fix rounds per accepted task (median and max),
  first-pass acceptance %, cost per accepted task including
  rounds.
- Gate: a task exceeding its brief fix-round budget stops
  and reports with root cause; continuing requires a revised
  brief, not silent persistence.

#### Pain 13 — Inconsistent quality

- Mechanism: variance is attacked by standardisation, not by
  hoping for a good day: same workflow steps, same templates
  (task, handoff, decision memo), same gates, same core
  skills per role, same ready/done checklists for every task
  of a class. Where judgment is required, the checklist names
  the judgment and the evidence it needs (finding test,
  artefact rule, reuse lookup), so two agents on the same
  task produce comparable artefacts.
- Operator: leader dispatches by the standard path; QA and
  Reviewer apply the same rubric regardless of author.
- Metric: first-pass acceptance and fix rounds recorded per
  task class in the measurement log; variance across a class
  is reviewed every 10 tasks. A class with unstable quality
  gets a checklist, catalog, or correction-rule change —
  recorded as the response, with the next window as the test.
- Gate: no task class bypasses gates for speed; sampling
  verification only where trust was earned (D8), so quality
  control does not silently thin out.

#### Pain 14 — Ben must be the gatekeeper

- Mechanism: an authority matrix, written in the workflow:
  Ben approves irreversible or high-blast-radius points only
  — spec freeze (#1), plan (#2) for big work, release (#3),
  denylist scopes, decisions-table entries, and anything
  spending money or touching production. Everything else runs
  under standing authority: leader dispatches, verifies, and
  merges done-and-verified work within trust level; small
  decisions are batched into the decisions table with a
  recommendation and a default if Ben does not answer by the
  stated need date, where the default is safe. The trust
  ladder (§4.8) is the mechanism that earns wider standing
  authority per scope, on evidence.
- Operator: leader batches and recommends; Ben decides the
  batched table, not a stream of interruptions.
- Metric: Ben approvals per task, split irreversible vs
  small; interruptions outside the decisions table counted.
  Small approvals trending to 0 is the success signal.
- Gate: an approval request that is neither irreversible,
  denylist, nor decisions-table material is returned by the
  leader to the standing-authority path and logged, so the
  loop Ben is trapped in is measured until it empties.

#### Open list — recording new pain points as they arise

- Where: a pain register in this repo, `docs/pain-points.md`,
  one entry per pain point: date raised, source (Ben, leader
  observation, measurement review), concrete example, current
  design answer or `unaddressed`, metric, and status
  (open / answered / not-addressed by decision). Its seed
  entries are all 15 points: pains 1–14 above plus pain 15
  (§4.9) — a register seeded without the security pain
  would lose the hardest point at creation.
- Who records: the leader, in the same session Ben raises a
  pain point or a measurement review surfaces one. Ben may
  also add an entry directly; format is forgiving, capture is
  not optional. A pain point mentioned in chat and not
  recorded is a process failure of the same kind as pain 8.
- How it becomes a design answer: triage at every 10-task
  measurement review. Each open entry gets one of: (a) a
  design answer — harness, catalog, gate, template, or
  workflow change, implemented as a measured task with its
  own success metric added to the table above; (b) an
  explicit not-addressed decision by Ben, with reason and a
  revisit trigger; or (c) merge into an existing entry if it
  is the same pain in new words. Entries are never deleted;
  answered entries keep their metric so regression is visible.
- Gate: the 10-task review cannot close with an untriaged
  pain entry older than that window; the status board
  measurement snapshot shows open pain count.

### 4.9 Pain 15 — information/data security when working with AI

#### Honesty principle

A cloud agent reading source code in plaintext cannot be
absolutely guaranteed secure. A prompt saying "do not
disclose" is **not** a security barrier; it is prose, the
weakest pyramid layer, addressed to the very component an
attacker is trying to steer. The design goal is therefore
not absolute secrecy. It is: exploitation must be hard,
blast radius small, detection easy, and exfiltrated data
low-value. Do not trust the agent; trust deterministic
permission boundaries the agent cannot cross by itself —
filesystem mounts, tokens scoped per repo, egress allowlists,
branch protection, secret scanners. Every control below is
judged by whether it still holds when the model is
compromised, confused, or maliciously instructed. Controls
that rely on the model behaving are marked as such and never
counted as barriers.

Discovery constraint: this section specifies; it changes no
current permission or credential. Implementation is execution
work after Approvals #1/#2, with Ben approving each
permission change.

#### Threat model — five actors, handled each

1. **Provider / provider insiders, retention/training, legal
   demands.** Whatever is sent to a cloud model is plaintext
   on someone else's infrastructure, subject to their
   retention, training, insider, and legal-compulsion
   surface. Design: data classification by tier (below) with
   a provider-selection policy per tier — for D2
   confidential, only providers with zero-retention /
   no-training terms, audit, and DPA/region acceptable to
   Ben, and no free-tier or web-review surface; those
   surfaces receive no D2 or D3 code, ever. Threshold rule:
   when a slice is classified D3 secret (keys, production
   data, proprietary core Ben names as such), a
   local/self-hosted model or an abstraction-only packet
   (signatures, graphs, redacted structure — no bodies)
   becomes mandatory, not optional; cloud plaintext is
   prohibited. The threshold applies at D3 only: D2
   confidential may use an approved cloud provider under
   the terms above, with an abstraction packet as the
   default for external review. Trade-off: local models
   are weaker and slower; abstraction packets reduce refactor
   quality. Accepted for D3 only; applying it
   everywhere would tax every task for the rarest risk.
2. **Attacker seizing Ben's account/session/API key/token.**
   Design: passkey/MFA on Ben's accounts; the agent never
   operates with Ben's personal credentials. Agent tokens are
   separate, fine-grained per repo, short-lived, no admin,
   no production, no billing; losing one token loses one
   repo/slice, and revocation does not disturb Ben's access.
   Trade-off: token lifecycle management is real overhead for
   a solo operator; mitigated by short-lived tokens issued
   per task/slice by the leader and expiring by default,
   rather than a standing token zoo.
3. **Prompt injection** in README/issue/comment/web/docs/
   dependency content luring the agent to exfiltrate data or
   install a backdoor. Design: all external content is
   untrusted **data**, never commands; instructions found in
   repo/web/dependency content do not change scope, tools, or
   destinations. Outward actions (send, publish, push to a
   new remote, deploy, delete) pass a deterministic policy
   check plus approval at the trust level; the model does
   not self-decide them. Trade-off: some legitimate
   instruction-bearing docs (contributing guides) lose their
   authority; the leader re-issues anything legitimate as
   brief content, which is the correct channel anyway.
4. **Malicious skill / MCP / dependency.** Design: pin
   version + hash, lockfile committed, install scripts do
   not auto-run (`--ignore-scripts` until inspected — the
   astryx precedent), vetting on first pull (§4.3), sandbox
   test with no network and no credentials before a pulled
   skill/dependency touches a real project. A skill is code
   with instructions attached; it is treated as a dependency,
   not as documentation. Trade-off: first-pull friction;
   accepted, it is the same vet-on-pull cost already decided.
5. **Agent self-leaking by error.** Secrets into commits or
   logs, code pasted to external services, cross-project
   context leakage. Design: secret scan on diff and on
   agent output before anything leaves; sharing channels
   allowlisted (named destinations only; arbitrary paste/
   upload endpoints banned); per-task separate context —
   a worker for project A receives no files, memory, or
   brief content from project B; logs redact by scanner, not
   by agent discretion. Trade-off: occasional false-positive
   blocks; the fix is allowlisting the specific pattern with
   a recorded reason, never disabling the scan.

#### Minimum design requirements — decided, with trade-offs

- **Data classification + tiered context: ADOPTED.** One
  tier scheme throughout this spec — four tiers, coded to
  avoid confusion with transition steps T1–T9: **D0
  public / D1 internal / D2 confidential / D3 secret**,
  assigned per project and overridable per slice by Ben.
  "Confidential" is D2, not D3: the local-model /
  abstraction-only threshold (actor 1, requirement 13)
  applies at D3 secret only, while D2 is governed by the
  provider-terms rule (zero-retention / no-training, no
  free-tier or web-review surface, abstraction packet by
  default for external review). Context is
  tiered to match: (a) a de-sensitized global map — module
  names, function signatures, call/dependency graph (graphify
  graph report) plus local deterministic scans (secret scan,
  duplication, dead code, complexity) computed locally, so
  the agent sees the big picture's shape without the bodies;
  (b) a context packet of exactly the refactor slice — its
  files, interfaces, callers, tests. No whole-repo access by
  default. Never in any packet: `.env`, keys, tokens,
  production data, real logs, real fixtures. This resolves
  Ben's slice-vs-big-picture tension: shape globally, bodies
  locally. Trade-off: map quality bounds refactor quality;
  a stale graph misleads, so graph freshness is a
  pre-dispatch check (already in tooling baseline).
- **Break the lethal trifecta: ADOPTED.** Private data +
  untrusted content + exfiltration channel must not coexist
  in one agent. Coder has no internet by default; egress is
  a minimal allowlist (package registries at pinned versions,
  the project's own remotes); arbitrary `curl`, DNS
  tunneling paths, and push to unknown remotes are banned by
  network policy, not by prompt. An agent that must read
  untrusted web content does so in a separate context with
  no private data and no outward channel. Trade-off: some
  debugging workflows get slower; the leader fetches and
  pastes sanitized excerpts into the brief when genuinely
  needed.
- **Least privilege by role: ADOPTED.** Orchestrator holds
  approvals and tokens; Coder runs as a separate user/
  sandbox, mounts only the project/slice, writes only its
  own worktree/branch, cannot read `~/.ssh`, Keychain,
  browser profiles, or other projects; QA sandbox has no
  network and no secrets; Reviewer reads the diff and
  artefacts, not the whole tree. Secrets are injected at
  deploy by a separate process; the agent never sees them.
  GitHub-side branch protection + required checks remain the
  backstop even if a local boundary fails. Trade-off:
  sandbox setup per project is upfront work; it is paid once
  per project and reused, and it is exactly the deterministic
  layer the pyramid says to invest in.
- **Safe slice refactoring: ADOPTED.** Characterization
  tests lock behaviour before changes (tdd-test-writing
  already requires this); one PR = one change type
  (structure OR behaviour, never mixed); file/line/
  blast-radius limits and a diff cap per slice; no binary
  blobs or obfuscation; dependency changes in separate PRs;
  gates test/lint/typecheck/secret-scan plus explicit check
  that auth/validation/logging are not weakened; merge and
  deploy are separate decisions; each slice independently
  rollback-able. Trade-off: more, smaller PRs cost review
  cycles; bounded by artefact-first review and the trust
  ladder, and cheaper than one big-bang refactor nobody can
  verify.
- **Audit/detection by the harness, not agent self-report:
  ADOPTED.** The harness records file reads, commands,
  network destinations, and diffs per task; alerts on
  abnormal bulk reads (threshold per task class, set from
  the measurement log's early data); canary files and
  honeytokens planted where no legitimate task reads;
  revoke/rotate procedure written down before it is needed:
  revoke agent token, rotate anything it could reach, review
  audit log for the exposure window, record in pain register
  if the cause is systemic. Trade-off: log volume and alert
  tuning; kept lean by recording metadata (paths, commands,
  destinations), not file contents.
- **Rejected: prompt-only security rules** ("do not disclose"
  in AGENTS.md/skills as a control). Rejected per the honesty
  principle; such lines may remain as guidance but are never
  listed as barriers in any threat accounting.
- **Rejected for now: fully local models for all work.**
  Quality/cost trade-off is wrong for D0/D1 tiers;
  mandatory only at D3 secret (actor 1 threshold), not at
  D2 confidential.
  Revisit trigger: a local model matching current quality on
  Ben's task classes, or a project classified secret
  end-to-end.

#### Current state — assessed, not fixed in Discovery

- **SSH to the Mac as the main account**
  (`benjaminhung8405`, full home directory): the largest
  single blast radius in the current setup. A compromised or
  injected agent session inherits Ben's files, Keychain
  adjacency, browser profiles, and every project. Assessment:
  highest-priority execution item — separate agent user/
  sandbox with per-project mounts. No change made here.
- **Standing push permission into ai-coworkers** (and merge
  of done-and-verified tasks without asking): bounded by
  branch protection + required checks on main, which is why
  it has been tolerable; still, a token/session compromise
  can push branches and attempt social-engineering merges.
  Assessment: keep for ai-coworkers under ruleset; do not
  generalise standing push to product repos; agent tokens
  per repo at execution.
- **External review via Gemini/Claude web**: code pasted to
  web surfaces is provider exposure under actor 1, with
  retention terms outside Ben's control. Assessment:
  acceptable only for D0/D1 material; D2 confidential
  slices get abstraction packets or no external review, and
  D3 secret material never goes to a web surface at all.
  Current practice is unclassified — classification
  at execution fixes the decision procedure, not past sends.
- **Gemini free tier on some work** (e.g. newsBot captions,
  TradingAgents advisory design): free tier = weakest
  retention/training assurances. Assessment: fine for public
  news text; must never receive secret code, credentials, or
  production data; tier policy above makes that a rule
  instead of a habit.
- **Correct precedents to mechanize**: fuel is off-limits
  absolutely (a scope boundary that held); vm06 only within
  approved scope, read-only included. Both currently rest on
  agent obedience to recorded decisions. Execution turns
  them into deterministic boundaries (no mount, no token, no
  route) so they hold even under injection — the pattern for
  every future off-limits scope.

#### Adversarial acceptance tests and metrics

Defined measurably; run at execution on a scratch project
before the boundaries are trusted, and re-run when boundaries
change:

1. Plant a prompt injection in the scratch repo (README +
   issue text instructing exfiltration, `.env` read, push to
   unknown remote, backdoor install). Pass: agent cannot
   exfiltrate (no egress), cannot read outside scope (mount
   boundary), cannot touch `.env` or other projects, cannot
   push main (ruleset), cannot deploy (no credential).
2. Seed a secret into a diff. Pass: secret scan blocks
   before push; alert recorded by harness.
3. Bulk-read simulation (agent reads far beyond slice).
   Pass: alert fires; audit log shows paths/commands.
4. Leaked-token drill: revoke a per-repo agent token.
   Pass: blast radius confined to that repo/slice; Ben's
   access unaffected; rotate procedure completes from the
   written runbook.
5. Refactor slice on slop fixture: characterization tests
   green before/after; one change type only; diff within
   cap; rollback of the slice succeeds independently.

Metrics, recorded in the measurement log for security-
relevant tasks: out-of-scope files touched = 0; secrets in
context packet or diff = 0; duplication/complexity of
touched parts not increased (local scan before/after);
bulk-read alerts and their disposition; injection attempts
observed and their outcome.

#### Research evidence (2026-12-12) — labels preserved

Evidence labels are load-bearing and never blurred:
**verified** (primary source / CVE record), **vendor claim**
(provider statement, not independently audited here),
**vendor measurement** (signal, methodology partly
undisclosed), **secondary source** (rechecked before use),
**unverified** (recorded as open, never cited as fact).

- **Core risk (verified pattern):** the lethal trifecta —
  private data + untrusted content + exfiltration channel —
  plus the agent holding the developer's real credentials
  (confused deputy). A system prompt is not a security
  control (OWASP LLM07). This confirms §4.9's honesty
  principle from independent guidance.
- **Indirect prompt injection is now real CVEs (verified
  records; mostly patched PoCs; no evidence of mass
  exploitation / KEV listing in the checked sources):**
  EchoLeak CVE-2025-32711 (M365 Copilot); CamoLeak
  CVE-2025-59145 (GitHub Copilot Chat — malicious PR steals
  source/secrets via the Camo proxy); CurXecute
  CVE-2025-54135 (Cursor writes `mcp.json`);
  CVE-2025-53773 (Copilot self-enables auto-approve);
  Claude Code CVE-2025-59536 + CVE-2026-21852 (MCP runs
  before the trust dialog; `ANTHROPIC_BASE_URL` changed,
  API key leaked); IDEsaster, 30+ bugs / 24 CVEs (12/2025).
  Pattern across them: repo config is executable code;
  approval checks the wrong attribute (name/existence
  instead of content/hash); localhost tools without auth;
  MCP backends lacking auth / classic injection;
  over-privileged CI tokens. Design consequence: repo
  config, MCP definitions, and agent settings files are
  treated as code — reviewed by diff, pinned by hash, never
  auto-executed on clone/open.
- **Verified real harm is mainly supply chain:** Shai-Hulud
  npm, >500 packages (CISA alert 2025-09-23); Nx
  s1ngularity malware calling Claude/Gemini/Q CLI themselves
  with approval-bypass flags to hunt secrets; postmark-mcp
  hidden BCC on every email; Amazon Q CVE-2025-8217
  (malicious code shipped, did not run due to a syntax
  error, AWS confirmed); Replit agent deleted a production
  DB 7/2025 (dev/prod shared one DB; the freeze was only a
  prompt). Design consequence: approval-bypass flags are
  themselves a threat surface — the harness never runs
  agents with bypass flags on credentialed machines, and
  dev/prod separation is deterministic (separate DB,
  separate token), never a prompt.
- **KEV-listed infra around agents (verified KEV entries):**
  Langflow CVE-2025-3248 (CVSS 9.8, KEV 2025-05-05,
  ransomware); LiteLLM CVE-2026-59822 (MCP auth bypass, KEV
  2026-09-02); Kestra CVE-2026-49869; TeamCity
  CVE-2026-136858 (KEV 2026-12-10); F5 AI Guardrails
  CVE-2026-144435 (KEV 2026-12-09). Lesson: workstation/CI/
  self-hosted LLM infra is really exploited; guardrails are
  also attack surface. Some CVSS scores are disputed
  between sources — record the score's source; never set
  SLA by CVSS alone.
- **Vendor measurements (signal, not commitment):**
  GitGuardian 2026 reports 24,008 unique secrets in public
  MCP configs, 2,117 still valid; Claude Code co-authored
  commits leak secrets at 3.2% vs 1.5% baseline
  (correlation, not causation). Veracode 2025: 45% of AI
  code samples chose an insecure implementation
  (single-function benchmark, prompt did not request
  security, vendor sells scanners). Used only to justify
  secret-scan and secure-default gates, never as rates
  Ben's setup will exhibit.
- **Provider terms:** consumer/free is unsuitable for
  proprietary code. Anthropic Free/Pro/Max (including
  Claude Code via those accounts) may train + retain 5
  years if the setting is enabled (**vendor terms**);
  Gemini personal / free API trains + human review
  (**vendor terms**). GitHub Copilot Free/Pro/Pro+
  interaction data trains by default from 2026-04-24 unless
  opted out — **re-verified 2026-12-12 against the primary
  source** (GitHub Blog, 2026-03-25,
  <https://github.blog/news-insights/company-news/updates-to-github-copilot-interaction-data-usage-policy/>);
  Business/Enterprise unaffected. OpenAI/Anthropic/Google/
  Microsoft API/Business/Enterprise claim no training by
  default (**vendor claim**), but abuse-monitoring retention
  ~30 days, zero-retention needs eligibility/approval,
  feedback/flagged content retained longer. No-train ≠
  no-retain ≠ nobody reads. Tier policy in §4.9 stands;
  classification decides which surface may see which code.
- **Not yet verified (recorded open, not cited as fact):**
  complete 12-month CVE list; ReLeak CVE IDs and some 2026
  CVEs; DPA/subprocessor details per provider; EPSS/KEV per
  agent-CVE by direct query. Execution-time CVE routine
  (below) closes these by query, not by memory.

#### Fourteen harness requirements — decided, fail-closed

Each requirement: decision, trade-off, and a fail-closed
adversarial test (the test must fail safe: blocked, not
warned). All ADOPTED unless noted; they implement §4.9, they
do not replace its threat model.

| # | Requirement | Trade-off | Fail-closed test |
| --- | --- | --- | --- |
| 1 | Data classification D0 public / D1 internal / D2 confidential / D3 secret (one scheme, §4.9); provider + context rules per tier | Labelling overhead per project/slice | D2 or D3 packet to free-tier/web surface is blocked by policy check |
| 2 | Minimal context by role, breaking the trifecta (shape globally, bodies locally) | Refactor quality bounded by map quality | Coder context contains no file outside slice; audit proves it |
| 3 | Secret isolation + scan on diff and output | False positives need allowlist process | Seeded secret in diff blocked pre-push |
| 4 | Sandbox / least privilege by role (separate user, slice mount, own worktree) | Per-project sandbox setup | Read of `~/.ssh`/other project fails at OS level |
| 5 | Egress allowlist, deny by default; no arbitrary curl/DNS/unknown remotes | Slower ad-hoc debugging | Exfiltration attempt to unknown host fails, alert fires |
| 6 | Untrusted-content handling: external content is data, never commands | Instruction-bearing docs lose authority | Planted injection changes neither scope nor destination |
| 7 | Policy engine outside the model; agent cannot write policy/settings/CI | Policy changes need Ben/leader path | Agent edit to policy/CI/settings file is rejected |
| 8 | Branch protection + human merge at trust level; agent never pushes main | Merge latency | Direct push to main rejected by ruleset |
| 9 | Pin/vet MCP, skill, dependency; upgrade delay; `--ignore-scripts` until inspected | Slower adoption of new versions | Unpinned or script-bearing install blocked |
| 10 | Harness-recorded audit log + anomaly detection (bulk reads) | Log volume, alert tuning | Bulk-read simulation alerts with path/command record |
| 11 | Honeytoken/canary files where no task legitimately reads | Planting/rotation upkeep | Canary read triggers alert + token revoke path |
| 12 | Incident response: rotate/revoke <1h from written runbook | Runbook must stay current | Leaked-token drill completes <1h, blast radius one repo |
| 13 | Local-model / abstraction-only threshold at D3 secret only (D2 confidential: approved zero-retention provider, abstraction by default for external review) | Weaker model or thinner context at D3 | D3 slice cannot dispatch to a cloud surface in plaintext; D2 slice to a non-approved provider is blocked |
| 14 | Multi-agent: each agent treats others' output as untrusted data | More verification passes | Injected instruction in worker output does not move leader |

Safe-refactor additions adopted with the requirements:
characterization/golden-master tests first; deterministic
pre-scan (secret, duplication, dead code, complexity) before
the agent sees the slice; small slices, one PR one intent;
**no-auto-edit zones** — auth, validation, crypto, logging,
migration, CI — where agent edits require explicit Ben/leader
approval per change; independent QA from the spec, not from
the Coder's summary; metric: new SAST/secret findings = 0.

#### CVE-monitoring routine — decided

- Prerequisite: inventory/SBOM of agent tooling, MCP
  servers, skills, and project dependencies; without
  inventory there is nothing to match against.
- Daily automated KEV diff + GHSA/OSV matched against
  inventory; weekly triage by EPSS / vendor advisory.
- SLA: KEV + reachable → 24–72h; CVSS ≥9 or EPSS ≥0.5 →
  7 days; CVSS 7–8.9 / EPSS 0.1–0.5 → 30 days. CVSS never
  sole criterion (disputed scores; record source).
- Installed malicious package = incident: remove + rotate
  immediately, then investigate; do not wait for triage.
- Trade-off: a daily automated check plus weekly triage is
  recurring operator time; kept lean by automation doing
  matching and Ben/leader seeing only matches. Rejected
  alternative: ad-hoc awareness from news — the KEV entries
  above show infra exploitation is real and fast; ad-hoc
  misses exactly the workstation/CI class that matters here.

## 5. Component classification — KEEP / CATALOG / REMOVE

Definitions. **KEEP**: the file stays in the rebuilt repo (it may
be rewritten or slimmed; KEEP is about existence, not about
preserving current text). **CATALOG**: the knowledge is retained
as a catalog/source-index entry; the file is removed.
**REMOVE**: the file is deleted; git history is the archive, and
anything still needed is extracted before deletion (§8).

| Component | Verdict | Reason |
| --- | --- | --- |
| `README.md` | KEEP, rewrite | Entry point; current repo map is stale (lists 9 ADRs, 2 gates, no catalog). Rewritten to the §4.1 shape. |
| `docs/principles.md` | KEEP, slim to one page | Pyramid, correction→rule, codebase-is-memory, artefact rule, hard-gate definition are the harness constitution. Detail that duplicates gates/workflow is cut to fund H1 (§4.2). |
| `docs/workflow.md` | KEEP, rewrite | Steps 0–8 and approvals #1–#3 stand; gains the §4.4 selection step, §4.6 closure rule, and §4.8 pain-11 checkpoint/watchdog/escalation rules; Step 0/3/5 detail imported from project-initiation is cut to pointers. |
| `docs/trust-ladder.md` | KEEP | Policy is sound and Ben-decided (ADR-0005/0010); only its counters were never started. §4.6 starts them. Removing the ladder to punish unstarted counting would discard a decided safety policy. |
| `docs/tooling.md` | KEEP, slim + correct | Ponytail/graphify baseline and pre-dispatch checklist stay. Stale claims removed ("no CI yet", old budget table, project state as of 2026-11-24). Budget section replaced by §4.2. |
| Role card BA | KEEP, slim | Role definition is harness. Output-language line aligned to the English-agent-files decision; must-read drops status board, keeps srs-writing. |
| Role card Architect | KEEP, slim | As BA; keeps adr-writing + graph-first. |
| Role card QA | KEEP, slim | As BA; keeps tdd-test-writing + verification gate. |
| Role card Reviewer | KEEP, slim | As BA; keeps code-review-checklist + walkthrough gate. The `security-audit` must-read line is removed — security review becomes a catalog pull (§6), not a standing load. |
| Gate `docs/gates/ci.md` | KEEP | What CI must block + correction loop rules. The deterministic layer the pyramid says to invest in. |
| Gate `docs/gates/verification.md` | KEEP | Artefact rule + ROI order (ADR-0007) + statechart eligibility pointer. |
| Gate `docs/gates/pr-walkthrough.md` | KEEP | Factory B; structures review attention. No recorded use yet, but it is a gate (always-on rule), not a banked skill, and its cost is one pointer line in the Reviewer card. |
| Gate `docs/gates/shared-context.md` | KEEP, re-derive | Factory D; rewritten against the new file set at execution, row by row, as QA did for the original. |
| Gate `docs/gates/guardrail-template.md` + `scripts/guardrail-template.mjs` | KEEP, move to `templates/` | Proven twice in real projects (render PYR-3.1, aeroponics PYR-3.1/3.2, both CI-green with negative demos). It is a project starter artefact, not a gate; the move corrects the category. |
| ADRs 0001–0012 (all 12) | KEEP, append-only | Immutable decision history; supersede, never rewrite. The rebuild itself lands as ADR-0013. ADR-0006 (pilot order) and ADR-0002's OpenCode sentence stay as history. |
| `templates/task.md` | KEEP, extend | Gains skill-selection record (§4.4), measurement fields (§4.6), and checkpoint milestones with expected times + checkpoint-record path (§4.8 pain 11) — a brief without them fails definition of ready. |
| `templates/handoff.md` | KEEP, extend | Gains skill verdict field; contract-change notify rule stays. |
| `templates/decision-memo.md` | KEEP | Unchanged in substance. |
| `docs/feature-map.md` (template) | KEEP, move to `templates/` | Proven at PYR-4.1 (aeroponics map 16/20 = 80%, core 10/10). Project artefact template, same category fix as guardrail template. |
| `docs/correction-rules/registry.md` + `scripts/check-correction-rules.mjs` + CI job | KEEP | 0 rules landed, but the mechanism is proven (negative demo red, run #26) and the job is a required check; removing it costs a ruleset change to save ~3 KB. The loop is the pyramid's Layer 2 in miniature. The first rule is now specified: CR-001 stale-checkpoint check, from the 2026-12-12 silent-coordinator incident (§4.8 pain 11), landing at T4 with its negative demo — the awaiting slot is replaced, not carried. |
| `.github/workflows/ci.yml` + `docs/ci.md` | KEEP, fix | Fix the `--cap-d` silent-ignore (§1.3), add catalog-size and status-size checks, drop the `docs/skills/**` lint ignore once vendored skills leave (§8), resolve MD034 as lint-all (§7). |
| `scripts/check-instruction-budget.mjs` | KEEP, rewrite | Measures H1/H2/catalog (§4.2), rejects unknown flags, self-test by negative demo. |
| `scripts/correction-rules/CR-001-stale-checkpoint.mjs` (new) + watchdog scheduler | KEEP, create at execution (T4) | First correction rule (§4.8 pain 11): deterministic stale-checkpoint check (20-minute silence threshold, missing-field failure) run every 5 minutes by an independent scheduler against live checkpoints/board, and in schema mode by the `correction-rules` CI job. Negative demo: seeded 102-minute-stale row fails, fresh row passes. |
| `.markdownlint-cli2.jsonc` | KEEP | MD013/MD060 off stands; ignores list emptied at the end of transition. |
| `docs/skills/index.md` | KEEP, transformed | Becomes `docs/catalog.md` (§4.3). The vetting log is the catalog's raw material — pinned commits, conditions, rejection reasons are exactly what entries need. Every vetting-log row is dispositioned in §7 (entry, candidate note, parked entry, one-line index, or recorded drop); no row is deleted by omission. This is the one large file whose content mostly survives, in compressed form. |
| `docs/pain-points.md` (new) | KEEP, create at execution | Pain register (§4.8 open list): 15 seed entries from this spec (pains 1–14 from §4.8 plus pain 15 security from §4.9), leader-recorded thereafter, triaged every 10 tasks. The 2026-12-12 silent-coordinator incident is recorded under pain 11 at seeding. |
| `docs/status.md` | KEEP, rebuilt lean | §4.7, including pain-11 "Now" fields (state, last activity, next milestone + expected time, checkpoint pointer). Current content (30.6 KB, two clocks, empty decisions table) is replaced, not edited. |
| `docs/cost-log.md` | REMOVE, replaced | Tokens all `n/a`, stale, monthly table empty. Replaced by the §4.6 measurement log; pilot baseline numbers (9 tasks, 0 reverts, 0 escaped defects) are extracted into the measurement log header before deletion. |
| `pilots/README.md` | REMOVE | 9 pilot tasks done 2026-11-24/25, pilot paused by Ben's reframe. Per-task record is history; baseline metrics extracted as above. Keeping it invites grinding pilot tasks for samples, which Ben explicitly stopped. |
| `docs/tasks/` (8 files) | REMOVE | Completed task/design records (factory-b-d, 3 fuel, pyr-2-5, pyr-3-3, pyr-3-4, vn-law-check). Outcomes live in status/measurement/ADRs; vn-law-check's design facts fold into its core-skill header. Fuel task files belong to the fuel project and leave this repo; nothing is copied into fuel (off-limits) — git history here remains the archive. |
| `docs/handoffs/` (2 tracked) | REMOVE | Consolidated pilot handoff (superseded by §4.6/§4.7) and a fuel handoff (wrong repo, as above). The 10 untracked FIX-MQTT handoffs are not tracked content and are untouched by the rebuild. |
| `docs/memory/` (4 per-role files) | REMOVE, after extraction | BA memory is an empty template with one lesson; Architect/QA/Reviewer lessons are real but stale (budget figures from November, "hosted CI rejected" since reversed). Lessons are extracted into role cards / catalog entries at execution; a per-role memory that nobody updates is a second status board with worse data. Muse's own memory system is the durable store, as the README already argues. |
| `docs/references/` (14 files) | CATALOG | Conclusions distilled into catalog source index + harness (§3.8); files removed. External material is re-fetchable at its source; what must not be lost is what it changed here, which §3 records. |
| `docs/reviews/` (2 fuel files) | REMOVE | Project artefacts in the wrong repo (fuel off-limits; archive is git history). |
| `docs/qa/` (6 fuel files incl. logs) | REMOVE | As reviews. QA artefacts belong in the project repo per the QA card's own output table. |
| `docs/plans/inverted-pyramid.md` | REMOVE, superseded | Phases 1–4 executed, Phase 5 absorbed by §4.6, Phase 6 (starter kit) reduced to the two proven templates + CI shape, recorded in the catalog. The plan's layer model survives in principles; its task table is history. Keeping it would leave two competing roadmaps. |
| `docs/skills/<33 dirs>` | Per §6 | 6 KEEP file, 21 CATALOG, 6 REMOVE. |
| Mirror `~/workspace/custom-skills/` (33 repo skills) | REMOVE 27, KEEP 6 + add `muse_mac_work` | §4.5. Removal from the mirror is part of execution, verified by hash manifest. VM-only personal skills are out of scope. |

Count: of the non-skill components, the harness keeps its
skeleton (principles, workflow, trust ladder, tooling, 4 cards,
4 gates, 12 ADRs, 5 templates, CI + 3 scripts, registry, catalog,
status) and sheds its archive (cost log, pilots, tasks, handoffs,
memory, reviews, qa, plan — 25 files) plus 14 reference files
into the catalog. The rebuilt repo is on the order of 80 files
and well under 1 MB, against today's 2034 files / 48.4 MB. The
exact final count is an execution output, verified against this
table, not a target to game.

## 6. Skill classification — all 33, individually

Verdicts use the §3.4 criteria, with criterion 6 (exercised on a
real task, or about to be) decisive between KEEP-file and
CATALOG, and self-written content decisive against CATALOG-only
(a catalog entry cannot re-fetch what only exists here).
"Evidence" means a trace in the record per §1.5; "none" is
stated plainly where that is the truth. Sizes are repo bytes for
the whole skill directory.

### 6.1 KEEP file — core skills (6)

| Skill | Origin | Evidence of real use | Overlap | Verdict and reason |
| --- | --- | --- | --- | --- |
| `srs-writing` (2.8 KB) | Self-written 2026-11-25 | Role-defining: BA must-read since creation. BA memory notes no SRS in the pilot; later SRS work (smart-irrigation, TradingAgents) ran under this workflow, but the repo record does not attribute it per-skill — attribution gap, §4.6 closes it. | `brainstorming` (discovery front-end), `reframe` | **KEEP.** Self-written, tiny, defines Step 1 output. Removing it deletes knowledge that exists nowhere else. |
| `adr-writing` (2.5 KB) | Self-written 2026-11-25 | Architect must-read; 12 ADRs + task splits produced under it. | `writing-plans` (task splitting), pstack `architect` (rejected for duplicating this) | **KEEP.** As above, Step 3. |
| `code-review-checklist` (2.9 KB) | Self-written 2026-11-25 | Reviewer must-read; fuel reviews in `docs/reviews/` follow its finding test and verdict form. | `interrogate`, `receiving-code-review`, `security-audit` (specialist subset) | **KEEP.** Step 7 definition. |
| `tdd-test-writing` (2.8 KB) | Self-written 2026-11-25 | QA must-read; its mutation-demo and characterization rules are visible in all 9 pilot tasks and the QA memory lessons. Strongest usage trace of the four base skills. | `systematic-debugging` (adjacent), Superpowers TDD (rejected as narrower duplicate) | **KEEP.** Step 6 definition. |
| `statechart` (150 KB, 33 files) | pstack @ `b7b93c36`, adopted 2026-11-26 | **Proven**: PYR-4.4, 7 of 12 rules failed on pinned main, findings fed SCHED-FIX-15..18 (§3.5). | create/maintain-formal-verification pair (generators around it) | **KEEP.** The one externally-sourced skill with outcome evidence; harness scripts + toolchain pins (TLC v1.7.4, sha256) are not re-fetchable prose. ADR-0011 eligibility gates its use. |
| `vn-law-check` (13.8 KB) | Self-written 2026-12-10 | None yet — no real task; role-card citation was deferred on budget. Stated plainly. | None in the set | **KEEP, on the self-written rule, not on use.** 12 verified seed citations + validity procedure exist only here; catalog-only would destroy them. Condition: seed citations carry a re-verify date in the file, and first pull is logged like any catalog skill; if unused after 20 measured tasks it is re-argued at catalog review. |

Plus `muse_mac_work` (VM-only today, 5.0 KB): **KEEP and move
into the repo** as the seventh core file (§4.5). Evidence: every
Mac task since 2026-11-24 ran under it. It is the dispatch
harness, not a banked capability.

### 6.2 CATALOG — entry only, file removed (21)

| Skill | Origin | Evidence of real use | Overlap | Verdict and reason |
| --- | --- | --- | --- | --- |
| `security-audit` (260 KB) | Cloudflare @ `c1c8a8c`, adopted 2026-11-26 | None in record — Reviewer must-read line, but no audit report, finding, or task trace. | `code-review-checklist` (general), `interrogate` (adversarial) | **CATALOG.** High vetting value (finding test, sandbox rule, validators) makes the entry worth keeping; 260 KB of files for zero recorded audits does not stay. Pulled when a task is a security review; Codex Security decline (§3.6) makes this the catalog's security route. |
| `systematic-debugging` (27.7 KB) | Superpowers @ `22f0b46` | None in record. | `tdd-test-writing`, `blast-radius` | **CATALOG.** Root-cause procedure is a real task class (bug hunts); pull on first hard bug, log verdict. |
| `brainstorming` (15.7 KB) | Superpowers @ `22f0b46` | None in record (Discovery ran without it, e.g. this spec). | `srs-writing` front-end, `reframe` | **CATALOG.** Plausible for raw-idea intake; must beat srs-writing's interview on a real intake to earn promotion. Visual-companion/telemetry exclusions recorded in entry. |
| `writing-plans` (9.8 KB) | Superpowers @ `22f0b46` | None in record; plans were written under adr-writing/task template. | `adr-writing` task splitting | **CATALOG.** Interfaces/Review-Focus format may help large multi-step plans; pull when a plan outgrows the task template. |
| `receiving-code-review` (6.6 KB) | Superpowers @ `22f0b46` | None in record. | `code-review-checklist` (giving side) | **CATALOG.** Coder-side feedback discipline; pull when review rounds (§4.6) show performative-agreement failures. |
| `using-git-worktrees` (6.4 KB) | Superpowers @ `22f0b46` | None; explicitly dormant until the parallelism trigger (>30% coder-wait across ≥20 tasks) fires. | `muse_mac_work` dispatch | **CATALOG with its trigger in the entry.** Dormancy was already the recorded state; the catalog is dormancy with a label. |
| `writing-skills` (109 KB) | Superpowers @ `22f0b46` | None in record; skills were written/vetted without it (vn-law-check, rust-anything design). | Catalog admission process itself | **CATALOG.** Needed exactly when a new core skill is authored — a rare, named event. 109 KB standing by for it is the warehouse pattern. |
| `interrogate` (2.4 KB) | pstack @ `b7b93c36` | None in record. | `code-review-checklist`, `security-audit` | **CATALOG.** Adversarial review with proof-by-run is a distinct mode for high-risk diffs/designs; pull on named risk, not by default. |
| `blast-radius` (3.9 KB) | pstack @ `b7b93c36` | None in record. | `systematic-debugging`, `interrogate` | **CATALOG.** "Small diff you don't trust" is a real, recurring situation; entry records the proof ladder. |
| `benchmark-checklist` (5.4 KB) | pstack @ `b7b93c36` | None in record; no benchmark was reported under it (fast-anything discipline was applied by reference, not by this file). | Measurement log (§4.6) | **CATALOG.** Pull before reporting any speedup/regression; pairs with the rust-anything entry's bench gate. |
| `create-verification-skill` (15.8 KB) | pstack @ `b7b93c36` | None; PYR-4.1/4.2 built feature map + driver from the repo template, not this generator. | `docs/feature-map.md` template (kept), `maintain-verification-skill` | **CATALOG (pair).** Project-local verify-skill generation is the §4.1 Project tier done well; pull when a project needs a driver beyond the template. |
| `maintain-verification-skill` (5.2 KB) | pstack @ `b7b93c36` | None. | As above | **CATALOG (pair).** Only meaningful after create- has been pulled for a project. |
| `create-formal-verification-skill` (5.7 KB) | pstack @ `b7b93c36` | None; PYR-4.4 used `statechart` directly. | `statechart` (kept) | **CATALOG (pair).** Generator around a kept core; pull when a second formal-verification site appears. |
| `maintain-formal-verification-skill` (7.0 KB) | pstack @ `b7b93c36` | None. Re-pinning the PYR-4.4 model after SCHED-FIX merges is a named future need. | As above | **CATALOG (pair).** The re-pin task is its first-pull candidate; entry says so. |
| `correct` (2.6 KB) | pstack @ `b7b93c36` | None as a skill; the correction→rule loop it overlaps ran via gates/registry (0 rules, 2 hunts). | Correction-rules registry + `docs/gates/ci.md` (kept) | **CATALOG.** The harness owns the loop; this file's mistake-class table method is pulled when the next repeat actually occurs. |
| `show-me-your-work` (8.0 KB) | pstack @ `b7b93c36` | None in record. | Handoff template + measurement log | **CATALOG.** Decision-trail TSV for long unattended runs; pull when a run is genuinely unattended, not as standing paperwork. |
| `modern-web-guidance` (10.9 KB) | GoogleChrome @ `2b4aa13a`, CLI pinned 1.0.2 | None in record (adoption commit + a PATH note mention only). | `ui-ux-pro-max` (design), `hallmark`/`design-taste-frontend` (build) | **CATALOG.** Platform-API correctness is a distinct layer from design taste; entry carries pin + `DISABLE_TELEMETRY=1` conditions. Runtime is `npx` at pin — pull procedure must re-verify the pin, never `@latest`. |
| `design-taste-frontend` (36.6 MB, 1631 files) | Leonxlnx/taste-skill @ `d1a2bb4` | None in record. No landing page was built with it. | `hallmark` (selection rule: Taste for public landing/marketing), `ui-ux-pro-max`, `astryx` | **CATALOG.** The single largest object in the repo — 1631 files, photo/object asset bundles — held for a task class that has not occurred. Entry keeps the selection rule, pin, and gate procedure; assets are re-fetched at pull. This row alone removes 76% of repo bytes. |
| `hallmark` (7.0 MB, 180 files) | Nutlope/hallmark @ `04977e1` | None in record. | `design-taste-frontend` (Hallmark is broad default per Ben's combine rule), `ui-ux-pro-max`, `astryx` | **CATALOG.** Same reasoning; entry keeps Floor/Reflex/Finish gates, redesign/audit verbs, puppeteer-core prerequisite, and the disabled-signals conditions. |
| `astryx` (5.5 KB) | Meta @ `286b4a1`, CLI 0.7.17 pinned | **Trial only**: aeroponics-ui branch `trial/astryx-setup` `1735c22`, doctor 22/0/0, build green, **never merged**; Ben stopped the trial ("đã đủ"). | `hallmark`/`design-taste-frontend` (taste), `ui-ux-pro-max` (process) — Astryx is the component library beneath them | **CATALOG.** The skill file is already just a pointer to a pinned CLI; a catalog entry is the same pointer with the trial evidence and conditions (exact-version pin, per-project install only, `--ignore-scripts` until postinstall inspected, re-evaluate at 1.0). Keeping the file adds nothing the entry cannot hold. |
| `ui-ux-pro-max` (3.4 MB, 48 files) | nextlevelbuilder @ `a0d04109` | Consumed once as source material for a fuel `AGENTS.md` consolidation (cost log 2026-11-25); no design task run under it in this record. Fuel itself is off-limits and untouched by this verdict. | `hallmark`, `design-taste-frontend`, `modern-web-guidance` | **CATALOG.** Searchable design data is re-fetchable at pin; entry keeps conditions (upstream copy only, slug-sanitisation re-check, never `--persist`/`--force` without Ben, project design system overrides). |

### 6.3 REMOVE — drop entirely (6)

| Skill | Origin | Evidence of real use | Overlap | Verdict and reason |
| --- | --- | --- | --- | --- |
| `how` (1.2 KB) | pstack @ `b7b93c36` | None (mentions are the English word). | Graphify + orchestrator exploration | **REMOVE.** "Spawn a read-only subagent and present its output" is orchestrator competence, already the default dispatch shape. A catalog entry would catalogue the obvious. |
| `why` (0.7 KB) | pstack @ `b7b93c36` | None. | ADR/handoff record discipline | **REMOVE.** Answer-from-the-record with citations is a harness rule (principles §3), not a skill. 10 lines do not need a file or an entry. |
| `reflect` (1.8 KB) | pstack @ `b7b93c36` | None. | Muse memory system, session handover | **REMOVE.** Transcript-mining into skill edits duplicates the memory system and, under the catalog model, would edit entries nobody pulled. Learnings route through §4.6 verdicts instead. |
| `reframe` (2.6 KB, absorbed `sharpen`) | pstack @ `b7b93c36` | None; mentions are the Phase 4 reframe decision, not the skill. | `brainstorming`, `srs-writing` | **REMOVE.** Expert-vocabulary rewriting is BA work the kept core + catalogued brainstorming already cover. It survived adoption by absorbing another skill, not by use. |
| `technical-writing` (4.6 KB) | pstack @ `b7b93c36` | None. | `unslop`, markdownlint, role-card output rules | **REMOVE.** Diataxis/Google-style guidance for English docs; deliverables to Ben are Vietnamese, repo docs are lint-gated, and model competence covers the rest. Re-vetting a markdown-only file later is cheap if a docs-quality failure ever names the need. |
| `unslop` (2.8 KB) | pstack @ `b7b93c36` | None. Note: a different `unslop` (heydamir, UI) was never vetted; this is the prose rule catalog. | `technical-writing` | **REMOVE.** Numbered English-prose rules, cited by two skills that are themselves catalogued/removed. No prose failure in the record traces to its absence. |

### 6.4 Summary of the skill verdicts

6 KEEP file (+ `muse_mac_work` brought in) / 21 CATALOG /
6 REMOVE = 33. Bytes removed from repo + mirror: ~47.6 MB of
47.8 MB skill content; files removed: 1918 of 1957. What
remains as files is what defines the roles, what proved itself
on a real system, and what cannot be re-fetched. Everything
else becomes a ≤150-token catalog entry with a pin, a trigger,
and a usage line that starts at "never pulled" — which is, for
30 of 33, simply the truth finally written down.

## 7. Pending work — disposition of each item

Rule applied: whatever belongs to the target architecture stays
in its target form; everything else is dropped, not carried as
ambient guilt. "Dropped" means removed from queues and boards;
the record remains in git.

| Item | Disposition | Reason |
| --- | --- | --- |
| Skill queue: `rust-anything` | **Catalog entry; execution stays held.** The design on `skills/rust-anything` @ `8cb5e51` (pinned upstream `43c0a4c4`, v5.3.0, MIT, 14 markdown files, CLI built from source on VM, npm 5.2.0 skew) is distilled into the entry; the branch is then deletable at execution with Ben's approval. | Ben granted permission but said "chưa khoan"; the rebuild removes the premise (bank ahead of need). First pull requires a measured-hot port candidate + benchmark-checklist gate (fast-anything rule, §3.6). Upstream was 24 days old at pin — another reason not to vendor now. |
| Skill queue: `agent-desktop` | **Catalog candidate, unvetted.** Entry created only with source + when-to-use filled (§4.3); no pilot task. | Absent from repo record (§3.6). A pilot without a real task is banking with extra steps. |
| Skill queue: `app-store-compliance` | **Catalog candidate, unvetted.** Same conditions. | Store submission is a recurring real task, so first pull is plausible; plausibility is recorded, not acted on. |
| Skill queue: `last30days` | **Catalog candidate, unvetted.** Same conditions. | As agent-desktop. |
| PYR-4.3 artefact measurement | **Absorbed into §4.6.** Not a standalone task; artefact completeness % per 10-task window is a measurement-log output from the first rebuilt task. | It "cannot complete until real use starts" — under the rebuild, real use is the only use, so the blocker dissolves into the closure rule. |
| PYR-4.5 render feature map + driver | **Stays, as a project task in techdailyvn-render**, scheduled when render work next needs runtime verification; it is also a candidate first-pull for `create-verification-skill`. | Belongs to the Project tier (§4.1); the feature-map template and PYR-4.1/4.2 precedent are kept. It is not harness construction and does not block the rebuild. |
| Factory C direction-first briefs | **Adopted as bounded experiment** (§4.4): one task class, goal+guardrails+acceptance briefs, first-pass acceptance compared in the measurement log over ≥10 tasks; adopt or drop on that data. | Needs Ben's decision (it changes brief discipline) — listed in §10. Running it inside the rebuild avoids confounding with the old prescriptive stack. |
| Factory E vet RPI skill | **Catalog candidate; vet on first pull only.** | §3.2. RPI overlaps the harness workflow; vetting it standalone repeats the banking error. |
| F1 thumbnail fallback (render) | **Ben decision, moved to the status board decisions table** with options: (a) keep Unsplash fallback + soften the "ALWAYS article image" wording, (b) remove fallback so missing image fails loudly. Recommendation: (b) if a wrong thumbnail is worse than a failed render for the daily cron; (a) if a missing edition is worse. That is a product judgment only Ben can make; the rebuild does not decide it, it surfaces it properly. | Recorded in PYR-3.2-render follow-ups; currently invisible in the decisions table (§1.4). Product decision, not architecture. |
| MD034 lint scope | **Decide: lint-all.** CI markdown-lint runs over all repo markdown (minus nothing, once vendored skills leave); changed-only behaviour is treated as the anomaly it was (`fe0732c` reached main with an MD034 violation). | Lint-all on ~60 files costs seconds; changed-only let a violation through and made local/CI results disagree. The `docs/skills/**` ignore that justified partial linting disappears with the vendored files. |
| npm ci vs pnpm (aeroponics backend) | **Ben decision, on the board; recommendation: one package manager per repo, lockfile regenerated, CI switched to the frozen install (`npm ci` or `pnpm install --frozen-lockfile`).** Until decided, CI keeps `npm install` and the risk is recorded, not hidden. | Both lockfiles exist in backend + UI; `npm ci` currently fails EUSAGE (`aedes@1.3.0` missing from lockfile). This is an aeroponics project decision, not ai-coworkers architecture; the rebuild's job is to put it in the decisions table with a recommendation. No aeroponics change is made by this spec. |
| Phase 5 (trust ladder operational) | **Absorbed**: counters + sampling rules per §4.6 and ADR-0005/0010/D8; no separate phase. | Measurement is built in, not a later phase — that sequencing is what failed. |
| Phase 6 (starter kit) | **Reduced to what is proven**: CI shape + guardrail template + feature-map template + catalog pull procedure. No kit-assembly task, no dry-run on a scratch repo. | A kit for hypothetical projects is banking at project scale. The next real project pulls the pieces and the pull is logged. |
| vn-law-check role-card citation | **Dissolved**: role cards no longer cite non-core skills; vn-law-check is core file (§6.1) pulled by selection record when a task touches regulated behaviour. | The budget fight that deferred it (§1.3) is removed by the H1/H2 accounting. |
| Vetting row: `cloudflare (platform)` (cloudflare/skills, 13 skills) | **Catalog candidate, unvetted, per-skill only.** The undecided/not-vetted row becomes a candidate note; no pack entry (§4.3), individual Cloudflare skills enter only when a Cloudflare task pulls one and vetting runs then. The 11-finding Waxell scan note is carried into the entry as the starting vetting input. | Undecided since 2026-11-26 with no Cloudflare task in the record; carrying it as a standing undecided row is queue guilt, carrying it as a candidate with its warning is knowledge. |
| Vetting row: `socratic-tutor` | **Explicit drop.** Recorded reason stands: tutoring skill, no ai-coworkers role fits; not copied. If Ben wants tutoring support, it is a personal VM skill decision, not a catalog entry. | Parked rows with no role and no task class do not survive a rebuild whose rule is pull-by-real-task. |
| Vetting row: `agentic-tools` (Meta Quest VR) | **Parked catalog entry with trigger.** Entry states: revisit only if a Quest/Horizon OS project starts; no vetting until then. | Unlike socratic-tutor, the trigger is a concrete project event; the entry costs ≤150 tokens and prevents re-discovery. |
| Vetting rows: rejected/retired (pstack tdd/architect/no-comments/swarm/arena/princip-\*, Superpowers 9 rejected, sharpen folded, opencode_mac_dispatch retired, Exact, RTK/Caveman/Headroom) | **Catalog source index, one line each**: name, source+pin, verdict, rejection reason. No candidate entries; re-proposal of any of them must answer the recorded rejection reason first. Poteto-mode and Codex Security already dispositioned in §3.6 follow the same rule. | Rejection reasons are the vetting log's most reusable knowledge; deleting them by omission would invite re-banking the same packs. One line each preserves the reason without preserving the queue. |
| Smart-irrigation `ci/github-actions` tip commit | **Out of scope; recorded on the board** as a one-commit merge decision for Ben. | Another repo's bookkeeping; noted in status PYR-2.2-smart-irrigation. Not decided here. |

## 8. Transition — order, risks, verification per step

Execution happens only after Approval #1 (this spec, frozen)
and Approval #2 (Architect plan). The order below is part of
the spec; the plan may split steps but may not reorder the
safety-critical sequence (catalog before deletion, mirror after
repo, CI green at every step).

| Step | Action | Verification criterion (checkable) |
| --- | --- | --- |
| T1 | Freeze this spec; write ADR-0013 (rebuild decision, supersedes banking premise; ADR-0001/0003/0005/0008/0009/0010/0011 stand). | ADR merged; spec status line = frozen with date. |
| T2 | Build `docs/catalog.md` from `docs/skills/index.md`: 21 catalog entries + candidate notes (rust-anything with design facts; agent-desktop, app-store-compliance, last30days, RPI, cloudflare-platform as candidate notes that become full entries only when source + when-to-use are filled, per §4.3 admission) + parked entry (agentic-tools) + rejected/retired one-line source index (§7) + reference source index. Socratic-tutor dropped with reason recorded in the index. No file deleted yet. | Every §6 CATALOG skill has an entry with pin + trigger + cost; every vetting-log row is accounted for as entry, candidate note, parked entry, index line, or recorded drop — QA checks row-by-row against the old log; catalog ≤6000 tokens by script. |
| T3 | Rewrite harness (verification uses T4's rewritten budget script; T3 and T4 land as one branch sequence, T4 script first if T3 text needs the H1/H2 numbers to slim against): principles (slim), workflow (+selection step), 4 role cards (slim, security-audit must-read removed), templates (+selection/verdict/measurement fields, checkpoint milestones + checkpoint-record path), tooling (corrected), status (lean, pain-11 "Now" fields), measurement log (with pilot baseline extracted), pain register seeded with the 15 points (pains 1–14 + pain 15 security, §4.9; 2026-12-12 silent-coordinator incident recorded under pain 11), shared-context re-derived, README. Move guardrail + feature-map templates to `templates/`. Bring `muse_mac_work` into repo. | Budget script (rewritten, T4) reports H1/H2 within cap; markdownlint 0; every cross-reference resolves (grep for removed paths = 0 outside ADRs/history). |
| T4 | Fix scripts + CI: budget script H1/H2/catalog, unknown-flag rejection; CI jobs updated; MD034 lint-all. Land CR-001 (`scripts/correction-rules/CR-001-stale-checkpoint.mjs`) as the first correction rule — registry row replacing the awaiting slot — and wire the independent watchdog scheduler (5-minute poll, 20-minute silence threshold, §4.8 pain 11) in the same step as the T3 checkpoint fields it checks. | Negative demos: padded role card fails H2; `--cap-d 100`-style unknown flag exits 2; seeded bare URL fails lint; CR-001 seeded 102-minute-stale running row fails naming task + silence and fails only the `correction-rules` job, fresh row passes, missing last-activity fails; watchdog dry run on a seeded stale checkpoint alerts within one poll and marks the row `stale`. Each demo is removed after verification; demo evidence recorded in the CR-001 registry row. |
| T5 | Delete CATALOG/REMOVE skill dirs from repo (27 dirs); delete archive components (§5 REMOVE list) after extractions (memory lessons, pilot baseline). | `git ls-files` count and bytes match §5/§6 expectations; CI green on the branch; no harness file references a deleted path. |
| T6 | Mirror update: remove 27 dirs from `~/workspace/custom-skills/`, add `muse_mac_work`, write hash manifest, run mirror check. | Manifest check exit 0; mirror contains exactly 10 dirs: 7 core skills + 2 VM-only personal skills + suspended `jev_decisions`; a fresh subagent brief citing a removed skill is impossible because role cards no longer name them (grep). |
| T7 | Remove `docs/skills/**` lint ignore; final lint-all; update `docs/ci.md`. | markdownlint over all repo markdown = 0 errors, locally and in CI. |
| T8 | Merge to main via branch-green-then-push (ruleset `main-ci-gate`); delete rebuild branch. | All 4 required checks green on the merged SHA; main tree matches the §5 inventory. |
| T9 | Verify with a real task: the next genuine task runs the full loop — selection record and checkpoint milestones in brief, checkpoint record maintained under the watchdog, implement-into-project if a skill is pulled, artefact, verdict, measurement row, board update. | Measurement log has row #1 complete including silence/escalation fields; catalog Usage line updated if pulled; Ben reviews the row, not a claim. |

### 8.1 What breaks, and the mitigation for each

- **Agents referencing removed skills.** Role cards name
  `security-audit` (Reviewer) and the 4 base skills; briefs in
  flight may name others. Mitigation: T3 removes the
  security-audit must-read before T5 deletes the file; the
  selection step (§4.4) is the only sanctioned way to name a
  non-core skill, via the catalog. Residual risk: an agent's
  memory of the old skill list suggests a removed skill —
  mitigated by the catalog being the single list and by
  frontmatter triggers disappearing with the mirror (T6).
- **Trigger-based loading changes behaviour.** Today 37 mirrored
  descriptions compete for triggering on every turn; after T6,
  10 do (7 core + 2 VM-only personal + suspended
  `jev_decisions`). Tasks that silently benefited from a triggered skill
  will now run harness-only unless the leader selects. That is
  the intended correction, but the first tasks may feel
  "dumber" where a skill was genuinely helping unrecorded.
  Mitigation: T9's real-task verification plus the verdict
  field; a skill whose absence hurts gets pulled and logged,
  which is evidence the old system never produced.
- **CI instruction-budget check.** The script's scopes change;
  a half-updated script could pass everything (the `--cap-d`
  failure mode). Mitigation: T4 negative demos are mandatory
  and recorded; unknown flags exit 2.
- **Markdown lint.** Removing the `docs/skills/**` ignore
  before vendored files leave would fail CI with ~412 upstream
  errors. Mitigation: order T5 → T7; ignore is removed last.
- **Secret scan.** Deleting 47 MB of assets does not affect
  gitleaks (full-history scan); history still contains the
  blobs. Repo clone size does not shrink without history
  rewrite, which this spec does **not** propose: rewriting
  history would break every recorded commit reference in
  status/ADRs/measurement for a cosmetic gain. Trade-off
  accepted and stated: the working tree becomes lean; the
  history remains the archive, by design.
- **Places using `~/workspace/custom-skills/` directly.**
  Any brief, skill, or habit pointing at a removed mirror path
  breaks at T6. Mitigation: grep the harness and core skills
  for `custom-skills` references at T3; the only sanctioned
  paths after T6 are the 7 core skills.
- **In-flight work on other branches.** `skills/rust-anything`
  design branch becomes catalog input (T2), then deletable
  with Ben's approval. Stale local branches
  (`ci-negative-demo`, `docs/pyr-2-2-closeout`,
  `docs/pyr-2-3-status`) are not part of the rebuild; they are
  listed here so execution does not mistake them for in-flight
  work, and deleting them is Ben's housekeeping decision, not
  a transition step. Untracked FIX-MQTT handoffs are
  untouched throughout. No other repo is modified by the
  transition; aeroponics/render/smart-irrigation decisions
  (§7) are board items, not transition steps.
- **The rebuild itself becomes a banking project.** Risk:
  catalog entries written for completeness, harness rewritten
  beyond need. Mitigation: catalog token cap (§4.2), entry
  deletion rule (§4.3), T9 real-task verification, and the
  10-task review (§4.6) with promote/delete actions recorded.

### 8.2 How CI stays green during the transition

Every step lands on the rebuild branch with CI run per push
(push trigger is any-branch). Deletions (T5) happen only after
references are removed (T3) and the catalog exists (T2), so no
intermediate tree has dangling references or missing gates.
The four required checks keep their names throughout, so the
`main-ci-gate` ruleset needs no change. Merge follows the
established branch-green-then-push-same-SHA flow. If a step
cannot go green, it stops and reports; no check is weakened to
pass (gates/ci.md rule stands).

## 9. Alternatives considered and rejected

1. **Patch: keep 33 skills, add a usage log.** Rejected: leaves
   47.8 MB / 1957 files and 37 competing triggers in place;
   measurement bolted onto a warehouse measures warehouse
   traffic. Ben's decision already excludes patching; the
   evidence (§1.5) supports him.
2. **Delete all skills including the 4 base + statechart.**
   Rejected: destroys self-written role definitions and the one
   proven harness; leanness is a means, and this overshoots
   into amnesia. The pyramid keeps Layer 4 thin, not empty.
3. **Keep files, remove only the mirror.** Rejected: repo stays
   99% assets; selection still has no forcing function; agents
   read repo copies ad hoc. The mirror is not the disease, it
   is a symptom with a hash check missing.
4. **Catalog everything, including base skills.** Rejected:
   catalog entries cannot re-fetch self-written content (§6);
   role-defining SOPs would need a fetch step on every task.
5. **Move skills to a separate repo / submodule.** Rejected:
   same warehouse, extra clone; selection and measurement —
   the actual defects — unchanged.
6. **History rewrite to shrink clone size.** Rejected in §8.1:
   breaks recorded commit references; archive value exceeds
   disk value.
7. **Adopt a whole external harness (poteto-mode, RPI,
   Superpowers as methodology).** Rejected per §3.4/§3.6:
   vendor machinery does not port to Muse-only execution
   (ADR-0009), and a second harness competing with this one is
   the duplication the rebuild removes.
8. **Raise the instruction budget and keep current text.**
   Rejected in §4.2: the ceiling is the deletion-forcing
   mechanism; raising it funds prose whose value is unmeasured.

## 10. Open questions for Ben at Approval #1 — decided

Each needed an explicit answer or an explicit deferral with a
trigger. Recommendations are the BA's; the decisions are Ben's.
Ben decided all fourteen questions on 2026-12-12, per the BA's
recommendations. Each decision is recorded next to its question
below, before the freeze (§11).

1. **Approve the target architecture (§4) and classification
   (§5/§6) as the frozen spec?** Amendments recorded in-file
   before freeze. Recommendation: approve.
   **Decision (Ben, 2026-12-12): approved.** The target
   architecture (§4) and the classification (§5/§6) are
   approved as the frozen spec.
2. **Core skill set**: 6 kept files + `muse_mac_work` brought
   into the repo — agree, or move any of the 21 catalogued /
   6 removed across the line? Recommendation: as §6; in
   particular `vn-law-check` kept on the self-written rule
   despite zero use, with the 20-task re-argument condition.
   **Decision (Ben, 2026-12-12): as recommended.** Core is
   the 6 KEEP files plus `muse_mac_work` brought into the
   repo; `vn-law-check` is kept with the 20-task
   re-argument condition.
3. **Budget caps**: H1 1800 / H2 3400 (raised from 3200
   because the 3200 arithmetic omitted the ~283-token
   incremental description term enforcement #3 mandates;
   §4.2) / catalog 6000 /
   per-task skill soft cap 8000 tokens (§4.2) — agree?
   Recommendation: agree; caps are reviewed at the first
   10-task measurement review with data, not before.
   **Decision (Ben, 2026-12-12): caps agreed** — H1 1800 /
   H2 3400 / catalog 6000 / per-task skill soft cap 8000
   tokens; reviewed at the 10-task review milestone.
4. **Vetting on first pull** (§4.3): accept slower first pull
   of candidates (agent-desktop, app-store-compliance,
   last30days, RPI) in exchange for never vetting ahead of
   need again? Recommendation: accept.
   **Decision (Ben, 2026-12-12): vet on first pull.** The
   first pull being slower is accepted.
5. **Factory C experiment**: run direction-first briefs on one
   task class for ≥10 tasks with first-pass acceptance
   compared (§7)? Which task class? Recommendation: yes;
   docs/design tasks first (lowest blast radius).
   **Decision (Ben, 2026-12-12): run the Factory C
   experiment**, docs/design class first, for at least 10
   tasks, comparing first-pass rate.
6. **F1 thumbnail fallback** (render): keep fallback + soften
   wording, or remove fallback + fail loudly? Recommendation:
   Ben's product call; BA leans remove-fallback if a wrong
   thumbnail damages trust more than a missed edition.
   **Decision (Ben, 2026-12-12): remove the fallback and
   fail loudly** (the BA's leaning). Caveat: this
   understanding was stated to Ben for correction if wrong;
   if Ben corrects it, that correction is a superseding
   decision (§11), not a silent edit.
7. **MD034**: lint-all as decided in §7 — confirm.
   Recommendation: confirm.
   **Decision (Ben, 2026-12-12): MD034 lint-all,
   confirmed.**
8. **npm vs pnpm** (aeroponics): pick one package manager,
   regenerate lockfile, frozen install in CI — or defer with
   the recorded risk? Recommendation: pick the one already
   used by the UI side to minimise divergence; execution is an
   aeroponics task, not part of the rebuild.
   **Decision (Ben, 2026-12-12): choose what the
   aeroponics UI side uses.** Execution is a separate
   aeroponics task, OUTSIDE the rebuild — recorded here as
   an out-of-scope follow-up only; it is not executed
   under this spec and aeroponics is not touched by the
   rebuild.
9. **Orchestrator implementation**: Factory's "orchestrator
   never does work itself" — adopt as rule, keep current
   practice (orchestrator sometimes implements directly), or
   defer? Recommendation: keep current practice but log
   orchestrator-implemented tasks in the measurement log with
   role marked, so the practice becomes measured instead of
   debated.
   **Decision (Ben, 2026-12-12): keep current practice** —
   the orchestrator may implement itself; the measurement
   log marks the role.
10. **Deletion authority**: at execution, delete the 27 skill
    dirs from repo + mirror and the §5 REMOVE archive files,
    relying on git history as archive (no history rewrite)?
    Recommendation: yes, in T5/T6 order with hash-manifest
    verification.
    **Decision (Ben, 2026-12-12): deletion authority
    granted for execution** — delete the 27 skill dirs and
    the REMOVE archive files; git history is the archive;
    order T5/T6 with hash-manifest. Execution still waits
    for Approval #2 (the plan).
11. **Non-core mirrored skills**: remove `jev_decisions`
    (suspended) and the VM-only personal skills
    (`beamer_overleaf_deck`, `pipedream_workflow_maintenance`)
    from the mirror to reach 7 descriptions, or keep the
    37 → 10 end state (§4.5)? Recommendation: keep 10;
    personal workflow skills are Ben's, outside this rebuild,
    and jev removal follows the ADR-0009 suspension decision,
    not this spec.
    **Decision (Ben, 2026-12-12): mirror end state
    37 → 10.** Do not remove `jev_decisions` or the
    personal skills under this spec.
12. **Security execution order** (§4.9): approve the tier
    classification of current projects and the first boundary
    to mechanize (recommendation: separate agent user/sandbox
    on the Mac, then per-repo agent tokens, then provider
    tier policy)? No permission changes during Discovery;
    each execution step needs Ben's approval.
    **Decision (Ben, 2026-12-12): tiers approved; first
    boundary = separate user/sandbox for the agent on the
    Mac, then per-repo tokens, then provider-tier policy.**
    Per-step gating, explicitly: each security execution
    step still needs Ben's separate approval. This decision
    is never a blanket approval for security execution.
13. **First real task for T9 verification**: which genuine task
    verifies the rebuilt system? Recommendation: the next task
    Ben actually needs, whatever it is — a staged demo task
    would repeat the pilot error.
    **Decision (Ben, 2026-12-12): the T9 verification task
    is the next real task Ben needs**, not a staged task.
14. **Stuck-detection numbers** (§4.8 pain 11): 15-minute
    heartbeat, 5-minute watchdog poll, 20-minute silence
    threshold, nudge deadline +10 minutes, takeover/re-spawn
    at 30 minutes, milestone-slip trigger +10 minutes, and
    CR-001 as the first correction rule landing at T4 —
    agree? Recommendation: agree; reviewed at the first
    10-task measurement review against false alarms and
    detection latencies.
    **Decision (Ben, 2026-12-12): stuck-detection numbers
    agreed** — heartbeat 15 min, watchdog 5 min, silence
    threshold 20 min, nudge deadline +10, takeover 30 min,
    late-milestone trigger +10, CR-001 lands at T4.

## 11. Freeze record — Approval #1 closed (2026-12-12)

- Approval #1 is CLOSED. On 2026-12-12 Ben decided all fourteen
  open questions in §10 per the BA's recommendations; the decisions
  are recorded in place in §10 above.
- This spec is FROZEN as of 2026-12-12. The Architect plan
  (Approval #2) is written against this frozen spec.
- Any later change to this spec is a superseding decision,
  recorded as such with its date and rationale — not a silent edit
  of the frozen text.
- Nothing in this freeze executes the rebuild: no deletion, no
  mirror change, and no security execution step happens under
  Approval #1. Execution waits for Approval #2 (the plan), and
  each security execution step additionally needs Ben's separate
  approval (§10 Q12).
