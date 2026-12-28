# BLOOD-REFERENCE (Ben approved 2026-12-28, reference-only)

- ID BLOOD-REFERENCE | Project ai-coworkers | Roles: Leader +
  Architect + Coder + QA + Reviewer | Trust D0, public facts only
- Lane standard | Effort low: one pointer line + reference file
- Approval: Ben chose reference-only; no install/pilot/catalog pull.
  Merge standing authority iff QA+Reviewer PASS, CI green exact SHA.
- Attestation: Ben approves recording ideas, not adopting Blood.
  Evidence changing it: license/version mismatch or cap raise needed.

## Step 0 preflight PASS

Worktree `/tmp/wt-blood-ref`, branch `docs/blood-reference` from
`origin/main` b050595, clean at start; main clone + untracked
`docs/handoffs/` untouched. Catalog 6376/6400, H1 1777/1800.
Existing harness repo; catalog source-index governs references.
Ponytail/graphify/superpowers: no code surface, not pulled.

## Research-first attestation

Read official blood-lang.org, anomalyco/blood repo/releases and
Vercel explainer 2026-12-28. Applicable ideas: typed effects/
capabilities (`needs`/`fails`, package caps), contracts, property
tests, model checking, refinement types, incremental affected
tests, bundled agent skill/signatures. Rejected for adoption:
0.0.25 early pre-alpha, MIT, no backward compatibility before
1.0, ownership-checker gaps, crypto/TLS unaudited, rapid breaking
releases; not production, ESP32, Flutter or backend. Revisit on
stable and audited release, or a Ben-approved non-production
native CLI pilot need.

## Outcome

QA PASS + Reviewer APPROVE round 2; pending CI exact SHA. Catalog pointer + `docs/references/blood.md`; cap unchanged.
Reviewer round 1 REQUEST CHANGES (compression fact loss) fixed by
moving detail outside catalog cap, restoring all compressed facts.
