# CATALOG-HUMANIZER (Ben approved 2027-01-02, catalog-only)

- ID CATALOG-HUMANIZER | Project ai-coworkers | Roles: Leader +
  BA + Architect + Coder + QA + Reviewer (single-worker
  execution, self-QA + negative demo recorded below) | Trust
  D0, public upstream facts only
- Lane standard | Effort low: one catalog entry + adaptation
  reference + compression + measurement row; no install
- Approval: Ben confirmed 2027-01-02 continue ai-coworkers
  processing incl. fetch/worktree/commit/push/PR/merge, and
  adding blader/humanizer vet-on-first-pull adapted for his
  Vietnamese graduation thesis. No wholesale install.
- Attestation: Ben approves a catalog pointer pulled only on
  a real thesis/academic copyedit task, not adopting the
  skill now. Evidence changing it: pin/license/pattern-count
  mismatch on spot-check, or cap fit needing a cap raise or
  dropping vetting facts (either stops the task).

## Step 0 preflight PASS

Own worktree `/Users/benjaminhung8405/Code/ai-coworkers-humanizer`,
branch `task/catalog-humanizer` from fetched `origin/main`
`97282f8` (PR #34 merge), clean at start. DO NOT TOUCH: main
clone branch `docs/antialgorithm-catalog` @`33eb73a` + untracked
`docs/handoffs/`; prelaunch worktree
`task/prelaunch-acceptance`; REA worktree `task/catalog-rea`
(concurrent catalog work: serialize merges, re-check open PRs
and rebase/merge latest `origin/main` before final merge).
No open PRs at preflight (`gh pr list` empty, exit 0).
Caps before: catalog 25565 chars / 6392/6400 tok (headroom
35 chars), H1 1795/1800, H2 max 3400/3400, status 1990/4000
(`node scripts/check-instruction-budget.mjs
--expect-descriptions 7` PASS). Existing harness repo;
catalog admission governs; ponytail/graphify/superpowers: no
code surface, not pulled (superpowers six entries present in
catalog). Project harness/incidents: SKIP, harness-only docs
task touching no project repo. Banned mechanical-phrase list:
searched repo catalog/references/tasks — none recorded, so
adaptation stays generic (no invented list).

## Research-first attestation

Trigger YES: external skill behaviour. Read 2027-01-02 at
pinned commit `4440bf266fc1958ed52729e830c0c9139f6dbfc3`
(2026-12-30) via GitHub API: repo license MIT; README at pin
("rewrites AI-sounding English prose", checks 26 writing
patterns from Wikipedia Signs of AI writing, "can add
specific facts that weren't in your draft... For a strict
copyedit, ask it to use only the facts you supplied");
SKILL.md at pin is 21724 bytes. Catalog check: no existing
prose-copyedit entry; `deslop-please` is code structure,
core skills do not cover thesis copyedit. Catalog source
index records pstack `technical-writing`/`unslop` REMOVE as
English-prose rules; humanizer differs: Vietnamese thesis
checklist adaptation with hard preservation rules (ref doc),
not English surface rules.
Applicable: 26-pattern checklist idea, strict-copyedit mode,
filler/inflation/borrowed-authority/mechanical-phrase cuts.
Rejected + why: (1) install now — catalog-only, no pull task
yet; (2) English patterns applied verbatim to Vietnamese —
origin is English prose, patterns are prompts to check, not
Vietnamese rules; (3) voice-matching/invented specificity —
thesis facts must not change, README itself warns facts can
be added; (4) any AI-detection evasion or provenance
obscuring — never a permitted use; (5) plugin/`npx skills`
install routes at pull — copy/adapt SKILL.md at pin only.

## Scope

- Allowed: `docs/catalog.md` (entry + schema-preserving
  compression, cap unchanged 6400), `docs/references/humanizer-thesis.md`
  (adaptation note, blood.md pattern), this brief,
  `docs/measurement.md` row #27 at closure.
- Entry trigger (exact): Vietnamese thesis/academic copyedit
  AFTER facts/citations are correct. Preserve numbers, terms,
  citations, certainty; strict no-added-facts.
- DO NOT TOUCH: worktrees above, `docs/status.md` (leader
  sole writer), gates/roles/skills/scripts/CI, any install.
- Cap strategy: entry ~640 chars vs 35 chars headroom, so
  compress existing catalog prose >= entry-35+spare chars,
  no field/pin/license/trigger/Usage/fact dropped; QA audits
  compression diff. Stop if fit needs cap raise/fact loss.
- Rollback: revert catalog hunk; nothing installed.

## Acceptance

- [x] Entry 7-field schema, pin/license/26 patterns/trigger/
      no-added-facts/never-evasion present, ref linked
- [x] Budget checker PASS, catalog <=6400, before/after
      chars+tok reported, H1/H2/status unchanged
- [x] Compression fact-audit: no pin/license/trigger/Usage/
      owner path/vetting fact lost
- [x] Extractor + demo, correction-rules schema,
      firmware-iiot checker, `git diff --check` PASS (mirror
      checker N/A on Mac: VM mirror path absent, no skill
      file changed); negative demo: budget
      checker fails on over-cap copy (temp root, not repo)
- [x] CI green exact head SHA; merge standing authority;
      origin/main verified contains merge; own worktree/
      branch cleaned up

## Measurement closure (row #27 plan)

Row #27 per measurement schema with canonical token
`metrics: type=harness lane=standard e2e_min= failure=pending-14d rework_min= fix_rounds= qa_blocks= gate_reminder= batch_files= batch_add= batch_del= interventions= review_wait_min= cost=`,
`unavailable:<reason>` for unknowns, never estimated.

## Outcome

Implemented 2027-01-02: humanizer entry (7 fields) after
`expo-skills`, 34 full entries; catalog 25565 -> 25539 chars,
6392 -> 6385/6400 tok (entry 663 chars, compression 689 chars
net after QA fact-restoration round, cap unchanged); H1
1795/1800, H2 max 3400/3400, status 1990/4000 unchanged.
Adaptation: `docs/references/humanizer-thesis.md`. Self-QA:
compression diff audited line-by-line; 1 blocking finding
class (fact-risky trims: did-it-happen, ANTIALGORITHM_HISTORY,
pain 15, metavr, deterministic, measurement targets, mirror
path, no-auto-run, design docs, handoffs, real intake, adopt)
restored before commit. Nothing installed. CI/PR/merge
evidence in PR and measurement row #27.
