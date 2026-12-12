---
name: muse_mac_work
description: "Do Mac code work with Muse subagents over SSH (Muse-only execution): dispatch with a verifiable brief, verify diff and tests yourself, checkpoint small commits."
---

# Do Mac code work with Muse subagents (Muse-only execution)

Muse is the only agent layer. There is no OpenCode, no OmniRoute, no
OpenRouter in this setup — all three were dropped by user decision
2026-11-24 (see ADR-0009 in the ai-coworkers repo). Do not reintroduce
any of them, and do not route work through them, without the user's word.

## How work is done

- The orchestrator (Muse) splits a task, writes a brief, and dispatches
  a Muse native subagent (`subagent.spawn`) as the worker. The worker
  operates on the Mac over SSH and returns evidence. The orchestrator
  verifies the result itself — diff, tests, and negative demos — and
  never trusts a bare completion claim.
- The worker follows the ponytail discipline (minimal diffs, reuse
  existing code, Two-Strike, Compiler Grounding) as stated in the
  dispatch brief and in the ai-coworkers repo (`docs/tooling.md`).
- The code lives on the Mac (repos under
  `/Users/benjaminhung8405/Code/`). The Mac is the execution machine:
  tests, renders, and builds run there. Muse itself runs on the VM.
- For a quick operation (a git merge, a one-line fix, a graph refresh),
  do it directly over SSH instead of dispatching — dispatch adds a round
  trip for work you can check in one call.

## Reach the Mac

- Non-interactive SSH: `~/workspace/mac-ssh.sh "<command>"`. It passes
  the key explicitly (`-i /home/hatch/.ssh/id_ed25519`), goes through
  the Tailscale proxy (port 3130) to `benjaminhung8405@100.104.108.42`.
- Prefix commands with `export PATH="/opt/homebrew/bin:$PATH"` when
  they need `node` / `npm` — non-interactive SSH has almost nothing on
  PATH. Use the full path `~/.local/bin/graphify` for graphify (its
  directory enters PATH only in interactive shells).
- Never use `===` markers in zsh commands over SSH (zsh `=` expansion
  breaks them); use `---` instead.

## Move files to the Mac safely

- NEVER `mac-ssh-tty.sh "cat > file" < localfile` — stdin redirect +
  TTY hangs the session.
- Safe patterns: `scp` with the same SSH options as `mac-ssh.sh`, or
  pass a python script via `muse.exec` stdin to
  `mac-ssh.sh "python3 -"`.
- `mac-ssh-tty.sh` (PTY) is no longer needed for anything: it existed
  for `opencode run`, which is retired.

## Dispatch with a verifiable brief

- Write the brief with the exact files, the exact commands to run, and
  the exact evidence to return (git diff stat, test counts, verification
  artefacts). Name the branch, the "do NOT commit" rule, the budget, and
  the out-of-scope list.
- Ask the worker to return the diff, the analyzer output, and the test
  counts, and treat a bare claim of completion as no evidence at all.
- Split a large task into small verifiable steps with a test after each
  one, so a false completion report can only hide one small step.

## Verify completion yourself

- Check the git diff on the Mac yourself before you report the work as
  done, and compare it against what the brief asked for.
- Run the analyzer and the tests yourself over SSH when the worker
  claims they pass, since a worker has reported passing tests while the
  diff held only two comment lines.
- Repair errors directly over SSH when the worker leaves them behind,
  and do the task yourself after two failed worker attempts instead of
  dispatching a third time.
- Record what you skipped and what stays unverified in your reply, such
  as an on-device check or an end-to-end run that still needs the user.

## Handle stalls and failures

- Check that the Mac reports system sleep 0 before you blame the
  network for a dead SSH session; a locked screen does not block SSH.
- Read `graphify-out/GRAPH_REPORT.md` before a broad search when the
  repo has one, and refresh the graph with
  `~/.local/bin/graphify update .` when it is stale (after a merge or a
  code change). The `gmap` alias is interactive-shell only.
- Checkpoint progress: push small commits to the branch plus a draft
  handoff as work proceeds; never hold one big result until the end. A
  lost completion result (fuel F2/F3: removed by an automated safety
  review, nothing landed) is recoverable only from checkpoints.
- If a worker's result is lost: verify on disk first — the branch, the
  handoff file, the target repo — before re-dispatching. A result may
  actually have landed somewhere. Then re-dispatch with a NARROWED
  brief (a smaller slice of the original task), never re-run the whole
  original task.
- Record every loss in the ai-coworkers repo `docs/status.md` +
  `docs/cost-log.md` as a session-drop sample (feeds the AXME
  contingency measurement trigger in `docs/tooling.md`).

## Available connectors

- Use `muse.connector_search` to find other connectors and
  `muse.skill_search` to find related skills.
- If nothing here fits, look on the web for a maintained API or MCP
  server and set it up with [Custom Connectors and
  MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a
  custom connector.
