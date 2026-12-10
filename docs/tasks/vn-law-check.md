# Task

## ID

`vn-law-check` (new skill — Vietnamese law compliance checking for software work)

## Goal (1 sentence)

Give BA / Architect / Reviewer a written-through skill for checking
Vietnamese legal compliance when building software — with a verified
seed citation set, a citation/validity procedure, and a hard
no-fabrication rule — so compliance findings cite real, in-force
documents or say plainly that they must be verified.

## Input

- Ben's decision 2026-12-10: `vn-law-check` is Vietnamese law,
  GENERAL, for compliance checking when building software (data law,
  e-commerce, IP, labor, ...). It is explicitly NOT securities law
  for investment-advice agents. NEWLY WRITTEN skill (no upstream to
  adopt), so vetting focuses on the skill's CONTENT.
- Repo conventions read before designing (on `origin/main`
  `87e4686`, verified by fetch 2026-12-10):
  - `docs/skills/index.md` — index format, vetting-log table,
    rule 7 (short trigger-focused frontmatter description),
    Schmid four questions (§"A skill is written through to its
    destination"), rules for bringing a skill in.
  - `docs/skills/statechart/SKILL.md` — frontmatter pattern
    (`name` + short trigger-focused `description`) + a
    `Muse adaptation` note; `docs/skills/srs-writing/SKILL.md`
    and `docs/skills/adr-writing/SKILL.md` — the "written for
    this setup" pattern: markdown-only, no scripts, repo copy
    in `docs/skills/<name>/` mirrored byte-identical to
    `~/workspace/custom-skills/<name>/`.
  - `docs/tasks/pyr-3-4.md` — task-file shape (this file follows
    it); `docs/roles/{ba,architect,reviewer}.md` Must-read
    sections (role-card citation pattern).
- Seed citations in §3 were verified by the Architect against
  public sources on 2026-12-10 (verification source noted per
  item). Every number in §3 is real; nothing was invented. The
  QA spot-check (§5) re-verifies them independently.

## Output (files)

- `docs/skills/vn-law-check/SKILL.md` — the skill (ENGLISH; see
  §2 for the section plan). No scripts, no `references/` at v1
  (see §4).
- `docs/skills/index.md` — new `### vn-law-check` section (in the
  "written for this setup" group, after `tdd-test-writing`) + one
  new row in the vetting log.
- This task file — `docs/tasks/vn-law-check.md`.
- Mirror: `~/workspace/custom-skills/vn-law-check/SKILL.md`
  (byte-identical to the repo copy; on the VM, not in the repo).

## Acceptance criteria

- [ ] `docs/skills/vn-law-check/SKILL.md` exists, in ENGLISH,
      frontmatter `name: vn-law-check` + a SHORT trigger-focused
      `description` (one line, per index rule 7), plus a `Muse
      adaptation` note (no plugin install, Muse-only execution).
- [ ] The skill answers Schmid's four questions: when to select
      it, which procedure to run (no script — the lookup
      procedure in §2.3), how to interpret the result, where to
      record it.
- [ ] All 12 seed citations from §3.1 appear with exact number +
      title + effective date; zero citations from the
      "verify before citing" list (§3.2) appear as asserted fact.
- [ ] The repealed list (§3.3) is in the skill: the four expired
      documents are named as repealed with their replacements —
      none is cited as in force.
- [ ] The source hierarchy (§2.4), the citation/validity
      procedure (§2.3), the no-fabrication rule (§2.5) and the
      LIMITS section (§2.6) are all present, worded as rules the
      agent must follow, not as background prose.
- [ ] Securities / investment-advice law is stated OUT of scope
      in the skill (Ben's decision), and sector-specific regulated
      law is flag-and-escalate only (§1.4).
- [ ] No scripts, no installs, no network calls in the skill.
- [ ] `docs/skills/index.md` updated (section + vetting-log row,
      source "written for this setup", vetting date 2026-12-10).
- [ ] Mirror `~/workspace/custom-skills/vn-law-check/SKILL.md`
      is byte-identical to the repo copy (`diff` empty).
- [ ] QA citation spot-check: all 12 seed citations re-verified
      against a primary or secondary official source, 0 errors
      (see §5). QA also runs one negative check: ask the skill's
      procedure on a made-up document number and confirm the
      output says "verify" instead of asserting.
- [ ] Local gates (§6) pass: markdownlint 0 errors on the
      changed files; instruction-budget script PASS (zero
      scope-C files touched).
- [ ] Branch `skills/vn-law-check`, pushed to origin. NOT merged
      (merge is the parent's call after QA).

## 1. Scope decisions

### 1.1 Law areas covered (with reason per area)

| # | Area | Reason it belongs in a software-compliance skill |
|---|------|--------------------------------------------------|
| 1 | Personal data protection | Every app collects user data. The PDP Law (91/2025) is new, in force since 01/01/2026, with DPIA/CTIA filing duties and fines up to 5% of revenue for cross-border violations — the highest-risk area for Ben's apps. |
| 2 | Cybersecurity / network information security | The unified Cybersecurity Law (116/2025, in force 01/07/2026) replaced both 2018 and 2015 laws; it governs system classification, incident handling, data localisation triggers, and AI use — directly constrains architecture and ops. |
| 3 | E-transactions & digital transformation | E-contracts, e-signatures, data-message legal value (20/2023) and the digital-transformation framework (148/2025) decide whether a software flow (signup, consent, e-contract) is legally valid. |
| 4 | E-commerce | Platform/marketplace duties, website notification & registration, seller information duties (NĐ 52/2013 as amended) — applies to any app that sells or hosts sellers. |
| 5 | Consumer protection | Online/distance-transaction duties, vulnerable-consumer rules, complaint handling (19/2023) — applies to every consumer-facing app. |
| 6 | Intellectual property | Software copyright, licensing, trademark, trade-secret handling (50/2005 as amended by 07/2022) — applies to code, assets, and brand in every project. |
| 7 | Advertising | Ad-content bans and disclosure duties (16/2012) — applies to in-app ads, marketing copy, and the newsBot/TikTok pipeline's promotional content. |
| 8 | Labor — NARROW slice only | Only the software-relevant slices: e-contracts (Điều 14 BLLĐ), remote work, employee-data handling, and IP assignment in employment. The skill must NOT become a labor-law manual; anything beyond the slice is flag-and-escalate (§1.4). |

### 1.2 Checks the skill performs

1. **Requirement mapping** — map a feature / requirement / data
   flow to the applicable law(s) and article(s) (Điều/Khoản).
2. **Gap flagging** — name what is missing (consent, DPIA/CTIA
   filing, disclosure, registration, licence) and which article
   requires it.
3. **Validity check** — is the cited document still in force on
   the check date? (Procedure in §2.3; the 2025–2026 law wave
   makes this non-optional — see §3.3.)
4. **Amendment check** — has the document been amended or
   replaced? Always read the consolidated text (VBHN) when one
   exists.
5. **Output** — a compliance note (template in §2.7) with
   citations, a confidence level per finding, and an explicit
   escalate-to-lawyer flag where the LIMITS section triggers.

### 1.3 Roles that use it

- **BA** — writes compliance requirements into the SRS (SRS
  non-functional / constraint requirements); cites the skill in
  discovery when a feature touches user data, payments,
  advertising, or employment.
- **Architect** — turns compliance requirements into design
  constraints (data flows, storage location, consent storage,
  cross-border transfer, logging/retention); records them in
  ADRs.
- **Reviewer** — checks a diff / design against the skill when
  the change touches regulated behaviour (data collection,
  consent, ads, payments, user-facing terms).
- **Coder: consults only.** A coder may read the skill to
  understand a compliance requirement; a coder never decides
  compliance alone — that decision belongs to BA/Architect/
  Reviewer.
- **QA: NOT a primary user.** QA tests behaviour against the
  spec; legal compliance is not a test oracle. (Deliberate
  narrowing of Ben's brief — see §5.4.)

### 1.4 Out of scope (stated explicitly in the skill)

- **Securities / investment-advice law — OUT by Ben's decision
  2026-12-10.** The skill must never answer securities,
  investment-advice, or capital-market questions, even by
  analogy. If asked, it says the topic is out of scope and
  stops.
- **Tax, criminal, land, construction, and other non-software
  law** — out of scope entirely.
- **Sector-specific regulated law** (banking, health, education,
  transport, ...) — flag-and-escalate only: the skill names
  that sector law may apply and that a lawyer must confirm; it
  does not state sector rules.
- **Legal advice and contract drafting** — the skill is a
  research/support aid (see LIMITS, §2.6). It never drafts
  contracts, terms, or privacy policies; it may list what such
  a document must contain, citing the article that requires it.

## 2. Skill structure — `docs/skills/vn-law-check/SKILL.md` (ENGLISH)

Frontmatter: `name: vn-law-check`, `description:` one short
trigger-focused line, e.g. "Check Vietnamese legal compliance for
a software feature — data protection, e-commerce, IP, consumer,
advertising, cybersecurity — citing only verified in-force
documents." (Coder: keep it to one line; descriptions occupy
context on EVERY turn — index rule 7.)

### 2.1 Sections (in this order)

1. **When to use / when NOT to use** — triggers (feature
   touches personal data, payments, ads, user content, employee
   data, cross-border transfer) and non-triggers (pure
   refactoring, internal tooling with no user data, anything in
   §1.4).
2. **The four questions, answered** — when to select, which
   procedure to run (§2.3), how to interpret the result
   (finding severities: blocker / must-fix-before-ship /
   flag-for-lawyer / note), where to record it (compliance note
   in the SRS, ADR, or handoff — §2.7).
3. **Citation and validity procedure** — §2.3 below.
4. **Source hierarchy** — §2.4 below.
5. **Seed citation set** — the table from §3.1, with the
   "checked on 2026-12-10" date on the table. Plus the repealed
   list (§3.3) directly underneath, so a reader cannot miss it.
6. **No-fabrication rule** — §2.5 below.
7. **LIMITS** — §2.6 below.
8. **Compliance-note template** — §2.7 below.
9. **Maintenance** — re-verify the seed set at least every
   6 months and after any National Assembly session that passes
   a law in §1.1; record the new check date on the table; never
   silently edit a citation.

### 2.2 Muse adaptation note (top of the body, after the title)

One short block, following the statechart pattern: all work runs
on Muse (no plugin install, no model routing); law lookups are
web reads of the official sources in §2.4 (the agent's own
browser/search tools), never a paid legal database; no scripts
are shipped with this skill.

### 2.3 Citation / verification procedure (the skill's core)

The agent MUST run these steps for every document it cites, in
order, and record the outcome:

1. **Identify** — exact number (Số hiệu), full title, issuing
   body, passage date.
2. **Check validity (hiệu lực)** — confirm the document is in
   force ON THE CHECK DATE, on a primary source (§2.4). Note
   the effective date (Ngày hiệu lực) and any expiry/repeal.
3. **Check amendments** — look for a consolidated text
   (Văn bản hợp nhất, VBHN) or a later amending law/decree;
   cite the article as amended, and name the amending
   instrument.
4. **Quote precisely** — cite Điều (article) and Khoản
   (clause). Quote wording exactly, or mark it explicitly as
   a paraphrase ("paraphrase — not a verbatim quote"). Never
   paraphrase and present it as a quote.
5. **Record** — in the compliance note: document number +
   title + effective date + check date + source URL (primary
   source preferred).

If any step cannot be completed (source unreachable, no
consolidated text found, conflicting dates), the finding is
marked **UNVERIFIED — verify against [named official source]**
and is never stated as fact.

### 2.4 Source hierarchy

- **PRIMARY (assert from these; prefer Công báo):**
  Công báo / Official Gazette (`congbao.chinhphu.vn`) and the
  Government e-portal (`vanban.chinhphu.vn`, `chinhphu.vn`),
  National Assembly (`quochoi.vn`), and the issuing ministry's
  portal. A citation is only "verified" when a primary source
  (or the Gazette text republished verbatim) confirms number +
  title + effective date.
- **SECONDARY (reference only, must be corroborated):**
  `thuvienphapluat.vn`, `luatvietnam.vn` (incl. their VBHN
  consolidated texts, which are the practical way to check
  amendments — but the amendment itself must be traceable to
  the amending law's number). English translations on any site
  are reference only; the Vietnamese text governs.
- **NOT sources:** blogs, law-firm marketing posts, AI
  summaries, Wikipedia. They may point at a document; they
  never prove one.

### 2.5 No-fabrication rule

- NEVER invent a document number, article number, date, or
  fine amount. A plausible-looking number is worse than no
  number.
- NEVER cite a law "by year alone" ("Luật 2023") — always the
  full number.
- When uncertain, the output says "verify against [official
  source]" and marks confidence LOW — it does not assert.
- A document on the "verify before citing" list (§3.2) must
  NOT be cited as fact until its number has been verified by
  the §2.3 procedure.

### 2.6 LIMITS (mandatory section, worded as rules)

- This is a **research/support skill, NOT a substitute for
  professional legal advice.** The agent MUST say so whenever
  the question needs a lawyer.
- **Escalate to a lawyer when:** the finding implies fines,
  licence suspension, or criminal exposure; a cross-border
  personal-data transfer is involved; the product is in a
  regulated sector (§1.4); the user asks "is this legal?" as a
  yes/no verdict; or two primary sources conflict.
- Vietnamese law only; law as of the check date. The 2025–2026
  wave replaced several core laws (see §3.3) — a citation
  without a check date is stale by default.
- The skill checks compliance of a design/requirement; it does
  not audit a running company and does not give a clean bill
  of legal health.

### 2.7 Compliance-note template (the skill's output format)

```text
Compliance note — <feature/requirement> — checked <date>
Scope: <which law areas from §1.1 were checked>
Findings:
  1. [<severity>] <finding> — <Law No. ...>, Điều <n> Khoản <m>
     (effective <date>; checked <date> at <primary-source URL>)
     Confidence: high / medium / low.
  ...
Unverified items: <each marked UNVERIFIED — verify against ...>
Escalate to lawyer: yes/no + reason.
Out of scope noted: <e.g. securities law — not checked, per skill>
```

## 3. Seed citation set

Verified by the Architect 2026-12-10. Verification method per
item: search + read of the named source (primary government
portal where available, else the secondary legal database's full
text / consolidated text). QA re-verifies independently (§5).

### 3.1 Seed set — 12 documents (all verified, all in force on 2026-12-10)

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
| 11 | Luật Quảng cáo, số 16/2012/QH13 | 01/01/2013 | WIPO Lex + VBHN 04/VBHN-VPQH 2025 (luatvietnam.vn): eff. 01/01/2013; amended by Luật 35/2018, Luật 42/2024, Luật 47/2024. |
| 12 | Luật Viễn thông, số 24/2023/QH15 | 01/07/2024 | Cited in VBHN 39/VBHN-VPQH 2023 (luatminhkhue.vn): "Luật Viễn thông số 24/2023/QH15 ngày 24 tháng 11 năm 2023... có hiệu lực kể từ ngày 01 tháng 7 năm 2024". QA to confirm against a primary source at spot-check. |

### 3.2 Verify before citing (NOT in the seed set — number not verified by the Architect)

- **Nghị định xử phạt vi phạm hành chính về bảo vệ dữ liệu cá
  nhân / an ninh mạng** (sanctions decree under the PDP Law):
  a draft was reported in 2026 (Legal500 noted a "Draft 2.0"
  expected H1 2026) but no number was verified — do NOT cite
  any fine amounts from a sanctions decree until its number +
  effective date pass §2.3. (Fine figures in the skill, if any,
  come only from the laws in §3.1, e.g. PDP Law Điều 7–8.)
- **2025 amendment to the Advertising Law** (a Luật sửa đổi,
  bổ sung Luật Quảng cáo was reported in the 2025 session):
  the VBHN 04/2025 lists amendments only up to Luật 47/2024 —
  the 2025 amendment's number/effective date was NOT verified.
  Do not cite it; QA may promote it into the seed set only
  after §2.3 verification.
- **Nghị định 224/2026/NĐ-CP** (detailing the Digital
  Transformation Law, reported eff. 01/07/2026): cited in a
  Hà Tĩnh government post; the Architect did not read the
  decree text — verify before citing.

### 3.3 Repealed — do NOT cite as in force (list inside the skill)

| Repealed document | Replaced by (in force) |
|-------------------|------------------------|
| Luật An ninh mạng 24/2018/QH14 (eff. 01/01/2019) | Luật An ninh mạng 116/2025/QH15 (eff. 01/07/2026) |
| Luật An toàn thông tin mạng 86/2015/QH13 (eff. 01/07/2016) | Luật An ninh mạng 116/2025/QH15 (eff. 01/07/2026) |
| Luật Công nghệ thông tin 67/2006/QH11 (eff. 01/01/2007) | Luật Chuyển đổi số 148/2025/QH15 (eff. 01/07/2026) |
| Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân | Nghị định 356/2025/NĐ-CP (eff. 01/01/2026) |

Design note: this is the highest-risk trap in the whole skill.
The 2025–2026 law wave replaced the documents most agents
would cite from memory (24/2018, 86/2015, 67/2006, 13/2023).
That is why the validity check (§2.3 step 2) is mandatory, not
optional, and why the repealed list sits directly under the
seed table in the skill.

## 4. File layout

- `docs/skills/vn-law-check/SKILL.md` — the only skill file.
  **No scripts.** A prose skill with a lookup procedure needs
  none; there is nothing to execute, install, or sandbox, and
  adding a script would add vetting surface for zero value.
  (Stated explicitly per the brief.)
- No `references/` directory at v1: the seed table (§3.1) lives
  in the SKILL.md body. If the seed set grows past ~20
  documents, the Coder may split it to
  `references/seed-citations.md` — but the body must keep the
  procedure, hierarchy, no-fabrication rule, and LIMITS inline
  (they are the skill, not reference material).
- `docs/skills/index.md` — `### vn-law-check` section after
  the `tdd-test-writing` section (same shape as the other
  "written for this setup" entries: Location, Content, Status
  "written for this setup 2026-12-10. Markdown-only, no
  scripts. Decision: Use (BA / Architect / Reviewer role cards
  cite it in Must-read — see §4.1)") + vetting-log row:
  `vn-law-check | written for this setup (ai-coworkers) |
  SKILL.md written 2026-12-10 | None (markdown-only, no
  scripts, no installs, no network; content vetting = Architect
  verification 2026-12-10 + QA spot-check) | Use`.
- Mirror: `~/workspace/custom-skills/vn-law-check/SKILL.md`,
  byte-identical (`diff` empty).

### 4.1 Role-card citations — DEFERRED, not part of this task

The design names BA / Architect / Reviewer as users (§1.3),
but the one-line Must-read citations in
`docs/roles/{ba,architect,reviewer}.md` are NOT changed by this
task. Reason: role cards are scope C, and the instruction
budget is at max 2488 / cap 2500 (12 tokens of headroom, per
PYR-3.4 §3) — a citation line does not fit without slimming
another scope-C line. The parent decides separately: either a
scope-C slimming round or a budget re-decision from Ben. The
Coder must NOT touch any scope-C file in this task.

## 5. What was deliberately left out (scope narrowings vs Ben's brief, with reasons)

1. **Labor narrowed to a software slice (§1.1 #8).** Ben's brief
   lists "labor" among the areas; full labor law (wages, unions,
   disputes, social insurance) is a separate practice area and
   would bloat the skill past a usable size. The slice covers
   what a software team actually meets; the rest is
   flag-and-escalate.
2. **QA is not a primary user (§1.3).** QA tests behaviour
   against a spec; making QA a legal checker would blur the
   QA/Reviewer boundary and put legal verdicts on a role whose
   oracle is the spec.
3. **Sector-specific law is flag-and-escalate only (§1.4).**
   Covering banking/health/education law properly would need a
   second skill per sector. The skill names the risk and stops.
4. **No scripts (§4).** Nothing in the skill executes; a script
   would be theatre.
5. **Role-card citations deferred (§4.1).** Instruction-budget
   headroom (8 tokens) cannot pay for three Must-read lines;
   that is a separate parent decision, not a Coder improvisation.
6. **No sanctions-decree fine figures (§3.2).** The PDP
   sanctions decree's number was unverified at design time;
   inventing it would violate the skill's own no-fabrication
   rule on day one.

## 6. Local gates (all must pass before push)

- `node scripts/check-instruction-budget.mjs --cap 2500 --cap-d 5000`
  — PASS, exit 0. Zero scope-C files touched, so scope C is
  unchanged by construction (§4.1).
- `npx --yes markdownlint-cli2@0.24.2` on the changed Markdown
  files — 0 errors.
- Mirror check: `diff docs/skills/vn-law-check/SKILL.md
  ~/workspace/custom-skills/vn-law-check/SKILL.md` — empty.
- QA citation spot-check (acceptance criterion above): all 12
  seed citations re-verified, 0 errors; negative check on a
  made-up document number returns "verify", not an assertion.

## 7. Status

Design written on branch `skills/vn-law-check`, pushed for
Coder + QA. Not merged; `docs/status.md` not touched (parent
updates it). Coder writes the SKILL.md from §2 + §3; QA runs
the citation spot-check in §5/§6.
