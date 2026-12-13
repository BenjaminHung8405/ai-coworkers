# Sandbox operations: cleanup and audit

Leader procedure after each sandbox task, plus a periodic audit
of the S1 sandbox account. This document does not grant scope;
the task brief and Ben's approval do.

## Standing account

- Account `museagent`, uid 502, is standing (D10).
- Delete the task tree on closure.
- Keep at most the last task tree, and only until closure.

## Per-task cleanup (leader)

Run in this order, after the task closes:

1. Verify the export first: patch applies, hashes and diff
   stat match the report, and nothing needed remains only
   inside the sandbox.
2. Delete `~/work/<task-id>` through the dispatch wrapper,
   using the absolute path `/bin/rm`.
3. Audit persistence left behind by the task:
   - `~/Library/LaunchAgents`
   - Shell rc files: `.zshenv`, `.zprofile`, `.bashrc`,
     `.profile`
   - `/usr/bin/crontab -l`
   - `/usr/bin/atq`
   - `/bin/launchctl` user-domain agents
4. Run every leader command through the rc-free `env -i`
   wrapper, with absolute paths for all binaries.
5. Check the hash of the root-owned file
   `/etc/ssh/authorized_keys/museagent` from Ben's side,
   never through the sandbox.

## Periodic audit

Check each item; record the result, do not assume it:

- Identity and groups: `museagent`, uid 502, groups include
  `staff` and `access_ssh`, and no `admin` or `wheel`.
- Home directory mode is `700`.
- `sshd` Match directives for `museagent` are unchanged:
  publickey only, no forwarding, no TTY.
- pf anchor `museagent` is loaded, and a loopback probe
  from the sandbox is blocked.
- DNS exception is only UDP/TCP port 53 to the MagicDNS
  resolvers; no other resolver path is allowed.
- Git baseline: sandbox identity set, `credential.helper`
  empty, and `core.hooksPath` points at an empty directory.
- No `~/.aws` directory exists.
- No `~/.config/gcloud` directory exists.
- `gh` is not authenticated.
- Disk free space is at or above the 10 GiB floor (D11).
- Canary and plant leftovers are absent.

## Known-open items

Never claim these are covered by S1:

- Internet egress, and exfiltration of the slice itself
  (deferred to S4).
- `/private/tmp` and `/Users/Shared` are world-readable
  (D7b deferred).
- Bind/listen sockets may be internet-facing.
- `ps` process metadata is visible.
- MagicDNS device-name resolution is possible.

## Rollback and boundaries

- Full teardown order: `docs/plans/sec-s1-sandbox.md`,
  section 8. Follow that order; do not improvise.
- Never run `pfctl -F all`.
- The sandbox cannot push; the leader pushes (D9).
- No secret injection into the sandbox (D12).

## Fail-closed rule

Any audit surprise stops dispatch. Report it to Ben with
the exact evidence. Do not silently fix it and continue.
