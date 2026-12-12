# ADR-0013 — Rebuild ai-coworkers as a lean harness; skills pulled per task

- **Status:** Accepted 2026-12-12
- **Date:** 2026-12-12
- **Deciders:** Ben (owner), Muse (orchestrator)

## Context

ai-coworkers was built on a banking premise: vet capabilities
ahead of need and keep them in the repo (and mirrored into the
agent runtime) so they are ready "for future battles". By
2026-12-12 that premise had produced 33 vendored skill dirs
(1,957 files under `docs/skills/`, baseline recorded at RB-0 in
`docs/tasks/rebuild-execution-log.md`), most never exercised on
a real task. A banked skill never fails a task, so it never
earns removal; the warehouse only grows, costs tokens and
attention, and still leaves the root problems Ben named on
2026-12-12 — unreliable multi-agent work, high token cost,
accumulating technical debt, lost context, duplicated instead
of reused functions (AI slop), and under-detailed plans yielding
surface work — unaddressed.

Ben's decision of 2026-12-12: tear down and rebuild, do not
patch. Already-pushed or mirrored skills are part of the wrong
state if they are wrong; sunk cost is not a reason to keep them.
The skill queue is paused and no new work lands on the old
foundation. The Discovery spec
([docs/tasks/discovery-rebuild.md](../tasks/discovery-rebuild.md))
records the root problem, the target architecture, and the
evidence; the execution plan is
[docs/plans/rebuild-plan.md](../plans/rebuild-plan.md)
(steps RB-0 to RB-10). This ADR is step RB-1 (spec §8, T1): the
decision record that authorizes the new premise before the
first artefact embodying it (the catalog, RB-2) lands.

Approvals: Ben closed Approval #1 (spec freeze) on 2026-12-12,
deciding all fourteen open questions in spec §10 per the BA's
recommendations (freeze record, spec §11). Ben closed
Approval #2 (execution plan) on 2026-12-12. Execution runs
only under those two approvals; each security execution step
additionally needs Ben's separate approval (spec §10 Q12) —
this ADR is not a blanket approval for security execution.

## Decision

1. **The banking premise is superseded.** ai-coworkers is a
   lean harness — workflow, role cards, and gates that only
   guide agents — plus a skill catalog that retains vetted
   knowledge as entries, not vendored files. Skills are pulled
   only per real task, as the agent leader decides, recorded in
   the task brief, implemented into the project, and used.
   Vetting happens on first pull, not ahead of need. There is
   no bulk mirroring. Target architecture: spec §4.
2. **Frozen classification and caps, by reference.** Every repo
   component and every one of the 33 skills is classified
   KEEP / CATALOG / REMOVE in spec §5 and §6 (skills: 6 KEEP
   files plus `muse_mac_work` brought into the repo as the 7th
   core skill, 21 CATALOG, 6 REMOVE); that classification is
   frozen as approved at Approval #1 and is not restated here.
   The instruction-budget caps are likewise frozen by reference
   to spec §4.2 and §10 Q3 (H1 1800 / H2 3400 / catalog 6000 /
   per-task skill soft cap 8000 tokens, reviewed at the first
   10-task measurement review). Caps are the deletion-forcing
   mechanism; they are not raised to fund unmeasured prose.
3. **Standing ADRs.** The following decisions stand unchanged
   under the rebuild (spec §8 T1):
   - ADR-0001 — Muse as orchestrator
   - ADR-0003 — CI first
   - ADR-0005 — L3 auto-merge threshold
   - ADR-0008 — Project tooling baseline: ponytail + graphify
     on every project
   - ADR-0009 — Muse-only execution: drop OpenCode, OpenCode
     Zen, OpenRouter, OmniRoute
   - ADR-0010 — L3 pure-move carve-out
   - ADR-0011 — Statechart opt-in path (amendment to ADR-0007)

   All twelve existing ADRs (0001–0012) remain KEEP,
   append-only decision history (spec §5): supersede, never
   rewrite. This ADR supersedes the banking premise, which was
   a working assumption, not any single numbered ADR.
4. **Deletion authority.** Ben granted deletion authority for
   execution (spec §10 Q10): delete the 27 non-core skill dirs
   (21 CATALOG + 6 REMOVE) from the repo and from the mirror,
   and the §5 REMOVE archive files, relying on git history as
   the archive — no history rewrite. Order per plan §3 RB-6:
   RB-6a deletes the §5 REMOVE archive files first (small,
   human-auditable), then RB-6b deletes the 27 skill dirs plus
   `docs/skills/index.md` (auditable by count and deleted bytes
   against the RB-0 baseline); the mirror prune follows at
   RB-7 under hash-manifest verification. Deletions happen
   only after the catalog (RB-2), harness rewrite (RB-4), and
   CR-001 (RB-5) land, so nothing is deleted before its
   replacement or extraction exists.
5. **Measurement from the first task.** The rebuilt system is
   verified by evidence, not announcement: measurement log,
   pain register, and stuck-detection (CR-001) land during
   execution, and the rebuild closes only when the next real
   task Ben needs (spec §10 Q13, plan RB-10) completes with
   its measurement row reviewed by Ben.

## Consequences

- The repo shrinks from a skill warehouse to a harness plus
  catalog; the mirror goes from 37 dirs to 10 (7 core skills
  plus the VM-only personal skills, which are Ben's and out of
  scope, spec §10 Q11).
- First pull of a catalogued or candidate skill is slower
  (fetch, vet, implement into the project). That cost is
  accepted in exchange for never vetting ahead of need again
  (spec §10 Q4); promotion and deletion of catalog entries are
  governed by recorded pulls (spec §4.3), so the catalog
  cannot quietly become the new warehouse.
- Deleted content remains recoverable from git history at the
  recorded baseline; nothing is archived by copying it
  elsewhere first.
- Any later change to the frozen spec is a superseding
  decision recorded with date and rationale, not a silent edit
  (spec §11). Scope changes after the freeze return to
  Discovery with a new decision memo.
- The rebuild itself must not become a banking project: no
  capability is added during RB-0 to RB-10 beyond what the
  frozen spec and approved plan name.

## Alternatives considered

- **Patch the current foundation** (prune a few skills, slim
  prose, keep banking) — rejected by Ben on 2026-12-12: the
  premise, not its tuning, is the defect; patching preserves
  the warehouse and its growth dynamic.
- **Catalog everything, including core skills** — rejected
  (spec §9): catalog entries cannot re-fetch self-written
  content, and role-defining SOPs would need a fetch step on
  every task.
- **Move skills to a separate repo or submodule** — rejected
  (spec §9): same warehouse, extra clone; selection and
  measurement, the actual defects, unchanged.
- **History rewrite to shrink clone size** — rejected
  (spec §8.1): breaks recorded commit references; archive
  value exceeds disk value.
- **Raise the instruction budget and keep current text** —
  rejected (spec §4.2): the ceiling is the deletion-forcing
  mechanism.
