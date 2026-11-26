---
name: interrogate
description: Adversarial review: spawn adversaries to break a change or design; only findings proven by a run survive. Use for "tear this apart", "find blind spots", or "stress test this code".
---

# Interrogate

> **Muse adaptation:** Adapted from cursor/plugins @ b7b93c36 (plugin v0.15.48, MIT), adopted 2026-11-26 (vetting: docs/skills/index.md). The arena skill was not adopted, so its phases are restated here in Muse terms: adversaries are Muse native subagents, not model-routed runners. The in-your-own-words skill was not adopted, so intent is restated inline. Every surviving finding must pass the Reviewer finding test.

Adversaries try to break a change or a design. A finding survives only when a run proves it. Report the findings. Do not apply fixes.

## Frame

The scope is what the user names. Otherwise it is the branch diff from its merge base with the base branch, through the working tree. State the intent in your own words, from the user's message, the commits, and the PR description. Ask the user when the intent is unclear.

## Fan out

Spawn four adversaries as Muse native subagents, each in its own worktree. Copy the scope's uncommitted changes into each worktree. Give each adversary the scope, the intent, and this brief:

> Break this change. Prove each finding with a run against the real code, such as a failing test, a repro script, or command output that shows the wrong behavior. For a design or plan, run a prototype or probe the current tree. Keep repros in your own worktree. Report each finding with a title, the exact command, the output it printed, and the output the intent requires. Leave out anything you did not run. That covers style, naming, structure, and risks that need a future change to matter. No findings is a valid result.

## Verify

Verify each finding by rerunning its command. Keep a finding when the output shows the failure and the failure breaks the intent. Drop the rest. Merge findings that share a root cause.

Adversaries find different failures, so the verdict keeps every verified finding, not one adversary's list.

## Output

- **Intent**: the restatement.
- **Findings**: for each verified finding, the command, its output, how it breaks the intent, and the adversaries that found it. Say "no verified findings" when none survive.
- **Dropped**: for each adversary, the count of dropped findings and why.
