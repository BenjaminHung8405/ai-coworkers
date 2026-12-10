# Task

## ID

`rust-anything` (vendored skill — port/migrate code to Rust with the
`rust-anything` CLI)

## Goal (1 sentence)

Bank a vetted Rust-migration capability in ai-coworkers ahead of need —
adopt the upstream `rust-anything` skill (14 Markdown files, no scripts)
adapted for Muse, with the CLI built from pinned source on the VM and
proven on a scratch project — so a future Rust port/migration task has
a ready, run-for-real playbook instead of starting from zero.

## Input

- Ben's decision 2026-12-10: ADD `rust-anything` to ai-coworkers to
  BANK for the future — build ai-coworkers as the ultimate tool for
  future battles, bank vetted capabilities ahead of need, despite no
  current migration. Vendored adoption from upstream repo
  `erkamyaman/rust-anything`, NOT a newly written skill.
- Parent decision 2026-12-10: build from source **on the VM, NOT on
  the Mac** — Mac data volume is 99% full (~2.1 GiB free at design
  time) and no Rust toolchain is installed there; do NOT install a
  toolchain on the Mac; do NOT use the npm prebuilt binary (version
  skew: npm is 5.2.0, pinned source is 5.3.0).
- Repo conventions read before designing (on `origin/main`
  `e492e72`, verified by fetch 2026-12-10):
  - `docs/skills/index.md` — index format, vetting-log table
    (6 columns, §6), rule 7 (short trigger-focused frontmatter
    description), Schmid four questions, rules for bringing a
    skill in (esp. rules 3–4: copy/adapt into the repo + mirror,
    never install via `/plugin` or `npx skills`).
  - `docs/skills/statechart/SKILL.md` — frontmatter pattern
    (`name` + short trigger-focused `description`) + the
    `> **Muse adaptation:**` blockquote note format.
  - `docs/tasks/vn-law-check.md` — task-file shape (this file
    follows it); `docs/roles/{ba,architect,qa,reviewer}.md` —
    role-card citation pattern. There is **no**
    `docs/roles/coder.md`; the Coder receives skills per task in
    its brief (see §1.3).
- Upstream facts below (§0) were verified by the Architect against a
  fresh clone on 2026-12-10 — nothing is copied from the coordinator's
  brief blindly. Two discrepancies found; see §7.

## Output (files)

- `docs/skills/rust-anything/` — the skill, 14 files (§3):
  `SKILL.md` + `whole-app.md` + `new-app.md` +
  `languages/{c,csharp,go,java,kotlin,php,powershell,python,ruby,swift,typescript}.md`,
  mirrored byte-identical to `~/workspace/custom-skills/rust-anything/`.
- `docs/skills/index.md` — new `### rust-anything` section + one new
  row in the vetting log (§5 gives the exact draft text).
- This design record: `docs/tasks/rust-anything.md`.
- No product-code changes, no other repo touched, no merge, no
  status-board change.

## 0. Verified upstream facts (2026-12-10)

Fresh read-only clone (ephemeral; the Coder re-clones per §4 — do not
treat any `/tmp` path as durable):

| Fact | Verified value |
|---|---|
| Upstream repo | `erkamyaman/rust-anything` (GitHub), default branch `main` |
| Pinned HEAD | `43c0a4c4f9398091feb05762e6a51acc02fb65d8` |
| Pinned commit | `2026-12-10`, subject `Release 5.3.0`, tag `v5.3.0` exists |
| Repo age at pin | Created `2026-11-16T12:10:36Z` (GitHub API) — **24 days old** |
| License | **MIT only.** `Cargo.toml`: `license = "MIT"`; only `LICENSE-MIT` exists; README §License (lines 261–263): "Licensed under [MIT](./LICENSE-MIT)". GitHub API license: `mit`. |
| Apache-2.0? | **None in the project or the skill.** "Apache" appears only in third-party contexts OUTSIDE `skills/`: `demo/real-world/maskito-rs/LICENSE-maskito` (the Maskito demo dependency's own license), `docs/real-world.md` naming Maskito (Apache-2.0), and `src/crates.toml` Java package prefixes (`org.apache.*` — package names, not licenses). `grep -ri apache skills/` returns nothing. |
| Skill contents | `skills/rust-anything/` is **14 Markdown files only, no scripts**: `SKILL.md` (393 lines) + `whole-app.md` (342) + `new-app.md` (91) + `languages/` (11 files, 729 lines total). Total 1,848 lines. |
| Languages covered | **11**, not 12 (see discrepancy D1): C, C#, Go, Java, Kotlin, PHP, PowerShell, Python, Ruby, Swift, TypeScript/JavaScript. Matches the CLI's own description in `Cargo.toml`. |
| The CLI itself | Rust workspace: `src/`, `crates/`, `Cargo.toml`/`Cargo.lock`, `tests/`, `demo/`, `evals/`. `Cargo.toml`: version `5.3.0`, edition `2024`, `rust-version = "1.97"`, `[lints.rust] unsafe_code = "forbid"`. |
| README admission | Line 101, verbatim: "Rust is not automatically faster. A small function called across a bridge one call at a time is often slower than the JIT, and `bench` shows it. Port what is hot, or batch it." |
| npm skew | npm `rust-anything@latest` is **5.2.0** (registry API, 2026-12-10) vs pinned source **5.3.0** — do not use the npm prebuilt. |
| Vendor dirs (NOT shipped) | `.agents/`, `.claude-plugin/`, `plugin/`, `.mcp.json`, `server.json`, `docs/install.md` (setup/registration docs). See §2 item 9. |

## 1. Scope

### 1.1 Roles

- **Coder — primary and only executing role.** The skill is an
  execution playbook (CLI commands, porting rules, `gate`): the
  Coder runs it on the Mac for a future Rust port/migration task
  (hot-function port, unit-by-unit migration, whole-app lift, or a
  new Rust CLI via `new-app.md`). No other role runs the CLI.
- **Reviewer — secondary, read-only.** The skill's own §5 ("Review
  before done") maps onto the Reviewer's mandatory review (Step 7):
  the Reviewer reads `gate` / `diff` / `bench` output and checks
  for silent defaults, replaced errors and uncovered inputs. The
  Reviewer never runs the CLI to loosen a verdict and never
  accepts a weakened pass.
- **Architect — planning reference only.** May cite `rust-anything
  analyze` plan output when scoping a future Rust migration
  (Step 2/3), but does not run the CLI and does not own the port.
- **BA, QA — no use.** QA's `tdd-test-writing` still governs test
  discipline; the CLI's recorded cases are its own characterization
  suite, not a substitute for QA's tests.

### 1.2 What it covers

- Porting one unit at a time from 11 source languages to Rust,
  checked against the original's recorded behavior
  (`profile → analyze → bridge → record → port → diff → bench →
  shadow/enable → gate`).
- Batching hot loops (`bridge --batch`) so a port runs on all cores.
- Whole-app lift to a pure Rust binary/crate (`whole-app.md`).
- A new Rust CLI, spec-first with user-approved cases
  (`new-app.md`).
- The `go` shortcut for a single slow command.

### 1.3 What it does NOT cover

- General Rust teaching or tutorial — the skill assumes the Coder
  (or the CLI's guidance) writes the Rust; it is not a Rust course.
- Languages outside the 11; UI/editor code (upstream `keep` units
  stay in the source language).
- Automatic speedups. README line 101 (verified, §0): a small
  function ported alone is often *slower* than the JIT. `bench`'s
  verdict decides; do not ship a port that makes callers slower
  without saying so.
- Proof of correctness. Upstream is explicit: the CLI checks a
  port against recorded cases, it is "not a proof" (Anneal is the
  proof tool, and it is NOT adopted here).
- MCP-server use — there is no MCP in Muse (§2).
- Loosening a `gate` verdict. The `--accept-*` / tolerance /
  `known-diffs` flags are the **user's** call only, after reading
  what they cover; the Coder never writes a `[[size]]` decision,
  adds `known-diffs` lines, or deletes a recorded case to turn a
  verdict green.
- **Role-card gap (flagged, out of scope):** there is no
  `docs/roles/coder.md`, so the Coder cannot cite this skill the
  way `architect.md:36` cites `adr-writing`. Until/unless a Coder
  role card exists, the orchestrator cites `rust-anything` in the
  Coder's task brief for a Rust task, and the index + vetting log
  are the durable record. Do not invent a role-card file in this
  task.

## 2. Muse adaptation — every vendor-specific instruction

Method: `grep -ri` for `claude|codex|cursor|gemini|opencode|copilot|
setup|mcp|MCP|another agent|fresh agent` over all 14 skill files.
The complete inventory is below — nothing else in the 14 files is
vendor-specific. **No unadapted vendor install/registration step may
remain in the shipped skill.**

| # | Upstream location | Upstream text (summary) | Adaptation for Muse |
|---|---|---|---|
| A1 | `SKILL.md` §Tools (lines 39–47) | "the same steps as MCP tools (`rust-anything mcp`)" + full MCP tool list (`go`, `profile`, …, `spec_check`) | **Delete the MCP alternative entirely.** CLI only. Keep the CLI verb names — they are the same steps. Add: "Muse has no MCP server for rust-anything; use the CLI for every step." |
| A2 | `SKILL.md` lines 48–50 | "if `rust-anything` is not installed, ask the user to install it (`cargo install rust-anything`) and run `rust-anything setup`, then restart the agent" | **Replace.** Never ask the user to install. Install is done once by the Coder per §4 (VM build from pinned source; binary shipped to the Mac). `rust-anything setup` is **never run** — it only registers Claude Code, Codex, Cursor, Gemini CLI and OpenCode and copies the skill into their directories; it has no Muse integration. "Restart the agent" is meaningless in Muse — delete. |
| A3 | `SKILL.md` lines 50–53 | Cloud session (Claude Code on the web, Codex cloud): put `npm install -g rust-anything` or `cargo install …` in the environment's setup script | **Not applicable — delete.** No cloud-session concept in Muse; the npm prebuilt is 5.2.0 anyway (§0 skew). |
| A4 | `SKILL.md` line 54 | "When a step fails because a runtime, the agent setup or the MCP server is missing or out of date, run `rust-anything doctor`" | **Keep `doctor`, narrow the trigger.** `doctor` checks runtimes and prints fix commands — vendor-neutral. The "agent setup / MCP server" check will report missing vendor setup: the Coder **ignores** that line (adaptation A2). Record this in the Muse adaptation note. |
| A5 | `SKILL.md` §"Only the slow part: `go`" | "do not pass `--agent` (that hands the port to another agent process)" | **Keep the prohibition, reword the reason.** No `--agent` flag in Muse; the Coder does the port itself in its own context. Multi-agent coordination, if ever needed, goes through the orchestrator, not a CLI flag. |
| A6 | `SKILL.md` §5 "Review before done" + `whole-app.md:215` | "get a review from a different model, or at least a fresh agent that has not seen your reasoning" / "have a fresh agent (a different model …)" | **Adapt to roles.** The Reviewer role (Step 7) performs this review; a fresh Coder subagent may do it if the Reviewer asks. **Limitation, stated plainly:** "a different model" is not available under Muse-only execution (ADR-0009) — role separation (a different agent reading the same evidence) is the substitute, not an equivalent. |
| A7 | `new-app.md:59` | "There is no MCP tool for this step, and you do not run it: the approval is the user's." | **Reword one line:** "There is no CLI shortcut for this step, and you do not run it: the approval is the user's." Meaning unchanged. |
| A8 | `whole-app.md:161` | "loading and server setup from `DECISIONS.md`" | **No change.** Generic wording ("server setup" = the app's own server), not a vendor instruction. |
| A9 | NOT in the skill: `docs/install.md`, `.mcp.json`, `server.json`, `.agents/`, `.claude-plugin/`, `plugin/`, README install section | `rust-anything setup` registers Claude Code / Codex / Cursor / Gemini CLI / OpenCode; `npx skills add erkamyaman/rust-anything`; Codex plugin marketplace; MCP server by hand (`.mcp.json`, OpenCode `mcp.servers`) | **Do not copy any of it.** The skill reaches Muse through the repo's own mechanism only: `docs/skills/rust-anything/` + byte-identical mirror `~/workspace/custom-skills/rust-anything/` (index.md rules 3–4). Listed here so the Coder does not go looking for these files. |
| A10 | `SKILL.md` §4 "Ship it safely" | `enable` edits the user's source files ("Ask the user before enabling") | **Keep, plus ai-coworkers rule.** Upstream already requires asking the user. In ai-coworkers the Coder additionally never edits outside the task branch, and `enable` happens only on Ben's go-ahead for that task. |

Muse adaptation note (prepended to the shipped `SKILL.md` after the
title, following the `statechart` pattern — a `> **Muse adaptation:**`
blockquote):

> **Muse adaptation:** all work runs on Muse; there is no MCP server
> and no `rust-anything setup` (it only registers Claude Code, Codex,
> Cursor, Gemini CLI and OpenCode — never run it). Use the CLI only;
> the binary is built from pinned source on the VM (§4) and shipped to
> the Mac — no Rust toolchain is installed on the Mac and the npm
> prebuilt (5.2.0) is not used. `rust-anything doctor` checks runtimes;
> ignore its agent-setup/MCP line. The §5 cross-model review is done
> by the Reviewer role (a different agent, same Muse-only stack —
> "a different model" is not available). Pinned upstream:
> `erkamyaman/rust-anything` @ `43c0a4c4f9398091feb05762e6a51acc02fb65d8`
> (2026-12-10, Release 5.3.0), MIT.

## 3. File plan — which files, copied or adapted

All 14 files are copied from the pinned SHA (§0). Provenance lives in
`docs/skills/index.md` (§5) and this record — **no SHA is written
inside the skill files**.

| File (upstream → `docs/skills/rust-anything/`) | Lines | Disposition |
|---|---|---|
| `SKILL.md` | 393 | **Adapted.** Frontmatter replaced (§3.1); Tools paragraph rewritten per A1–A4; `--agent` line reworded per A5; §5 review line reworded per A6; Muse adaptation note added (§2). All CLI commands, porting rules and gate rules unchanged. |
| `whole-app.md` | 342 | **Adapted, one line.** Line 215 reworded per A6. Rest verbatim. |
| `new-app.md` | 91 | **Adapted, one line.** Line 59 reworded per A7. Rest verbatim. |
| `languages/typescript.md` | 157 | Verbatim. No vendor mentions. |
| `languages/python.md` | 71 | Verbatim. |
| `languages/java.md` | 65 | Verbatim. |
| `languages/c.md` | 51 | Verbatim. |
| `languages/swift.md` | 50 | Verbatim. |
| `languages/csharp.md` | 46 | Verbatim. |
| `languages/powershell.md` | 45 | Verbatim. |
| `languages/go.md` | 39 | Verbatim. |
| `languages/php.md` | 39 | Verbatim. |
| `languages/ruby.md` | 38 | Verbatim. |
| `languages/kotlin.md` | 28 | Verbatim. |

Not copied: everything outside `skills/rust-anything/` (CLI source,
`demo/`, `evals/`, `docs/`, `website/`, vendor plugin dirs — see A9).
No scripts ship with this skill (upstream skill has none).

### 3.1 Frontmatter — short trigger-focused replacement

Upstream `SKILL.md` line 3 is a single ~110-word paragraph — it
violates index.md rule 7 (descriptions occupy context on EVERY turn).
Shipped frontmatter is exactly `name` + short `description`:

```yaml
---
name: rust-anything
description: "Port or migrate code to Rust with the rust-anything CLI — profile, bridge, record, port, diff, bench, gate, one unit at a time; or build a new Rust CLI spec-first. Use when asked to rewrite, port or migrate code to Rust, or to make slow code faster with Rust."
---
```

## 4. VM build + run-for-real plan (GATED — not executed in this pass)

**Gate — read first.** The upstream fetch in this design pass tripped
an execution-risk check, so the Architect did **not** build, run, or
execute any fetched upstream code, and did not install anything. The
steps below are therefore a **plan with exact commands, not a report
of results**. They run only after Ben approves running fetched
upstream code (precedent: `statechart` — Ben approved the copy
despite the same flag; vetting until then was by reading as plain
text, which is all that has happened here). The Coder executes §4.1–
§4.5, fills in the results table (§4.6), and only then may the
vetting-log row claim run-for-real evidence. If Ben declines, the
skill stays banked as **vetted-by-reading only** and the row must say
so.

Constraints on the run: VM only (home volume 146 GiB free, persists);
scratch project is small and synthetic; **never on production data;
no production credentials in the environment**; clean up the scratch
project when done.

### 4.1 Install rustup on the VM

```sh
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --default-toolchain stable
source "$HOME/.cargo/env"
rustc --version; cargo --version
```

Expect: `rustc` ≥ 1.97 (upstream `rust-version = "1.97"`). Record
both versions.

### 4.2 Clone + checkout the pinned SHA

```sh
git clone https://github.com/erkamyaman/rust-anything.git ~/workspace/rust-anything-src
cd ~/workspace/rust-anything-src
git checkout 43c0a4c4f9398091feb05762e6a51acc02fb65d8
git rev-parse HEAD          # must print 43c0a4c4f9398091feb05762e6a51acc02fb65d8
git log -1 --format='%H %ad %s' --date=short   # expect: 43c0a4c4… 2026-12-10 Release 5.3.0
```

### 4.3 Build the CLI

```sh
cargo build --release
./target/release/rust-anything --version   # expect: 5.3.0
```

Record build wall time and any warnings. Keep the source checkout at
`~/workspace/rust-anything-src` (reproducibility); `cargo clean` the
`target/` directory after §4.5 to avoid leaving a multi-GB build tree.

### 4.4 Smoke checks (no project needed)

```sh
./target/release/rust-anything doctor
./target/release/rust-anything selftest
```

Record full output. `doctor` will flag the missing agent setup / MCP
server — expected; ignore that line per A4. `selftest` checks that
`diff` and `gate` refuse planted wrong ports.

### 4.5 Run-for-real on a small scratch project (VM only)

```sh
mkdir -p /tmp/ra-scratch && cd /tmp/ra-scratch
cat > slow.py <<'EOF'
def total(xs):
    s = 0
    for x in xs:
        s += x * x
    return s
EOF
RUST_ANYTHING_PYTHON=$(which python3) /home/hatch/workspace/rust-anything-src/target/release/rust-anything profile . -- python3 -c "from slow import total; print(total(range(100000)))"
# then, in order, recording the output of each:
#   analyze . -o plan.md
#   bridge . <unit-id> --end-state scaffold   (unit id from plan.md start_here)
#   record <crate>
#   write the port in src/port.rs, then: build <crate> ; diff <crate> ; bench <crate> ; gate <crate>
```

Keep the scratch project to one hot function; the point is to prove
the full loop works end to end, not to produce a useful port. Record
the exact commands run and the `diff` (must be N/N) and `gate`
(pass/fail + verdict line) outputs.

### 4.6 Ship the binary to the Mac + clean up

```sh
# VM: copy the release binary only — no toolchain, no source, no target/ tree
scp -i /home/hatch/.ssh/id_ed25519 -o IdentitiesOnly=yes \
  -o ProxyCommand="nc -X connect -x hatch-egress-proxy:3130 %h %p" \
  ~/workspace/rust-anything-src/target/release/rust-anything \
  benjaminhung8405@100.104.108.42:~/.local/bin/rust-anything
# Mac (over SSH): chmod +x ~/.local/bin/rust-anything && ~/.local/bin/rust-anything --version  # expect 5.3.0
# VM: cd ~/workspace/rust-anything-src && cargo clean
# VM: rm -rf /tmp/ra-scratch
```

**Open decision, deferred to first real use (do not decide here):**
the shipped binary covers `analyze` / `profile` / `record` / `diff`
(display), but `build` / `bench` / `gate` compile the ported crate,
which needs `cargo` where the port is built. First real Rust task
must decide the toolchain home — install rustup on the Mac once disk
allows, or build ports on the VM — and record it in the task file.
This adoption does not decide it.

### 4.7 Results table (Coder fills in)

| Step | Command | Result |
|---|---|---|
| rustup install | §4.1 | _PENDING — gated on Ben's approval_ |
| pinned checkout | §4.2 | _PENDING_ |
| release build | §4.3 | _PENDING_ |
| doctor + selftest | §4.4 | _PENDING_ |
| scratch run (profile→gate) | §4.5 | _PENDING_ |
| binary shipped to Mac | §4.6 | _PENDING_ |

## 5. Vetting-log content (draft for the Coder)

### 5.1 Index section (new `### rust-anything`, after `tdd-test-writing`)

```markdown
### rust-anything — port/migrate code to Rust (vendored 2026-12-10)

- Repo: `erkamyaman/rust-anything` @ `43c0a4c4f9398091feb05762e6a51acc02fb65d8` (2026-12-10, Release 5.3.0, tag `v5.3.0`); repo created 2026-11-16 (24 days old at pin); MIT only.
- Content: `SKILL.md` (393 lines) + `whole-app.md` + `new-app.md` + 11 `languages/*.md` guides (1,848 lines total); Markdown only, no scripts. The runnable code is the `rust-anything` CLI itself (Rust workspace, edition 2024, `rust-version 1.97`, `[lints.rust] unsafe_code = "forbid"`). Covers 11 languages → Rust, one unit at a time (profile, bridge, record, port, diff, bench, shadow/enable, gate), batch hot loops, whole-app lift, new Rust CLI spec-first.
- Muse adaptation: no MCP server and no `rust-anything setup` in Muse (setup only registers Claude Code / Codex / Cursor / Gemini CLI / OpenCode — never run it); CLI only; frontmatter description shortened per rule 7; §5 cross-model review done by the Reviewer role. Binary built from pinned source on the VM and shipped to the Mac — no toolchain on the Mac, no npm prebuilt (npm is 5.2.0 vs pinned 5.3.0).
- Status: adopted 2026-12-10 (Ben decided: bank ahead of need, no current migration). Role: Coder (primary, future Rust work); Reviewer reads gate/diff/bench output. Run-for-real: [Coder fills in from §4.7 — build + scratch profile→gate results — or "PENDING, gated on Ben's approval to run fetched upstream code" if not yet run].
- Limits: README's own admission (line 101) — Rust is not automatically faster; `bench` decides, port what is hot or batch it. Not a proof (Anneal not adopted). First real use must decide the toolchain home for compiling ports (§4.6).
```

### 5.2 Vetting-log row (append to the table in `docs/skills/index.md`)

| Skill | Source | Version / commit | Vetting date | Findings | Decision |
|---|---|---|---|---|---|
| rust-anything | erkamyaman/rust-anything | `43c0a4c4f9398091feb05762e6a51acc02fb65d8` (2026-12-10, Release 5.3.0) | 2026-12-10 | 14 Markdown files only, no scripts (SKILL.md 393 lines + whole-app + new-app + 11 languages guides). MIT only (Cargo.toml `license = "MIT"`, only LICENSE-MIT; no Apache in project or skill — Apache appears only for the third-party Maskito demo dependency). Repo 24 days old at pin (created 2026-11-16). No Muse integration: `setup` registers only Claude Code/Codex/Cursor/Gemini/OpenCode, MCP server only — adapted to CLI-only for Muse, setup never run. CLI is a Rust workspace with `unsafe_code = "forbid"`. README line 101: Rust is not automatically faster, port what is hot or batch it. npm latest is 5.2.0 vs pinned source 5.3.0 — npm prebuilt not used. Run-for-real: [Coder fills in from §4.7]. | Adopted 2026-12-10 (Ben decided: bank ahead of need) — Coder (future Rust work); Reviewer reads gate output. |

### 5.3 Index + vetting-log format notes (read by the Architect)

- `docs/skills/index.md`: per-skill `### <name> — <one-line>` sections
  (Location / Content / Status bullets) + the vetting-log table under
  `## Vetting log` with exactly 6 columns: Skill | Source |
  Version / commit | Vetting date | Findings | Decision.
- Mirror rule: every adopted skill lives in `docs/skills/<name>/`
  and byte-identical in `~/workspace/custom-skills/<name>/`.
- "A row that is not vetted must not be used. Fill in all fields
  before adding a skill to a role card." — the Coder must not mark
  the run-for-real evidence as done until §4.7 is actually filled
  in; until then the row says PENDING.

## 6. Coder checklist (what the Coder must do)

1. Re-clone upstream and re-verify the pinned SHA/date/license/file
   list (§0) — trust nothing in this record blindly. If anything
   differs, stop and report to the coordinator; do not proceed on
   changed facts.
2. Copy the 14 files per §3; apply the adaptations in §2 (A1–A7)
   exactly; use the frontmatter in §3.1 verbatim.
3. Get Ben's approval for the §4 gate, then execute §4.1–§4.6 and
   fill in §4.7 with real outputs. Do not claim run-for-real
   evidence before this step.
4. Add the index section (§5.1) and the vetting-log row (§5.2) to
   `docs/skills/index.md`; mirror the skill to
   `~/workspace/custom-skills/rust-anything/`.
5. Verify the four Schmid questions for the shipped skill (when to
   select it, which script/command to run, how to interpret the
   result, where to record it) — the CLI commands + `gate` verdict
   + report-to-user step answer all four; if any answer is missing
   in the shipped text, say so in the PR.
6. One branch, one PR, CI runs. No merge (coordinator merges), no
   status-board change, no other repo touched, nothing installed on
   the Mac except the single shipped binary (§4.6).

## 7. Discrepancies found (Architect's report)

- **D1 — languages count: 11, not 12.** The brief claimed 12
  `languages/*.md` guides. The pinned tree has 11
  (`c, csharp, go, java, kotlin, php, powershell, python, ruby,
  swift, typescript`). Total file count is still 14 as claimed
  (SKILL.md + whole-app.md + new-app.md + 11). The 11 match the
  CLI's own language list in `Cargo.toml`/README. No action needed
  beyond correcting the number everywhere (this record, §5 drafts).
- **D2 — build + run-for-real NOT executed in this pass.** The
  upstream fetch tripped an execution-risk check, so the Architect
  verified by reading only (SHA, date, tag, license, file listing,
  line counts, README line 101, frontmatter, vendor mentions —
  all confirmed) and did **not** install rustup, build the CLI, or
  run it. §4 is therefore a gated plan, not a report; §4.7 and
  the §5 drafts are marked PENDING until the Coder runs it with
  Ben's approval. The vetting-log row must not claim run-for-real
  evidence before then.
- Everything else in the brief verified as claimed: pinned SHA,
  date, "Release 5.3.0", tag `v5.3.0`, 14 Markdown files, no
  scripts, 393-line SKILL.md, MIT only, README line 101 verbatim,
  long frontmatter description, repo created 2026-11-16, npm
  5.2.0 vs source 5.3.0.
