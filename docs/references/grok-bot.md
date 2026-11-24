# Tham khảo — Grok Bot

Hai talk của Lauren Tan (SpaceXSI), cùng team Grok Bot. Dùng làm tham khảo cho cơ chế trong repo này, không copy nguyên xi.

## Talk 1 — "The Rise Of AI Coworkers" (YC Lightcone)

- Diễn giả: Lauren Tan + Roman Ugarte.
- Nội dung chính: work tổ chức quanh bots, không quanh chats/files; mỗi bot có identity, tools, máy tính riêng, luôn bật; một bot cho một concern, mỗi bot có context + skill riêng; trust ladder read-only → làm xong một task end-to-end → sở hữu cả outcome (bước 3 còn xa); inverted pyramid — đầu tư nhiều nhất vào architecture/API design/lint/static analysis, ít nhất vào review; mỗi correction thành lint rule hoặc thay đổi kiến trúc; codebase là memory; vòng lặp nhỏ nhất có ích là dạy agent chạy code như user thật, verification artefact là video/screenshot/proof, không chỉ đọc diff; product judgment thành bottleneck khi execution rẻ.

## Talk 2 — "All Code Is Slop (Except Mine)" (AI Engineer, 11/11/2026)

- Diễn giả: Lauren Tan. Video: https://www.youtube.com/watch?v=O_zcc6Xl12g
- Thời lượng: 17 phút.
- Nội dung chính:
  - **Poteto / inverse trust pyramid, 5 tầng theo thứ tự:** (1) codebase / API design / architecture — rộng nhất, deterministic; (2) lint / type system / compiler / tests; (3) runtime + formal verification; (4) prose rules / skills / AGENTS.md — mỏng; (5) human ở đỉnh. Quy tắc: lỗi càng bị bắt muộn càng đắt — đầu tiên là token, rồi tới human attention.
  - **Enforceable architecture (ví dụ Dune, dịch thành pattern, không phải luật Electron theo nghĩa đen):** cấm pattern nhiều nuance trong product code bằng lint, không bằng prose (ví dụ: useEffect chỉ được dùng bên trong framework APIs); một folder cho một feature; ranh giới thư mục enforce bằng dependency-graph analyser + lint import bans; thay comment trong code dùng làm guidance bằng lint rule / diagnostic hiện ngay tại điểm vi phạm.
  - **Mỗi correction lặp lại có hai cách sửa:** đổi API để lỗi đó khó diễn đạt, hoặc thêm check bắt được lỗi và nói tác giả phải sửa gì.
  - **Runtime verification:** agent được cấp app đang chạy + Chrome DevTools Protocol, feature map (site map tính năng hướng user, từ vựng chung giữa người yêu cầu và agent) + CLI/driver tái dùng để thực thi một feature; proof artefact là screenshot/video/state-chart diagram, không chỉ test log.
  - **Formal verification là THỬ NGHIỆM, không bắt buộc Phase 1:** TLA+ cho flow đa thiết bị, Lean cho chứng minh thuật toán, Bombadil-style property-based UI tests.
  - **Token split (báo cáo của Tan, không phải quy tắc của repo này):** khoảng 70% token hàng ngày đi vào verification.

## Số liệu scale — SELF-REPORTED, không độc lập

- Talk 1: Tan 4.000 PRs/tháng, team 11.000 PRs tháng 10/2026.
- Talk 2: Tan 3.000 PRs/tháng, team 11.000 PRs tháng 10/2026, khoảng 227 contributors, khoảng 0,5% revert, release ổn định gần như hàng ngày; review load tăng từ 3 PRs/ngày (2024) lên khoảng 300 PRs/ngày.
- Hai talk báo số PR/tháng của Tan khác nhau (4.000 vs 3.000) — ghi cả hai như đã báo, không tự chọn một số làm chuẩn.
- Tất cả các số trên là **tự báo cáo (self-reported)**, Tan có unlimited token ở AI lab, không có kiểm chứng độc lập.
- **Không copy agent self-merge cho solo founder.** Bài học rút ra: review phải thành verification artefact, không phải đọc diff từng dòng; khi review load tăng 100 lần thì chỉ có artefact mới scale được.

## pstack

- Bộ skill mã nguồn mở của Tan (lấy cảm hứng từ gstack), dạy agent engineering chặt qua static analysis, lint, dependency graph checker.
- State-chart skill trong pstack: vẽ state machine từ góc nhìn user cho một feature, dùng để sinh test và verify.
- Xem ghi chú trong [docs/skills/index.md](../skills/index.md).
