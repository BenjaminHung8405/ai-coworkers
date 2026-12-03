# Reference — Jev (TypeSafe AI System One decision model)

## What Jev is

- Jev is a **System One decision model** by TypeSafe AI, released in early access **2026-09-15**.
- It is **NOT a chat model or a coding model**. It does not generate text, write code, or explain its reasoning.
- You POST a `state` (text/JSON) plus a map of typed `questions`; Jev returns **typed answers with calibrated probabilities/confidence**.
- Three primitives:
  - `noul` — yes/no
  - `choice` — pick 1 of up to 255 options
  - `score` — rubric / ordered levels, 2–10
- Questions are evaluated **in parallel and in isolation**; adding questions barely changes latency.
- Claimed latency: **70–500 ms** end to end.
- **Text-only input. No streaming. No reasoning output.**

## The two videos

- **Video 13** — "What Is Jev? The AI Model That Doesn't Generate Text", IBM Technology, Martin Keen. <https://www.youtube.com/watch?v=YGgNBcIgI4s>
  Jev vs LLMs and reasoning models, calibrated decisions, guardrails, combining with LLM workflows.
- **Video 14** — "Jev Explained: How TypeSafe's System One Model Fits into Your Agents", LangChain (Sydney Runkle, PM open source, with Sasha Sheng, TypeSafe co-founder). <https://www.youtube.com/watch?v=0vz5slHWAp8>
  Jev inside the LangChain agent loop (choosing which model/tools a step needs), Jev as a fast judge/guardrail in LangSmith evals, confidence thresholds, when to use Jev vs an LLM, context engineering for Jev, self-consistency, multimodal input.

## Free route

- **OpenCode Zen model `jev-1.13-free`** — free input AND output, limited-time promo, no published end date.
- Endpoint: `POST https://opencode.ai/zen/v1/systemone`.
- Paid fallback: `jev-1.13` at **$0.042 per 1M input tokens, output free**.
- TypeSafe direct API: **NO free tier**, needs early-access / waitlist. Vercel AI Gateway promo **ended 2026-09-25**.

## Verification status (2026-11-24)

- Verified by direct curl, no API key: the System One endpoint reaches Jev validation keyless — an HTTP 400 asking for `criteria` on a `noul` question proves the request passed auth.
- But at that moment the upstream was unavailable: HTTP 422 "Endpoint is unavailable", and the chat/completions path returned 429 `FreeUsageLimitError`.
- Conclusion: **free keyless access is real, but the free pool is rate-limited/flaky. An end-to-end Jev decision has NOT been verified yet — retry before relying on it.**

## Fit for this repo

- L3 small-maintenance classification ("is this PR small maintenance?"), role routing (BA / Architect / Reviewer / QA), Reviewer finding triage (real defect vs nitpick), risk guardrails (touches auth/secrets/deploy?), reasoning-effort selection per step.
- It does **NOT** replace the coding model and cannot generate text or code.

## Integration shape

- Call the Zen System One endpoint directly over HTTPS from a script/skill.
- Or use the community MCP server `moisesfilho/typesafe-jev-opencode` (`jev_decide` tool; needs a TypeSafe API key), or the TypeSafe skill (`npx skills add typesafe-ai/skills --skill typesafe-ai`, then vet + adapt into `custom-skills/`, same as the Cloudflare skill).
- **NOT via OmniRoute.** OmniRoute routes chat models; Jev is a different contract.

## Constraints

- **FREE MODELS ONLY in this setup** — use `jev-1.13-free`; never use paid Jev without the founder's explicit approval.
- Do NOT confuse OpenCode Zen with the retired Zen/AIWeb2API — different products.

## Caveats

- Prices and availability move fast; no independent benchmark existed as of 2026-09-22. Re-verify before relying on them.
- Free-model offers can expire and may have different data terms; keep sensitive data off the free model.
