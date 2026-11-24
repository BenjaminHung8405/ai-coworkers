# Nguyên tắc

## 1. Inverted pyramid — Poteto, 5 tầng

Đầu tư nhiều nhất vào tầng dưới, ít nhất vào tầng trên. Thứ tự 5 tầng (từ rộng nhất, deterministic nhất, tới mỏng nhất):

| Tầng | Nội dung | Tính chất |
|------|----------|-----------|
| 1 | Codebase / API design / architecture | Rộng nhất, deterministic |
| 2 | Lint / type system / compiler / tests | Deterministic, chạy được trong CI |
| 3 | Runtime + formal verification | Chạy app thật, kiểm chứng formal (thử nghiệm) |
| 4 | Prose rules / skills / AGENTS.md | Mỏng — chỉ là lời hướng dẫn |
| 5 | Human | Ở đỉnh — đắt nhất |

Quy tắc: lỗi càng bị bắt muộn càng đắt — đầu tiên là token, rồi tới human attention. Đẩy việc bắt lỗi xuống tầng càng thấp càng tốt.

Enforceable architecture (pattern học từ Dune, dịch thành pattern chung, không copy luật Electron theo nghĩa đen):

- Cấm pattern nhiều nuance trong product code bằng lint, không bằng prose. Ví dụ: `useEffect` chỉ được dùng bên trong framework APIs, không dùng trực tiếp trong product code.
- Một folder cho một feature.
- Ranh giới thư mục enforce bằng dependency-graph analyser + lint import bans (cấm import qua ranh giới).
- Thay comment trong code dùng làm guidance bằng lint rule / diagnostic hiện ngay tại điểm vi phạm — comment không enforce được, lint thì có.

## 2. Correction → rule

Quy trình bắt buộc khi một lỗi lặp lại:

1. Reviewer/QA ghi finding vào handoff, kèm file/dòng cụ thể.
2. Lần lặp thứ 2 của cùng một lỗi: không được chỉ ghi chú vào AGENTS.md.
3. Mỗi correction lặp lại có hai cách sửa — chọn một (hoặc cả hai):
   - Đổi API để lỗi đó khó diễn đạt (lỗi không viết ra được thì không cần bắt).
   - Thêm check bắt được lỗi và nói tác giả phải sửa gì (lint rule / ràng buộc kiến trúc / test / diagnostic tại điểm vi phạm).
4. Ghi vào `docs/cost-log.md` hoặc ADR tương ứng: lỗi gì, rule nào sinh ra, kiểm chứng bằng gì.

Ghi chú trong file hướng dẫn không phải là enforcement. Rule chạy được trong CI mới là enforcement.

## 3. Codebase là memory

- Chuẩn code, contract API, trạng thái, quyết định sống trong repo (code, schema, ADR, `docs/`).
- Khi agent ảo giác về API: sửa schema/lint/code nguồn, không thêm prompt dài hơn.
- Khi hai agent hiểu khác nhau về cùng một khái niệm: sửa file nguồn duy nhất định nghĩa khái niệm đó, rồi trỏ cả hai tới đó.
- Chat memory (ngắn hạn) không phải nguồn tin cậy. File mới là nguồn tin cậy.

## 4. Verification artefact thay vì đọc diff

- Reviewer/QA không được kết luận "ok" chỉ vì đã đọc code.
- Phải chạy app thật như user và đính kèm bằng chứng chạy được: log test, screenshot/video, hoặc response API.
- Không có artefact = không pass. Xem [docs/gates/verification.md](gates/verification.md).

## 5. Product judgment là bottleneck

Khi execution rẻ và nhanh, rủi ro lớn nhất là làm nhanh thứ không nên làm.

- Trước khi code: BA + orchestrator + người dùng phải trả lời: làm cho ai, giải quyết vấn đề gì, đo thành công bằng gì, không làm gì (non-goals).
- Có log "không làm": quyết định không build thứ gì, vì sao, ngày nào.
- Không có decision memo được duyệt thì Architect không bắt đầu.

## 6. Hard gate là gì — và không phải là gì

Hard gate thật:

- CI xác định: build, lint, type-check, test, coverage, security scan — fail thì chặn.
- Reviewer không có quyền write.
- Diff verification: kiểm tra độc lập code đã merge khớp với code đã review.

Không phải hard gate:

- JSON tool whitelist (`~/.muse/agents/*.json` với `tools`): Muse không enforce whitelist này ở runtime.
- Quy tắc trong `~/AGENTS.md` bắt Muse phải đọc registry trước khi spawn: đây là convention (quy ước), không phải runtime enforcement. Nó giúp Muse làm đúng, nhưng không bảo đảm Muse luôn làm đúng.
- Hai lớp rủi ro khác nhau, không được lẫn: (a) code có tốt không — do CI/reviewer chặn; (b) đúng agent có đọc đúng role card không — do quy ước + handoff file + kiểm tra của orchestrator. Đừng nói gate (a) bảo đảm được (b).

## 7. Không làm

- Không build orchestrator riêng bằng LangGraph trước. Dùng Muse native: `subagent.spawn` briefs, custom skills, memory, goals, file-based handoffs.
- Không claim Code Critic / QA Iris tồn tại — chưa xác minh được, không đưa vào roster.
- Không cho agent tự merge PR. Chưa đo được thì không có auto-merge, trừ L3 đã định nghĩa trong [docs/trust-ladder.md](trust-ladder.md).
- Không thêm role chỉ vì "cho đủ bộ". Thêm role chỉ khi số đo ở Step 4 cho thấy cần.
