# Memory — Reviewer

The Reviewer's own memory. Record repeated findings, rules produced by the correction→rule loop, and lessons. Do not record long chat — conclusions + file links only.

## Repeated finding → rule

| Date | Finding | Rule produced | Status |
|------|---------|--------------|------------|
| 2026-11-25 | Pre-push hook assumed the caller's PATH, so pushes without a Homebrew PATH export were rejected as 'verify failed' | `scripts/pre-push.sh` exports /opt/homebrew/bin when npm is missing (techdailyvn-render commit `77378f6`); hooks must not assume the caller's PATH | Done |

## Lessons

- A worker that STOPS at a false assertion in its brief is working correctly (Task 5: property 5 'output never longer than input' was false — dot insertion adds a char). Do not weaken the assertion; restate it (growth bound) and record the correction.
- Verify independently: read the diff, run the tests yourself, re-run the mutation demo yourself. A worker's completion claim is not evidence.
