# Agent credentials inventory (SEC-S2)

Authorizing decisions: S2-D1..S2-D13 accepted by Ben verbatim
"Continue" 2026-12-13 15:35 +07; S2-D2 amended option C
(600-file custody) Ben 2026-12-13 21:41 +07. ADR-0015.

| Field | Value |
|---|---|
| App | museagent-pusher (private, Only on this account) |
| App ID | 6193760 |
| Installation ID | 192332604 |
| Installed repos | sec-s2-scratch-a only (step 7 gate for real repo) |
| Permissions | contents write, metadata read; all else No access |
| Webhook | inactive, no events |
| Root key location | Mac ~/.local/state/sec-s2/app-key.pem, 600 in 700 dir |
| Root key fingerprint prefix | a4384100dfcc7ce3 (SHA-256, rotated key 2026-12-13) |
| Key review date | 2027-06-13 (6-month rotation, S2-D12) |
| Guard rulesets | agent-main-guard, agent-ref-guard, agent-tag-guard, agent-branch-scope (bypass Repository admin only) |
| Mint log | Mac ~/.local/state/sec-s2/mint.log (600) |

## Hash pins (step 4, procedural control)

| File | SHA-256 |
|---|---|
| scripts/sec-s2/mint-and-push.py | 491bcb0275774efa9052d7aeab05801db222779458bf6957d9e1b98750800d21 |
| scripts/sec-s2/attack-harness.py | afbb8d093ad73acc3775cba1c92d4d79ec705eedd5b91251569b01c3f6c537ea |
| scripts/sec-s2/sec_s2_common.py | e8ffad2a6343bd7b3a3504cfcd8ecae912423a3c4784d0be14a1d06e2371e6a4 |

Any change to these files re-runs T-16/T-17 and updates pins
after QA + Reviewer. Hash-pin is procedural, not a barrier
(plan 6.3): it detects drift, it does not constrain a seized
leader session.

## KNOWN-OPEN custody

600-file fallback (option C): any Ben-uid process reads the
root key silently, no ACL, no prompt. Sandbox uid cannot
read it (700 home, verified). Root key is multi-repo and
non-expiring (S2-D1 amendment); task tokens are one-repo,
1-hour, contents-write only.
