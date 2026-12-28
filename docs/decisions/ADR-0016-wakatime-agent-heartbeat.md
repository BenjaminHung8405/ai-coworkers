# ADR-0016 — WakaTime heartbeat for ai-coworkers agents

Status: Accepted (Ben approved 2026-12-28; research checklist frozen in
`docs/tasks/wakatime-heartbeat.md` before code).

## Context

Agent work does not appear in WakaTime. Ben wants AI-coding time per
project, counted once in wall-clock even when agents run in parallel,
only while a task is really running. WakaTime joins heartbeats into
durations with a keystroke timeout (default 15 min): any gap shorter
than the timeout counts fully, so a sender that keeps beating while
idle inflates time, and N parallel senders do not multiply server time
only if their heartbeats land on the same timeline — but per-project
attribution would still be arbitrary and heartbeat volume N×. The
plugin API key already exists on the Mac in `~/.wakatime.cfg`; it is
write-only and must never enter chat, logs, repo, or our code.

## Decision

- One stdlib script `scripts/wakatime-heartbeat.py` manages leases.
  A single global daemon (one per Mac) is the only sender: parallel
  leases share one heartbeat stream every 120 s (official plugin
  cadence), so wall-clock is counted once. Distinct active projects
  rotate attribution per heartbeat.
- Lease TTL default 240 s. `start`/`renew`/`stop` for orchestrated
  agents; `run -- CMD` holds and auto-renews a lease while the child
  process runs and stops on exit/failure/signal. Expired leases are
  pruned; the daemon exits when no lease is active (anti-idle).
- Heartbeats go through the existing official `wakatime-cli`
  (`~/.wakatime/wakatime-cli`, v2.28.5 on the Mac) which reads the key
  itself. Our code never reads the key or config contents, never
  downloads binaries, and fails loudly if CLI/config are absent.
- Payload allowlist: `--entity ai-coworkers-agent --entity-type app
  --category "ai coding" --project <sanitized> --plugin
  ai-coworkers/1.0 --hostname ai-coworkers --hide-branch-names true
  --exclude-ai ^/ --heartbeat-rate-limit-seconds 0`.
  `--exclude-ai ^/` is mandatory: by default the CLI parses AI
  transcript logs on every heartbeat and sends extra file-entity
  heartbeats; excluding absolute paths blocks those while keeping
  our app entity. `--sync-ai-disabled` was the first choice but
  probing on 2026-12-28 showed it makes the CLI skip this
  ai-coding heartbeat itself ("skipping ai coding heartbeat for
  excluded entity", exit 0, nothing received) — a silent-failure
  trap, recorded here so it is not reintroduced. No file paths, branch, task text, prompts, session ids,
  tokens, or code content are sent.
- `--project` (explicit override) instead of `--alternate-project`:
  the entity is synthetic, so auto-detection has nothing correct to
  detect and worktree folder names would pollute attribution. This
  deviates from editor-plugin guidance for a recorded reason.
- If app-entity heartbeats do not register on WakaTime (to be probed
  with a real heartbeat + read-back), fallback is a file entity inside
  the project with `--hide-file-names true --hide-branch-names true
  --hide-project-folder`, keeping the same allowlist otherwise.

## Consequences

- Counted time ≈ agent wall-clock while leases are renewed; a task
  that stops renewing stops counting within one TTL (≤240 s tail,
  plus server gap-joining up to the account timeout after the last
  heartbeat if other activity follows).
- Parallel work on different projects splits attribution by rotation,
  not by agent count; per-agent/per-task breakdown is a non-goal.
- Long silent tool calls under `start`/`renew` mode need renewals at
  milestones; `run` mode covers command-shaped work exactly.
- Rollback: stop leases, remove state dir, revert the PR. Sent
  heartbeats remain deletable via WakaTime's delete tool.
