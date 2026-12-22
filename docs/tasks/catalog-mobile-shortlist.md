# CATALOG-MOBILE-SHORTLIST (Ben 2026-12-22 14:49)

Step 0 preflight: origin/main 3a750f0 (PR #19), clean worktree
/tmp/wt-catalog-mobile-2212, catalog 5996/6000 tokens
(ceil(chars/4)); main tree untouched (stale branch + untracked
handoffs). Lane standard, effort low.
Attestation: Ben approves catalog-only mobile shortlist, no
install; evidence that would change it: license/pin mismatch or
cap compression losing vetting facts.
Research-first: pins/license verified via gh api 2026-12-22:
flutter/agent-plugins 4525385 BSD-3-Clause official;
android/skills 8e780ad Apache-2.0 official;
expo/skills 759923e MIT official;
dpearson2699/swift-ios-skills 0f7263c NOASSERTION;
petrkindlmann/qa-skills 5087a34 MIT;
testland/qa cfa6817 MIT. No other standard applies
(catalog admission; vet-on-first-pull).
Scope: catalog entries (pack-index deviation, per-skill pull)
flutter/agent-plugins, android/skills, expo/skills;
reference-only lines swift-ios-skills (license unclear),
qa-skills mobile-testing + testland qa-mobile (small/overlap).
No install, no plugin/npx bulk, copy/adapt one named skill.
Triggers: Flutter layout/test/runtime (fuel only when Ben
assigns); Android native/R8/edge-to-edge/Play; Expo project
only, EAS paid boundary explicit.
Cap: compress catalog prose first, no vetting fact dropped;
raise cap only with explicit recorded reason if compression
would lose facts (Ben authorized either 2026-12-22).
Measurement row #19, revisit 2027-01-05. QA + Reviewer,
self-hosted CI green exact SHA, standing merge via gh.
Outcome: compressed catalog prose first (abbreviations,
pack-index parentheticals); no vetting fact, pin, trigger,
or Usage line dropped. Still over 6000 (6287 tok);
compression preserving per-entry schema did not offset
within 6000, so cap raised 6000→6400 (Ben authorized
2026-12-22): 6400 = minimal usable headroom — 6300 left
only 13 tok pre-restore and breaks on first Usage verdict.
Fix round 1 (Reviewer REQUEST CHANGES): owner paths
(obra/superpowers, cursor/plugins pstack) and Usage
`never pulled` restored, catalog 6380/6400; script +
tooling + CI comment updated.
