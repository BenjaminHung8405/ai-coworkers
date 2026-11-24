# Gate — CI

CI gate là Step 1. Không có CI chặn được thì chưa nói tới agent.

## CI phải chặn được gì

| Check | Yêu cầu tối thiểu |
|-------|-------------------|
| Build | Build pass |
| Lint | Lint pass, không warning bị bỏ qua âm thầm |
| Type-check | Type-check pass |
| Test | Test pass, coverage đạt ngưỡng đã định cho project |
| Security scan | Scan dependency + secret pass, không có finding critical chưa xử lý |

Ngưỡng coverage và danh sách scan cụ thể do Architect định cho từng project, ghi vào `docs/architecture.md` của project đó. Không có ngưỡng chung cho mọi project trong repo này.

## Quy tắc

- CI fail → không merge, không review pass, không release.
- Không bypass CI bằng tay trừ khi có quyết định ghi lại (ADR hoặc decision memo) với lý do + người duyệt + ngày hết hạn của bypass.
- Agent không được tự tắt check, tự giảm ngưỡng, tự thêm exception để cho pass.
- Lint rule mới sinh ra từ correction→rule loop phải vào CI ngay, không nằm trong ghi chú.

## Thứ tự xây dựng (đã chốt)

1. Step 1: CI gate (file này).
2. Step 2: Registry 4 role (`docs/roles/`).
3. Step 3: Skills cho 4 role (`docs/skills/`).
4. Step 4: Đo (token, tỉ lệ pass gate, vòng review, revert) rồi mới xét thêm role.

Đảo thứ tự — ví dụ làm registry/skills trước khi CI chạy được — là sai thứ tự đã chốt.
