# FACTORY-PR-D checkpoint

- Step: F1-04 queue/WIP/review capacity implementation.
- Done: gates/queue.md, check-queue demo (10 positive +
  29 negative), workflow/status/task-template sync, CI
  step, budget H1 1797/1800.
- Fix round 1: QA FAIL + Reviewer REQUEST CHANGES —
  fail-closed fields, overlap vs review queue + existing
  pairs, path normalization, owner/next_action required,
  candidate kind, sequenced-contract exception, fatigue
  definitions, merge re-review, workflow semantics restored.
- Fix round 2: canonical-path rejection, finish target-id
  semantics, sequenced-wait + persisted exception, required
  load counts + fatigue audit gate, status table separators,
  small/no-waiver restored. H1 1797/1800.
- Fix round 3: queued-item ownership required, fatigue-hold
  action, sequenced warning owner, status caps, template
  audit field, finish semantics.
- Next: QA/Reviewer re-verify, PR, CI, merge, row 14.
- Blocker: none. Pilot gate remains data-based.
- Artefact: check-queue --demo output in PR body.
