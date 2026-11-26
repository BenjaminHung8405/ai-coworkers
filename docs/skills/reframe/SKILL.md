---
name: reframe
description: Teach the expert words for what the operator is building, borrow words from neighboring fields that solved the same problem, then rewrite their description with them. Use when the user says reframe or sharpen.
---

# Reframe

> **Muse adaptation:** Adapted from cursor/plugins @ b7b93c36 (plugin v0.15.48, MIT), adopted 2026-11-26 (vetting: docs/skills/index.md). Slash invocation dropped: name the skill instead. Absorbed sharpen 2026-11-26 (Ben approved 'gộp'; standalone docs/skills/sharpen/ removed) — sharpen and reframe both take the operator's task description and rewrite it before work starts: sharpen deepens it toward professional practice, reframe re-vocabularies it with expert terms; sharpen's four questions live in the Sharpen section below.

Teach the operator the expert words for what they are building. Start from their own files, code and description, not a summary.

If their description could name more than one problem, first list the two or three problems it could be, each with the one term that names it and the sign that would tell it apart from the others. Then teach the words for the most likely one and say why you picked it.

1. Give 8 to 12 terms, ranked by how much each would change what gets built. For each, give the word and its meaning in one plain sentence, the part of their description it names, one real project, paper or system that uses it that way, with a link, and what it lets them ask an agent for.
2. Pick 2 or 3 neighboring fields that solved the same shape of problem under other names. For each, say what carries over, where the analogy breaks, and which terms come back.
3. Name what they didn't mention but should care about.
4. Rewrite their description with the new words.

Open every link and confirm it uses the term that way. Cut any citation you can't confirm. No padding.

## Sharpen

Make a task deeper, not bigger, then rewrite the prompt. Use when the user says sharpen.

Before rewriting it, do four things:

1. Say what a top professional in this field would do here that I'm not asking for.
2. Name the rawest material they would start from instead of what has already been digested for me.
3. Name the specific methods and tools they would use.
4. Say what, other than you or me, would show the result is right.

Then rewrite my prompt to ask for exactly that.

Have the rewritten prompt ask the agent to prototype any choice an experiment can settle and recommend an option based on what it observed. Leave product or preference choices that no experiment can settle for me to make.
