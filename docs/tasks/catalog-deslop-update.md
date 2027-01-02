# CATALOG-DESLOP-UPDATE (Ben approved 2027-01-02, catalog-only)

- ID CATALOG-DESLOP-UPDATE | Project ai-coworkers | Roles: Leader + BA + Architect + Coder + QA + Reviewer | Trust D0, public upstream facts only
- Lane standard | Effort low: refresh one existing catalog entry; no install, no core adoption
- Approval: Ben chose updating the existing deslop-please catalog entry and confirmed continuing Mac repo processing. Merge under standing ai-coworkers authority iff QA + Reviewer pass, CI green exact SHA, leader verifies; serialize with prelaunch/Humanizer/REA.

## Step 0 / BA / Architect

Preflight PASS: own worktree `~/Code/ai-coworkers-deslop`, branch `task/catalog-deslop-update` from `origin/main` `97282f8`; main and concurrent worktrees untouched. Existing harness repo; catalog schema governs. Outcome: current pin/rules/languages/triggers recorded for vet-on-first-pull. Non-goals: install, core skill, CI gate, running the linter.
Research-first attestation: Read upstream README at pin `c5f5958449b5b2938823c44746f8200f8f0031b8` (MIT) and existing catalog entry. Applicable: Rust/TypeScript/JavaScript/Go/Python/Swift/Java/Kotlin/C++; module-cycle, tangle, field-leak, shallow-module, time-in-test, repeated-work (Rust-only), repeated-logic, wide-directory, long-file. Rejected: `curl|sh` install (unpinned code execution), `--ignore`/`--update-allow` (hides findings), gate before pilot (false-positive rate unmeasured), core install (no real pull yet).
Frozen checklist: exact pin+MIT; languages/rules above; pull only for refactor/architecture/duplicated-logic review; pilot records true/false positives in Usage before any gate; no install now; catalog cap 6400 unchanged, compress only.

## Acceptance

- [ ] Entry matches checklist, 7-field schema, Usage unchanged
- [ ] Budget checker PASS, catalog <=6400, caps reported
- [ ] Metrics extractor + correction-rules schema + diff-check PASS
- [ ] QA PASS, Reviewer APPROVE, CI green exact SHA before merge

## Outcome

Pending QA/Reviewer/CI/merge serialization.
