# Humanizer — Vietnamese thesis adaptation

Catalog pointer only (vet-on-first-pull, no install):
blader/humanizer at commit
`4440bf266fc1958ed52729e830c0c9139f6dbfc3`, MIT, verified
2027-01-02 via GitHub API (README + SKILL.md at pin;
SKILL.md 21724 bytes).

## What upstream is

An English-prose skill: it rewrites AI-sounding English and
checks 26 writing patterns drawn from Wikipedia's Signs of
AI writing. Its README warns it "can add specific facts
that weren't in your draft" and advises asking for a strict
copyedit using only supplied facts. That warning is the
central risk for thesis use.

## Adaptation for Ben's graduation thesis

Use it only as a Vietnamese academic copyedit checklist,
after facts, numbers, and citations are already correct —
never while drafting or fact-fixing. The 26 English patterns
are prompts to inspect a sentence, not Vietnamese rules:
apply the underlying defect (filler, passive voice where
active is clearer, inflated claims, borrowed authority,
mechanical/repetitive phrasing), not the English surface
form. No repo-recorded banned-phrase list exists, so cuts
stay generic and sentence-specific.

Hard preservation rules, checked by diff audit on every
change: numbers, units, technical terms, citations,
hedging/certainty level, and scope limits do not change.
Strict no-added-facts: no new example, mechanism, source,
or specificity the draft did not contain; if a sentence
needs a fact to read well, flag it for Ben instead of
inventing one. Never use it to evade AI detection or
obscure provenance; the goal is clear, honest academic
Vietnamese, and authorship disclosure rules still apply.

## First pull

Copy/adapt SKILL.md at the pin into the thesis project (no
plugin, no `npx skills` bulk install), re-vet pin/license,
run on one section, diff-audit every edit against the
preservation rules, record verdict in catalog Usage.
