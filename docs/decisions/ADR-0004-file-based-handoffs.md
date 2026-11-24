# ADR-0004 — File-based handoffs

- Ngày: 2026-11-22
- Trạng thái: Accepted

## Context

Chat memory ngắn hạn làm mỗi lần generate cho kết quả khác nhau, thiếu nhất quán. Sub-agent trong Muse là ephemeral (tạm thời), không phải bot luôn bật có máy tính/logins riêng như Grok Bot. Không có file thì không có gì tồn tại sau khi agent xong việc.

## Decision

Mọi bàn giao giữa các agent đều qua file trong repo:

- Spec, architecture, task: trong `docs/` của project đích.
- Quyết định: ADR trong `docs/decisions/`.
- Trạng thái chung: `docs/status.md`.
- Memory riêng từng role: `docs/memory/<role>.md`.
- Handoff từng task: theo [templates/handoff.md](../../templates/handoff.md).
- Chi phí: `docs/cost-log.md`.

Codebase là memory. Chat chỉ để thảo luận và chốt quyết định với người dùng, không phải nơi lưu trạng thái.

## Consequences

- Tốt: agent sau đọc được việc agent trước làm; quyết định có version, có diff, review được; mô phỏng persistence cho agent ephemeral.
- Xấu / rủi ro: thêm overhead viết file; file lỗi thời nếu không cập nhật. Bù bằng quy tắc: task chưa xong khi chưa cập nhật status/handoff, và Reviewer kiểm tra file bàn giao.
- Cần làm: template handoff/task/decision-memo trong `templates/`; status board cập nhật mỗi task.
