# Trust ladder

Quyền của agent tăng theo nấc, chỉ khi đo được. Không nhảy nấc bằng lời hứa.

## 3 nấc

| Nấc | Quyền | Ràng buộc |
|-----|-------|-----------|
| L1 — Read-only | Đọc repo, đọc docs, phân tích, đề xuất | Không viết code, không tạo file, không chạy lệnh thay đổi trạng thái |
| L2 — Branch/PR only | Viết branch, tạo PR, chạy test trong sandbox | Không merge, không deploy, không sửa main trực tiếp |
| L3 — Auto-merge task bảo trì nhỏ | Auto-merge PR bảo trì nhỏ khi CI xanh + verification artefact đủ | Chỉ task bảo trì nhỏ, đã định nghĩa trước; không áp cho feature mới, không áp cho thay đổi kiến trúc |

## Tiêu chí lên nấc (phải đo được)

Lên nấc chỉ khi tất cả tiêu chí của nấc đó đạt, có số liệu trong `docs/cost-log.md` và `docs/status.md`:

- L1 → L2: hoàn thành ít nhất một task read-only có output được chấp nhận (phân tích / SRS / review), không vi phạm boundary.
- L2 → L3: xem mục dưới — ngưỡng hiện tại là đề xuất, chưa chốt.

## Ngưỡng L3 — ĐỀ XUẤT, CHƯA CHỐT (TBD)

Ngưỡng sau đây là **đề xuất từ bản nháp plan, chưa phải quyết định của người dùng**. Không được dùng làm quy tắc chính thức cho tới khi người dùng chốt:

- Đề xuất: ≥20 PR liên tiếp CI xanh, 0 revert.
- Trạng thái: TBD — chờ người dùng quyết số cụ thể.
- Cho tới khi chốt: không có auto-merge. Mọi PR đều cần human approval.

## Tụt nấc

- Có revert, hoặc merge code gây lỗi production, hoặc vi phạm boundary → tụt nấc ngay, ghi vào `docs/status.md` và `docs/cost-log.md`.
- Tụt nấc không cần chờ đủ số lỗi. Một lỗi nghiêm trọng là đủ.
- Lên lại nấc phải đo lại từ đầu, không phục hồi tự động.

## Áp dụng cho pilot

- Pilot đầu tiên chạy ở L1 → L2, không chạy L3.
- Xem [pilots/README.md](../pilots/README.md).
