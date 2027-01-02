# CATALOG-REA (Ben approved 2027-01-02, vet-on-first-pull only)

- ID CATALOG-REA | Project ai-coworkers | Roles: Leader + BA +
  Architect + Coder + QA + Reviewer | Trust D0, public facts only
- Lane standard | Effort low: catalog entry + this brief + row #27
- Approval: Ben chose catalog vet-on-first-pull. No install, setup,
  `npx`, vendoring, MCP registration, or provider download now.
  Merge standing authority iff QA+Reviewer PASS, CI green exact SHA,
  serialized with concurrent pre-launch/Humanizer merges.
- Attestation: Ben approves recording REA as a pullable candidate,
  not using it. Evidence changing it: pin/license mismatch, cap
  raise needed, or first-pull vetting failure.

## Step 0 preflight PASS

Worktree `/Users/benjaminhung8405/Code/ai-coworkers-rea`, branch
`task/catalog-rea` from `origin/main`
`97282f83a6dca8eddce355c00283737712345533`, clean at start; main
clone untracked `docs/handoffs/` and pre-launch worktree untouched.
Catalog 6392/6400, H1 1795/1800 at start. Existing harness repo;
catalog §4.3 governs admission. Ponytail/graphify/superpowers: no
code surface, not pulled.

## Research-first attestation

Read at pin `ec47190da03da0f7022cb23c2f8bcf3c95c120a9`:
README, DISCLAIMER, LICENSE, THIRD_PARTY_NOTICES, installation,
supported-targets, CLI and MCP-contract docs (2027-01-02).
Applicable: lawful RE of owned/authorized software; local MCP
(stdio default; HTTP opt-in loopback-only, plain HTTP, no auth) or
CLI returning Evidence with coverage/limitations; native,
JS/Electron, web, .NET, Android, firmware, runtime/network targets;
providers Hopper/Ghidra/IDA/JEB/Binary Ninja/Kuna. REA-authored
code MIT; third-party and commercial terms stay per provider.
Rejected/gated: unauthorized use, DRM/license/auth bypass,
possession-as-permission, floating `@latest` as the pin, blind
setup (`--yes --all-detected`, sudo, untrusted folder), unlicensed
commercial providers. Setup writes persistent MCP registrations
and a bundled skill (backup + approval); Hopper install is a
separate approval. Runtime/device/network workflows are effectful,
not read-only. Binary Ninja license terms are absent from
THIRD_PARTY_NOTICES at this pin: verify vendor terms before use.

## First-pull hard gates (any failure = HOLD, do not pull/run)

1. Trigger: lawful authorized RE with specific target
   (name/version/hash), specific question, stop condition. Not
   curiosity or work solvable from source/docs/logs.
2. Authorization recorded: scope, static/dynamic methods, expiry;
   EULA/ToS/jurisdiction checked. Ambiguous = no-go.
3. Sandbox/lab only: isolated VM/device, snapshot/rollback, egress
   off or allowlisted, sample hash recorded. Never production.
4. No production, credentials, or user data; synthetic/test only;
   dumps/logs treated as sensitive, redacted, deleted after.
5. IDA/Hopper/JEB/Binary Ninja only under valid license covering
   user/seat/version/automation; no cracked copies or bypass.
6. Frida/memory: authorized process/device only, read-only by
   default, bounded range/time; hooking/patching/writes need
   explicit sub-approval; no credential extraction or persistence
   unless expressly in scope; crash/rollback plan first.
7. Supply chain: verify repo identity and exact pin; review
   license, manifests/lockfile, install scripts, blobs, network/
   telemetry, subprocess and MCP permissions before executing.
   No `curl | sh`, no unpinned `npx`; SHA change = full re-vet.
8. Evidence + unknowns: tool versions, sample hash, commands,
   observations; observed/inferred/unknown separated; decompiler
   output is not proof; negative results recorded.
9. Harmless pilot first: timeboxed read-only static question on a
   self-built/CTF toy binary with known answer; pass = correct,
   zero egress/mutation/secret access, cleanup done.

## Outcome

Catalog entry added; compression (header + rejected/REMOVE/source-index grouping)
keeps catalog within cap, no material fact/pin/trigger dropped. QA/Reviewer
and CI exact SHA pending at brief writing; final verdict in PR.
