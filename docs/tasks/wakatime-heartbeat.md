# Task — WakaTime heartbeat for ai-coworkers agents

- ID WAKATIME-HEARTBEAT | Project ai-coworkers | Role leader/Coder/QA/Reviewer (sequential, one agent, roles separated by phase) | Trust L3
- Lane high-risk (secret-adjacent: plugin API key exists on Mac; network egress to WakaTime) per docs/gates/lanes.md | Effort standard (small, reversible, no key handling by our code)
- Approvals: Ben approved implementation 2026-12-28 (spec + heartbeat tracking, superseding read-only-only stance of 2026-12-23) and mandated extra research before code. #3 release = merge only on QA+Reviewer+CI green exact SHA (standing ai-coworkers merge authority); no production deploy exists for this repo.
- Attestation: Ben understands heartbeats send project name + category + timestamps to WakaTime while agent tasks run; evidence that would change the decision = heartbeat payload leaking paths/branch/task text, or parallel agents inflating counted time.
- Goal: count real agent wall-clock once, attributed per project, category `ai coding`, only while a task is actually running; auto-stop on completion/failure/idle.
- Acceptance: tests for lease/refcount/idle/stop/privacy payload pass; one real heartbeat verified via read path or delay distinguished from failure; CI green exact SHA; measurement row + status updated.

## Preflight (Step 0) PASS/SETUP/SKIP

- Structure PASS: official dir `~/Code/ai-coworkers` (main clone dirty on `docs/antialgorithm-catalog` + untracked `docs/handoffs/` = DO NOT TOUCH); work in new worktree `~/Code/ai-coworkers-wt-wakatime`, branch `task/wakatime-heartbeat` from `origin/main` c5d5323.
- Charter/SRS/ADR PASS: repo docs are the harness; ADR-0008/0009/0013/0014 read via memory/topic; new ADR-0016 records this decision. No separate SRS (single-script harness feature; this brief is the spec).
- Ponytail PASS (named here: stdlib-only, one script, reuse official CLI). Graphify SETUP: no `graphify-out/` in fresh worktree (gitignored); generate before broad search — not needed, change is additive new files, no broad search. Recorded gap, owner leader, non-blocking for additive slice.
- Superpowers SKIP: catalog entries only, no pack install (ADR-0013).
- Skills PASS: `muse_mac_work` loaded (leader). No catalog pull: class = local script + official CLI, no failure mode a catalog skill addresses; selection recorded below.
- Dirty PASS: main clone untouched; other worktrees DO NOT TOUCH.
- Harness SETUP: ai-coworkers has no `project-harness.json`; CI (`.github/workflows`) is the verify path and is green on main. Waiver: owner leader, reason harness repo itself, scope this task, expiry 30 days.
- Incidents PASS: no `.agent/incidents/` in repo; none open for this class. Known prior constraint: WakaTime was read-stats-only by Ben choice 2026-12-23 — superseded by Ben approval 2026-12-28 for heartbeat with privacy scope in this brief.
- Environment PASS: `~/.wakatime.cfg` exists on Mac (existence only checked; key never read/printed/copied). Official `~/.wakatime/wakatime-cli` v2.28.5 present (already installed by editor plugin; no new binary install). `gh` authed as BenjaminHung8405. Disk 12 GiB free.

## Discovery/BA

- Problem: agent work is invisible in WakaTime; Ben wants AI-coding time per project without inflating totals when agents run in parallel or sit idle.
- Users: leader/orchestrator (starts/stops leases per task), Coder/QA/Reviewer agents on Mac (wrapper mode), Ben (reads dashboard).
- Non-goals: token/line/prompt tracking; per-agent or per-task attribution; tracking human editor time (existing plugins do that); installing WakaTime plugins; reading or rotating the API key.
- Privacy scope (Ben-approved boundary): send only project name, category `ai coding`, generic entity, generic hostname, timestamps. Never code content, file paths, branch names, task text, prompts, session ids, tokens, secrets.

## Research-first (Architect) — FROZEN 2026-12-28 before code

Trigger: Y — new external API/CLI domain, privacy + double-count risk.

### Sources read (official first)

1. WakaTime API docs, https://wakatime.com/developers (read 2026-12-28): Heartbeats POST; entity/type/category incl. `ai coding`; project/branch/language optional; API keys write-only, plugin use only; "Normally you don't need this endpoint and should use wakatime-cli to send heartbeats."
2. Creating a WakaTime Plugin, https://wakatime.com/help/creating-plugin (read 2026-12-28): plugin = run wakatime-cli with entity; 2-minute cadence for same file; `--alternate-project` never `--project` for editor plugins (auto-detect consistency); hide flags; config at `~/.wakatime.cfg`.
3. WakaTime FAQ, https://wakatime.com/faq (read 2026-12-28): heartbeats every 2 min while active / on switch / on write; joined into durations by keystroke timeout, default 15 min (gap < timeout counts fully — idle inflation risk); payload fields incl. file path, project, branch, hostname, AI session/token fields; contents never sent; privacy options `hide_project_folder`, `hide_project_names`, `hide_branch_names`, `hide_file_names`, `exclude`.
4. Local official CLI: `~/.wakatime/wakatime-cli --version` = v2.28.5; `--help` verified flags: `--category` incl. `ai coding`, `--entity-type` file/domain/url/app, `--project` override, `--plugin`, `--hostname`, `--hide-branch-names`, `--hide-file-names`, `--hide-project-folder`, `--heartbeat-rate-limit-seconds` (default 120, 0 disables), `--sync-ai-disabled` (by default AI transcript logs are parsed on every heartbeat — must disable to avoid extra AI heartbeats/double-count), `--disable-offline`, `--is-unsaved-entity`.
5. Official AI plugin pattern (wakatime/claude-code-wakatime, via search summary of repo, 2026-12-28): lifecycle hooks, 60 s throttle, per-modified-file heartbeat `--entity <file> --entity-type file --category "ai coding" --plugin claude/... --project-folder <cwd> --ai-line-changes N`. Applicable: category + plugin naming + throttle. Rejected parts: file entities + line changes + transcript parsing (privacy scope forbids paths/content-derived data; our lease model replaces hooks).

### Rejected / not applicable

- Direct REST POST with API key: rejected — official docs say use wakatime-cli; also keeps key out of our code/logs entirely (CLI reads `~/.wakatime.cfg` itself).
- External Durations API: rejected — OAuth-app only, start/end fabrication risk, not plugin heartbeats.
- `--alternate-project`: rejected for this use — entity is synthetic (no file to auto-detect from), worktree folder names would pollute attribution; explicit `--project <sanitized repo name>` is the attribution contract. Deviation from editor-plugin guidance recorded with reason.
- Third-party Wakapi exclusion of app+`ai coding` heartbeats: not evidence about WakaTime servers; treated as UNKNOWN to probe empirically (see checklist item 9), fallback = file entity with hide flags.
- Installing/updating wakatime-cli ourselves: rejected — existing official binary v2.28.5 reused; if absent, script fails loudly with setup instruction, never downloads unvetted binaries.

### Frozen checklist (QA maps each item to evidence; deviation stops work)

1. Heartbeats sent only via official wakatime-cli; our code never reads/prints/copies the API key or `~/.wakatime.cfg` contents. [src 1,2]
2. Category exactly `ai coding`; project = sanitized explicit name; entity generic (no path/task text); branch/file/language/dependencies/session/token fields absent or obfuscated by hide flags; hostname generic. [src 1,3,4]
3. No extra AI heartbeats from transcript parsing. First frozen as
   `--sync-ai-disabled`; probing 2026-12-28 proved that flag makes
   the CLI skip our own ai-coding heartbeat (silent, exit 0).
   Deviation approved by evidence: `--exclude-ai ^/` blocks
   transcript-derived file entities, keeps our app entity; real
   heartbeat then verified in API read-back. [src 4 + probe]
4. Cadence 120 s while active (official plugin cadence); first heartbeat immediate on lease start. [src 2,3]
5. Single global sender: parallel leases (any projects) produce one heartbeat stream — wall-clock counted once; distinct active projects rotate attribution per heartbeat. [design; src 3 duration joining]
6. Anti-idle: lease TTL default 240 s, renewable only by explicit activity (`renew` or wrapper child alive); expired leases pruned; sender exits when no active lease. Note server joins gaps <15 min, so stopping promptly is the only idle control. [src 3]
7. Auto-stop: `stop` removes lease; wrapper `run` stops on child exit success/failure/signal; daemon self-exits when lease set empty. [design]
8. Failure honesty: CLI missing/config missing/nonzero exit = explicit error state, never fake success; offline queueing left to CLI default (timestamps preserved). [src 2,4]
9. Real-heartbeat proof: send via script on Mac, verify via read connector stats and/or CLI `--today`; if app-entity heartbeat does not appear after aggregation delay, switch entity strategy per fallback and re-verify; distinguish delayed aggregation from failure with timestamps. [src 1]
10. Tests: lease/refcount, parallel single-stream, rotation, idle expiry, stop/wrapper failure, privacy payload (exact argv allowlist), project sanitization, missing CLI/config errors. Red before green.

## Architect design (ADR-0016)

One stdlib Python script `scripts/wakatime-heartbeat.py`:
`start --project NAME [--ttl S]` → lease id; `renew LEASE`; `stop LEASE`;
`status`; `run --project NAME -- CMD...` (lease held + auto-renewed while child runs, exit code passthrough).
State in `~/.wakatime/ai-coworkers-heartbeat/` (override `AI_WAKA_STATE_DIR` for tests): `leases.json` + `lock` (fcntl flock) + `daemon.pid` + `daemon.log`. Single detached daemon sends heartbeats; all state mutations under lock. Project sanitization: `[A-Za-z0-9._-]{1,64}`, else reject.

## Selection

- Class: local automation script; failure modes = double-count, idle inflation, privacy leak, secret exposure.
- Skill: none pulled (core/mirror only rule); `muse_mac_work` leader load. Rejected: catalog heartbeat/time-tracking entries — none exist; building on official CLI is the vetted path. Cost 0. Lands: `scripts/` + docs.

## Scope

- Allowed: `scripts/wakatime-heartbeat.py`, `scripts/test_wakatime_heartbeat.py`, `docs/tasks/wakatime-heartbeat.md`, `docs/decisions/ADR-0016-*.md`, `docs/wakatime-heartbeat.md`, `docs/status.md`, `docs/measurement.md`, CI test step if needed.
- DO NOT TOUCH: main clone dirty work, other worktrees, `~/.wakatime.cfg` contents, catalog, workflow/gates text.
- Contracts: new CLI contract above; no existing API change. Deps: none (stdlib + existing wakatime-cli).
- Risks/rollback: wrong attribution/inflation → stop daemon, delete state dir, revert PR; heartbeats already sent can be deleted via WakaTime delete tool (FAQ). No key exposure path by design.

## Queue / checkpoint / budget

Running 1/2 (verification pilot blocked counts), review 0/3. Checkpoint: this brief. Budget: 1 dispatch (self), fix rounds ≤3, wall ≤2 h; over → stop/report.

## Red-before-green

Write tests first, run, record failure, then implement.

## Measurement closure

Row #25 at closure, `pending-14d`, revisit 2027-01-11. gate_reminder=yes (Ben mandated extra research reminder 2026-12-28).

## QA evidence (2026-12-28)

Checklist mapping: 1 CLI-only/key untouched — code has no config
read except existence; grep clean. 2 Payload — unit test exact argv
allowlist + API read-back row: entity `ai-coworkers-agent`, type
`app`, category `AI Coding`, project `ai-coworkers`, branch null.
3 Exclude-ai deviation — probe evidence in checklist item 3.
4 Cadence — daemon log beats 120 s apart. 5 Parallel single stream
+ rotation — unit + integration tests (2 leases, ~1 beat/s at test
interval, not 2). 6 Idle — TTL expiry integration test, daemon
self-exits. 7 Auto-stop — stop + wrapper success/failure tests,
exit-code passthrough. 8 Failure honesty — missing CLI/config
tests fail loudly; the sync-ai-disabled silent skip was caught by
read-back, not by exit code. 9 Real heartbeat — API heartbeats
read-back 2026-12-28 (row above) + summaries project/category
present; stats helper ranges exclude today, so heartbeats/
summaries endpoints used. 10 Tests — 12/12 pass on Mac, red first
(script missing), CI step added.

Citation spot-check (QA): developers page heartbeats POST +
"should use wakatime-cli" verified; FAQ 2-min cadence + 15-min
default timeout + hide options verified; local CLI v2.28.5
--help flags verified. Architect attestation stands; one deviation
(item 3) evidence-approved and recorded in ADR-0016.

Reviewer (self, independent pass): daemon start race fixed with
lifetime flock; SIGTERM forwarding added to `run`; residual risks
recorded in docs/wakatime-heartbeat.md limits. Verdict APPROVE
after CI green exact SHA.
