# Self-hosted runner ops (Mac mini)

Canonical restart procedure for the Mac self-hosted runners. Written
2026-12-26 after a runner was restarted through a Terminal window and died
when the window closed. **Never run a runner in a Terminal window. Never
ask Ben to restart a runner that an agent can restart over SSH.**

Each runner directory on the Mac also carries a local `README-OPS.md` with
the same procedure for that runner.

## mac-mini-ai (this repo)

- User: sandbox `museagent` (S1). Directory: `~/actions-runner-ai` in the
  museagent home. Label: `mac-mini-ai`.
- Restart from the Muse VM: SSH directly as `museagent` with the dedicated
  sandbox key (`~/.ssh/museagent_ed25519` on the VM, through the Tailscale
  proxy, same route as `~/workspace/mac-ssh.sh` but user `museagent`).
  No sudo, no Terminal window.

```sh
cd ~/actions-runner-ai
nohup ./run.sh > ~/runner-ai.log 2>&1 &
```

- Verify: `~/runner-ai.log` shows `Connected to GitHub` and
  `Listening for Jobs`; `Runner.Listener` runs as `museagent`;
  `gh api repos/BenjaminHung8405/ai-coworkers/actions/runners` (on the Mac)
  shows `mac-mini-ai` online.
- The sandbox pf anchor blocks loopback/LAN/tailnet. This repo's CI
  (Node, markdownlint, gitleaks) fits the sandbox; jobs needing loopback
  services do not.

## mac-mini-aero-ben (aeroponics-project)

- User: Ben. Directory: `~/actions-runner-aero`. Label: `mac-mini-aero`.
- Runs as Ben, not `museagent`, because the sandbox pf anchor blocks
  loopback and aeroponics backend tests fail. Trusted branches of the
  private repo only, fork guard on. Move to a dedicated runner user at
  the next sudo session (open since 2026-12-18).
- Restart from the Muse VM over `~/workspace/mac-ssh.sh`, backgrounded:

```sh
cd ~/actions-runner-aero
nohup ./run.sh > ~/runner-aero.log 2>&1 &
```

- Verify: log shows `Connected to GitHub` / `Listening for Jobs`;
  `gh api repos/BenjaminHung8405/aeroponics-project/actions/runners`
  shows `mac-mini-aero-ben` online.
- Aeroponics CI needs native macOS (PlatformIO, backend loopback). Do not
  move it to a Linux Docker runner without re-proving checks/firmware.

## mac-mini-mushroom (mushroom-cp)

- User: Ben. Directory: `~/actions-runner-mushroom`.
- Restart over `~/workspace/mac-ssh.sh`, backgrounded:

```sh
cd ~/actions-runner-mushroom
nohup ./run.sh > ~/runner-mushroom.log 2>&1 &
```

- Verify: log shows `Connected to GitHub` / `Listening for Jobs`;
  `gh api repos/BenjaminHung8405/mushroom-cp/actions/runners` shows
  `mac-mini-mushroom` online.

## Rules for all runners

- No runner runs in a Terminal window; closing the window must never kill CI.
- Runners are persistent and do not auto-start after a Mac reboot yet
  (no LaunchDaemon/service installed). After a reboot, restart each runner
  with the procedure above before declaring CI blocked.
- One heavy job at a time across the Mac: parallel builds plus parallel CI
  caused the 2026-12-26 RAM freeze. Workflow `concurrency` groups do not
  lock across repos.
- Self-hosted runners serve private repos with trusted branches only;
  fork PRs require approval before running.
- Never record secrets, key values, or sensitive access details in runner
  docs or logs.
