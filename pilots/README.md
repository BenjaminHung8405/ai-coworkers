# Pilots

## Pilot selection criteria

- Small.
- No hardware.
- No impact on real users.
- CI can run and be measured.

## First pilot rule

The first pilot is **one small maintenance task on an existing project** (following the trust ladder, L1 → L2), **not a new feature**.

Reason: the trust ladder starts at read-only, then branch/PR, and only then auto-merge. A small maintenance task is the safest way to measure the 4-role loop before handing over a new feature.

## Pilot — CHOSEN 2026-11-24: techdailyvn-render

- **Project:** techdailyvn-render — local Playwright + system Chrome renderer on the Mac.
- **Path:** `/Users/benjaminhung8405/Code/techdailyvn-render/` — renders 1080×1920 JPEGs (`render.mjs` / `upload.mjs`).
- **Verified 2026-11-24:** git repo, NO remote, NO CI (no `.github/workflows`), NO test files/script (only `npm run check` = `node --check`); latest commit 6c83acb news 2026-11-24. Deps: playwright + sharp, dev prettier.
- **Step 1 CI gate must be built for it first.** The pilot task is a small maintenance task, not a new feature.

## Candidates not chosen

| Candidate | Notes | Status |
|----------|---------|------------|
| New small project from scratch | Safest, tests the full 4-role loop on 1 small feature, no legacy risk | Not chosen |
| fuel-mobile-app | Real Flutter project, valuable if it works, higher risk | Not chosen |

The user chose the pilot. Do not choose a different pilot on behalf of the user.

## Not pilot material

- **Aeroponics:** hardware, running in production.
- **Mushroom:** hardware, currently faulty, backend/device not stable.

## After the pilot

Measure and record in [docs/cost-log.md](../docs/cost-log.md): tokens, gate pass rate, review rounds, reverts. Only then decide the next pilot and whether to add a role at Step 4.
