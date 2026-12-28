# WakaTime heartbeat for agents

Counts agent wall-clock once, per project, category `ai coding`,
only while a task is really running. Decision + research:
[ADR-0016](decisions/ADR-0016-wakatime-agent-heartbeat.md),
[tasks/wakatime-heartbeat.md](tasks/wakatime-heartbeat.md).

## How agents invoke it

Orchestrated task (leader holds the lease, renews at milestones):

```sh
LEASE=$(python3 scripts/wakatime-heartbeat.py start --project ai-coworkers)
python3 scripts/wakatime-heartbeat.py renew "$LEASE"   # at each milestone
python3 scripts/wakatime-heartbeat.py stop "$LEASE"    # on done/failure
```

Command-shaped work (Coder/QA commands on the Mac) — lease held and
auto-renewed while the child runs, stops on exit/failure/signal,
exit code passthrough:

```sh
python3 scripts/wakatime-heartbeat.py run --project fuel-mobile-app -- <command...>
```

Inspect: `python3 scripts/wakatime-heartbeat.py status`.

## Rules

- Project name: sanitized `[A-Za-z0-9._-]{1,64}` — use the repo name,
  never a worktree folder, branch, or task text.
- Lease TTL default 240 s. No renewal = no more heartbeats
  (anti-idle). Renew only on real activity.
- One global daemon per Mac sends one heartbeat every 120 s total,
  however many leases/agents run in parallel (anti-double-count).
  Distinct active projects rotate attribution per heartbeat.
- Auto-stop: `stop`, lease expiry, or `run` child exit. The daemon
  exits by itself when no lease is active.
- Payload allowlist only: generic entity `ai-coworkers-agent`
  (type `app`), category `ai coding`, project, generic hostname.
  No file paths, branch, task text, prompts, session ids, tokens,
  or code content. `--exclude-ai ^/` always (blocks file-entity heartbeats
  wakatime-cli would derive from AI transcript logs).
- The existing official `wakatime-cli` reads the API key from
  `~/.wakatime.cfg` itself. This script never reads the key or
  config contents and never downloads binaries. Missing CLI/config
  = loud error; Ben does secure key setup himself.
- State: `~/.wakatime/ai-coworkers-heartbeat/` (`leases.json`,
  `daemon.pid`, `daemon.log`). Rollback: stop leases, delete that
  directory, revert the PR.

## Limits

- Counted time is wall-clock while leases are renewed; parallel
  projects split attribution by rotation, not by agent count.
- WakaTime joins heartbeat gaps shorter than the account keystroke
  timeout (default 15 min), so a short tail after the last heartbeat
  can merge with following editor activity.
- A single heartbeat adds no duration until the next one lands;
  dashboard aggregation can lag minutes behind sending.
