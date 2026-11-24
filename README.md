# AI Coworkers

Repo này là **source of truth** cho việc setup đội phần mềm đa agent (AI Coworkers), điều phối bởi Muse.

Không phải `MEMORY.md`. `MEMORY.md` chỉ là trí nhớ cá nhân của trợ lý, không versioned, không review được, sub-agent không đọc nó một cách đáng tin. Mọi quyết định, role, skill, workflow, gate của đội này sống ở đây, trong file, có version, có diff.

## Mô hình

- **Orchestrator: Muse** (muse.ai). Người dùng chỉ làm việc với Muse. Muse thảo luận các điểm chưa rõ / quyết định với người dùng, viết và cập nhật tài liệu trong repo `docs/`, rồi dispatch đúng role sub-agent.
- **Coder: OpenCode CLI trên Mac mini** (qua SSH `ssh -tt`, provider OmniRoute). Muse dispatch, không tích hợp OpenCode vào OmniRoute làm execution agent.
- **Phase 1 — đúng 4 role:** BA, Architect, Reviewer, QA (tester = QA: viết test + verify).
- **Không phải Phase 1:** UX/UI, Security, DevOps, Data, Planner, Docs-Keeper, Coder riêng. Đây là specialist theo nhu cầu, chỉ xét thêm ở Step 4 khi đã đo được.

## Nguyên tắc cốt lõi

1. **CI gate trước.** Build/lint/type-check/test/coverage/security scan phải chặn được thì mới nói tới agent.
2. **Frozen spec → ADR → test-first → CI → reviewer độc lập → human approval.** Nợ kỹ thuật ngăn bằng artefact và gate, không phải bằng thêm agent.
3. **Codebase là memory.** Chuẩn, contract API, lint rule sống trong repo, không nằm trong prompt chat.
4. **Verification artefact, không chỉ đọc diff.** Reviewer/QA phải chạy app thật như user và đính kèm bằng chứng chạy được.
5. **Correction thành rule.** Lỗi lặp lại phải thành lint rule / ràng buộc kiến trúc / test, không phải ghi chú.

Chi tiết: [docs/principles.md](docs/principles.md)

## Trust ladder

| Nấc | Quyền | Ghi chú |
|-----|-------|---------|
| L1 | Read-only | Đọc repo, không viết |
| L2 | Branch/PR only | Viết branch + PR, không merge/deploy |
| L3 | Auto-merge task bảo trì nhỏ | Chỉ khi đạt tiêu chí đo được |

Chi tiết và tiêu chí lên/tụt nấc: [docs/trust-ladder.md](docs/trust-ladder.md). Ngưỡng L3 trong bản nháp là đề xuất, chưa chốt — xem file đó.

## Thứ tự xây dựng

1. Step 1: CI gate
2. Step 2: Registry 4 role
3. Step 3: Skills cho 4 role
4. Step 4: Đo (token, tỉ lệ pass gate, vòng review, revert) rồi mới xét thêm role

## Bản đồ repo

```
README.md
docs/
  principles.md            Nguyên tắc (inverted pyramid 5 tầng, correction→rule, ...)
  feature-map.md           Template feature map (bản đồ tính năng hướng user)
  workflow.md              Luồng làm việc end-to-end
  trust-ladder.md          3 nấc quyền
  roles/
    ba.md                  Role card BA
    architect.md           Role card Architect
    reviewer.md            Role card Reviewer
    qa.md                  Role card QA (= tester)
  skills/
    index.md               Sub-agent ≠ Skill ≠ Connector; nguồn skill, quy tắc vetting
  gates/
    ci.md                  CI gate
    verification.md        Verification artefact
  decisions/
    ADR-0001-muse-as-orchestrator.md
    ADR-0002-four-roles-phase-1.md
    ADR-0003-ci-first.md
    ADR-0004-file-based-handoffs.md
  status.md                Bảng trạng thái chung
  cost-log.md              Log chi phí token/vòng sửa
  memory/
    ba.md / architect.md / reviewer.md / qa.md   Memory riêng từng role
  references/
    grok-bot.md            Tham khảo video Grok Bot (YC Lightcone)
templates/
  task.md                  Template task (có budget)
  handoff.md               Template bàn giao giữa các agent
  decision-memo.md         Template memo quyết định
pilots/
  README.md                Tiêu chí và quy tắc chọn pilot
```

## Cách dùng

1. Người dùng đưa ý tưởng thô.
2. Muse (orchestrator) thảo luận điểm chưa rõ, chốt quyết định với người dùng.
3. Muse cập nhật spec/architecture/tasks trong repo `docs/` của project đích.
4. Muse dispatch role sub-agent theo role card trong `docs/roles/`, agent đọc skill trong `docs/skills/`, output là file, bàn giao bằng `templates/handoff.md`.
5. Mọi task phải có budget token/step/thời gian, ghi vào `docs/cost-log.md`.

## Tài liệu tham khảo

- [docs/references/grok-bot.md](docs/references/grok-bot.md) — video YC Lightcone "The Rise Of AI Coworkers" (Lauren Tan + Roman Ugarte, SpaceXSI).
- Plan chi tiết trước đây: artifact "Phương án tối ưu Muse Orchestrator" (bản 2026-11-22, đã sửa về 4 role + CI trước).
