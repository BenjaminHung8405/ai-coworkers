# Reference — Schmid: 7 Things Your AI Coworker Needs

- **Source:** `7 Things Your AI Coworker Needs` — Philipp Schmid, Google DeepMind, AI Engineer talk. Video: <https://www.youtube.com/watch?v=EtZwTYahfek>
- **Setup in the talk:** an autonomous AI coworker for finance, built with Gemini and the Gemini API's Managed Agents (Gemini 4 Argon + a remote sandbox as the agent's own computer). Demo: an 8:30 am portfolio audit — read a skill, check prices, update a Google Sheet, post context to Slack.
- **Status of the product:** Managed Agents is in public preview, pay-as-you-go; webhooks were in progress at the time of the talk, only cron triggers were shown. Gemini 4 pricing and context figures in the talk are vendor claims, not independently verified.

## The 7 needs

An autonomous coworker — human or AI — needs seven things:

| # | Need | What it means | This repo's equivalent |
|---|------|---------------|------------------------|
| 1 | Brain | A model that can do the work | The model behind Muse (Muse-only execution, ADR-0009) |
| 2 | Computer | Its own machine to save artefacts and iterate on | The Muse VM + the Mac mini; sub-agents are ephemeral, persistence is via files |
| 3 | Playbooks | Skills and files for the team's particular workflows | Role cards + `SKILL.md` files (see below) |
| 4 | Tools | Built-in tools and MCP servers | Connectors (GitHub, Gmail, etc.) |
| 5 | Credentials | Logins the coworker needs to use the tools | Secure Vault / connector-managed storage — never in prompts or files |
| 6 | House rules | What it may do alone, where it needs approval | Trust ladder, hooks, Reviewer + CI gates |
| 7 | Schedule | When to start work | Cron triggers |

## Rules taken from this talk

### (a) Every skill must be written through to its destination

A skill must state **when to select it, which script to run, how to interpret the result, and where to record it**. A skill that stops at general guidance is unfinished. This requirement is now in [docs/principles.md](../principles.md) (§5) and [docs/skills/index.md](../skills/index.md).

### (b) Credentials are write-only outside the sandbox, swapped in per approved domain

Credentials are held write-only outside the agent's sandbox and swapped in per approved domain by a network proxy, so a prompt injection cannot steal them. Configure credential destinations and command approvals **separately**: the proxy determines where a real token can be used; a protected hook determines when a matching tool call needs review.

**Limit, stated in the talk's own terms:** a domain-bound swap stops casual exfiltration, not misuse inside an allowed domain. Do not present it as total protection.

In this repo: never put a credential in a prompt, a file, or a task description. Credentials go through the Secure Vault or a connector's managed storage.

### (c) House rules as deterministic hooks

House rules are hooks: deterministic regex matchers on tool calls that route to human approval, living in protected files the agent cannot edit.

**In this setup the equivalent protection is Reviewer + CI, not file permissions** — because agents here *can* edit repo files. A rule change is itself a reviewed, gated change: it goes through a PR, CI, and the Reviewer, like any other code change. Do not claim a repo file is "protected" from agents in Muse.

### (d) Choose the execution location per operation

The agent can run Python in its sandbox, use MCP for a spreadsheet, and return a function call to the application for work that belongs on another machine. Record the chosen location in the task file; do not let the agent silently pick the most convenient one.

### (e) Exercise a scheduled job by sending its real input on demand

Follow a scheduled job through the full chain with its real input — skill read, service calls, destination update — then test a follow-up with the thread context the user will actually have. Do not only wait for the scheduled time to find out whether it works.
