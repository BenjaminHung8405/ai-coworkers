# Skills — index

## Sub-agent ≠ Skill ≠ Connector

- **Sub-agent là "người":** có role, brief, context riêng, output là file.
  Ví dụ: Reviewer, QA, BA, Architect.
- **Skill là SOP mà người đó đọc để làm đúng việc:** playbook, checklist, quy trình, tiêu chí.
  Ví dụ: skill TDD cho QA, skill checklist review cho Reviewer, skill security-audit cho Security/Reviewer.
  Skill không chạy một mình. Skill không phải là người.
- **Connector là quyền vào service ngoài:** ví dụ GitHub, Gmail, Cloudflare API.
  Connector cho quyền truy cập, không thay được việc Reviewer soi code hay QA viết test.
  Skill có thể hướng dẫn dùng connector đúng cách, nhưng skill không thay connector.

Mỗi sub-agent đặc thù tổng hợp các skill phù hợp với công việc đặc thù của nó.

## Nguồn skill — ưu tiên nền tảng lớn

Ưu tiên skill từ nền tảng lớn, có uy tín, vì có tác giả rõ, được review rộng, cập nhật theo sản phẩm thật:

- Cloudflare: `security-audit`, `cloudflare/skills` (13 skills).
- Các nền tảng/framework lớn khác khi có skill chính thức cho đúng việc (test framework, lint, deploy, v.v.).
- Sau đó mới tới marketplace tổng hợp: agentskill.sh / skills.sh (hơn 69.000 skill theo kết quả search 2026-11-22), pstack, v.v.

Uy tín không có nghĩa là cài mù. Skill nào cũng phải vet trước khi đưa vào repo.

## Quy tắc lấy skill về (bắt buộc)

1. Đọc `SKILL.md` gốc và các file companion, hiểu nó yêu cầu gì: tool nào, quyền nào, script nào.
2. Vet script: đọc code script đi kèm, kiểm tra nó cài package nào (có pin version không), gọi network nào, ghi file nào, chạy code nào.
3. Chỉ copy/adapt `SKILL.md` (và script đã vet) vào `~/workspace/custom-skills/` — trong Muse, đây là nơi custom skill sống.
4. **Không cài bằng Claude Code plugin (`/plugin`) hay `npx skills` trong Muse.** Hai cơ chế đó thuộc Claude Code, không phải Muse.
5. Ghi vào log vetting bên dưới: nguồn, version/commit, ngày vet, finding (nếu có), quyết định dùng/không dùng.

## Ví dụ đã vet (mẫu)

### Cloudflare `security-audit` — cho Security / Reviewer

- Repo: `cloudflare/security-audit-skill`.
- Nội dung: security guidance và vulnerability review cho codebase, API, service, CLI, library, daemon.
- Finding test (luật cốt lõi): một candidate chỉ tính là vulnerability khi nêu được actor ít tin cậy (lower-trust principal), input/action họ kiểm soát, control bị vượt, boundary bị crossed, principal/resource bị ảnh hưởng, và kết quả cụ thể quan sát được. Thiếu best practice mà không vi phạm boundary thì chỉ là hardening note.
- Mỗi candidate đưa cho một agent thứ hai phản bác (refute) lại; chỉ record `confirmed` mới có severity.
- Không chạy code của đối tượng audit nếu không có sandbox đầy đủ (OS-enforced sandbox).
- Trạng thái: repo khoảng 76.000 star, khoảng 118.000 lượt cài (tháng 11/2026), commit mới nhất `c1c8a8c` (14/09/2026). Số liệu này là báo cáo từ catalog, không phải đo độc lập.
- Cách lấy về Muse: copy/adapt `SKILL.md` + các file companion + 2 validator Node (đã vet) vào `~/workspace/custom-skills/security-audit/`, không dùng `npx skills add`.

### Cloudflare `skills` collection — 13 skills

- Repo: `cloudflare/skills`.
- Gồm các skill cho: Cloudflare platform tổng thể, Agents SDK, Durable Objects, Workers, Cloudflare One / Zero Trust, Email Service, migration, v.v.
- Dùng khi role cần làm việc với Cloudflare platform (deploy, WAF, Workers). Không dùng bộ này thay cho skill review code hay test.
- Cách lấy về: như trên — đọc, vet, copy/adapt từng skill cần, không cài cả plugin.

### pstack — state-chart skill (ghi chú)

- pstack là bộ skill mã nguồn mở của Lauren Tan (SpaceXSI), lấy cảm hứng từ gstack, dạy agent làm engineering chặt chẽ qua static analysis, lint, dependency graph checker.
- Phần liên quan trực tiếp tới repo này: **state-chart skill** — agent vẽ state chart cho một feature (states, transitions, guards) trước khi code, rồi dùng state chart đó để sinh property-based test và để verify bằng cách chạy app thật.
- Trạng thái: ghi chú tham khảo, chưa vet chi tiết từng file. Khi cần dùng, áp dụng đúng quy tắc vet ở trên: đọc `SKILL.md`, vet script, copy/adapt vào `~/workspace/custom-skills/`, không cài mù.
- Xem thêm: [docs/references/grok-bot.md](../references/grok-bot.md), [docs/gates/verification.md](../gates/verification.md).

## Cảnh báo vetting — ngay cả skill của vendor lớn cũng phải vet

Ví dụ: plugin Cloudflare (`cloudflare/skills`) khi scan bằng Waxell có 11 findings, mức cao nhất là high, phần lớn là "cài package không pin version" (unpinned packages). Đó không phải lỗi của nội dung skill, mà là rủi ro ở script/câu lệnh cài đặt đi kèm.

Bài học: uy tín của tác giả giảm rủi ro, không xóa rủi ro. Luôn vet script trước khi chạy.

## Log vetting

| Skill | Nguồn | Version / commit | Ngày vet | Finding | Quyết định |
|-------|-------|------------------|----------|---------|------------|
| security-audit | cloudflare/security-audit-skill | c1c8a8c (14/09/2026) | _chưa vet_ | _chưa vet_ | _chưa quyết_ |
| cloudflare (platform) | cloudflare/skills | _chưa ghi_ | _chưa vet_ | 11 Waxell findings (unpinned packages) — theo scan bên ngoài | _chưa quyết_ |
| pstack state-chart | pstack (Lauren Tan) | _chưa ghi_ | _chưa vet_ | _chưa vet_ | _chưa quyết_ |

Hàng nào chưa vet thì chưa được dùng. Điền đầy đủ trước khi đưa skill vào role card.
