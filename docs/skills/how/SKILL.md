---
name: how
description: Explain how X works with one read-only exploration subagent, then present its output. Use for code walkthroughs and placement, ownership, or layering questions. Use why for motivation.
---

# How

> **Muse adaptation:** Adapted from cursor/plugins @ b7b93c36 (plugin v0.15.48, MIT), adopted 2026-11-26 (vetting: docs/skills/index.md). The Task/generalPurpose subagent becomes a Muse native subagent, read-only.

Explore the codebase to answer "how does X work?" questions.

If the scope is ambiguous, state your interpretation and explore. The user can redirect.

## 1. Explain

Spawn one Muse native subagent, read-only, that explores and explains in one pass. Give it the user's question and this brief:

> You are writing an architectural explanation for a senior engineer. Explore the codebase and write an explanation that a senior engineer unfamiliar with this area could read and walk away with a solid mental model. They should understand the architecture well enough to start working in it confidently. You have read-only access to the codebase.

## 2. Present

Present the subagent's output. Light edits for clarity or context from the conversation are fine. Do not substantially rewrite it.
