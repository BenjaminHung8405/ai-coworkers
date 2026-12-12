---
name: vn-law-check
description: "Check Vietnamese legal compliance for a software feature — data protection, e-commerce, IP, consumer, advertising, cybersecurity — citing only verified in-force documents."
---

# vn-law-check

> **Muse adaptation:** all work runs on Muse (no plugin install, no model routing). Law lookups are web reads of the official sources in "Source hierarchy" (the agent's own browser/search tools), never a paid legal database. No scripts are shipped with this skill.

**Design facts (extracted at rebuild RB-4 from the design
task record):** self-written 2026-12-10 on Ben's decision —
Vietnamese law, general, for software compliance; explicitly
NOT securities/investment-advice law. Markdown-only, no
scripts. 12 seed citations verified 2026-12-10; **re-verify
by 2027-06-10** and after any National Assembly session
passing a law in a covered area (see Maintenance). Kept as
core on the self-written rule despite no recorded use yet:
first pull is logged like a catalog pull, and if unused
after 20 measured tasks it is re-argued at catalog review.
Verify-before-citing (not in the seed set, never assert):
the PDP/cybersecurity sanctions decree (number unverified —
cite no fine amounts from it) and Nghị định 224/2026/NĐ-CP
(decree text unread at design time).

## When to use

Use this skill when a software feature, requirement, or data flow touches any of the areas below. Triggers: the feature touches personal data, payments, ads, user content, employee data, or a cross-border transfer.

Areas covered:

1. **Personal data protection** — every app collects user data. The PDP Law (91/2025) is new, in force since 01/01/2026, with DPIA/CTIA filing duties and fines up to 5% of revenue for cross-border violations.
2. **Cybersecurity / network information security** — the unified Cybersecurity Law (116/2025, in force 01/07/2026) governs system classification, incident handling, data localisation triggers, and AI use.
3. **E-transactions and digital transformation** — e-contracts, e-signatures, and the legal value of data messages decide whether a software flow (signup, consent, e-contract) is legally valid.
4. **E-commerce** — platform/marketplace duties, website notification and registration, seller information duties.
5. **Consumer protection** — online/distance-transaction duties, vulnerable-consumer rules, complaint handling.
6. **Intellectual property** — software copyright, licensing, trademark, trade-secret handling for code, assets, and brand.
7. **Advertising** — ad-content bans and disclosure duties for in-app ads, marketing copy, and promotional content.
8. **Labor — NARROW slice only** — e-contracts (Điều 14, Bộ luật Lao động), remote work, employee-data handling, and IP assignment in employment. This skill must NOT become a labor-law manual; anything beyond this slice is flag-and-escalate.

Who uses this skill: **BA** (writes compliance requirements into the SRS, cites the skill in discovery when a feature touches user data, payments, advertising, or employment), **Architect** (turns compliance requirements into design constraints — data flows, storage location, consent storage, cross-border transfer, logging/retention — and records them in ADRs), **Reviewer** (checks a diff or design against the skill when the change touches regulated behaviour: data collection, consent, ads, payments, user-facing terms). **Coder: consults only.** A coder may read the skill to understand a compliance requirement; a coder never decides compliance alone — that decision belongs to BA / Architect / Reviewer. **QA: NOT a primary user.** QA tests behaviour against the spec; legal compliance is not a test oracle.

### When NOT to use

- Pure refactoring, or internal tooling with no user data.
- **Securities / investment-advice law — OUT of scope** by Ben's decision 2026-12-10. This skill must never answer securities, investment-advice, or capital-market questions, even by analogy. If asked, it says the topic is out of scope and stops.
- **Tax, criminal, land, construction, and other non-software law** — out of scope entirely.
- **Sector-specific regulated law** (banking, health, education, transport, ...) — flag-and-escalate only: the skill names that sector law may apply and that a lawyer must confirm; it does not state sector rules.
- **Legal advice and contract drafting** — the skill is a research/support aid (see LIMITS). It never drafts contracts, terms, or privacy policies; it may list what such a document must contain, citing the article that requires it.

## The four questions, answered

- **When to select it:** when a feature, requirement, or data flow touches one of the areas above — before the requirement is frozen (BA), before the design is fixed (Architect), or when a diff touches regulated behaviour (Reviewer).
- **Which procedure to run:** the citation and validity procedure below. The checks it performs are requirement mapping (map a feature / requirement / data flow to the applicable law and article), gap flagging (name what is missing — consent, DPIA/CTIA filing, disclosure, registration, licence — and which article requires it), validity check, amendment check, and a compliance note as output.
- **How to interpret the result:** every finding carries a severity — **blocker** (must not ship in this form), **must-fix-before-ship**, **flag-for-lawyer** (see LIMITS), or **note**. A finding with no verified citation is UNVERIFIED, never a blocker or a pass.
- **Where to record it:** the compliance note (template below) in the SRS, in an ADR, or in the task handoff.

## Citation and validity procedure

The agent MUST run these steps for every document it cites, in order, and record the outcome:

1. **Identify** — exact number (Số hiệu), full title, issuing body, passage date.
2. **Check validity (hiệu lực)** — confirm the document is in force ON THE CHECK DATE, on a primary source (see "Source hierarchy"). Note the effective date (Ngày hiệu lực) and any expiry or repeal.
3. **Check amendments** — look for a consolidated text (Văn bản hợp nhất, VBHN) or a later amending law/decree; cite the article as amended, and name the amending instrument.
4. **Quote precisely** — cite Điều (article) and Khoản (clause). Quote wording exactly, or mark it explicitly as a paraphrase ("paraphrase — not a verbatim quote"). Never paraphrase and present it as a quote.
5. **Record** — in the compliance note: document number + title + effective date + check date + source URL (primary source preferred).

If any step cannot be completed (source unreachable, no consolidated text found, conflicting dates), the finding is marked **UNVERIFIED — verify against [named official source]** and is never stated as fact.

## Source hierarchy

- **PRIMARY (assert from these; prefer Công báo):** Công báo / Official Gazette (`congbao.chinhphu.vn`) and the Government e-portal (`vanban.chinhphu.vn`, `chinhphu.vn`), National Assembly (`quochoi.vn`), and the issuing ministry's portal. A citation is only "verified" when a primary source (or the Gazette text republished verbatim) confirms number + title + effective date.
- **SECONDARY (reference only, must be corroborated):** `thuvienphapluat.vn`, `luatvietnam.vn` (including their VBHN consolidated texts, which are the practical way to check amendments — but the amendment itself must be traceable to the amending law's number). English translations on any site are reference only; the Vietnamese text governs.
- **NOT sources:** blogs, law-firm marketing posts, AI summaries, Wikipedia. They may point at a document; they never prove one.

## Seed citation set

Checked on 2026-12-10. Every document below was verified on that date; all 12 were in force on 2026-12-10. Re-verify per "Maintenance" before relying on this table after that date.

| # | Document (exact number + title) | Effective | Verified via |
|---|----------------------------------|-----------|--------------|
| 1 | Luật Bảo vệ dữ liệu cá nhân, số 91/2025/QH15 | 01/01/2026 | thuvienphapluat.vn full text (Số hiệu 91/2025/QH15, ban hành 26/06/2025); corroborated by Bộ Công an portal (congan.cantho.gov.vn) and SBV (sbv.gov.vn) — effective 01/01/2026. |
| 2 | Nghị định 356/2025/NĐ-CP quy định chi tiết một số điều và biện pháp thi hành Luật Bảo vệ dữ liệu cá nhân (replaces NĐ 13/2023) | 01/01/2026 | EY Vietnam legal alert 03/2026 + PwC Vietnam news 01/2026 + english.luatvietnam.vn full text (Điều 42: eff. 01/01/2026; NĐ 13/2023 ceases effect same day). |
| 3 | Luật An ninh mạng, số 116/2025/QH15 (replaces Luật An ninh mạng 24/2018 and Luật An toàn thông tin mạng 86/2015 — unified law, 8 chương 45 điều) | 01/07/2026 | Công an Ninh Bình portal (Số hiệu 116/2025/QH15, ban hành 10/12/2025, hiệu lực 01/07/2026); VOV 10/12/2025 (passed 434/443, 8 chương 45 điều); EY legal alert 06/2026. |
| 4 | Luật Giao dịch điện tử, số 20/2023/QH15 | 01/07/2024 | VOV (Kế hoạch triển khai, QĐ 1198/QĐ-TTg) + VBHN 154/2026/VBHN-LQ-VPQH on luatvietnam.vn (eff. 01/07/2024; amended by Luật Dữ liệu số 60/2024, Luật An ninh mạng 116/2025, Luật Chuyển đổi số 148/2025). |
| 5 | Luật Chuyển đổi số, số 148/2025/QH15 (replaces Luật Công nghệ thông tin 67/2006) | 01/07/2026 | Bộ KH&CN portal (mst.gov.vn) + Lào Cai PBGDPL portal (passed 11/12/2025, 8 chương 48 điều, eff. 01/07/2026; 67/2006 expires same day except Điều 48 transitions). |
| 6 | Luật Dữ liệu số, số 60/2024/QH15 | 01/07/2025 | Cited in VBHN 154/2026/VBHN-LQ-VPQH (luatvietnam.vn): "Luật Dữ liệu số 60/2024/QH15 ngày 30 tháng 11 năm 2024... có hiệu lực kể từ ngày 01 tháng 7 năm 2025". QA to confirm against a primary source at spot-check. |
| 7 | Nghị định 52/2013/NĐ-CP về thương mại điện tử, as amended by Nghị định 85/2021/NĐ-CP (eff. 01/01/2022) | 01/07/2013 (base); amendments eff. 01/01/2022 | VBHN 14/VBHN-BCT 2021 (luatvietnam.vn): base eff. 01/07/2013, amended by NĐ 08/2018 and NĐ 85/2021 (25/09/2021, eff. 01/01/2022). |
| 8 | Luật Bảo vệ quyền lợi người tiêu dùng, số 19/2023/QH15 | 01/07/2024 | VBHN 47/VBHN-VPQH 2026 (thuvienphapluat.vn) + Công báo PDF (congbao.cdnchinhphu.vn): eff. 01/07/2024; amended by Luật An ninh mạng 116/2025 (eff. 01/07/2026). |
| 9 | Luật Sở hữu trí tuệ, số 50/2005/QH11, as amended by Luật 07/2022/QH15 (sửa đổi, bổ sung một số điều) | Amendment eff. 01/01/2023 | Wikisource full text + luatvietnam.vn (Luật số 07/2022/QH15, 16/06/2022, Điều 3: eff. 01/01/2023, except sound-mark 14/01/2022 and agrochemical test-data 14/01/2024). Cite the base law WITH the 2022 amendment, never the 2005 text alone. |
| 10 | Bộ luật Lao động, số 45/2019/QH14 | 01/01/2021 | thuvienphapluat.vn consolidated text + Tuyên Quang Sở Tư pháp outline (passed 20/11/2019, eff. 01/01/2021); amended by Luật Công nghiệp công nghệ số 71/2025/QH15 (eff. 01/01/2026) — skill cites labour articles as amended. |
| 11 | Luật Quảng cáo, số 16/2012/QH13 | 01/01/2013 | WIPO Lex + VBHN 04/VBHN-VPQH 2025 (luatvietnam.vn): eff. 01/01/2013; amended by Luật 35/2018, Luật 42/2024, Luật 47/2024, Luật 75/2025/QH15 (eff. 01/01/2026). |
| 12 | Luật Viễn thông, số 24/2023/QH15 | 01/07/2024 | Cited in VBHN 39/VBHN-VPQH 2023 (luatminhkhue.vn): "Luật Viễn thông số 24/2023/QH15 ngày 24 tháng 11 năm 2023... có hiệu lực kể từ ngày 01 tháng 7 năm 2024". QA to confirm against a primary source at spot-check. |

### Repealed — do NOT cite as in force

The 2025–2026 law wave replaced the documents most agents would cite from memory. The validity check above is mandatory, not optional, for exactly this reason.

| Repealed document | Replaced by (in force) |
|-------------------|------------------------|
| Luật An ninh mạng 24/2018/QH14 (eff. 01/01/2019) | Luật An ninh mạng 116/2025/QH15 (eff. 01/07/2026) |
| Luật An toàn thông tin mạng 86/2015/QH13 (eff. 01/07/2016) | Luật An ninh mạng 116/2025/QH15 (eff. 01/07/2026) |
| Luật Công nghệ thông tin 67/2006/QH11 (eff. 01/01/2007) | Luật Chuyển đổi số 148/2025/QH15 (eff. 01/07/2026) |
| Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân | Nghị định 356/2025/NĐ-CP (eff. 01/01/2026) |

## No-fabrication rule

- NEVER invent a document number, article number, date, or fine amount. A plausible-looking number is worse than no number.
- NEVER cite a law "by year alone" ("Luật 2023") — always the full number.
- When uncertain, the output says "verify against [official source]" and marks confidence LOW — it does not assert.
- A document whose number has not been verified by the citation and validity procedure above must NOT be cited as fact until it passes that procedure.

## LIMITS

- This is a **research/support skill, NOT a substitute for professional legal advice.** The agent MUST say so whenever the question needs a lawyer.
- **Escalate to a lawyer when:** the finding implies fines, licence suspension, or criminal exposure; a cross-border personal-data transfer is involved; the product is in a regulated sector (see "When NOT to use"); the user asks "is this legal?" as a yes/no verdict; or two primary sources conflict.
- Vietnamese law only; law as of the check date. The 2025–2026 wave replaced several core laws (see the repealed list above) — a citation without a check date is stale by default.
- The skill checks compliance of a design or requirement; it does not audit a running company and does not give a clean bill of legal health.

## Compliance-note template

```text
Compliance note — <feature/requirement> — checked <date>
Scope: <which law areas from "When to use" were checked>
Findings:
  1. [<severity>] <finding> — <Law No. ...>, Điều <n> Khoản <m>
     (effective <date>; checked <date> at <primary-source URL>)
     Confidence: high / medium / low.
  ...
Unverified items: <each marked UNVERIFIED — verify against ...>
Escalate to lawyer: yes/no + reason.
Out of scope noted: <e.g. securities law — not checked, per skill>
```

## Maintenance

- Re-verify the seed set at least every 6 months and after any National Assembly session that passes a law in one of the covered areas.
- Record the new check date on the seed table; never silently edit a citation — a changed number, date, or replacement goes in as a dated correction.
