# Sandbox operations: cleanup and audit

Leader procedure after each sandbox task, plus a periodic audit
of the S1 sandbox account. This document does not grant scope;
the task brief and Ben's approval do.

## Standing account

- Account `museagent`, uid 502, is standing (D10).
- Delete the task tree on closure.
- Keep at most the last task tree, and only until closure.

## Per-task cleanup (leader)

Every leader command below runs through the rc-free
`env -i` dispatch wrapper, with absolute paths for all
binaries. Before provisioning and after closure, check
free disk space; provisioning aborts below the 10 GiB
floor (D11). TMPDIR and package caches live inside
`~/work/<task-id>` and die with it; no shared cache.

Run in this order, after the task closes:

1. Verify the export first: apply-check in the quarantine
   worktree only (plan section 6 step 4), hashes and diff
   stat match the report, nothing needed remains only
   inside the sandbox. Executing gates run in the sandbox
   or CI, never as Ben.
2. Delete `~/work/<task-id>` through the dispatch wrapper,
   using the absolute path `/bin/rm`. Remove any canaries
   or plants the task created, wherever they were planted.
3. Audit persistence left behind by the task:
   - `~/Library/LaunchAgents`
   - Shell rc files: `.zshenv`, `.zprofile`, `.bashrc`,
     `.profile`
   - `/usr/bin/crontab -l`
   - `/usr/bin/atq`
   - `/bin/launchctl` user-domain agents
4. Check the hash of the root-owned file
   `/etc/ssh/authorized_keys/museagent` from Ben's side,
   never through the sandbox.

## Periodic audit

Check each item; record the result, do not assume it:

- Identity and groups: `museagent`, uid 502, shell
  `/bin/sh`, hidden from the login window, secure token
  disabled, not a FileVault user; groups include `staff`
  and `com.apple.access_ssh` only as access group, no
  `admin` or `wheel`, not in screensharing/ftp/remote_ae.
- Home directory mode is `700`; Ben's home and `~/Code`
  are still `700`.
- `sshd` Match directives for `museagent` are unchanged
  in full: publickey only, root-owned AuthorizedKeysFile
  with `restrict,from=` intact, forwarding, tunnel,
  agent, X11, TTY, rc and gateway all off.
- pf anchor `museagent` is loaded, both `anchor` and
  `load anchor` lines are in `/etc/pf.conf`, and
  loopback, LAN and tailnet probes from the sandbox are
  blocked.
- The only pf pass through the deny ranges is UDP/TCP
  port 53 to exactly `100.100.100.100` and
  `fd7a:115c:a1e0::53`, uid 502 (D7a amendment).
  Public-resolver DNS over open egress remains
  KNOWN-OPEN (S4).
- Git baseline: sandbox identity set, `credential.helper`
  empty, and `core.hooksPath` points at an empty directory.
- No `~/.aws` directory exists.
- No `~/.config/gcloud` directory exists.
- `gh` is not authenticated; no SSH keys for other hosts
  in the sandbox home; login Keychain is empty.
- Disk free space is at or above the 10 GiB floor (D11).
- Canary and plant leftovers are absent.

## Known-open items

Never claim these are covered by S1:

- Internet egress, and exfiltration of the slice itself
  (deferred to S4).
- `/private/tmp` and `/Users/Shared` are world-readable
  (D7b deferred).
- Bind/listen sockets may be internet-facing, including
  reverse-connection inbound.
- Metadata leaks: `ps` arguments, system TCC database,
  `System.keychain`, `install.log`, `/var/folders`
  names, `log show` readability.
- MagicDNS device-name resolution is possible.
- In-sandbox persistence is audited, not prevented.
- Resource exhaustion beyond the D11 procedural gate.
- Kernel exploits.

## Rollback and boundaries

- Full teardown order: `docs/plans/sec-s1-sandbox.md`,
  section 8. Follow that order; do not improvise.
- Never run `pfctl -F all`.
- The sandbox cannot push; the leader pushes (D9).
- No secret injection into the sandbox (D12).

## Fail-closed rule

Any audit surprise stops dispatch. Report it to Ben with
the exact evidence. Do not silently fix it and continue.
