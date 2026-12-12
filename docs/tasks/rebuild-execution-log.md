# Rebuild execution log — ai-coworkers

Running record for rebuild execution RB-0 to RB-10
(`docs/plans/rebuild-plan.md`, frozen spec
`docs/tasks/discovery-rebuild.md`). Created at RB-0; deleted at
RB-10 closure after its summary moves to the measurement log
(plan §9.6). Every later step records its added/deleted file
counts here under the `A*`/`D*` terms defined in plan §3 RB-6,
at the step where they happen.

## RB-0 — Preflight and baseline (2026-12-12)

- Approval #2 closed by Ben 2026-12-12 15:03 +07; RB-0 started
  2026-12-12 15:05 +07. No repo content change in this step
  beyond this log (addition `A0`) and the checkpoint Now row.
- `git fetch` done. Branch `discovery/rebuild` at
  `0221dbf33267476cd8c5b0075b63b1756808eb96` (local = origin).
  `main` and `origin/main` both at
  `e492e7219061363933cfed45db182d27d45fe212` — main has not
  moved since the freeze; no rebase/merge decision needed.
- Baseline measured on the `0221dbf` tree, before this log was
  created, so the baseline never contains its own record.

### Baseline inventory

- Tracked file count `B` = 2037 (`git ls-files | wc -l`).
- Total tracked bytes = 48649295 (sum of blob sizes,
  `git ls-tree -r -l HEAD`). No exact byte total is tracked
  across steps (plan §3 RB-6); the exact byte check applies
  to recorded `D6a`/`D6b` deleted bytes against this tree.
- `docs/skills/` = 1957 files, 47797185 bytes (33 skill dirs
  plus `index.md`):

| Directory | Files | Bytes |
| --- | --- | --- |
| (file) index.md | 1 | 69633 |
| adr-writing | 1 | 2499 |
| astryx | 1 | 5477 |
| benchmark-checklist | 1 | 5377 |
| blast-radius | 1 | 3948 |
| brainstorming | 2 | 15739 |
| code-review-checklist | 1 | 2923 |
| correct | 1 | 2602 |
| create-formal-verification-skill | 1 | 5744 |
| create-verification-skill | 4 | 15820 |
| design-taste-frontend | 1631 | 36595750 |
| hallmark | 180 | 7047575 |
| how | 1 | 1229 |
| interrogate | 1 | 2403 |
| maintain-formal-verification-skill | 1 | 6967 |
| maintain-verification-skill | 1 | 5169 |
| modern-web-guidance | 1 | 10895 |
| receiving-code-review | 1 | 6633 |
| reflect | 1 | 1763 |
| reframe | 1 | 2589 |
| security-audit | 18 | 259639 |
| show-me-your-work | 3 | 8031 |
| srs-writing | 1 | 2760 |
| statechart | 33 | 150141 |
| systematic-debugging | 5 | 27691 |
| tdd-test-writing | 1 | 2771 |
| technical-writing | 1 | 4627 |
| ui-ux-pro-max | 48 | 3387966 |
| unslop | 1 | 2814 |
| using-git-worktrees | 1 | 6437 |
| vn-law-check | 1 | 13838 |
| why | 1 | 713 |
| writing-plans | 1 | 9792 |
| writing-skills | 9 | 109230 |
| Total | 1957 | 47797185 |

### Mirror manifest (VM, 37 dirs)

Mirror `~/workspace/custom-skills/` on the VM, taken
2026-12-12 at RB-0: 37 dirs, 1964 files, 47752767 bytes.
Composition: the 33 repo skills plus 4 VM-only dirs
(`muse_mac_work`, the 7th core skill to be brought into the
repo at RB-4c; `jev_decisions`, `beamer_overleaf_deck`,
`pipedream_workflow_maintenance`, which stay in the mirror
under the spec). Per-dir SHA-256 is an aggregate: SHA-256
over the sorted lines `<relative-path> <file-sha256>` for
every file in the dir, each line newline-terminated. RB-7
re-verifies this manifest before pruning; any drift means
something else wrote to the mirror during execution.

| Directory | Files | Bytes | SHA-256 (aggregate) |
| --- | --- | --- | --- |
| adr-writing | 1 | 2499 | 148d1c3df47eb5dcaf6153e5cccefd0ed9c0612e82b7d85c571fda30b2c0f99b |
| astryx | 1 | 5477 | 710aa587735c0cee8f058c4ac578f04680d0cdbda18b51e5600e5c7e551a47f9 |
| beamer_overleaf_deck | 3 | 6587 | cfd73afb92f8b75d6489f40034534b976e9197d968e4b3316f163f70d513c214 |
| benchmark-checklist | 1 | 5377 | 90489033004087980de00a413bef4b9f9ac5594ddce533a8a7fd23b5526b2c46 |
| blast-radius | 1 | 3948 | 7d4fa3248cd0f49ceb321cd76fc07feb8f8919f762a45021d699534e1db5a031 |
| brainstorming | 2 | 15739 | a16c43636043bffb2290d6a1d85f948ba370f88cd63a565798614d9d62bb31b8 |
| code-review-checklist | 1 | 2923 | 35ca4f56d1a75ca58e512e2c5fb8dfc37a2e7e30562c6ebca6d635ecba6dfbf4 |
| correct | 1 | 2602 | 51528bcdeebedc7c61672dd77c6f0c25d6d8761780ca3157fbf41a9ead9e785d |
| create-formal-verification-skill | 1 | 5744 | 5da68871c52959a05c69c676aa3b9d2e6ed983afbf14fcd49e458b185fdfee7f |
| create-verification-skill | 4 | 15820 | 159434bf868b0d414a4c9684be160e12c50fa83b029a497ba5529d2aadf761af |
| design-taste-frontend | 1631 | 36595750 | e8d11f068f1537d9130f2d8b1defcac27c49aaaff6ef2881cfd1e9016636e2c1 |
| hallmark | 180 | 7047575 | 505937c18a2c9a8987cbebc0b6e1d84dc3c3debd6e36d31c6e3aeff278c22ba4 |
| how | 1 | 1229 | 9596b2dd1a43e05cc74704d274c5b3b1d6bfc0bd6c6706ec6db9778136cfe8e0 |
| interrogate | 1 | 2403 | cfd89fae332190f15ba530ab4ed802c3acc6ce2f768f20e079fbf23d9657b285 |
| jev_decisions | 1 | 4744 | 1a26dd96b07791ca33f8cfd8e7d7012e6a2d8eaaac14557a33e3ef60c6e4dcba |
| maintain-formal-verification-skill | 1 | 6967 | 0f9eb60bda7353f9b8d7e5a95523271fe309c68ff83e74d156cdb8e6a3d62a06 |
| maintain-verification-skill | 1 | 5169 | 9dde6e94976dd61fd06b3c0cc0241511f85a4c8b4fe34966961ecaaaec9166db |
| modern-web-guidance | 1 | 10895 | 4b0a9e59dec1a2a48916204592ad8403ea99421c64fe963c9d28ce21f5d3660c |
| muse_mac_work | 1 | 4959 | e9d71bb32e95d2c04c5d598d9265c6904e4e1271c30bdd3d84e462888730f95f |
| pipedream_workflow_maintenance | 3 | 8925 | 822da3b1cd773a9c64f4fb577796289b3bd981c85e83138bab925169328e5b81 |
| receiving-code-review | 1 | 6633 | fbfd6826f55d12fd6ac5ced7c25bc7728f0cba1f618e538e38834c1a98b3068f |
| reflect | 1 | 1763 | 993ca3242a7728a1ef954b130ccd72819c72132323924a530020f8173cf35971 |
| reframe | 1 | 2589 | 7a5ce42d3bb6667f7278778591dd31d888344ef5e8a563098ac61ea78b5d4246 |
| security-audit | 18 | 259639 | 5903a6c1863b2887abeba13a424011d60f215da33b28498d0295e1eb406d8617 |
| show-me-your-work | 3 | 8031 | d53095d18cb4b74b2d6dfab34f2806e3f5b65b761ef0c95c2df15630778e968e |
| srs-writing | 1 | 2760 | aeda9f0e1a5d9f26583ec2079baacf7faccc239f589fb0081b5da3f38243ab78 |
| statechart | 33 | 150141 | 9be629522e2ff560a9f6db85e26fb2453306858b03cd7f4027700f8526d4ecfd |
| systematic-debugging | 5 | 27691 | ceeb16d637f6e7b2d470af5625ecddb920ada7c17a14f85e67b048a650b26386 |
| tdd-test-writing | 1 | 2771 | c51a6bd4d98329488095143499ce85f6149b911b0855d687e1c4b23840d4e2df |
| technical-writing | 1 | 4627 | cf2d4065bba9e88a54bb141930afc83d2348538a3e1b7cf13e62b7dfee396a5d |
| ui-ux-pro-max | 48 | 3387966 | 3426ffb1fbda81bf9f9a48c6f162c681cd7d264010e3aa60fcc7fb7b89e2a8e4 |
| unslop | 1 | 2814 | b0bbf0e6b8265b694e0ee107a415dfe9dc415d394de3309ad6b5ad91eac71d87 |
| using-git-worktrees | 1 | 6437 | 39fa6ebc16a554a528507d7b32a3d9317eac7ba9ae0cfa659de7443b0a1977a7 |
| vn-law-check | 1 | 13838 | fba172cd27e28e2729cb6afadda49d7f1005e5fe7b25e36da3d3ee69cd1fcf98 |
| why | 1 | 713 | 1c83246f0c79c2ab9dde5f00f3d82a7aa939c21437717f22ef83b6ce9e1ac1ba |
| writing-plans | 1 | 9792 | 2ad40eb01e8dc87470d77a522b87f9f7644b1ae60476307e24e806f75be2ccac |
| writing-skills | 9 | 109230 | bc66be820f0d384ce61460020bf81b378bf92466608986309f31223f512fbaef |
| Total (37 dirs) | 1964 | 47752767 | — |

Cross-check: mirror bytes = repo skill bytes 47797185 minus
`docs/skills/index.md` 69633 (not mirrored) plus the 4
VM-only dirs 4959 + 4744 + 6587 + 8925 = 47752767. Per-skill
file counts and bytes match the repo table above for all 33
repo skills.

### Branch inventory

Local branches at RB-0 (stale-branch deletion is Ben's call,
plan §6.7; inventoried here, not deleted by any RB step):

| Branch | Tip | Upstream |
| --- | --- | --- |
| `ci-negative-demo` | `387d209` | `origin/ci-negative-demo` gone |
| `discovery/rebuild` (current) | `0221dbf` | `origin/discovery/rebuild` |
| `docs/pyr-2-2-closeout` | `67cdf5b` | none |
| `docs/pyr-2-3-status` | `a0a96cb` | none |
| `main` | `e492e72` | `origin/main` |
| `skills/rust-anything` | `8cb5e51` | `origin/skills/rust-anything` |

Remote branches: `origin/HEAD` → `origin/main`,
`origin/discovery/rebuild` `0221dbf`, `origin/main`
`e492e72`, `origin/skills/rust-anything` `8cb5e51`.

### Core-skill lint count

The 7 core skill dirs survive the `docs/skills/**` ignore
removal at RB-8, so their error count is recorded now.
markdownlint-cli2 0.20.0 / markdownlint 0.40.0 (the versions
bundled in the CI action, plan §5), repo rule config
(MD013/MD060 off) with the `docs/skills/**` ignore removed,
run from outside the repo so the ignore cannot mask files:

- 6 repo core dirs (`srs-writing`, `adr-writing`,
  `code-review-checklist`, `tdd-test-writing`, `statechart`,
  `vn-law-check`): 7 markdown files, 0 errors.
- `muse_mac_work` mirror copy (VM): 1 markdown file,
  0 errors.
- Total for the 7 core dirs: 8 files, 0 errors. RB-8 starts
  from zero known core-skill lint debt.
  Correction (annotated at RB-9, history not rewritten):
  RB-8 found 2 MD034 errors in statechart
  `references/render.md` that this count missed; see RB-8.

### Instruction budget (current)

`node scripts/check-instruction-budget.mjs --cap 2500
--cap-d 5000` (the CI invocation), exit 0. Tokens are
ceil(chars/4). Scope C cap 2500, scope D cap 5000:

| Role | A card | B +workflow | C +templates | D +principles |
| --- | --- | --- | --- | --- |
| ba | 736 | 1768 | 2437 | 4086 |
| architect | 786 | 1819 | 2488 | 4137 |
| reviewer | 774 | 1806 | 2475 | 4124 |
| qa | 763 | 1796 | 2465 | 4114 |

Largest scope C load: architect 2488/2500. The script's
pass line certifies scope C only; scope D numbers are
reported above (the `--cap-d` silent-ignore is the known
defect the spec §1.3 / RB-3 rewrite addresses).

### CI status and local replication

Live CI unverified from coordinator (private repo, `gh` not
logged in); local replication of the 4 CI jobs from
`.github/workflows/ci.yml` on the `0221dbf` tree instead:

| Job | Local replication | Result |
| --- | --- | --- |
| instruction-budget | `node scripts/check-instruction-budget.mjs --cap 2500 --cap-d 5000` (Node v26.10.0) | exit 0, architect scope C 2488/2500 |
| markdown-lint | `markdownlint-cli2@0.20.0 "**/*.md"` with repo config | 83 files, 0 errors (73 tracked + 10 untracked FIX-MQTT handoffs present locally; CI sees the 73) |
| secret-scan | `gitleaks git --redact .` (gitleaks 8.30.1, full history) | 149 commits scanned, no leaks found |
| correction-rules | `node scripts/check-correction-rules.mjs` | exit 0, 0 correction rules — registry awaiting next repeat |

### Reference sweep (dangling-reference checklist)

Harness files swept (17): `README.md`, `docs/workflow.md`,
`docs/principles.md`, `docs/tooling.md`, `docs/status.md`,
`docs/roles/` (ba, architect, qa, reviewer), `docs/gates/`
(ci, verification, pr-walkthrough, shared-context,
guardrail-template), `templates/` (task, handoff,
decision-memo). Terms generated from spec §5/§6 lists, not
from memory: 21 CATALOG skill names (§6.2), 6 REMOVE skill
names (§6.3), and the §5 REMOVE/CATALOG paths
(`docs/cost-log.md`, `pilots/`, the 8 named `docs/tasks/`
records, the 2 tracked `docs/handoffs/` files,
`docs/memory/`, `docs/reviews/`, `docs/qa/`,
`docs/plans/inverted-pyramid.md`, `docs/references/`, plus
`docs/skills/index.md`, deleted at RB-6b as the catalog
supersedes it). Matching: case-insensitive whole-name for
distinctive names and paths; the generic English words
`how`, `why`, `correct`, `reflect` count only as skill
references (backticked, `skills/<name>`, or `<name> skill`)
— plain-word occurrences (how 12, why 5, correct 3,
reflect 0 lines) were checked and are not skill references.
`reframe` has exactly one occurrence, a skill mention in
status history, counted below. One row per hit line; RB-4
must zero this list, RB-6 verifies against it. Note: some
`docs/qa/`, `docs/reviews/`, `docs/handoffs/` rows name
artefact locations in target projects, not this repo's
files (e.g. `docs/gates/shared-context.md:67-68` says so
explicitly) — RB-4 decides each row; the checklist records
them all so none is decided by omission.

Total: 60 hit lines — CATALOG skill 2, REMOVE skill 1,
REMOVE path 57.

CATALOG skill references:

| Location | Term |
| --- | --- |
| `docs/roles/reviewer.md:37` | security-audit |
| `docs/status.md:66` | astryx, hallmark, modern-web-guidance |

REMOVE skill references:

| Location | Term |
| --- | --- |
| `docs/status.md:66` | reframe |

REMOVE path references:

| Location | Term |
| --- | --- |
| `README.md:72` | cost-log |
| `README.md:94` | pilots/ |
| `README.md:104` | docs/cost-log.md |
| `README.md:108` | docs/references/ |
| `README.md:109` | docs/references/ |
| `README.md:110` | docs/references/ |
| `README.md:111` | docs/references/ |
| `README.md:112` | docs/references/ |
| `README.md:113` | docs/references/ |
| `README.md:114` | docs/references/ |
| `README.md:115` | docs/references/ |
| `README.md:116` | docs/references/ |
| `README.md:117` | docs/references/ |
| `README.md:118` | docs/references/ |
| `README.md:119` | docs/references/ |
| `docs/gates/ci.md:42` | cost-log |
| `docs/gates/ci.md:54` | docs/memory/ |
| `docs/gates/ci.md:55` | cost-log |
| `docs/gates/ci.md:64` | docs/tasks/pyr-3-3-lint-rules |
| `docs/gates/guardrail-template.md:9` | inverted-pyramid |
| `docs/gates/guardrail-template.md:10` | docs/plans/inverted-pyramid.md |
| `docs/gates/guardrail-template.md:381` | docs/tasks/pyr-3-3-lint-rules |
| `docs/gates/guardrail-template.md:401` | docs/tasks/pyr-3-4 |
| `docs/gates/pr-walkthrough.md:103` | cost-log |
| `docs/gates/pr-walkthrough.md:108` | docs/qa/ |
| `docs/gates/shared-context.md:33` | docs/cost-log.md |
| `docs/gates/shared-context.md:35` | docs/handoffs/ |
| `docs/gates/shared-context.md:36` | docs/qa/ |
| `docs/gates/shared-context.md:37` | docs/reviews/ |
| `docs/gates/shared-context.md:38` | docs/memory/ |
| `docs/gates/shared-context.md:41` | inverted-pyramid |
| `docs/gates/shared-context.md:42` | docs/references/ |
| `docs/gates/shared-context.md:43` | docs/skills/index.md |
| `docs/gates/shared-context.md:56` | pilots/README.md |
| `docs/gates/shared-context.md:67` | docs/qa/ |
| `docs/gates/shared-context.md:68` | docs/reviews/ |
| `docs/gates/verification.md:35` | docs/skills/index.md |
| `docs/gates/verification.md:55` | docs/cost-log.md |
| `docs/gates/verification.md:59` | docs/qa/ |
| `docs/principles.md:33` | docs/cost-log.md |
| `docs/principles.md:53` | docs/references/ |
| `docs/roles/architect.md:36` | docs/skills/index.md |
| `docs/roles/ba.md:36` | docs/skills/index.md |
| `docs/roles/qa.md:20` | docs/qa/ |
| `docs/roles/qa.md:38` | docs/skills/index.md |
| `docs/roles/reviewer.md:19` | docs/reviews/ |
| `docs/roles/reviewer.md:37` | docs/skills/index.md |
| `docs/roles/reviewer.md:38` | docs/skills/index.md |
| `docs/status.md:56` | docs/plans/inverted-pyramid.md |
| `docs/status.md:80` | docs/tasks/pyr-2-5 |
| `docs/status.md:89` | docs/tasks/pyr-3-4 |
| `docs/status.md:100` | docs/qa/ |
| `docs/status.md:108` | cost-log, pilots/README.md |
| `docs/workflow.md:47` | docs/qa/ |
| `docs/workflow.md:75` | docs/cost-log.md |
| `docs/workflow.md:79` | docs/cost-log.md |
| `templates/task.md:54` | docs/cost-log.md |

### Untracked FIX-MQTT handoffs

All 10 present and untouched, never staged:
`docs/handoffs/FIX-MQTT-1.1.md` through `FIX-MQTT-1.8.md`,
`FIX-MQTT-3.1.md`, `FIX-MQTT-3.2.md`. `git status` at RB-0
start (after fetch, before any edit): branch
`discovery/rebuild` up to date with
`origin/discovery/rebuild`, no staged or modified tracked
files, the 10 FIX-MQTT files the only untracked entries.
Later steps prove from this record that they were never
staged.

### Count ledger (terms per plan §3 RB-6)

Expected count after RB-6b:
`B + A0+A1+A2+A3+A4+A5 - D6a - D6b`, with `B` = 2037.
At RB-9 the same form extends with `A7`/`A8`. Each term is
recorded here at its step; the recorded value governs, not
the estimate.

| Term | Definition (plan §3 RB-6) | Recorded |
| --- | --- | --- |
| `A0` | +1 execution log (RB-0) | +1, this file, RB-0 |
| `A1` | +1 ADR-0013 (RB-1) | +1, `docs/decisions/ADR-0013-rebuild-lean-harness.md`, RB-1 |
| `A2` | +1 `docs/catalog.md` (RB-2a; RB-2b edits, +0) | +1, `docs/catalog.md`, RB-2a |
| `A3` | 0 (RB-3 rewrites existing files) | 0, recorded at RB-3 (existing files rewritten, no file added); ledger row corrected at RB-6b |
| `A4` | +1 measurement log, +1 pain register, +`N_mac` `muse_mac_work` core file(s) (RB-4c) | +3 recorded at RB-4c: measurement + pain register + `N_mac` = 1 |
| `A5` | +1 CR-001 script (RB-5) | +1 recorded at RB-5: `scripts/correction-rules/CR-001-stale-checkpoint.mjs` |
| `D6a` | exact RB-6a deleted-file count (expected ~39) + exact deleted bytes vs this baseline tree | 39 files, 394510 deleted bytes vs baseline `0221dbf`, recorded at RB-6a |
| `D6b` | 1918 skill files in 27 dirs + 1 `docs/skills/index.md` = 1919 + exact deleted bytes vs this baseline tree | 1919 files, 47622253 deleted bytes vs baseline `0221dbf`, recorded at RB-6b |
| `A7` | +2 at RB-7 (mirror manifest + `check-mirror.mjs`; +1 more if a gitleaks allowlist file is needed) | +2 recorded at RB-7: manifest + check script, no gitleaks allowlist needed |
| `A8` | 0 at RB-8 (config/`docs/ci.md` edits) | 0 recorded at RB-8: existing files edited only, no file added |

RB-10 retirements (checkpoint + this log, -2) happen after
merge and are not part of the RB-9 count.

## RB-1 — ADR-0013 (2026-12-12)

- Started 2026-12-12 15:10 +07 on `discovery/rebuild` at
  `19d7541` (local = origin after fetch; `main` unmoved at
  `e492e72`). Checkpoint Now row updated at start and
  completion.
- Wrote `docs/decisions/ADR-0013-rebuild-lean-harness.md`
  (addition `A1` = +1, this path): rebuild decision superseding
  the banking premise; standing ADRs 0001/0003/0005/0008/0009/
  0010/0011 named with titles verified against
  `docs/decisions/` (highest existing number was 0012, no
  collision); frozen classification (spec §5/§6) and caps
  (spec §4.2, §10 Q3) cited by reference, not copied;
  Approval #1 and #2 both 2026-12-12; deletion authority scope
  (27 skill dirs repo + mirror, §5 REMOVE archive files, git
  history as archive, RB-6a archive before RB-6b skills,
  mirror prune at RB-7). Spec not edited.
- Count ledger: `A1` recorded +1 (table above updated).
- Gates, local CI replication for affected jobs (live CI
  unverified from coordinator, private repo, as at RB-0):
  markdownlint-cli2 0.20.0 on the changed files (ADR +
  checkpoint + this log), 0 errors; instruction-budget
  `--cap 2500 --cap-d 5000` exit 0 (architect scope C
  2488/2500, unchanged); correction-rules exit 0; targeted
  secret scan `gitleaks dir --redact` on the new ADR, no
  leaks (full history was clean at RB-0); token-shaped-string
  grep over the new content clean (only the word "tokens").
- 10 untracked FIX-MQTT handoffs untouched, never staged.

## RB-2a — Catalog, 21 full entries (2026-12-12)

- Started 2026-12-12 15:13 +07 on `discovery/rebuild` at
  `77478c6` (fetch verified local = origin; `main` unmoved at
  `e492e72`). Checkpoint Now row updated at start and
  completion.
- Created `docs/catalog.md` (addition `A2` = +1, this path):
  header + 21 full CATALOG entries only (candidate notes,
  parked entry, source indexes are RB-2b). Header states the
  catalog supersedes `docs/skills/index.md` at RB-6, the index
  is frozen from RB-2 onward, and both lifecycle rules
  (promote-after-3 with Usage-line evidence and candidacy-not-
  automatic + H2 sub-cap accounting; delete-after-20).
- Entry list verified against spec section 6.2: exact match,
  21/21, no difference. Every pin found in the vetting log
  (`docs/skills/index.md`, not edited): security-audit
  `c1c8a8c`; Superpowers six @ `22f0b46`; pstack nine @
  `b7b93c36`; modern-web-guidance `2b4aa13a` + CLI 1.0.2;
  design-taste-frontend `d1a2bb4`; hallmark `04977e1`; astryx
  `286b4a1` + CLI 0.7.17; ui-ux-pro-max `a0d04109`. Conditions
  carried forward per entry. Usage = "never pulled" for all
  21; astryx trial (`trial/astryx-setup` `1735c22`) recorded
  as trial evidence, not a pull. License is not recorded in
  the vetting log for security-audit and ui-ux-pro-max; both
  entries say so and require verification at pull rather than
  inventing one.
- Interim catalog size (measuring script lands at RB-3;
  by-script re-check is RB-3 demo (c)): command
  `python3 -c "import math,pathlib; t=pathlib.Path('docs/catalog.md').read_text(); print(len(t), math.ceil(len(t)/4), 6000-math.ceil(len(t)/4))"`
  gave chars 13472, tokens `ceil(chars/4)` = 3368, headroom
  6000 - 3368 = 2632. Entry average 148.7 tokens (spec
  section 4.2 cap 150 average).
- Count ledger: `A2` recorded +1 (table above updated).
- Gates, local CI replication for affected jobs (live CI
  unverified from coordinator, private repo, as at RB-0/RB-1):
  markdownlint-cli2 0.20.0 on the changed files (catalog +
  checkpoint + this log), 0 errors; instruction-budget
  `--cap 2500 --cap-d 5000` exit 0 (architect scope C
  2488/2500, unchanged); correction-rules exit 0; targeted
  secret scan `gitleaks dir --redact` on the new catalog, no
  leaks; token-shaped-string grep over the new catalog clean
  (entries carry commit SHAs, no credentials).
- 10 untracked FIX-MQTT handoffs untouched, never staged.

### RB-2a fix round 1 — catalog corrections (2026-12-12)

- Started 2026-12-12 15:18 +07 on `discovery/rebuild` at
  `0b1555a` after QA FAIL on RB-2a; checkpoint Now row
  updated at start and completion. Fix round 1 for RB-2a
  (plan section 4 general rule). Each gap re-verified
  against the frozen `docs/skills/index.md` (not edited)
  before editing `docs/catalog.md` only; RB-2b not started.
- ui-ux-pro-max: Source corrected to MIT, Basic/free
  version only, Premium excluded (index line 154; the
  RB-2a note above claiming its license was unrecorded is
  superseded — security-audit license remains genuinely
  unrecorded, unchanged). Vetting/Pull now carry: never
  copy `__pycache__/*.pyc`; replace `${CLAUDE_PLUGIN_ROOT}`
  with `<skill-dir>`; drop `/plugin`+`npx` routes; exclude
  `cli/`, `.claude-plugin/`, `design`/`brand`/`banner`
  subskills, Premium; lean copy only, never whole repo.
- astryx Vetting: prefer pnpm, no global install, no
  `init --user`; fonts per project (neutral local woff2,
  re-check Google Fonts for non-neutral themes); no
  swizzle unless a prop cannot express the need.
- modern-web-guidance Vetting: Step 4 disclosure adapted
  to handoff/QA-report format; no `npx skills`/plugin
  explicit.
- brainstorming Vetting: map `writing-plans` cross-ref.
  design-taste-frontend Vetting: web-UI only explicit;
  waivers in `.taste-skill/waivers.json` with reason.
- Wording trimmed elsewhere in the five affected entries
  only, no condition dropped, to hold the entry average.
  New interim size: chars 13569, tokens `ceil(chars/4)` =
  3393, headroom 6000 - 3393 = 2607 (was 3368/2632).
  Entry average 149.9 tokens (cap 150; was 148.7).
- Gates, local CI replication for affected jobs (live CI
  unverified from coordinator, private repo, as before):
  markdownlint-cli2 0.20.0 on the changed files (catalog +
  checkpoint + this log), 0 errors; instruction-budget
  `--cap 2500 --cap-d 5000` exit 0 (architect scope C
  2488/2500, unchanged); correction-rules exit 0; targeted
  secret scan `gitleaks dir --redact` on the catalog, no
  leaks; token-shaped-string grep over the catalog diff
  clean.
- 10 untracked FIX-MQTT handoffs untouched, never staged.

## RB-2b — Catalog candidate notes, parked, source indexes (2026-12-12)

- Started 2026-12-12 15:24 +07 on `discovery/rebuild` at
  `e6d244a` (fetch verified local = origin; `main` unmoved at
  `e492e72`). Checkpoint Now row updated at start and
  completion. `docs/skills/index.md` not edited.
- Appended to `docs/catalog.md` only (no new file; count
  ledger: catalog already counted at RB-2a as `A2` = +1, so
  RB-2b adds no file and `A2` is unchanged): candidate notes
  (rust-anything with spec §7 design facts — branch
  `skills/rust-anything` @ `8cb5e51`, pinned upstream
  `43c0a4c4`, v5.3.0, MIT, held execution, first-pull
  conditions; agent-desktop, app-store-compliance,
  last30days, RPI, cloudflare-platform with the 11-finding
  Waxell scan as starting vetting input — each stating
  explicitly which §4.3 admission fields cannot be filled,
  nothing invented); parked agentic-tools with Quest
  trigger; rejected/retired source index (spec §7 list,
  socratic-tutor dropped with reason); core/harness/removed
  index lines; reference source index (14 files, what each
  changed per spec §3).
- New interim catalog size: chars 22324, tokens
  `ceil(chars/4)` = 5581, headroom 6000 - 5581 = 419 (was
  3393/2607 at RB-2a fix round 1). Measuring script lands at
  RB-3; by-script re-check is RB-3 demo (c).
- Vetting-row accounting (QA checklist): 58 rows in
  `docs/skills/index.md` vetting log (lines 175–233), 58
  accounted, 0 unaccounted. Breakdown: 19 rows → 21 full
  entries (two pair rows), 1 candidate note, 1 parked,
  36 index lines, 1 recorded drop.
  - Entry (19 rows): security-audit; ui-ux-pro-max;
    pstack interrogate; pstack blast-radius; pstack
    benchmark-checklist; pstack create- and
    maintain-verification-skill (2 entries); pstack create- and
    maintain-formal-verification-skill (2 entries);
    pstack correct; pstack show-me-your-work; superpowers
    brainstorming; superpowers systematic-debugging;
    superpowers writing-plans; superpowers
    receiving-code-review; superpowers using-git-worktrees;
    superpowers writing-skills; modern-web-guidance;
    astryx; design-taste-frontend; hallmark.
  - Candidate note (1 row): cloudflare (platform) →
    cloudflare-platform. (rust-anything, agent-desktop,
    app-store-compliance, last30days, RPI have no vetting
    row; they are spec §7 queue candidates, not log rows.)
  - Parked (1 row): agentic-tools (Meta Quest VR).
  - Recorded drop (1 row): socratic-tutor.
  - Index line, rejected/retired (21 rows): pstack
    poteto-mode (whole); pstack tdd; pstack architect;
    pstack no-comments; pstack swarm; pstack arena; pstack
    sharpen; pstack principle-* (23 skills); superpowers
    test-driven-development; superpowers
    verification-before-completion; superpowers
    diagnosing-superpowers; superpowers executing-plans;
    superpowers subagent-driven-development; superpowers
    dispatching-parallel-agents; superpowers
    requesting-code-review; superpowers
    finishing-a-development-branch; superpowers
    using-superpowers; opencode_mac_dispatch;
    codex-security; Exact; RTK / Caveman / Headroom.
  - Index line, core/harness/removed (15 rows): pstack
    statechart (core); pstack technical-writing (removed);
    pstack why (removed); pstack how (removed); pstack
    unslop (removed); pstack reflect (removed); pstack
    reframe (removed); ponytail (harness); graphify
    (harness); muse_mac_work (core); srs-writing (core);
    adr-writing (core); code-review-checklist (core);
    tdd-test-writing (core); vn-law-check (core).
- Gates, local CI replication for affected jobs (live CI
  unverified from coordinator, private repo, as before):
  markdownlint-cli2 on the changed files (catalog +
  checkpoint + this log), 0 errors; instruction-budget
  `--cap 2500 --cap-d 5000` exit 0; correction-rules exit
  0; targeted secret scan `gitleaks dir --redact` on the
  catalog, no leaks; token-shaped-string grep over the
  catalog diff clean (commit SHAs only, no credentials).
- 10 untracked FIX-MQTT handoffs untouched, never staged.

## RB-3 — Budget script dual mode (2026-12-12)

- Started 2026-12-12 15:29 +07 on `discovery/rebuild` at
  `8ab5dd9` (fetch verified local = origin; `main` unmoved at
  `e492e72`). Checkpoint Now row updated at start and
  completion. One commit; RB-4 not started.
- Rewrote `scripts/check-instruction-budget.mjs` dual-mode
  (spec section 4.2, plan sections 3 RB-3, 6.3, 9.3).
  Count ledger: `A3` = 0 — the rewrite edits existing files
  only (script, `.github/workflows/ci.yml`, `docs/ci.md`,
  this log, checkpoint), adds no file.
  - Old mode (default): scope C `--cap 2500` enforced exactly
    as before (same arithmetic, same per-role numbers:
    ba 2437, architect 2488, reviewer 2475, qa 2465). CI keeps
    invoking it until the RB-4d flip. Scope D printed as
    reported-only, never enforced.
  - New mode (`--mode new`): H1 cap 1800, H2 cap 3400 per
    role, catalog cap 6000, status cap 4000, description
    sub-cap 350, all fixed in the script (no cap override
    flag, no report-only mode). Estimator unchanged:
    tokens = ceil(chars / 4). Per-component numbers printed
    for every H1/H2 term, catalog, status, description total,
    plus how many descriptions were counted.
  - Exact file sets and accounting are pinned in the script
    header: H1 = workflow + principles + largest of the 3
    templates; H2 = H1 + role card + core skill file
    (ba/srs-writing, architect/adr-writing,
    qa/tdd-test-writing, reviewer/code-review-checklist)
    plus incremental descriptions (total description chars
    minus own, ceil/4); descriptions are the frontmatter
    values of the 7 core skills in fixed order, a missing
    file printed MISSING and not counted, an unparsable
    description a FAIL (never a silent skip);
    `--expect-descriptions N` asserts the counted number.
  - Catalog entry-average definition pinned in the header
    (RB-2a QA caveat): full entry = level-3 heading block
    under `## Entries` up to the next level-3/level-2 heading,
    heading and blank lines included, entry tokens =
    ceil(block chars / 4), average = mean over full entries.
    Reported only; enforcement is on whole-file tokens.
  - Unknown flags exit 2 in both modes; wrong-mode flags
    (`--cap` in new mode, `--expect-descriptions` in old
    mode), duplicates, and bad values also exit 2.
- CI: dropped `--cap-d 5000` from the `instruction-budget`
  job invocation in `.github/workflows/ci.yml` (kept
  `--cap 2500`, job names unchanged, nothing else changed)
  and corrected the false scope-D enforcement claim in
  `docs/ci.md` in the same commit.
- New mode on the real tree (expected to fail before RB-4
  slimming; recorded as the RB-4 baseline):
  `node scripts/check-instruction-budget.mjs --mode new
  --expect-descriptions 6` exit 1. H1 2954/1800 FAIL
  (workflow 1033 + principles 1649 + largest template
  handoff 272; task 255, decision-memo 143). Descriptions
  counted 6 (muse_mac_work MISSING, lands RB-4c), assertion
  PASS, total 1164 chars = 291/350 PASS (srs-writing 46,
  adr-writing 55, tdd-test-writing 51,
  code-review-checklist 53, vn-law-check 43, statechart 45).
  H2 FAIL all roles: ba 4622 (2954 + card 736 + core 686 +
  incremental 246), architect 4596 (2954 + 786 + 620 + 236),
  reviewer 4693 (2954 + 774 + 727 + 238), qa 4649
  (2954 + 763 + 691 + 241), cap 3400. Catalog 5581/6000
  PASS. Status 7615/4000 FAIL.
- Negative demos, run locally (synthetic slim tree in
  `/tmp/rb3-demos/slim` where every new-mode cap passes —
  H1 1550, H2 3075 per role, descriptions 6 counted,
  270/350, catalog 29, status PASS, exit 0 — so each pad
  isolates one cap; seeds local only, never committed):
  - (a) ba card padded +2000 chars:
    `--mode new --expect-descriptions 6 --root <slim>`
    exit 1, H2 ba 3575/3400 FAIL, other roles 3075 PASS,
    H1/descriptions/catalog unchanged PASS.
  - (b) `--cap-d 100` exit 2 (old mode), `--mode new
    --cap-d 100` exit 2, `--bogus` exit 2; each prints
    `error: unknown flag: ...`.
  - (c) Real RB-2 catalog measured by script: 22324 chars,
    5581 tokens, 5581/6000 PASS — exactly the RB-2 interim
    `ceil(chars/4)` count 5581, headroom 419; no
    disagreement, interim superseded by the by-script
    number. Entry average by the pinned definition: 21
    full entries, block sum 3162, average 150.6
    tokens/entry vs the 150 reference (reported only).
    Real catalog padded +2000 chars in the slim tree:
    6081/6000 FAIL, exit 1, all other caps PASS.
  - (d) statechart description padded +400 chars
    (180 to 580): exit 1, description sub-cap 370/350 FAIL,
    counted-descriptions assertion = 6 PASS, H2 3175 per
    role PASS, H1/catalog PASS.
  - (e) Old mode `--cap 2500` on the real tree exit 0
    (largest scope C architect 2488). Real ba card padded
    +1000 chars in place: exit 1, scope C ba 2687 FAIL;
    card restored byte-identical after the run.
  - Seed removal verified: `git status`/`git diff` show
    only the RB-3 files modified; `docs/roles/ba.md` and
    `docs/catalog.md` diffs empty.
- Gates, local CI replication for affected jobs (live CI
  unverified from coordinator, private repo, as before):
  budget old-mode `--cap 2500` exit 0; markdownlint-cli2
  0.20.0 on the changed markdown files (`docs/ci.md`,
  checkpoint, this log) 0 errors; correction-rules exit 0;
  targeted secret scan `gitleaks dir --redact` on the
  changed files, no leaks; token-shaped-string grep over
  the diff clean.
- 10 untracked FIX-MQTT handoffs untouched, never staged.

## RB-4a — Principles, workflow, tooling (2026-12-12)

- Started 2026-12-12 15:40 +07 on `discovery/rebuild` at
  `79ca2ea` (fetch verified local = origin; `main` unmoved at
  `e492e72`). Parent SHA recorded here; this commit's SHA is
  recorded in the RB-4b entry (the log rides in the commit it
  describes). Checkpoint Now row updated at start/completion.
- `docs/principles.md` slimmed to one page (1649 → 566
  tokens): 8 sections kept, prose cut; correction record now
  points at the measurement log, reference-file link removed
  (sweep rows principles:33/:53 zeroed).
- `docs/workflow.md` rewritten (1033 → 831 tokens): steps
  0–9 with the §4.4 selection step between plan approval and
  code, §4.6 closure rule, §4.8 pain-11 checkpoint/watchdog/
  escalation (15/5/20/30/+10 numbers), pain-14 authority
  matrix; cost-log and target-project QA-path references
  removed (sweep rows workflow:47/:75/:79 zeroed).
- `docs/tooling.md` corrected: stale "no CI yet" claim, old
  budget table, and 2026-11-24 project state removed; budget
  section replaced by spec §4.2 (H1/H2/descriptions/catalog/
  status/soft cap, enforcement pointer to `docs/ci.md`).
- Budget, new mode on this tree: H1 1669/1800 PASS
  (workflow 831 + principles 566 + largest pre-RB-4b template
  handoff 272; task 255, decision-memo 143) — RB-4a
  criterion met. Descriptions counted 6, sub-cap 291/350.
  H2: ba 3337, architect 3311, qa 3364 PASS; reviewer 3408
  FAIL by 8 (card slimming is RB-4b). Catalog 5581/6000
  PASS. Status 7615/4000 FAIL (rebuild is RB-4c). Both
  failures are the pre-existing tree state this step does
  not own; no rule was deleted to fit tokens.
- Gates, local CI replication: budget old-mode `--cap 2500`
  exit 0 (largest architect 2286); markdownlint-cli2 0.20.0
  on the 3 changed files, 0 errors (1 MD004 wrap fixed);
  correction-rules exit 0; `gitleaks git --redact .` 155
  commits, no leaks; token-shaped grep over the diff clean.
- 10 untracked FIX-MQTT handoffs untouched, never staged.

## RB-4b — Role cards, templates, template moves (2026-12-12)

- RB-4a landed as `7d3cffc`, pushed. RB-4b started on that
  tip; parent SHA `7d3cffc`, this commit's SHA recorded in
  the RB-4c entry.
- 4 role cards slimmed (ba 736→531, architect 786→553,
  reviewer 774→580, qa 763→566 tokens): must-read drops the
  status board (leader puts rows in the brief), core skill
  cited by repo path (index references zeroed), Reviewer
  security must-read removed (security review is a catalog
  pull at selection), output-language aligned (agent files
  English, deliverables to Ben Vietnamese).
- Memory extraction (`docs/memory/`, 4 files, sources still
  present for QA): durable lessons folded into each card's
  Lessons section — BA unproven-output note, Architect
  verbatim-extract/characterize + supersede-never-rewrite,
  QA golden-output/mutation/spawn-only/realpath, Reviewer
  false-assertion + independent verification + PATH. Stale
  figures and reversed decisions (hosted-CI rejection,
  November budget numbers) dropped, not copied.
- Templates extended: task (selection record, reuse lookup,
  allowed scope + DO NOT TOUCH, checkpoint milestones + path,
  definition-of-ready, measurement fields incl. brief style)
  255→360 tokens; handoff (skill verdict, definition-of-done,
  contract-change notify retained) 272→306. Cost-log
  reference removed (sweep row task:54 zeroed).
- `git mv` (history preserved, net 0 files):
  `docs/gates/guardrail-template.md` →
  `templates/guardrail-template.md` (plan/task references in
  it removed, sweep rows guardrail:9/:10/:381/:401 zeroed),
  `docs/feature-map.md` → `templates/feature-map.md`.
- `vn-law-check` extraction: design facts folded into the
  core-skill header — self-written 2026-12-10, general VN
  law not securities, 12 seed citations, re-verify by
  2027-06-10, first-pull logging + 20-task re-argument,
  verify-before-citing items (sanctions decree, decree
  224/2026). Repo copy only; mirror sync owed at RB-7
  (recorded here so the RB-0 manifest drift is expected,
  not a stop condition — sync repo → mirror at RB-7).
- Budget, new mode: H1 1757/1800 PASS (831 + 566 + largest
  template task 360). H2 PASS all roles, 6 descriptions:
  ba 3220 (headroom 180), architect 3166 (234), reviewer
  3302 (98), qa 3255 (145). Planned `muse_mac_work`
  description (RB-4c) is 160 chars = 40 tokens: every
  headroom ≥ 40, and sub-cap 291 + 40 = 331 ≤ 350 — RB-4c
  cannot breach by surprise. Catalog 5581/6000 PASS. Status
  7615/4000 FAIL (RB-4c rebuild, pre-existing).
- Gates: old-mode `--cap 2500` exit 0 (largest reviewer
  2219); markdownlint 0 errors on 8 changed files (1 MD004
  fixed) plus vn-law skill linted outside the skills ignore,
  0 errors (1 MD028 fixed); correction-rules exit 0;
  gitleaks 156 commits, no leaks; token-shaped grep clean
  (only the word "secrets" in must-not-read lines).
- 10 untracked FIX-MQTT handoffs untouched, never staged.

## RB-4c — Status, measurement, pain, README, core skill (2026-12-12)

- RB-4b landed as `2156ba6`, pushed. RB-4c on that tip;
  this commit's SHA recorded in the RB-4d entry.
- Status board rebuilt lean (7615 → 760 tokens): Now (pain-11
  fields), Decisions waiting on Ben, Measurement snapshot,
  Pointers. Decisions seeded: F1 remove-fallback with the
  correction caveat verbatim, npm/pnpm UI-side decision,
  smart-irrigation tip `52b121b`, stale-branch housekeeping
  (4 branches with tips). History prose removed.
- `docs/measurement.md` created: §4.6 schema + brief-style
  field (Factory C), instruction-load estimate, silence/
  escalation/latency fields, Ben-approval counts, data-tier
  and security fields (out-of-scope touched, secrets in
  context/diff); pilot baseline in header (9 tasks, 0
  reverts, 0 escaped defects); `pending-14d` revisit rule.
- `docs/pain-points.md` seeded: 15/15 entries with design
  answer + metric + status; silent-coordinator incident
  (1h42m, 2026-12-12) under pain 11.
- Shared-context gate re-derived row by row against the new
  file set (measurement/pain/catalog/templates/core skills
  in; cost-log/memory/references/pilots/index rows out;
  budget rule now H1/H2). README rewritten to the §4.1
  three-tier shape. Remaining gate sweep rows fixed
  (gates ci/pr-walkthrough/verification).
- `muse_mac_work` brought in as 7th core skill at
  `docs/skills/muse_mac_work/SKILL.md`, `N_mac` = 1 file.
  **Deviation, stated plainly:** the VM copy has no
  frontmatter at all, so a byte-identical copy would fail
  the budget script's description parse and the 7-counted
  criterion. The repo copy is the VM body byte-identical
  (VM file 4959 bytes, SHA-256
  `881474ecbb1862ea70aed42d5072e6bc3212f7423d900d1c2f4da4a5338e21c1`)
  plus a frontmatter block (name + 160-char description);
  repo file 5164 bytes, SHA-256
  `ad0f023d08d2cfb7b4b8684d47df8a78094ffe2e2045073ec3984352d85cd57e`,
  verified on the Mac after transfer. Hash equality VM =
  repo therefore does NOT hold yet; RB-7 must sync repo →
  mirror (frontmatter included, same for the vn-law header
  from RB-4b) instead of treating the RB-0 manifest drift
  as a stop condition. Spec §4.2's 1330-char description
  total assumed a description that did not exist; actual
  total is 1324 chars.
- Count ledger: `A4` = +3 (+1 measurement, +1 pain register,
  +`N_mac` 1), table updated.
- Budget, new mode `--expect-descriptions 7`, exit 0 — every
  final cap met before the RB-4d flip: H1 1757/1800, H2 ba
  3260 / architect 3206 / reviewer 3342 / qa 3295 (cap
  3400, 7 descriptions), description sub-cap 331/350,
  catalog 5581/6000, status 760/4000.
- Reference sweep re-run over 20 harness files (original 17
  minus moved guardrail path, plus measurement/pain/
  templates): CATALOG names 0, REMOVE names 0, REMOVE paths
  0. The RB-0 checklist (60 lines) is zeroed; no new
  dangling reference introduced.
- Gates: old-mode `--cap 2500` exit 0 (largest reviewer
  2219); markdownlint 0 errors on 8 changed files plus
  muse_mac_work skill linted outside the skills ignore, 0
  errors; correction-rules exit 0; gitleaks 157 commits, no
  leaks; token-shaped grep clean.
- 10 untracked FIX-MQTT handoffs untouched, never staged.

## RB-4d — CI flip, dead scope removal (2026-12-12)

- RB-4c landed as `f1ddf4e`, pushed. RB-4d on that tip;
  invocation + dead-code removal only, no prose.
- CI `instruction-budget` flipped to
  `node scripts/check-instruction-budget.mjs
  --expect-descriptions 7` (H1 1800 / H2 3400 / catalog
  6000 / status 4000 / description sub-cap 350);
  `docs/ci.md` budget-job description and local-run command
  updated in the same commit.
- Script: dual mode removed — old-scope code, `--mode`, and
  `--cap` deleted, not kept "just in case" (457 → 322
  lines). New-mode arithmetic unchanged from RB-3.
- Verification on the exact tree before push: CI command
  exit 0, counted-descriptions assertion expected 7 counted
  7 PASS, sub-cap 331/350 shown; H1 1757, H2 ba 3260 /
  architect 3206 / reviewer 3342 / qa 3295, catalog 5581,
  status 760. Unknown-flag demos: `--cap 2500` exit 2,
  `--mode new` exit 2, `--cap-d 100` exit 2;
  `--expect-descriptions 6` exit 1.
- Grep for the old scope names over harness files (README,
  workflow, principles, tooling, status, measurement, pain,
  catalog, roles, gates, templates, scripts, CI): 0 hits.
  `docs/ci.md` verification-runs history (2026-12-03
  records) still names them — history, exempt per plan §4;
  full ci.md rewrite is RB-8.
- Gates: markdownlint 0 errors on `docs/ci.md`;
  correction-rules exit 0; gitleaks no leaks (158 commits);
  token-shaped grep over the diff clean. Live CI on the
  flipped SHA is the parent's verification (no browser in
  this session).
- RB-4 complete: 4 commits `7d3cffc` (4a), `2156ba6` (4b),
  `f1ddf4e` (4c), this commit (4d). Next: RB-5 CR-001 +
  watchdog. Mirror sync owed at RB-7: muse_mac_work
  frontmatter + vn-law header, repo → mirror.
- 10 untracked FIX-MQTT handoffs untouched, never staged.

## QA carry-forward fix — trust-ladder references (2026-12-12)

- Preliminary commit before RB-5, on RB-4 tip `842c182`;
  this commit SHA is recorded in the RB-5 entry. QA found
  live rules in `docs/trust-ladder.md` pointing at
  `docs/cost-log.md` (promotion + demotion recording) and
  `pilots/README.md`, both deleted at RB-6a with no later
  step owning trust-ladder.
- Fix: both cost-log references now point at
  `docs/measurement.md`; the pilots link is replaced by the
  measurement-log pilot baseline (9 tasks, 0 reverts,
  0 escaped defects; counters start at first measured
  task), which is the evidence the ladder rule needs
  post-rebuild.
- Status Now row refreshed from RB-4c running to RB-5
  running (last activity 2026-12-12 15:53 +07, milestone
  RB-5 commit pushed by 16:40 +07); checkpoint Now record
  now carries task id, owner, state, last activity, next
  milestone, and checkpoint pointer fields for CR-001.
- 10 untracked FIX-MQTT handoffs untouched, never staged.

## RB-5 — CR-001 + watchdog contract (2026-12-12)

- QA carry-forward fix landed as `192b7d6`, pushed;
  gates: budget `--expect-descriptions 7` exit 0 (status
  755/4000), markdownlint 0 errors on 4 changed files,
  correction-rules (pre-flip bare) exit 0, gitleaks 159
  commits no leaks, token-shaped grep clean.
- Lands in one commit: `scripts/correction-rules/`
  `CR-001-stale-checkpoint.mjs` (new, `A5` = +1, count
  ledger updated); runner accepts/validates/forwards
  `--mode`/`--now`; CI correction-rules job flipped to
  `node scripts/check-correction-rules.mjs --mode=schema`
  in the same commit; registry awaiting slot replaced by
  CR-001 row (origin 102-min silent coordinator
  2026-12-12, check path, scope, demo evidence) plus the
  future-rule obligation in the registry intro and runner
  header. Watchdog invocation documented in both:
  `node scripts/correction-rules/CR-001-stale-checkpoint.mjs
  --mode=runtime --now <poll time>` against a fetched
  tree, direct, never via runner. Scheduler creation is
  the coordinator act (plan section 9.4), not this commit.
- Contract as implemented: explicit required mode, no
  default; missing/unknown mode, unknown or duplicate
  flag exit 2; `--now` required in runtime, rejected in
  schema. Schema: board Now columns, template Checkpoint
  Record path + Milestones, every Now row task id/owner/
  state/last-activity (parseable, timezone required)/next
  milestone/checkpoint pointer to an existing file, and
  the checkpoint record task id/owner/state/last-activity/
  next milestone/checkpoint pointer fields; never compares
  against a clock. Runtime: schema plus silence over
  20 min in board row or checkpoint record fails naming
  task + duration. Declared long run field
  `declared <ts>; eta <ts>` extends deadline to ETA +10
  capped at declared +60; declaration after checkpoint
  last activity fails schema (must precede silence).
  Numbers: heartbeat 15, poll 5, threshold 20, nudge +10,
  takeover 30, late-milestone +10.
- Local demos in scratch trees (seeded copies, never on
  the execution branch), 35/35 as expected: (a) row last
  activity 2026-12-12 14:00 +07, checkpoint 15:40, injected
  `--now 2026-12-12T15:42:00+07:00` runtime exit 1 naming
  `rebuild RB-5` + silence 102 min, same tree schema
  exit 0, runner runtime exit 1; (b) fresh 15:40 row
  runtime exit 0; (c) missing/unparseable last-activity
  (row and checkpoint) exit 1 both modes; (d) missing
  next-milestone/checkpoint-pointer (row and checkpoint)
  exit 1 both modes; (e) declared 15:00 eta 15:40 honoured
  at 15:35 (silence 35) exit 0, undeclared exit 1, late
  declaration 15:25 exit 1 both modes, expired extension
  at 15:55 exit 1; (g) missing/unknown mode, `--now` in
  schema, runtime without `--now`, unknown flag,
  unparseable `--now` each exit 2 via CR-001 and runner.
  Demo seeds lived only in scratch trees; removal verified
  by diff before commit (no seed in the RB-5 diff).
- Demo (f) watchdog dry run is coordinator-owned (cron
  creation + alert path). Fixture: scratch tree with Now
  row last activity 2026-12-12 14:00 +07 and checkpoint
  last activity 15:40 +07, then
  `node scripts/correction-rules/CR-001-stale-checkpoint.mjs
  --mode=runtime --now 2026-12-12T15:42:00+07:00`
  exits 1 naming the task + 102 min silence; coordinator
  exercises alert + leader marks row `stale`.
- Demo (a) job-level proof: throwaway branch
  `rb5-cr001-negative-demo` from the RB-5 tree, only
  changes seed row last activity 2026-12-12 14:30 +07
  (checkpoint 15:56, silence 16 at injected clock) plus
  correction-rules CI line flipped to
  `--mode=runtime --now 2026-12-12T16:12:00+07:00`
  (seed + 102 min). Seed commit `789e3f4` pushed
  2026-12-12 15:57 +07; local replication on the seeded
  tree: correction-rules exit 1 naming task + 102 min,
  budget exit 0 (status 765/4000), markdownlint seed
  0 errors. Waited ~100 s, then deleted the demo branch
  remote + local. **Deviation, stated plainly:** job
  conclusions were not observed in the coder session
  (no browser; `gh` unauthenticated on the Mac), so
  "only correction-rules red, other three green" is
  parent verification against the Actions run for seed
  `789e3f4` at
  <https://github.com/BenjaminHung8405/ai-coworkers/actions>,
  not a coder-observed result. This evidence paragraph
  was amended into the RB-5 commit before the execution
  branch was pushed (demo parent tree differed only in
  this evidence text + timestamps); no force-push.
- Gates on the RB-5 tree: budget
  `--expect-descriptions 7` exit 0 (H1 1757/1800, H2
  3260/3206/3342/3295, catalog 5581/6000, status
  765/4000); markdownlint 0 errors on 4 changed markdown
  files; correction-rules `--mode=schema` exit 0 on the
  real tree; gitleaks 160 commits no leaks;
  token-shaped diff grep clean. Live CI on the RB-5 SHA
  is parent verification.
- 10 untracked FIX-MQTT handoffs untouched, never staged.

## RB-6a — Archive deletions (2026-12-12)

- Started on `discovery/rebuild` at `d882162` (pre-RB-6
  cleanup, local = origin after fetch; `main` unmoved at
  `e492e72`). Tracked count before: 2044
  (= 2037 baseline + 7 additions `A0`–`A5`).
- Deletions landed as `d11e893`
  (`docs: RB-6a delete archive files (39 files, spec S5)`),
  pushed. Deletions only: `git diff --cached
  --name-status` before commit showed 39 `D` lines, zero
  `M`/`A`; 39 files changed, 4779 deletions. This record
  is the second RB-6a commit; its SHA is recorded in the
  RB-6b entry.
- `D6a` = 39 exact (spec §5 REMOVE/CATALOG archive; plan
  §3 RB-6). Deleted paths, grouped:
  - Archive roots (2): `docs/cost-log.md`,
    `pilots/README.md`.
  - `docs/tasks/` (8): `docs/tasks/factory-b-d.md`,
    `docs/tasks/fuel-account-expired-fixes.md`,
    `docs/tasks/fuel-pump-stale-offline.md`,
    `docs/tasks/fuel-tank-permission-phase1.md`,
    `docs/tasks/pyr-2-5.md`,
    `docs/tasks/pyr-3-3-lint-rules.md`,
    `docs/tasks/pyr-3-4.md`, `docs/tasks/vn-law-check.md`.
  - `docs/handoffs/` tracked only (2):
    `docs/handoffs/fuel-account-expired-proceed.md`,
    `docs/handoffs/pilot-step4-measurement.md`.
  - `docs/memory/` (4): `docs/memory/architect.md`,
    `docs/memory/ba.md`, `docs/memory/qa.md`,
    `docs/memory/reviewer.md`.
  - `docs/reviews/` (2):
    `docs/reviews/fuel-pump-stale-offline.md`,
    `docs/reviews/fuel-tank-permission-phase1.md`.
  - `docs/qa/` (6):
    `docs/qa/fuel-pump-stale-offline-device-check.md`,
    `docs/qa/fuel-pump-stale-offline-test.log`,
    `docs/qa/fuel-pump-stale-offline.md`,
    `docs/qa/fuel-tank-permission-phase1-device-check.md`,
    `docs/qa/fuel-tank-permission-phase1-test.log`,
    `docs/qa/fuel-tank-permission-phase1.md`.
  - `docs/plans/` (1): `docs/plans/inverted-pyramid.md`.
  - `docs/references/` (14):
    `docs/references/code-mode.md`,
    `docs/references/factory-workstreams.md`,
    `docs/references/fast-anything.md`,
    `docs/references/grok-bot.md`,
    `docs/references/horthy-slop.md`,
    `docs/references/jev.md`,
    `docs/references/lloyd-factory.md`,
    `docs/references/other-videos.md`,
    `docs/references/pocock-fundamentals.md`,
    `docs/references/project-initiation-2026.md`,
    `docs/references/pstack.md`,
    `docs/references/schmid-seven-needs.md`,
    `docs/references/vibe-coding-rust-slop.md`,
    `docs/references/yan-cognition.md`.
- `D6a` deleted bytes = 394510: sum of the 39 paths' blob
  sizes in the RB-0 baseline tree, computed with
  `git ls-tree -r -l 0221dbf -- <39 paths>` (39 lines,
  sizes summed). Count ledger `D6a` row updated above.
- Count after RB-6a: `git ls-files | wc -l` = 2005
  (= 2037 + 7 − 39), verified after the deletion commit.
  Protected files present:
  `docs/tasks/discovery-rebuild.md`,
  `docs/tasks/rebuild-plan-checkpoint.md`, this log, and
  `docs/plans/rebuild-plan.md`.
- Reference grep on the post-deletion tree: harness files
  (registry, status, workflow, principles, tooling, roles,
  gates, templates, README, measurement, pain register,
  trust ladder, scripts, CI workflow) 0 hits for the
  deleted paths; markdown-link grep over the whole tree
  outside frozen spec/plan, this log, ADRs, and catalog
  (plan §4 exemptions) 0 hits. Remaining mentions are
  historical notes in `docs/ci.md` (including the
  deleted-at-RB-6a notes) and exempt ADR/catalog records.
- Carry-forward for RB-8: `docs/ci.md:25` still references
  the registry's removed "awaiting next repeat" slot row
  (pre-existing; the RB-8 `docs/ci.md` rewrite owns it).
- Gates, local CI replication: budget
  `--expect-descriptions 7` exit 0 (H1 1757/1800, H2
  3260/3206/3342/3295, catalog 5581/6000, status
  824/4000 after the Now-row refresh, descriptions
  counted 7, sub-cap 331/350); correction-rules
  `--mode=schema` exit 0; markdownlint-cli2 0.20.0
  0 errors on the 3 changed markdown files in this record
  commit (the deletion commit changed no surviving
  markdown); gitleaks exit 0, 163 commits scanned, no
  leaks. Live CI on both RB-6a SHAs is parent
  verification.
- Status Now row and checkpoint Now/milestone refreshed:
  RB-6a done, next milestone RB-6b deletions + record by
  2026-12-12 16:55 +07.
- 10 untracked FIX-MQTT handoffs untouched, never staged
  (only the 2 tracked `docs/handoffs/` files were
  deleted).

## RB-6b — Skill deletions (2026-12-12)

- Started on `discovery/rebuild` at `c660117` (RB-6a record,
  local = origin after fetch; `main` unmoved at `e492e72`).
  Tracked count before: 2005.
- Pre-deletion enumeration exact, no improvisation:
  `git ls-files docs/skills/` grouped by dir = 1958 files
  (1957 baseline + `muse_mac_work` from RB-4c); deletion set
  1919; keep set 39 files in the 7 core dirs.
- Deletions landed as `f868dca`
  (`docs: RB-6b delete 27 skill dirs + index (1919 files,
  spec S6)`), pushed. Deletions only: `git diff --cached
  --name-status` before commit showed 1919 `D` lines, zero
  `M`/`A`; 1919 files changed, 222055 deletions. This record
  is the second RB-6b commit; its SHA is recorded in the
  RB-7 entry.
- `D6b` = 1919 exact: 1918 skill files in 27 dirs plus
  `docs/skills/index.md` (spec §6; plan §3 RB-6).
  - CATALOG (21 dirs, 1912 files): `security-audit`,
    `systematic-debugging`, `brainstorming`, `writing-plans`,
    `receiving-code-review`, `using-git-worktrees`,
    `writing-skills`, `interrogate`, `blast-radius`,
    `benchmark-checklist`, `create-verification-skill`,
    `maintain-verification-skill`,
    `create-formal-verification-skill`,
    `maintain-formal-verification-skill`, `correct`,
    `show-me-your-work`, `modern-web-guidance`,
    `design-taste-frontend` (1631 files), `hallmark`
    (180 files), `astryx`, `ui-ux-pro-max` (48 files).
  - REMOVE (6 dirs, 6 files): `how`, `why`, `reflect`,
    `reframe`, `technical-writing`, `unslop`.
  - Plus `docs/skills/index.md` (1 file).
- Kept, verified present after the deletion commit: the 7
  core dirs with 39 files — `adr-writing` 1,
  `code-review-checklist` 1, `muse_mac_work` 1,
  `srs-writing` 1, `statechart` 33, `tdd-test-writing` 1,
  `vn-law-check` 1.
- `D6b` deleted bytes = 47622253: sum of the 1919 paths'
  blob sizes in the RB-0 baseline tree, computed with
  `git ls-tree -r -l 0221dbf -- <27 dirs + index.md>`
  (1919 lines, sizes summed). Cross-check: baseline
  `docs/skills/` total 47797185 bytes minus the 6 baseline
  keep dirs' 174932 bytes = 47622253. Count ledger `D6b`
  row updated above; the ledger `A3` row's stale "pending"
  corrected to recorded 0 (RB-3).
- Count after RB-6b, itemised: 2037 (`B`) + 1 (`A0`) + 1
  (`A1`) + 1 (`A2`) + 0 (`A3`) + 3 (`A4`) + 1 (`A5`) - 39
  (`D6a`) - 1919 (`D6b`) = 86. Actual `git ls-files | wc -l` after the
  deletion commit = 86. Exact match.
- Reference grep on the post-deletion tree: 28 harness files
  (workflow, principles, tooling, roles, gates, templates,
  README, status, measurement, pain register, trust ladder,
  correction-rules registry, `docs/ci.md`, scripts,
  `.github`) 0 hits for the 27 deleted skill paths
  (`docs/skills/<name>`), 0 backticked-name hits, and 0
  plain-token hits for the distinctive names. Remaining
  mentions live only in the exempt catalog, frozen
  spec/plan, ADRs, and this log.
- Gates, local CI replication, before each push: budget
  `--expect-descriptions 7` exit 0 (H1 1757/1800, H2
  3260/3206/3342/3295, catalog 5581/6000, status
  815/4000, descriptions counted 7, sub-cap
  331/350); correction-rules `--mode=schema` exit 0;
  markdownlint-cli2 0.20.0 0 errors (deletion commit
  removed vendored markdown under the still-active
  `docs/skills/**` lint ignore, kept until RB-8; 49 tracked
  markdown files, 41 of them linted under that ignore, all
  clean, and the 3 changed
  markdown files in this record commit linted clean);
  gitleaks exit 0, 164 commits scanned, no
  leaks. Live CI on both RB-6b SHAs is parent verification.
- Status Now row and checkpoint Now/milestone refreshed:
  RB-6b done, next milestone RB-7 mirror pruning by
  2026-12-12 17:40 +07. The VM mirror was not touched in
  this step; RB-7 owns it.
- 10 untracked FIX-MQTT handoffs untouched, never staged.

## RB-7 — Mirror pruning 37 to 10 + hash manifest (2026-12-12)

- Started on `discovery/rebuild` at `2f78061` (RB-6b record,
  local = origin after fetch; `main` unmoved at `e492e72`).
  Tracked count before: 86. The RB-6b record commit is
  `2f78061`.
- Pre-manifest re-verification FIRST, before touching the
  mirror: all 37 dirs recomputed on the VM against the RB-0
  manifest above — 37/37 aggregate SHA-256 match, 1964 files,
  47752767 bytes, zero drift. Aggregate lines are sorted by
  path components (tree order); a flat string sort orders
  `foo-bar` vs `foo/bar` differently and mismatches
  `design-taste-frontend` and `hallmark` on ordering alone
  (counts and bytes identical either way).
- Repo-to-mirror sync for the 2 known divergences, verified
  file by file over all 7 core dirs (39 files): the other 5
  core dirs (`adr-writing`, `code-review-checklist`,
  `srs-writing`, `statechart` 33 files, `tdd-test-writing`)
  were already byte-identical repo vs mirror. Synced
  `muse_mac_work/SKILL.md` (mirror 4959 bytes to repo 5164,
  the 205-byte frontmatter) and `vn-law-check/SKILL.md`
  (mirror 13838 bytes to repo 14647, the RB-4b re-verify
  header). After sync: 39/39 core files byte-identical.
- Quarantine: the 27 dirs (21 CATALOG + 6 REMOVE, same list
  as RB-6b) MOVED, not deleted, to
  `~/workspace/custom-skills-quarantine-2026-12-12/` on the
  VM, with a `QUARANTINE-README.md` pointer carrying the
  RB-0 manifest table. Post-move re-verification in
  quarantine: 27/27 aggregates match, 1918 files,
  47552620 bytes. Quarantine deletion is not in this step;
  it is proposed to Ben after RB-10 (plan section 9.5).
- Mirror end state: exactly 10 dirs in
  `~/workspace/custom-skills/` — `adr-writing`,
  `beamer_overleaf_deck`, `code-review-checklist`,
  `jev_decisions`, `muse_mac_work`,
  `pipedream_workflow_maintenance`, `srs-writing`,
  `statechart`, `tdd-test-writing`, `vn-law-check`
  (7 core + the 3 VM-only dirs that stay).
- Repo additions landed as `3f6dd93`
  (`feat: RB-7 mirror manifest + check-mirror (mirror pruned
  37 to 10)`), pushed: `scripts/mirror-manifest.json`
  (7 core skills, SHA-256 per file, 39 files) and
  `scripts/check-mirror.mjs` (leader-run check, deliberately
  not a CI job; exit 1 naming drifted/missing/extra files
  inside the core dirs, exit 2 on usage error). This record
  is the second RB-7 commit; its SHA is recorded in the
  RB-8 entry.
- `A7` = +2: gitleaks did not flag the manifest SHA-256 hex
  (working-tree scan of the manifest and full-history scan
  both exit 0, no leaks), so no `.gitleaks.toml` allowlist
  was added. Count ledger `A7` row updated above. Tracked
  count after the manifest commit: 88 (= 86 + 2).
- Mirror check against the real mirror, exit 0:
  `check-mirror: OK — 39 files in 7 core skills match
  scripts/mirror-manifest.json`. Seeded-drift demo on a
  scratch copy of the core dirs with one line appended to
  `adr-writing/SKILL.md`: exit 1, naming
  `drifted: adr-writing/SKILL.md`; scratch removed after.
  Missing and extra files likewise named in a second scratch
  demo (exit 1); unknown flag exits 2.
- Gates, local CI replication, before each push: budget
  `--expect-descriptions 7` exit 0 (H1 1757/1800, H2
  3260/3206/3342/3295, catalog 5581/6000, status
  822/4000 after this record, descriptions counted 7,
  sub-cap 331/350);
  correction-rules `--mode=schema` exit 0;
  markdownlint-cli2 0.20.0 0 errors (49 tracked markdown,
  41 linted under the still-active `docs/skills/**` ignore;
  changed markdown in this record commit linted clean);
  gitleaks exit 0, 166 commits scanned after the manifest
  commit, no leaks. Live CI on both RB-7 SHAs is parent
  verification.
- RB-6b log prose corrected in this record (QA observation):
  the lint count now reads 49 tracked markdown files, 41
  linted under the `docs/skills/**` ignore.
- Status Now row and checkpoint Now/milestone refreshed:
  RB-7 done, next milestone chunk 4 RB-8 lint-all +
  `docs/ci.md` by 2026-12-12 18:00 +07.
- 10 untracked FIX-MQTT handoffs untouched, never staged.

## RB-8 — Lint-all completion + `docs/ci.md` rewrite (2026-12-12)

- Started on `discovery/rebuild` at `45490b4` (RB-7 record;
  tracked count before: 88). One commit for the step; its SHA
  is recorded in the RB-9 entry.
- Lint-ignore removal: `.markdownlint-cli2.jsonc` `ignores`
  is now empty (`"ignores": []`); MD013/MD060 remain the only
  rules off, no rule weakened, no ignore re-added. First
  lint-all run (markdownlint-cli2 0.20.0, `**/*.md` on a
  scratch copy of the tracked tree, the CI-checkout
  equivalent): 49 files, 2 errors — both MD034 bare URLs in
  `docs/skills/statechart/references/render.md` (lines 3, 7,
  pele.run links). RB-0 had recorded 0 core-skill errors;
  that count missed this reference file's bare URLs, so the
  RB-8 before-fix count is 2, not 0. Fixed by wrapping both
  URLs in `<>` (no content change) in repo + VM mirror
  (`~/workspace/custom-skills/statechart/references/render.md`)
  and `scripts/mirror-manifest.json` (hash `8cca446e...` to
  `546fb7dc...`) together. After the fix: 49 files, 0 errors.
  The 10 untracked FIX-MQTT handoffs are not in a CI checkout
  and were excluded from the scratch copy; untouched, never
  staged.
- Mirror check against the real VM mirror, exit 0:
  `check-mirror: OK — 39 files in 7 core skills match
  scripts/mirror-manifest.json` (script + manifest copied to
  the VM, run there; leader-run, not CI).
- `docs/ci.md` rewritten to the actual CI: 4 jobs with exact
  invocations (budget `--expect-descriptions 7`, markdownlint
  action v22 default glob lint-all with empty ignores,
  gitleaks v2 full history, correction-rules `--mode=schema`),
  H1/H2/catalog/status/description caps, MD034 lint-all
  consequence, CR-001 schema-in-CI vs runtime watchdog/leader,
  mirror check explicitly leader-run not CI, pins, branch
  protection, local-run commands. The stale spec-freeze
  reference and its MD060 rationale are gone (MD060 rationale
  rewritten on repo-wide table style); no scope-D claim and no
  lint-ignore claim remain. Carry-forward fixed: the
  `docs/ci.md:25` "awaiting next repeat" slot-row reference is
  gone with the rewrite (CR-001 is the registered rule now).
- Catalog tense fixed: header now records the index as
  superseded and deleted at RB-6b, source-index references
  section records the reference files as left at RB-6a.
  Catalog 5574/6000 tokens after the edit (was 5581).
- ADR de-linking (optional, small and clean): 4 markdown links
  to deleted files de-linked to backticked paths —
  ADR-0006 pilots README, ADR-0008 skills index, ADR-0011
  inverted-pyramid plan, ADR-0012 project-initiation
  reference. Dead-link scan of `docs/decisions/` after: 0.
  Historical mentions in ADR prose otherwise unchanged.
- Seeded demo (plan section 4 RB-8): bare URL
  `https://example.com/rb8-seed` appended to `docs/ci.md` in
  the scratch copy; exact CI lint command
  `npx --yes markdownlint-cli2@0.20.0 "**/*.md"` exited 1,
  49 files, 1 error naming
  `docs/ci.md:132:18 error MD034/no-bare-urls`. Seed removed
  by restoring the file, re-run 49 files 0 errors exit 0,
  diff against the repo file clean, scratch deleted. The
  seed was never in the repo working tree and not pushed.
- Gates, local CI replication (all 4 jobs, exact workflow
  commands): budget `--expect-descriptions 7` exit 0 (H1
  1757/1800, H2 3260/3206/3342/3295 per role cap 3400,
  catalog 5574/6000, status 839/4000 after this record,
  descriptions counted 7, sub-cap 331/350 — unchanged by the
  render.md fix, which is outside the counted components);
  markdown-lint 49 files 0 errors (scratch CI-checkout
  equivalent, above); secret-scan gitleaks `detect` exit 0,
  167 commits scanned, no leaks; correction-rules
  `--mode=schema` exit 0 (CR-001 PASS, 1 running row).
  Live CI on the RB-8 SHA is parent verification (no
  browser/gh auth in the coder session).
- `A8` = 0: existing files edited only, no file added.
  Tracked count stays 88. Count ledger `A8` row updated
  above. RB-9 count form: 2037 + 1+1+1+0+3+1+2+0 - 39 - 1919
  = 88.
- Status Now row and checkpoint Now/milestone refreshed:
  RB-8 done, next milestone RB-9 merge to main by
  2026-12-12 18:00 +07 after live CI green on the RB-8 SHA.
- 10 untracked FIX-MQTT handoffs untouched, never staged.

## RB-9 — Merge to main, same SHA (2026-12-12)

- Pre-merge verification: fetch showed
  `origin/discovery/rebuild` =
  `a412d80887e4bed69e188da9192e26519fb256b5` and
  `origin/main` =
  `e492e7219061363933cfed45db182d27d45fe212`;
  `git merge-base --is-ancestor e492e72 a412d80` exit 0, so
  the merge is a pure fast-forward of the branch pointer.
- Count arithmetic, term by term from the ledger above:
  `B` = 2037; additions `A0` +1 (execution log), `A1` +1
  (ADR-0013), `A2` +1 (catalog), `A3` 0 (budget rewrite),
  `A4` +3 (measurement, pain register, `muse_mac_work`),
  `A5` +1 (CR-001 script), `A7` +2 (mirror manifest +
  check script), `A8` 0 (lint-all edits); deletions `D6a`
  -39 (archive), `D6b` -1919 (27 skill dirs + skills
  index). Total: 2037 + (1+1+1+0+3+1+2+0) - 39 - 1919
  = 2037 + 9 - 1958 = 88. Actual tracked files at
  `a412d80`: 88. Match.
- Merge: `git push origin a412d80...:main` (full SHA, no
  squash, no merge commit) accepted first attempt:
  `e492e72..a412d80 -> main`. The ruleset `main-ci-gate`
  accepting the push is evidence the required checks were
  green on that SHA; live CI green on the merged SHA is
  parent-verified via browser, not claimed here.
- Main verification after fetch: `origin/main` =
  `a412d80887e4bed69e188da9192e26519fb256b5`, tree count
  88. Inventory spot-check vs spec section 5 keep set:
  7 core skill dirs present (`adr-writing`,
  `code-review-checklist`, `muse_mac_work`, `srs-writing`,
  `statechart`, `tdd-test-writing`, `vn-law-check`);
  `docs/catalog.md`, `docs/measurement.md`,
  `docs/pain-points.md`,
  `scripts/correction-rules/CR-001-stale-checkpoint.mjs`,
  `scripts/mirror-manifest.json` and
  `scripts/check-mirror.mjs` present; no archive paths,
  no `docs/skills/index.md`, no deleted skill dirs.
- `discovery/rebuild` NOT deleted (remote or local):
  deletion waits for the watchdog job fetch-ref switch
  from the branch to `main` (plan section 9.4), done by
  the parent. The branch is a redundant pointer at the
  same SHA as main until then.
- RB-0 annotation above corrects the "zero known
  core-skill lint debt" line per the RB-8 finding (QA
  minor); original text kept.
- This record commit lands on `discovery/rebuild` first,
  then the same SHA is pushed to `main` once its checks
  are green (branch-first flow); its SHA and landing
  attempts are reported in the RB-9 handoff and recorded
  in the RB-10 entry.
- Gates, local CI replication on this record tree (all 4
  jobs, exact workflow commands): budget
  `--expect-descriptions 7` exit 0 (H1 1757/1800, H2
  3260/3206/3342/3295 per role cap 3400, catalog
  5574/6000, status 843/4000 after this record,
  descriptions counted 7, sub-cap 331/350);
  markdown-lint 49 files 0 errors (scratch CI-checkout
  equivalent excluding the untracked handoffs);
  secret-scan gitleaks exit 0, 168 commits scanned, no
  leaks; correction-rules `--mode=schema` exit 0
  (CR-001 PASS, 1 running row). Live CI on the record
  SHA is parent verification.
- Status Now row and checkpoint Now/milestone refreshed:
  RB-9 done, next milestone RB-10 T9 gate definition by
  2026-12-12 18:00 +07.
- 10 untracked FIX-MQTT handoffs untouched, never staged.

## RB-10 — T9 gate definition recorded (2026-12-12)

- Documentation only; T9 itself not started or staged. The
  gate checklist (plan section 11 items 1-7) and failure
  handling (harness gap = pain-register finding, fix as a
  normal task, T9 re-run on the next real task, never stage
  an easier task) now live in `docs/measurement.md` under
  "T9 gate — row #1", where the leader writes row #1; the
  status board Now row and measurement snapshot point at it.
  `docs/workflow.md` was not touched: it is an H1 component
  with 43 tokens of headroom, and the closure rule there
  already requires the measurement row.
- Row #1 readiness: the schema already covered section 11
  item 5 (first-pass CI, fix rounds, review verdict, wall
  time, dispatches, tokens/`unavailable`, session-drop,
  silence fields, escaped-defect `pending-14d` with revisit
  date). Two gaps fixed in the schema notes: watchdog
  last-run time added to the silence field (item 2), and the
  day-14 mechanism now names its trigger — the leader
  checks overdue `pending-14d` rows at every task start and
  closure and amends by the revisit date; promotion stays
  blocked while overdue.
- 10-task review triggers recorded in `docs/measurement.md`
  ("10-task review triggers"): artefact/first-pass/escaped
  numbers, caps review (caps change only there, per
  `docs/tooling.md`), catalog promote-after-3 and
  delete-after-20 by name (home: `docs/catalog.md` header),
  `vn-law-check` 20-task re-argument (home: catalog source
  index), pain triage with no-close-on-untriaged (home:
  `docs/pain-points.md` header), stuck-number recalibration
  against false alarms and detection latencies (was recorded
  nowhere durable), Factory C counting from the first
  post-merge docs/design task with adopt/drop at
  direction-first n=10 (was only a brief-style label).
- Status board closure state: Now row is `blocked`, not
  `running` — no task is running until the next real task
  from Ben, so the watchdog cannot false-alert on silence.
  Blocker names the T9 wait. Decisions table refreshed:
  T9/RB-10 closure waiting, mirror-quarantine deletion
  proposal pending Ben after RB-10 closure, watchdog
  fetch-ref switch to `main` pending parent (branch deletion
  after), stale-branch housekeeping unchanged. Checkpoint
  and execution log are NOT retired now; retirement happens
  at RB-10 closure after row #1 and Ben review (plan
  section 9.6). No branch or quarantine deletion.
- QA minors from RB-9 fixed: gitleaks wording — the RB-9
  entry's "168 commits scanned" was the `a412d80` tree; on
  `b403dd7` gitleaks scans 169 commits (verified this step,
  exit 0, no leaks). Checkpoint "main = `a412d80`" corrected
  to `b403dd7`; checkpoint state `blocked`, last activity
  refreshed.
- Gates, local CI replication (all 4 jobs, exact workflow
  commands): budget `--expect-descriptions 7` exit 0 (H1
  1757/1800, H2 3260/3206/3342/3295 per role cap 3400,
  catalog 5574/6000, status 1063/4000, descriptions counted
  7, sub-cap 331/350); markdown-lint 49 tracked files
  0 errors (scratch CI-checkout equivalent excluding the
  untracked handoffs; one MD004 from a wrapped line starting
  with a plus sign was fixed by rewrapping); secret-scan
  gitleaks exit 0, 169 commits scanned, no leaks;
  correction-rules `--mode=schema` exit 0 (CR-001 PASS,
  0 running rows). Runtime proof: CR-001 `--mode=runtime`
  with `--now` seven days out (2026-12-19) exit 0,
  0 running rows — the blocked row cannot breach. Live CI
  on this SHA is parent verification.
- Docs edits only, no new file; tracked count stays 88.
  This commit lands on `discovery/rebuild` first, then the
  same SHA is pushed to `main` (branch-first flow); its SHA
  and landing attempts are reported in the RB-10 handoff.
- 10 untracked FIX-MQTT handoffs untouched, never staged.
