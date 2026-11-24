# ADR-0003 — CI trước

- Ngày: 2026-11-22
- Trạng thái: Accepted

## Context

Nhiều plan bắt đầu bằng registry role và skill, rồi mới làm CI. Nhưng CI/test/lint là phần duy nhất mọi nguồn đều đồng ý là "real block" — chặn được thật, không phải chỉ là lời hứa trong prompt.

## Decision

Thứ tự xây dựng: Step 1 CI gate → Step 2 registry 4 role → Step 3 skills cho 4 role → Step 4 đo rồi mới xét thêm role.

CI phải chặn được: build, lint, type-check, test, coverage, security scan. Chi tiết: [docs/gates/ci.md](../gates/ci.md).

## Consequences

- Tốt: mọi agent đều làm việc dưới một gate xác định; lỗi bị bắt sớm, rẻ.
- Xấu / rủi ro: Step 1 tốn công setup CI cho từng pilot stack trước khi thấy agent chạy. Chấp nhận, vì không có CI thì agent chạy cũng không đo được chất lượng.
- Cần làm: chọn pilot trước, vì CI gắn với stack/repo thật của pilot.
