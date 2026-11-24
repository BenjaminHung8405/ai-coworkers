# Workflow

Người dùng đưa ý tưởng thô. Muse (orchestrator) thảo luận, chốt quyết định, cập nhật docs, dispatch role sub-agent. Không có bước nào giao "một plan lớn" cho một agent.

## Các bước

### 0. Ý tưởng thô

- Input: ý tưởng thô từ người dùng.
- Output: ghi chú ngắn về ý tưởng, câu hỏi cần làm rõ.

### 1. Discovery / BA

- Orchestrator + BA thảo luận điểm chưa rõ / quyết định với người dùng.
- Output: `docs/srs.md` (project đích), decision memo.
- Xem role card: [docs/roles/ba.md](roles/ba.md).

### 2. Spec freeze — human approval #1

- Người dùng duyệt SRS + scope + non-goals.
- Sau freeze, không tự ý đổi scope. Đổi scope → quay lại bước 1, ghi decision memo mới.
- Đây là approval bắt buộc, không bỏ qua.

### 3. Architect

- Thiết kế kiến trúc, API contract, schema, ADR.
- Chia task bounded: mỗi task làm xong thì test được ngay.
- Output: `docs/architecture.md`, `docs/tasks/*.md`.
- Xem role card: [docs/roles/architect.md](roles/architect.md).

### 4. Plan approval — human approval #2

- Người dùng duyệt architecture + danh sách task + thứ tự làm.
- Đây là approval bắt buộc trước khi code.

### 5. Code — via OpenCode trên Mac

- Muse dispatch task cho OpenCode CLI trên Mac mini (`ssh -tt`, provider OmniRoute, model `omniroute/auto/smart`).
- Mỗi task: một branch, một PR, CI chạy.
- Coder không tự mở rộng scope, không tự đổi contract.

### 6. QA

- QA viết/chạy test (TDD), chạy app thật, đính kèm verification artefact.
- Output: test code + `docs/qa/<task-id>.md` + artefact.
- Xem role card: [docs/roles/qa.md](roles/qa.md).

### 7. Reviewer

- Reviewer độc lập, không có quyền write, kiểm tra diff + CI + artefact của QA.
- Output: review comment, kết luận approve / request changes / reject.
- Lỗi lặp lại → correction→rule loop.
- Xem role card: [docs/roles/reviewer.md](roles/reviewer.md).

### 8. Release — human approval #3

- Người dùng duyệt release: scope, artefact, log.
- Merge/deploy chỉ sau approval này (trừ L3 trust ladder đã định nghĩa riêng).

## Handoff giữa các bước

- Mỗi bước kết thúc bằng file handoff theo [templates/handoff.md](../templates/handoff.md), không bàn giao bằng chat dài.
- Handoff ghi: đã làm gì, output ở file nào, quyết định nào, việc gì chưa xong, rủi ro gì.
- Agent sau chỉ đọc handoff + status board + file output, không đọc lại toàn bộ chat.

## Budget và log

- Mỗi task có budget token/step/thời gian ghi ngay trong task file (xem [templates/task.md](../templates/task.md)).
- Chi phí thực tế ghi vào [docs/cost-log.md](cost-log.md).
- Vượt budget → dừng, báo orchestrator, không tự chạy tiếp.
