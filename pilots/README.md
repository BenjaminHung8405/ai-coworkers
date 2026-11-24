# Pilots

## Tiêu chí chọn pilot

- Nhỏ.
- Không có hardware.
- Không ảnh hưởng user thật.
- CI chạy được và đo được.

## Quy tắc pilot đầu tiên

Pilot đầu tiên là **một task bảo trì nhỏ trên một project có sẵn** (theo trust ladder, L1 → L2), **không phải feature mới**.

Lý do: trust ladder bắt đầu từ read-only, rồi branch/PR, rồi mới auto-merge. Task bảo trì nhỏ là cách an toàn nhất để đo vòng lặp 4 role trước khi giao feature mới.

## Ứng viên (chưa chốt)

| Ứng viên | Ghi chú | Trạng thái |
|----------|---------|------------|
| Project mới nhỏ từ đầu | An toàn nhất, test full vòng 4 role trên 1 feature nhỏ, không rủi ro legacy | Chưa chốt |
| techdailyvn-render | Renderer Node + Playwright đã có trên Mac, tốt để test Coder qua OpenCode + QA | Chưa chốt |
| fuel-mobile-app | Project Flutter thật, có giá trị nếu chạy được, rủi ro cao hơn | Chưa chốt |

Người dùng chưa chọn pilot. Không tự chọn thay người dùng.

## Không làm pilot

- **Aeroponics:** hardware, đang chạy production.
- **Mushroom:** hardware, đang lỗi, backend/device chưa ổn định.

## Sau pilot

Đo và ghi vào [docs/cost-log.md](../docs/cost-log.md): token, tỉ lệ pass gate, vòng review, revert. Rồi mới quyết pilot tiếp theo và có nên thêm role ở Step 4 không.
