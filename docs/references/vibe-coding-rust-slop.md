# Reference — Vibe-coding Rust slop at work (field report)

A developer field report, reposted by a Vietnamese tech page, about a team
adopting Rust because it was trendy and letting LLMs generate code nobody
on the team understands. It is anecdotal evidence, not a benchmark — one
Reddit post plus agreeing comments — but it describes the exact failure
mode this repo's gates exist to prevent, from the developer's side rather
than the reviewer's side.

- Source post: Hỏi Dân IT Official (@askITwithERIC), Facebook carousel,
  2026-12-01 21:26, 534 likes, 26 comments.
  <https://www.facebook.com/askITwithERIC/posts/pfbid0wV7RPx84N3672Y72ocQbYKFy7up6krMWfrtFnWR6Htpo4vkWqJmDPRMMSJ2env3ol>
- Original: u/Old_Tax4792, r/rust, "Vibe-coding Rust slop at work is
  killing my motivation."

## What happened

- The team adopted Rust **because it was trendy**, even though the main
  product is written in another language.
- Nobody on the team actually knows Rust: not the syntax, not Cargo, not
  the borrow checker.
- Instead, colleagues use large language models to generate mountains of
  code for internal tooling. The code is unreadable, but it "just works",
  so it ships.
- The poster learned Rust before AI, built CLI tools for fun, and now
  actively avoids Rust because of the "AI slopfest".
- Commenters largely agreed: AI output is bloated and unreadable,
  maintainable only by the AI itself, and working with it is fatiguing.
  A minority defended limited AI use for learning or personal projects.

## Why it matters here

- **Trend adoption without competence is a decision failure, not a
  tooling failure.** The stack choice was made for fashion, with no one
  able to read, review, or own the resulting code. That is what the
  Architect gate and the frozen spec exist to stop: a stack or language
  is adopted only with a reason, an owner, and someone who can review it
  (see [docs/principles.md](../principles.md) principle 6 and
  [docs/roles/architect.md](../roles/architect.md)).
- **"It just works" is not verification.** Code that runs but nobody
  understands passes no gate in this repo: the Reviewer and QA must run
  the real app and attach verification artefacts, and the Coder must be
  able to explain what it wrote (see
  [docs/gates/verification.md](../gates/verification.md)). Unreadable
  generated code fails that test even when the tests are green.
- **Slop has a human cost, not just a maintenance cost.** The poster did
  not complain about a bug. They complained about lost motivation — a
  competent engineer avoiding a language they used to enjoy because the
  codebase around it is AI-generated noise. Motivation loss is how a team
  loses the one person who could have reviewed the code.
- **It corroborates Horthy, from the other side.** SlopCodeBench shows
  agents degrade a codebase over time and no fast oracle exists for
  maintainability (see [horthy-slop.md](horthy-slop.md)). This report
  shows what that looks like from inside the team: the code is not
  reviewed because nobody can review it, and the debt compounds because
  the only maintainer is the model that wrote it.

## The disciplined opposite

- The same language adopted the opposite way — profile first, port only
  the measured hot functions, prove parity on real recorded calls, keep it
  reversible — is [fast-anything.md](fast-anything.md). The two files are a
  pair: this one shows the failure, that one shows the discipline that
  prevents it.

## What does NOT transfer

- This is **one anecdote**, not measured evidence. Do not cite it as a
  result (no sample size, no control, self-selected commenters agreeing
  with the premise). Its weight is as a field report that matches the
  measured evidence in [horthy-slop.md](horthy-slop.md), not as proof
  on its own.
- It does not show that AI-assisted coding is always harmful: commenters
  who used it for learning or personal projects reported no such problem.
  The failure is **unreviewed, unowned, trend-driven adoption at work**,
  not the use of a model.
- It proposes no new gate. The existing gates — frozen spec, Architect
  review of stack choices, verification artefacts, Reviewer independence
  — already cover this failure mode. Do not add a rule from this post
  alone; a repeated correction becomes a rule only through the process
  in principle 2 of [docs/principles.md](../principles.md).
