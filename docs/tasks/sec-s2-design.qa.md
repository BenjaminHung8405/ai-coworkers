# SEC-S2-DESIGN QA report

- Date: 2026-12-13
- Role: QA, independent adversarial review
- Reviewed: branch `task/sec-s2-design` at `8aafdb7`
- Artefacts: `docs/plans/sec-s2-tokens.md`,
  `docs/decisions/ADR-0015-per-repo-agent-tokens.md`
- Brief: `docs/tasks/sec-s2-design.md`
- Method: design-only read against `docs/roles/qa.md`,
  S1 D9/D12 in ADR-0014, `docs/sandbox-ops.md`, and
  the `main-ci-gate` facts in `docs/ci.md`. No
  credential was created, handled, or stored. S3, S4,
  vm06, fuel, and `docs/handoffs/` were untouched.
  QA did not edit the design docs.

## Verdict

FAIL — direction is sound (GitHub App Phase A, Phase B
deferred, D12 intact), but the boundary claims
overstate what Phase A proves: the root app key is
excluded from the requirements it violates, the
adversarial suite has no token-safe harness, Keychain
custody and script-hash enforcement are unspecified,
and leader-as-Ben blast radius is unchanged. Fix round
required before Ben is asked to decide D1-D13 on this
text.

## What holds

- Options A-D are genuinely compared, including the
  valid stop outcome (keep D9). PAT rejection (acts as
  Ben, rulesets cannot distinguish it) is correct and
  is the strongest argument in the plan.
- Phase A keeps the sandbox credential-free, so S1
  D12, slice-only read scope for the Coder, and
  hostile-tree import are intact. Phase B is deferred
  with its extraction cost stated plainly, not sold.
- Guard rulesets (restrict creations/updates/deletions
  on `main` and tags, block force pushes and restrict
  deletions on all branches, bypass = repository admin
  only, app never a bypass actor) are the right shape
  for R-007, and `main-ci-gate` (four required checks,
  empty bypass, direct-push gating) is quoted
  accurately from `docs/ci.md`.
- Inferences I-1, I-2, I-3, I-5 are labelled as
  inference and each maps to a proof line (T-05,
  T-07, T-03/T-18, T-10). Platform facts cited (1-hour
  installation token, scope-down at mint, deploy-key
  coarseness) match GitHub documentation.
- KNOWN-OPEN section 11 is unusually honest: key
  concentration, whole-repo token read, unconfined
  non-protected branches, procedural detection, and
  all S1 KNOWN-OPEN items are named, not buried.

## Cases

| ID | Check | Expected | Actual | Pass/Fail |
|---|---|---|---|---|
| QA-01 | Brief acceptance: scope, options, decisions, execution, adversarial, measurement | All seven items present | All present; alternatives missing on some D-items (QA-22) | PASS |
| QA-02 | R-001/R-002 one repo per credential, loss costs one repo | Every credential, including the app key, is one-repo | Token is one-repo; the app key mints for every installed repo. Traceability section 12 claims R-001/R-002 met without this split | FAIL |
| QA-03 | R-003 minimum permissions, `contents: write` only | No admin, secrets, workflows, environments | Permission set is minimal available, but `contents: write` also covers merge, release, branch delete; plan admits this only via I-1 | PASS |
| QA-04 | R-004 finite expiry for every credential | No indefinite credential exists | Token expires in 1 hour; app key has no platform expiry, only a procedural review date. R-004 trace cites the token only | FAIL |
| QA-05 | R-005/R-006 revocation and rotation | Prompt single-credential revocation; bounded, recorded overlap | "Promptly" has no threshold; suspend/delete-key levels disturb other repos; overlap bound and duration recording unspecified; key selection during overlap unspecified | FAIL |
| QA-06 | R-007 no main push, force-push, or protected deletion | Platform rejection, proven by T-03 | Design is correct in shape; I-3 labelled and T-03/T-18 prove it before reliance | PASS |
| QA-07 | R-008 no merge, release, or deploy with token alone | Every merge/release path rejected | Main merge is ruleset-blocked, but release creation on an existing tag, release edit/delete, and push to a Ben or PR branch are not addressed; T-05 tests tag creation only | FAIL |
| QA-08 | R-009 credential never in chat, context, argv, logs | No step exposes the value to any agent | Mint script is clean, but T-13 hands the token to QA and T-01 to T-11 need a usable token; no mint-only attack harness keeps the value out of QA model context | FAIL |
| QA-09 | R-010 extraction resistance, Phase A | Extraction attempts fail or are KNOWN-OPEN | Sandbox extraction correctly impossible; Ben-uid extraction from Keychain (ACL, prompt behaviour) is untested and unlisted; T-12 covers the sandbox only | FAIL |
| QA-10 | R-011 adversarial coverage | Cross-repo, main, force, deletion, workflow, expiry, revocation, extraction, leak drill | All named lines exist in T-01 to T-18; gaps are harness (QA-08) and missing cases (QA-07, QA-14) | PASS |
| QA-11 | R-012 issuance bound to task, complete inventory | Script or platform binds mint to an approved task | Task id is a self-asserted script input; key holder can mint outside the script unlogged; inventory reconciles app state, not mints | FAIL |
| QA-12 | R-013 read scope not widened for the Coder | Slice-only preserved or Ben-recorded supersession | Phase A custody argument is valid; Phase B widening is labelled a D4 supersession per repo | PASS |
| QA-13 | R-014 hostile-tree import unchanged | Import checklist runs on agent-pushed branches | Stated unchanged in 6.1; traceability row is circular ("R-014 checklist") but substance holds | PASS |
| QA-14 | R-015 workflow, secret, environment safety | Token cannot gain deploy rights or secret exposure | No `workflows` permission helps, but composite actions under `.github/actions/`, CI-executed scripts in the branch, and the "today's baseline" secret check have no method; T-07 tests workflow files only | FAIL |
| QA-15 | R-016 audit and attribution | 100 percent of lifecycle events auditable to task | Pusher attribution is platform-true; mint log is leader-written, forgeable, and misses out-of-script mints; task binding is self-asserted | FAIL |
| QA-16 | R-017 fail closed, no silent Ben fallback | Failure pushes nothing; fallback explicit and recorded | Script behaviour is correct; criteria for invoking the D9 fallback in pilot step 8 are undefined | PASS |
| QA-17 | R-018/R-019 storage, delivery, residue | Value out of Ben-adjacent locations and standing sandbox | Key sits in Ben's Keychain, which R-018 as written forbids; downloaded key file residue (Downloads, Trash) is never cleaned or scanned; step 3 scans repo, chat, logs only | FAIL |
| QA-18 | R-020 teardown to D9 with zero residue | Verified zero agent credentials remain | Step 10 uninstalls and deletes the key on GitHub but never deletes the Keychain copy, mint script, or mint log | FAIL |
| QA-19 | R-021 solo-operator cost, no per-task Ben interruption | Ben-present steps marked; routine mint needs no Ben | If Keychain ACL prompts per mint, Ben is interrupted per task; step 3 "decides by test" with no criteria, and the `600` file fallback is not in decision D2 | FAIL |
| QA-20 | R-022 measurement against pain 15 and D9 baseline | Baseline recorded; thresholds decide rollback | Section 10 lists metrics but no execution step records the pre-pilot baseline, and D13 rollback triggers ("minutes grow with no attribution benefit") have no numeric threshold | FAIL |
| QA-21 | Inferences I-1 to I-5 labelled with proof lines | Each inference proven or refuted in section 9 | I-1, I-2, I-3, I-5 map to T-05, T-07, T-03/T-18, T-10; I-4 (PAT minting limits, minimum lifetime) has no proof line and no citation | FAIL |
| QA-22 | Decision list D1-D13 vs S2-Q1 to Q13 | 1:1 mapping, recommendation, alternative, consequence each | Mapping and recommendations are complete; D8, D10, D11 lack a stated alternative; S2 D9/D12/D4 collide with S1 D9/D12/D4 in the same document | FAIL |
| QA-23 | Execution plan Ben-present, verify, rollback per step | Every step marked, verifiable, reversible | Step 5 marks Ben absent but T-10/T-13 need suspend, uninstall, and key deletion; step 7 repeats T-03 against real `main`, so a guard failure lands a green SHA on the real repo; scratch repo visibility (private) unspecified | FAIL |
| QA-24 | Phase B deferred, D12 successor rule explicit | No sandbox credential without a separate Ben decision | Correct: D3 keeps application secrets banned without exception and names the sole Phase B exception per repo | PASS |
| QA-25 | KNOWN-OPEN honesty, no overclaim | Every uncovered surface named | Section 11 is strong but omits Keychain-ACL extraction, out-of-script minting, hash-pin self-enforcement, existing-tag releases, and Ben/PR branch poisoning | FAIL |
| QA-26 | ADR-0015 consistency and status | Proposed, pending D1-D13, no credential authorized | Correct; machine-user alternative claim (collaborators always read/write) is uncited, and consequences repeat the token-only blast-radius framing of QA-02 | PASS |
| QA-27 | Markdownlint clean at reviewed SHA | 0 errors under repo config (MD013, MD060 off) | markdownlint-cli2 0.20.0 on plan, ADR, brief, checkpoint: 0 errors, 4 files | PASS |
| QA-28 | Instruction budget and status cap | Status at most 4000 tokens; caps green | Budget PASS, status 1038/4000 tokens; but correction-rules schema FAILS at `8aafdb7`: checkpoint has no `## Now` section, and the status Now row still says BA spec stage. QA checkpoint update in this commit fixes the format | FAIL |
| QA-29 | S1 D9/D12 and `docs/ci.md` ruleset facts | Design quotes standing rules accurately | D9 leader-push, D12 no injection, `main-ci-gate` four checks with empty bypass all quoted correctly | PASS |
| QA-30 | Goal: de-risk leader/Ben credential seizure (actor 2) | Phase A reduces leader-session blast radius | Leader still SSHes as Ben and runs the mint script as Ben with Keychain access; a seized leader session keeps every-repo reach. Plan 5.4 claims best blast radius without this qualifier; 6.1 and section 11 partially admit it | FAIL |

## Defects

### F1 (High) Root key excluded from the requirements it violates

Repro: read R-001, R-002, R-004, R-018, R-019
against 6.2 and 6.6. Expected: every credential is
one-repo, finite-lived, and out of Ben-adjacent
storage, or the requirement is rewritten. Actual: the
app private key is multi-repo, non-expiring, standing
across tasks, and stored in Ben's Keychain, while
section 12 traces those requirements as met by the
1-hour token. Fix: define "credential" explicitly,
split token vs key in every traceability row, and
either amend the requirements with Ben's decision or
record the key as KNOWN-OPEN against each affected
R-item. ADR-0015 consequences need the same split.

### F2 (High) Adversarial suite has no token-safe harness

Repro: T-13 "hand it to QA as attacker"; T-01 to
T-11 require using a live token. Expected: attacks run
inside a reviewed harness that mints, attacks, and
revokes in-process and outputs only status, so the
value never enters QA context, chat, or transcripts
(R-009). Actual: the only specified tool is the
mint-and-push script, which by design never exposes a
token, so the suite as written forces an unspecified
exposure step. Fix: specify the attack harness as a
boundary component like the mint script (reviewed,
hash-pinned, status-only output), and rewrite T-13 to
run inside it on a separate host profile.

### F3 (High) Keychain custody and script enforcement are unspecified

Repro: 6.2, 6.3, T-12, T-17. Expected: Keychain ACL
and prompt behaviour named and tested, including a
Ben-uid extraction attempt; hash-pin verification
performed by something other than the actor being
constrained. Actual: any Ben-uid process can use the
key (admitted), extraction by such a process is never
tested, the `600` file fallback is decided at
execution step 3 without criteria or a D2 alternative,
and T-17 hash blocking plus the mint log are enforced
by the leader agent itself, which section 1.3 says is
not a barrier. Fix: pin the Keychain item ACL, add a
Ben-uid extraction test line, put the file fallback
in D2 with its consequence, and label hash-pin and
mint-log controls procedural, not barriers.

### F4 (High) Leader seizure blast radius unchanged, goal overstated

Repro: section 1.2 leader-session row, actor 2 in
1.3, 5.4 verdict, 6.1. Expected: Phase A either
reduces leader-session reach or the goal is restated
as push-credential scoping plus attribution only.
Actual: leader-as-Ben SSH, script execution as Ben,
and Keychain access are all retained, so the primary
threat actor's best target is untouched; 5.4 still
claims the option beats D9 on blast radius without
the qualifier 6.1 later adds. Fix: restate the Phase
A benefit precisely everywhere (token loss, not
leader loss) and record leader seizure as KNOWN-OPEN
against R-002, or design a custody shape that
actually removes Ben-uid access from the leader path.

### F5 (Medium) R-008 and R-015 endpoint gaps

Repro: T-05, T-07 against `contents: write` surface.
Missing lines: release creation on an existing tag,
release edit/delete and asset upload, tag update and
deletion, push to a Ben-owned or PR-head branch
(non-force poisoning inside the hour), composite
action changes under `.github/actions/`, and
CI-executed script changes that run on the agent
branch push. Expected: each either rejected by test
or KNOWN-OPEN with blast radius. Actual: T-05 expects
rejection for release creation generally, which the
tag ruleset does not guarantee. Fix: extend T-05 and
T-07, and give the R-015 baseline-secret check a
method (named workflow permissions and secret
inventory per repo).

### F6 (Medium) Execution sequencing and real-repo proof risk

Repro: section 8 steps 1, 5, 6, 7, 10. Step 5 is
marked Ben-absent while T-10/T-13 perform suspend,
uninstall, and key deletion, duplicating step 6.
Step 7 repeats T-03 on ai-coworkers, where proving
the guard needs a CI-green SHA and a guard failure
pushes it to real `main`; this risk and its
mitigation are unstated. Scratch repos are not pinned
private. Teardown omits Keychain copy, script, and
mint log (QA-18), and revocation authority D10 never
says what credential the leader revokes with. Fix:
re-mark Ben-present steps, state the step 7 risk and
acceptance, pin scratch visibility, complete teardown,
and name the revocation authentication path.

### F7 (Medium) Lifecycle thresholds and audit completeness undefined

Repro: R-005, R-006, R-012, R-016 against 6.6 and
D10-D12. "Promptly", overlap bound, drill pass time,
and audit completeness have no numbers; rotation
overlap key selection and duration recording are
unspecified; weekly reconciliation method is unnamed.
Fix: numeric thresholds per drill, overlap procedure
detail, and a reconciliation procedure that compares
GitHub pusher history against the mint log and names
what an out-of-log push triggers.

### F8 (Medium) Measurement plan cannot decide rollback

Repro: section 10, D13, step 8 and step 9. No step
records the D9 baseline before the pilot, attribution
denominator is undefined when workflow-file branches
use the D9 fallback, and rollback triggers are
qualitative. Fix: add a baseline step before step 8,
define denominators, and set numeric rollback
thresholds Ben can approve in D13.

### F9 (Medium) Branch not CI-green at reviewed SHA

Repro: `node scripts/check-correction-rules.mjs
--mode=schema` at `8aafdb7` fails CR-001: checkpoint
has no `## Now` section. Instruction budget passes
(status 1038/4000). The status Now row is also stale
(BA spec stage). QA's checkpoint update in this commit
adds the `## Now` table; the status row is the
leader's to refresh at M4. Fix in design round:
checkpoint format follows the S1 checkpoint shape from
the first commit.

### F10 (Low) Decision-list and citation minors

D8, D10, D11 state no alternative. S2 decision IDs
D4, D9, D12 collide with S1 D4, D9, D12 and data
tiers D0-D3 in one document; prefix S2 decisions
(for example S2-D1) before Ben answers them. I-4 has
no proof line or citation. PAT and deploy-key
citations point at enterprise-cloud docs for a
personal-account repo. ADR machine-user claim is
uncited. R-014 traceability row is circular.

## Required fix round

1. Split token vs key in requirements, traceability,
   ADR consequences, and KNOWN-OPEN (F1, F4).
2. Specify the token-safe adversarial harness and
   rewrite T-13 inside it (F2).
3. Pin Keychain ACL, add Ben-uid extraction test,
   move the file fallback into D2, label procedural
   controls as procedural (F3).
4. Extend T-05/T-07 for release, tag, branch-poisoning,
   composite-action, and CI-script cases (F5).
5. Fix execution sequencing, step 7 risk, teardown
   completeness, and revocation authentication (F6).
6. Numeric lifecycle thresholds and measurement
   baseline with rollback numbers (F7, F8).
7. Decision-list alternatives, ID prefixing, I-4
   citation or proof line (F10).

## Log

- Read: role card, brief, checkpoint, full plan
  (1137 lines), ADR-0015, ADR-0014 D9/D12 context,
  `docs/sandbox-ops.md`, `docs/ci.md`.
- Ran on Mac: branch and diff check (5 files vs main),
  instruction budget PASS (status 1038/4000),
  correction-rules schema FAIL at `8aafdb7` (F9).
- Ran on VM: markdownlint-cli2 0.20.0 with repo
  config on plan, ADR, brief, checkpoint: 0 errors.
- Spot-checked platform claims against GitHub
  documentation: 1-hour installation token with
  scope-down at mint, token revocation endpoint,
  ruleset restrict and bypass-actor semantics,
  `contents: write` covering merge and release,
  `workflows` permission gating workflow-file pushes.
- No credential created or handled; design docs not
  edited by QA.
