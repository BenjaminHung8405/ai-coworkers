# ADR-0001 — Muse làm orchestrator

- Ngày: 2026-11-22
- Trạng thái: Accepted

## Context

Người dùng muốn làm việc một mình với một orchestrator duy nhất: đưa ý tưởng thô, orchestrator thảo luận quyết định, viết/cập nhật docs, dispatch role sub-agent, đi từ docs tới sản phẩm. Pain point trước đây: người dùng phải tự viết docs xuống tới task chi tiết trước khi agent làm được; giao plan quá lớn cho một agent thì output nông và để lại nợ kỹ thuật.

Lựa chọn thay thế: build orchestrator riêng bằng LangGraph trước.

## Decision

Dùng Muse.ai làm orchestrator. Không build LangGraph orchestrator riêng trước.

Muse dùng cơ chế native: `subagent.spawn` briefs, custom skills trong `~/workspace/custom-skills/`, `~/AGENTS.md`, `~/MEMORY.md`, goals/`GOAL.md`, file-based handoffs trong repo `docs/`.

## Consequences

- Tốt: không thêm hệ thống mới phải bảo trì; người dùng chỉ làm việc với một đầu mối; quyết định sống trong file.
- Xấu / rủi ro: không có runtime enforcement cho việc "đúng agent đọc đúng role card" — quy tắc đọc registry chỉ là convention (xem `docs/principles.md` mục 6). Bù bằng gate xác định (CI, reviewer không write, diff verification) và handoff file.
- Cần làm: registry role card trong `docs/roles/`, rule đọc registry trong file hướng dẫn Muse thực sự đọc, test nhỏ để kiểm chứng.
