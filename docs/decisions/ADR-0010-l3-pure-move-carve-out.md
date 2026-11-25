# ADR-0010 — L3 pure-move carve-out

- **Status:** Accepted 2026-11-25
- **Date:** 2026-11-25
- **Deciders:** user (solo founder), Muse (orchestrator)

## Context

ADR-0005 hard-codes "small maintenance" for L3 auto-merge as ≤50 lines changed, ≤3 files. Pilot Task 1 (extract `sanitizeForTikTok` + characterization tests) moved ~105 lines across 5 files — it exceeded both limits — yet it was a pure behaviour-preserving move with byte-identical characterization tests, so its actual risk was lower than a 40-line logic change.

The line/file limits are a proxy for blast radius. For pure moves the proxy misfires: the risk of a move is in behaviour change, and byte-identical proof eliminates that risk.

Note: L3 is not active yet (9 pilot tasks; promotion needs 40 merged L2 PRs per scope). This ADR takes effect when L3 activates in a scope; until then it changes nothing in practice.

## Decision

A pure move qualifies for L3 auto-merge regardless of line/file count, provided ALL of the following hold:

1. **Pure move only.** Code is moved or extracted verbatim; no logic change. Only import paths / module wiring are adjusted.
2. **Byte-identical characterization.** Behaviour before and after is proven identical: characterization tests recorded pre-move (golden outputs), byte-identical where applicable (proven with `cmp`).
3. **Verify green.** The project's verify command is green, including the characterization tests.
4. **Denylist still applies in full.** ADR-0005's denylist is unchanged: `package.json`/lockfile bumps, deployment/cron scripts, auth/secrets/env, database migrations, public API/schema, new runtime dependency, exported-function signature change, cron/credentials/Sheet access, `upload.mjs`. A move touching a denylisted path stays at L2.
5. **Proof recorded.** The task's QA file records what was moved, the byte-identical proof, and the verify output.
6. **Non-qualifying.** Any move combined with a logic change, a behaviour rename, or a quirk fix in the same PR does not qualify — a quirk fix is a separate decision and a separate PR.

This supersedes ONLY the line/file limits of ADR-0005's "small maintenance" definition. All other ADR-0005 rules are unchanged: 40 merged L2 PRs per scope, CI green on the first try, 100% verification artefacts, 0 revert/hotfix in 7 days, 0 escaped defect in 14 days, coverage ≥70% on the touched files, demotion rules, and 1-in-5 sample review during the first 60 days.

## Consequences

- Pure refactors — the safest change class and the most common refactor shape — do not get stuck at L2 waiting for a human merge. The proof requirement keeps the risk bar where ADR-0005 set it.
- Risk: a "pure move" claim can hide a logic change if characterization coverage is thin. Mitigation: the byte-identical proof is a hard requirement, the Reviewer independently checks the diff and re-runs the characterization tests, and the 1-in-5 sample review still applies.
- No effect until L3 activates in a scope.

## Alternatives considered

- **Raise the line limit (e.g. ≤150 lines) — rejected.** A 150-line logic change is genuinely riskier. The limit is a proxy for logic change; raising it weakens the proxy for every change class at once.
- **No carve-out — rejected.** Task 1 proved the proxy misfires on the most common refactor shape. Pure moves are the safest change class, and blocking them at L2 adds human-merge waiting to exactly the work that needs it least.
- **Exempt all refactors — rejected.** "Refactor" without proof is unverifiable. The byte-identical proof is the whole point of the carve-out.
