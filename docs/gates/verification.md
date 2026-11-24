# Gate — Verification artefact

Reviewer/QA không được kết luận "ok" chỉ vì đã đọc code. Phải chạy và chứng minh.

## Artefact bắt buộc

Mỗi task, trước khi Reviewer duyệt, phải có ít nhất một artefact chạy được:

| Artefact | Dùng khi nào |
|----------|--------------|
| Test log | Mọi task có code/test |
| Screenshot / video chạy app thật | Mọi task có UI / flow người dùng |
| Response API | Mọi task có API |
| State-chart diagram | Task có flow nhiều trạng thái (xem dưới) |

Không có artefact = không pass. QA ghi "Not verified" và Reviewer không duyệt.

## Runtime verification — chạy app thật như user

Học từ Tan (SpaceXSI, talk thứ hai): agent được cấp app đang chạy + Chrome DevTools Protocol (CDP), kèm một feature map và một CLI/driver tái dùng để thực thi một feature.

Quy trình:

1. **Feature map** — bản đồ tính năng hướng user (site map của các feature, từ vựng chung giữa người yêu cầu và agent). Template: [docs/feature-map.md](../feature-map.md). Feature map sống trong repo project, cập nhật khi thêm/sửa feature.
2. **Driver/CLI tái dùng** — một lệnh duy nhất để chạy một feature (mở app, đi qua flow, chụp trạng thái). Agent không tự bịa cách chạy mỗi lần.
3. **Chạy và ghi lại** — agent điều khiển app qua CDP, đi qua flow, chụp screenshot/video, ghi state tại từng bước.
4. **Đối chiếu state chart** — nếu feature có state chart (states, transitions, guards), artefact phải cho thấy app đi đúng transitions đó, không chỉ "màn hình hiện ra".

Artefact là bằng chứng, không phải lời khẳng định. Screenshot/video/state-chart diagram là artefact; câu "đã test rồi, ok" không phải artefact. Test log một mình cũng chưa đủ cho task có UI — cần thêm screenshot/video.

## State chart và property-based test

- Với feature nhiều trạng thái, QA/Architect vẽ state chart trước khi code (states, transitions, guards).
- State chart dùng để sinh property-based test (kiểu Bombadil-style: test tính chất trên UI, không chỉ test một path cố định).
- Ghi chú skill: xem pstack state-chart skill trong [docs/skills/index.md](../skills/index.md) — chưa vet chi tiết, chưa bắt buộc.

## Formal verification — THỬ NGHIỆM, không bắt buộc Phase 1

- TLA+ cho flow đa thiết bị / đa actor.
- Lean cho chứng minh thuật toán.
- Bombadil-style property-based UI test cho UI phức tạp.
- Trạng thái: thử nghiệm. Không yêu cầu trong Phase 1. Chỉ dùng khi Architect đánh giá flow đủ phức tạp và ghi rõ trong task file.

## Tỉ lệ token cho verification — báo cáo, không phải quy tắc

Tan báo cáo khoảng 70% token hàng ngày của team họ đi vào verification. Đây là số liệu tự báo cáo của họ, không phải quy tắc cho repo này. Repo này không đặt tỉ lệ token cố định cho verification. Đo chi phí thật trong [docs/cost-log.md](../cost-log.md) rồi mới quyết.

## Quy tắc

- Artefact lưu kèm QA report (`docs/qa/<task-id>.md`), có link/đường dẫn rõ, không chỉ mô tả bằng lời.
- Artefact phải tái hiện được: ghi rõ lệnh chạy, môi trường, version.
- Reviewer kiểm tra artefact, không chỉ tin QA report.
