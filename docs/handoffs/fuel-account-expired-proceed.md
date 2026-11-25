# Handoff — fuel ACCOUNT_EXPIRED: proceed with the Muse orchestrator

Date: 2026-11-25. From: Orchestrator (Muse). To: whoever picks this up next.

## What happened before this handoff

- 10:25 — User (Ben) asked for a test plan for re-testing account
  `AbcAbcAbc`: selecting a store that shows red means expired; backend
  returns 403 `ACCOUNT_EXPIRED`; check which APIs hit it and route the
  user to the expired screen. Scope: only `fuel-mobile-app` may be
  edited; `fuel-ui` is the source of truth; backend is read-only.
- 10:25–11:00 — Investigation (3 read-only subagents) + live phone test
  + API verification. Findings are in the spec below.
- 11:06–11:09 — Web parity test on Ben's Chrome (phix): selector shows
  red text only; selecting KTC30 does not redirect immediately; the
  first business API (`POST /system/stat`) 403s and the interceptor
  redirects to `/extend-usage`. F12 network log was NOT captured
  (remote browser could not open DevTools) — Ben to capture it himself
  on tab t1; the 403 itself was verified by direct API call instead.
- 11:09–11:17 — Graphify graphs for backend + web generated, copied to
  `fuel-mobile-app/graphs/` (local-only, gitignored), backend + web
  reverted to clean.
- 11:18 — Ben: "Proceed plan bằng muse orchestrator."

## Spec (frozen — approval #1)

- File: `~/workspace/your_files/fuel-account-expired-test-plan.md`
  (16 sections: live results, 3-repo mechanism, API inventory, bugs
  B1–B7, test cases TC-01–TC-14, mobile-only fix checklist, web
  parity results §8).
- Frozen by Ben's "Proceed plan" instruction on 2026-11-25 11:18. After
  this freeze, do not change scope on your own. A scope change goes
  back to Step 1 with a new decision memo.

## Architect split (Step 3) + plan approval (Step 4)

- Task file: `docs/tasks/fuel-account-expired-fixes.md` — sub-tasks
  F1 (B1, blocker) → F2 (B2) → F3 (B5+B4+B6) → F4 (QA live test).
- Plan approval #2 is the same "Proceed plan" instruction: the task
  list and order are the ones in the spec Ben approved. Recorded here
  so the approval is auditable; if Ben disputes this reading, stop
  and ask.
- Trust level: L2 (L3 not active). Merge only after Ben's release
  approval (Step 8). No push to the fuel repos from the Coder.

## Pre-dispatch checklist (done 2026-11-25)

- Mobile graph refreshed: `graphify-out/GRAPH_REPORT.md` rebuilt from
  `9f0e7b30` (was stale at `d13afa4b`) — 9,514 nodes, 13,421 edges,
  410 communities, 0 tokens.
- `.graphifyignore` tracked; `graphify-out/` ignored; ponytail YAGNI
  in force (in every Coder brief).

## State

- F1 dispatched to a Coder (Muse subagent) on branch
  `fix/account-expired-b1-ktc-list` from mobile `dev` (`9f0e7b3`).
  F2/F3 not yet dispatched — they depend on F1 for live verification.
- Status board updated (`docs/status.md`): project fuel-mobile-app,
  tasks fuel-f1 (in progress), fuel-f2/fuel-f3/fuel-qa (todo).

## Open items / risks

- W7 (F12 network log) still needs Ben — tab t1 is waiting at
  `/extend-usage`. Not a blocker for F1–F3.
- If F1's root cause is a backend/data issue, the Coder must stop and
  report instead of working around it in the UI.
- The mobile repo's remote is GitLab (main protection status unknown).
  The Coder commits locally only; the orchestrator decides about
  pushing the branch after verifying the diff.
- This is the FIRST real end-to-end run of the ai-coworkers system
  (raw idea → BA → freeze → Architect → code → QA → Reviewer →
  release). Record cost in `docs/cost-log.md` and any correction→rule
  that comes out of it.
