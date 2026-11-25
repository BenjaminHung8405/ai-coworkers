# Task — fuel ACCOUNT_EXPIRED fixes (mobile-only)

## ID

`fuel-account-expired-fixes`

## Goal (1 sentence)

Make the mobile app handle expired stores exactly like the web: selecting an
expired store leads to the `/extend-usage` renewal screen via the first
business API's 403 `ACCOUNT_EXPIRED`, with the store list showing expiry
state in red/orange.

## Input

- Spec (frozen 2026-11-25 by the user's "Proceed plan" instruction):
  `~/workspace/your_files/fuel-account-expired-test-plan.md` (on the
  orchestrator VM; the Coder briefs quote the relevant sections).
- Requirement IDs: B1–B7, TC-01–TC-14 in the spec.

## Output (file + schema)

- Code in `fuel-mobile-app` only, one branch per sub-task, each with
  tests + a verification artefact (diff, analyzer output, test counts).
- QA artefact: `docs/qa/fuel-account-expired.md` (written by the
  orchestrator after the live phone test) + screenshots.

## Sub-tasks (in order — each testable immediately when done)

### F1 — B1 (BLOCKER): tenant KTC-KG loads zero stores

- Fix the store-selection screen so tenant KTC-KG lists its ~25 stores
  (incl. expired KTC30/KTC05/KTC02 and expiring-soon KTC09) and search
  finds them. Today it shows "Không có cửa hàng phù hợp" with an empty
  search and for "KTC30".
- Files: `lib/features/home/presentation/screens/store_selection_screen.dart`,
  `lib/features/home/presentation/providers/company_store_providers.dart`
  (`accessibleStoresProvider`, `selectTenant`, `fetchStores`).
- Acceptance: with account AbcAbcAbc, selecting KTC-KG lists the KTC
  stores; searching "KTC30" finds KTC30. TC-03 becomes runnable.
- Blocks: F2 verification, F4 (TC-04 needs an expired store selectable).

### F2 — B2: expiry rendering in the store list (web parity)

- Render expiry state in the store list per the web rule
  (`TenantStoreSelector.tsx` getExpiryState): `daysLeft <= 0` → red
  "Đã hết hạn"; `<= 7` days → orange "Sắp hết hạn (N ngày)". Compute
  from `Store.expiredAt`; NEVER trust `is_expired` (backend returns
  `false` for every store — verified live). Selection stays allowed,
  exactly like the web.
- Files: `store_selection_screen.dart` (row builder only).
- Acceptance: KTC30/KTC05/KTC02 red, KTC09 orange, active stores black;
  tapping a red store still selects it. TC-03 passes.

### F3 — B5 + B4 + B6: redirect hardening

- B5: guard the `AccountExpiredEvent` listener (`lib/main.dart:71-81`):
  skip the event when already on `/extend-usage`; prefer `go` over
  `push` (or debounce) so no stacked `/extend-usage` pages.
- B4: exempt `/extend-usage` from the Tier-2 login redirect
  (`lib/core/config/router.dart:122-128`) when the expired flag fired,
  so a login-time 403 reaches the renewal screen instead of `/login`.
- B6: suppress the success snackbar + pop in `_applyChanges` when the
  expired event fired during confirm.
- Files: `lib/main.dart`, `lib/core/config/router.dart`,
  `lib/features/auth/widgets/auth_guards.dart`,
  `store_selection_screen.dart`.
- Acceptance: no duplicate `/extend-usage` pushes under a repeated 403;
  no "Đã cập nhật sang: …" snackbar for an expired store.

### F4 — QA (orchestrator-run): live verification

- Profile build + install on the physical phone, run TC-01–TC-08
  (TC-04 end-to-end is the deciding test), record screenshots + API log.
- Depends on: F1, F2, F3. Done by the orchestrator, not the Coder.

## Web parity rule (mandatory — user instruction 2026-11-25)

- Follow the web's (`fuel-ui`, the source of truth) logic, algorithm,
  flow and handling exactly. Do NOT improve beyond the web's scope on
  your own: if the web does it, the mobile does the same; if the web
  has a quirk, the mobile mirrors it. Any deviation must be reported
  to the orchestrator, not silently "fixed".
- Refinement (user, 2026-11-25): UX/UI suggestions that make the
  mobile app more usable on the mobile platform than the web are
  ALLOWED — as proposals listed in the report for the user to decide.
  Do NOT implement them unilaterally. But logic, algorithm, flow,
  processing, RESTful APIs, data and fetching must NOT depart from
  the source of truth (web) in any way.
- Concrete: F1 lists exactly the stores the web lists for the tenant
  (same set, same order); F2 renders red/orange text only (no badge,
  no per-row date, no re-sorting); F3 redirects exactly like the web
  interceptor (403 + `code == 'ACCOUNT_EXPIRED'` → `/extend-usage`).

## Acceptance criteria

- [ ] F1: KTC-KG lists its stores; search finds KTC30.
- [ ] F2: red/orange rendering matches the web (text colour only, no
  badge, no per-row date — verified on web 2026-11-25).
- [ ] F3: no stacked `/extend-usage`, no success snackbar on expired
  confirm, login-time 403 reaches `/extend-usage`.
- [ ] F4: TC-04 passes live on the phone (select KTC30 → confirm →
  Home loads → first business API 403s → `/extend-usage` shows KTC30
  "Hết hạn").
- [ ] `flutter analyze` clean on changed files; new + existing relevant
  tests pass; no regressions in the store-selection flow.

## Red-Before-Green (mandatory)

- Each sub-task starts with a failing test reproducing the bug (widget
  test for F1/F2, unit test for the F3 guards), with its exact failure
  output recorded BEFORE any implementation code is written.
- No implementation code until the test fails first.

## Out of scope / DO NOT TOUCH (mandatory)

- `fuel-ui` and `fuel-management-service` (read-only reference; the
  backend `is_expired` gap B3 is backend backlog, NOT this task).
- `lib/core/network/token_interceptor.dart` (dead code — do not "fix"
  403 handling there).
- Login/auth flow beyond F3's `/extend-usage` exemption.
- No new dependencies. No refactoring outside the listed files.
- Do NOT push any branch to the fuel repos; commit locally only — the
  orchestrator verifies the diff first and decides about the branch
  push. Merge only after the user's release approval (Step 8).

## Repo conventions (read before coding)

- Architecture: feature-based Clean Architecture + Riverpod v2, as
  defined in the target repo itself — `.github/copilot-instructions.md`
  §2.1/§3.3, `lib/features/README.md`, `.agent/rules.md` §4,
  `.agent/instructions.md` §9 (async/UX safety). The ai-coworkers
  system rules do NOT define these; the fuel repo does.
  (`.agent/instructions.md` mentions Riverpod only once — a search tip
  for `ConsumerWidget` — and neither `.agent` file mentions Clean
  Architecture at all; the full convention is in copilot-instructions.)
- Code comments in English (`.agent/rules.md` §1). Never hardcode API
  endpoints — use `ApiClient` with config URLs.

## Dependencies

- Blocked by: F1 blocks F2 verification and F4.
- Blocks: the transaction-gaps endpoint switch and the fuel_type
  stale-cache fix are separate goals; this task does not touch them.

## Budget

| Item | Limit |
|----------|----------|
| Tokens (estimated) | ~50k per sub-task |
| Max steps / tool calls | 60 per sub-task |
| Max fix rounds | 2 per sub-task |
| Time | ~90 min per sub-task |

Over budget → stop, report to the orchestrator, do not keep running on
your own.

## UX proposals (user-approved 2026-11-25, DONE by orchestrator directly)

- Both F1 UX proposals approved by Ben 2026-11-25 11:41 and implemented
  directly by the orchestrator (no subagent): (1) clear the store search
  on tenant pick — the search stays empty so the full tenant list shows
  immediately (first store still auto-selected, web parity); (2) scroll
  the store list to the top on tenant pick (ScrollController +
  post-frame jumpTo). Branch `fix/account-expired-ux-proposals`
  `8603402` (stacked on F1), 2/2 new widget tests red-first
  (search "KTC30", scroll offset 56.6), 18/18 home tests, analyze
  7 info / 0 errors / 0 warnings. Verified live on the phone.
- F2 and F3 are BLOCKED: both Coder results were removed by an automated
  safety review (2026-11-25 11:35 and 11:38); no branch or code landed
  for either (verified on disk); not re-dispatched, not done by the
  orchestrator directly.
- F4 QA (partial, orchestrator live on phone 2026-11-25 11:46–11:52,
  profile build from `8603402`): TC-01/TC-02 login+home pass;
  TC-03 pass (KTC-KG lists its stores; search empty on pick; list
  jumps to top on pick); TC-04 PASS — confirm KTC30 → Home →
  /extend-usage (gói N02, hạn 04/05/2026, 230.000đ, stray "đủ" text
  as on web). B6 snackbar "Đã cập nhật sang: KTC-KG / KTC30" observed
  live on the expired screen. TC-05–TC-08 need F2/F3. Evidence:
  `~/workspace/fuel-account-expired-fixes/ux-evidence/`.
- Merge decision pending (Ben): merge F1+UX now, or wait for F2/F3.

## Merge DONE (user approved 2026-11-25 11:54)

- Fast-forward merge of `fix/account-expired-ux-proposals` into `dev`
  (2 ahead / 0 behind, no conflicts; dev was up to date with origin/dev).
  Post-merge on dev: 18/18 home tests, analyze 7 info / 0 errors, fix code
  confirmed present. Pushed `dev` 9f0e7b3..8603402 to GitLab; both fix
  branches deleted locally. Uncommitted `.gitignore` change (`graphs/` line)
  left untouched.

## AGENTS.md consolidation (user: "bám theo .agent + copilot-instructions.md", 2026-11-25 11:54)

- Read all sources: `.agent/rules.md`, `.agent/instructions.md`,
  `.github/copilot-instructions.md`, `MASTER.md` (104 lines) +
  `pages/notifications.md`, `ui-ux-pro-max/SKILL.md` + both references.
- Created repo-root `AGENTS.md` (159 lines, commit `4d7466f` on dev, pushed):
  single entry point, deduplicated, details stay in source files (sources
  authoritative in their scope), sync rule in the header (update AGENTS.md
  in the same commit as any source change).
- LANGUAGE CONFLICT found and recorded in the file (open, awaiting Ben):
  `rules.md` says English (responses + code comments);
  `copilot-instructions.md` + `MASTER.md` say Vietnamese. Codebase is mixed
  (1214 VI `//` comment lines in `lib/`). Repo tie-breaker (skill: follow
  `.agent/rules.md` on conflict) gives English. Interim rule in the file:
  new comments match the language of the file being edited.
- Also carried in: §9 async/UX safety (never await network cleanup in
  critical paths), UI/UX routing (MASTER.md + page override first,
  inheritance order, anchors, search script, guardrails, delivery
  checklist), conflict-resolution order.

## Actual cost (fill in when done)

- Actual tokens: n/a (F1 not reported by Coder)
- Actual fix rounds: F1: 1
- Actual time: F1: ~13 min (dispatched 11:20, completed 11:33)
- Recorded in `docs/cost-log.md`: [x] done (F1 row 2026-11-25; F2/F3/F4 to follow)

## Role performing it

- Role: Coder (Muse subagent on the Mac)
- Trust ladder level: L2 (L3 not active — needs 40 merged L2 PRs)

## Notes / risks

- Verified facts the Coder must NOT re-derive wrongly: `GET /auth/me`
  returns 200 even with `x-store-code: KTC30` (verified by direct API
  call 2026-11-25) — the first 403 comes from the first *business* API
  after returning Home (web: `POST /system/stat` on Dashboard). The
  mobile `forceRefreshUser()` → `GET /auth/me` does NOT 403.
- The KTC-KG empty-list bug (B1) is the only thing standing between
  the app and a live TC-04. If F1's root cause turns out to be a
  backend/data issue (not a mobile filtering bug), stop and report —
  do not work around it in the UI.
- Phone for live tests: "mr.ben" via adb over WiFi from the Mac
  (`~/workspace/mac-ssh.sh`); scrcpy `scrcpy -m 1024 --max-fps 30
  --video-bit-rate 2M --no-audio --stay-awake`. `pm clear` fails —
  uninstall + reinstall for a clean state. Tap coordinates shift when
  the keyboard opens — dump the UI with the keyboard open before
  tapping. Profile build: `flutter build apk --profile` (release
  build impossible — no `android/key.properties`).
