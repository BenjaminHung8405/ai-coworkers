# ADR-0002 — Phase 1 giữ đúng 4 role

- Ngày: 2026-11-22
- Trạng thái: Accepted (user xác nhận 2026-11-22 12:15)

## Context

Bản plan đầu liệt kê 8 role lõi + 4 specialist = 12 role, mâu thuẫn với mục tiêu "tối giản, tránh build phức tạp" mà user đã chốt. Claude review cũng chỉ ra điểm này là lỗi build nghiêm trọng nhất của bản plan.

## Decision

Phase 1 giữ đúng 4 role: BA, Architect, Reviewer, QA.

- QA = tester: viết test + verify.
- Muse là orchestrator kiêm coder (dispatch OpenCode trên Mac).
- UX/UI, Security, DevOps, Data, Planner, Docs-Keeper, Coder riêng là specialist theo nhu cầu, hoãn tới Step 4, chỉ xét thêm khi đã đo được.

## Consequences

- Tốt: vòng lặp nhỏ, đo được, ít context rot, ít chi phí.
- Xấu / rủi ro: một số việc chuyên sâu (ví dụ audit bảo mật sâu, thiết kế UX) không có role riêng trong Phase 1 — gọi specialist theo nhu cầu, dùng skill phù hợp (ví dụ skill `security-audit` của Cloudflare cho Security/Reviewer).
- Cần làm: Step 4 đo token, tỉ lệ pass gate, vòng review, revert trước khi đề xuất thêm role nào.
