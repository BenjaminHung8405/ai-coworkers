# Project tooling baseline

Every project uses **ponytail** (YAGNI/anti-bloat discipline)
and **graphify** (codebase knowledge graph). This doc is a
checklist pointing at rules, not duplicating them.

## Tier 1 — Global (Mac, every project)

Source of truth for Mac dispatch: the `muse_mac_work` core
skill (SSH rules, brief format, verification discipline).
Dead config, do not follow: `~/.config/opencode/` (retired
OpenCode flow, ADR-0009); its rule contents (ponytail,
graph-first, two-strike) still bind via the brief.

Binding on every worker: ponytail surgical/minimal changes;
Karpathy "think before coding"; Compiler Grounding (run
checks after every edit, no guessing); graph-first (read
`graphify-out/GRAPH_REPORT.md` before grep/search);
two-strike circuit breaker.

## Tier 2 — Pre-dispatch checklist (leader, per project)

Items 1–4 are checked at the workspace preflight gate
([gates/preflight.md](gates/preflight.md), workflow Step 0)
on new/unclear projects, and re-checked here per dispatch.

1. **Graph fresh.** Project has `graphify-out/GRAPH_REPORT.md`;
   missing/stale → generate first. Binary `~/.local/bin/graphify`
   (not on non-interactive SSH PATH; `gmap` alias interactive
   only). Broad work without reading the graph = blind; stop.
2. **`.graphifyignore` committed** in the project repo.
3. **`graphify-out/` git-ignored**, never committed; read from
   the Mac working copy.
4. **Ponytail in the brief:** smallest change that solves it,
   no speculative abstraction, no rewriting working code, no
   new dependency for a few lines, no scope expansion.
   Reviewer rejects violations.
5. **Project spec stays in the project repo.** ai-coworkers
   holds shared rules + catalog only.

## Vetting (brief)

- **ponytail** (`DietrichGebert/ponytail`, MIT): markdown-only
  YAGNI mechanics adopted; Claude Code plugin install not
  adopted (Muse has no plugin installer). Vendor benchmark
  claims are self-reported; do not cite as measured.
- **graphify**: CLI only (`~/.local/bin/graphify` + reading
  `GRAPH_REPORT.md`); skill install not adopted. README token
  claims are the author's, not measured here.

## Rejected / contingency

- Separate orchestration engines (Bernstein, MagiC, Caliber,
  rulebook-ai): not adopted (ADR-0001); proposal needs
  vetting and an ADR.
- **Orchestration revisit trigger:** queue-wait + idle-reviewer
  >30% of wall-clock waiting on the coder across ≥20 tasks →
  git worktrees first, then a measured bake-off.
- **AXME:** stateless transport contingency only, never an
  orchestrator. Install only if >15% of a 15-task sample fail
  from SSH/session disconnects or lost completion state, or
  sequential wall-clock exceeds 2x the daily window; then
  vetting + ADR first. Session-drop samples are recorded in
  the measurement log.

## Instruction budget (spec §4.2)

Estimator: tokens = ceil(chars/4), per component. Caps are
fixed in `scripts/check-instruction-budget.mjs`; growth
forces a trade, never a silent cap raise (caps change only
at the 10-task review).

| Scope | Definition | Cap |
| --- | --- | --- |
| H1 | workflow + principles + largest template | 1800 |
| H2 | H1 + role card + core skill + other core descriptions | 3400/role |
| Descriptions | all 7 core frontmatter descriptions | 350 total |
| Catalog | whole `docs/catalog.md` | 6400 |
| Status | whole `docs/status.md` | 4000 |
| Per-task skill load | pulled skill bodies in one brief | 8000 soft |

Catalog cap 6400 from 2026-12-22 (Ben-authorized exception
to the 10-task-review rule: 3 official mobile pack-index
entries + 3 references; compression preserving per-entry
schema did not offset within 6000; 6400 = minimal usable
headroom — 6300 left only 13 tok pre-restore (6287) and
breaks on first Usage verdict, restored catalog exceeds
6300; reason in catalog header + brief).

Not in H2: `vn-law-check`/`statechart` bodies (pulled per
task, count against the soft cap) and `muse_mac_work` body
(leader load); only their descriptions count. Status board
and catalog are leader-read, never loaded into workers.
Mandatory-on-trigger non-core exception (Ben 2026-12-30):
`firmware-iiot` description (~32 tok) loads in runtime but is
outside the 7-core description sub-cap/H2; body/gate/reference load
only on trigger. It is exempt from catalog pull-vet/delete lifecycle;
mirror + wiring are checker-enforced. Revisit at cap review.
Unknown script flags exit 2 — a flag that does nothing is a
false gate. Enforcement: the `instruction-budget` CI job;
[ci.md](ci.md) records the invocation in force.

## Candidate (not a mandate)

Reviewer rejection cause tags (missing context / wrong
approach / failed verification); adopt only if measurement
shows one cause dominating.
