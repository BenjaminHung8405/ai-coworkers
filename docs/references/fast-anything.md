# Reference — fast-anything: rewrite the slow 5% in Rust

An open-source CLI that ports only the measured hot functions of an app to
Rust, proves the port behaves identically on real recorded calls, and swaps
it in reversibly. It is the disciplined opposite of the trend-driven Rust
adoption in [vibe-coding-rust-slop.md](vibe-coding-rust-slop.md): same
language, opposite adoption logic — measured, verified, reversible.

- Source post: Hỏi Dân IT Official (@askITwithERIC), Facebook image post,
  2026-12-01 21:40, 65 likes, 2 comments (screenshot of the project README).
  <https://www.facebook.com/askITwithERIC/posts/pfbid0PtnShbBNBJCSCQrPV3DCWccGUsfACEqYddM5nvJbNpNJakX3JBLkZ9rVT6GqmhdZl>
- Repo: EL4CTEO/fast-anything, MIT license.
  <https://github.com/EL4CTEO/fast-anything>
- The README in the screenshot shows npm v0.4.0; by 2026-12-03 the repo
  was at v0.8.8. The repo was created 2026-11-21 — days old at the time of
  writing, so treat all figures below as early, maintainer-reported claims.

## What it does

One loop, four steps, each also a subcommand:

1. **`scan`** — profiles the app and ranks functions by time spent × how
   portable they are.
2. **`port`** — records up to 500 real calls to the chosen function, then
   creates a one-function Rust crate plus a `TASK.md` for the coding agent.
3. **`verify`** — release-builds the port and replays every recorded call.
   Every 5th recorded call (from 5 calls up) is held out of the folder the
   agent works in: `verify` replays it too but reports a mismatch there
   without the values, so a port that special-cases the calls it was shown
   still fails. It also derives extra cases from the recorded calls (NaN,
   infinities, -0.0, zero and ±1, non-ASCII text, empty inputs, inputs up
   to 16 times bigger, plus shrunk inputs).
4. **`enable` / `disable`** — swaps the Rust in or out as one marked block,
   removed byte for byte. `FAST_ANYTHING_DISABLE=1` runs the original code
   at any time.

Install: `npm i -g @el4cteo/fast-anything` or `cargo install fast-anything`.
One command: `fast-anything go --agent claude -- python app.py`. The
`--agent` flag accepts `claude`, `codex`, or any command that reads a prompt
on stdin. The repo also bundles a Claude Code / Codex plugin and an MCP
server built into the binary.

Languages: Python, Node, TypeScript, Ruby, Java, Go, PHP, C, C++, R. Ports
are compiled with the user's Rust toolchain (rustup); every port shares one
`.fast/target` cache.

## Reported results (the maintainer's, not independent tests)

- Biggest published gain: **116x** on a Python fuzzy dedupe (4.91s down to
  42ms).
- Low end: **3x** for Java, where JVM startup dominates.
- Porting only the inner `levenshtein` gave 35x and 1.9x in two cases — the
  tool ports the outermost loop it can, so the app crosses into Rust once
  instead of millions of times.
- The README's own example of why verification matters: a port looked right
  but compared bytes instead of characters. **148 of 500 real calls caught
  it.**
- Benchmarks were run on an i5-10500 with Windows 11 (C and C++ on a
  4-core GitHub Actions Linux runner) and are reproducible from `examples/`
  in the repo.

## What transfers to this repo

- **Measured adoption, not trend adoption.** The stack decision is made per
  function, from profiling data, with a named owner (the recorded calls).
  That is the Architect gate doing its job at function granularity (see
  [docs/principles.md](../principles.md) principle 6 and
  [docs/roles/architect.md](../roles/architect.md)).
- **Verification artefacts, not "it works".** The held-out calls plus the
  replay are exactly the verification-artefact discipline in
  [docs/gates/verification.md](../gates/verification.md), applied to
  generated code. The byte-vs-character catch is the mechanism working as
  designed — the port was wrong and the evidence showed it before anything
  shipped.
- **The agent never grades its own work.** The agent writes the port, but
  `verify` replays calls the agent could not see. That is the same split as
  Coder vs Reviewer/QA in this repo: writer and verifier are different
  parties, and the verifier's evidence is independent of the writer.
- **Reversibility bounds the cost of being wrong.** One marked block plus
  an environment kill-switch means a bad port is a revert, not a rewrite.
  Automation expands only where rollback is cheap — the same reasoning
  behind the trust ladder in [docs/trust-ladder.md](../trust-ladder.md).

## What does NOT transfer

- The numbers are the maintainer's README figures, mostly one kind of
  workload, from a repo days old. Do not cite 116x as a general result, and
  do not use it to justify a Rust port without profiling first — that would
  repeat the trend-adoption failure in
  [vibe-coding-rust-slop.md](vibe-coding-rust-slop.md) with better marketing.
- The plugin and MCP-server mechanics do not map to this setup: the tool
  is built for Claude Code / Codex, and all work here runs on Muse
  (see [ADR-0009](../decisions/ADR-0009-muse-only-execution.md)). The loop
  (profile → port → replay-verify → reversible enable) transfers; the
  Claude Code plugin install does not.
- It proposes no new gate. The existing gates — measured adoption by the
  Architect, verification artefacts by Reviewer/QA, reversibility — already
  cover this pattern. Do not add a rule from this post alone; a repeated
  correction becomes a rule only through the process in principle 2 of
  [docs/principles.md](../principles.md).
