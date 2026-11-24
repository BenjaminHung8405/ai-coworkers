# Feature map — template

Feature map là bản đồ tính năng hướng user: site map của các feature trong app, dùng từ vựng chung giữa người yêu cầu và agent. Agent dùng feature map để biết một feature nằm ở đâu, đi qua những màn hình/trạng thái nào, và verify bằng cách chạy app thật.

File này là template. Copy vào repo project đích (ví dụ `docs/feature-map.md` của project đó) và điền cho project thật. Không điền feature giả vào template này.

## Cách điền

- Mỗi feature: một dòng trong bảng, có ID, tên (từ vựng user dùng), entry point, các bước chính, trạng thái kết thúc.
- State chart: nếu feature có nhiều trạng thái, vẽ state chart (states, transitions, guards) trong mục riêng, hoặc link tới file state chart.
- Cập nhật feature map khi thêm/sửa/xóa feature. Feature map lỗi thời thì verification đi sai đường.

## Bảng feature

| ID | Feature (từ user) | Entry point | Các bước chính | Trạng thái kết thúc | State chart |
|----|-------------------|-------------|----------------|---------------------|-------------|
| F-001 | _ví dụ: Đăng nhập_ | _ví dụ: màn hình Login_ | _1. Nhập email/pass → 2. Submit → 3. Vào Home_ | _Đã đăng nhập / Báo lỗi_ | _link hoặc "không có"_ |
| F-002 | | | | | |

## State chart (mẫu cho một feature)

```
Feature: F-001 Đăng nhập

States: LoggedOut -> LoggingIn -> LoggedIn
                     LoggingIn -> LoginFailed -> LoggedOut

Transitions:
  LoggedOut -- submit(valid) --> LoggingIn
  LoggingIn -- success --> LoggedIn
  LoggingIn -- failure --> LoginFailed
  LoginFailed -- retry --> LoggingIn
  LoginFailed -- cancel --> LoggedOut

Guards:
  - submit chỉ hợp lệ khi email + password không rỗng
  - LoggedIn chỉ đạt được sau response success, không phải sau khi bấm nút
```

## Driver/CLI để chạy một feature

Ghi lệnh tái dùng để chạy một feature (mở app, đi qua flow, chụp trạng thái). Một lệnh duy nhất, agent không tự bịa cách chạy mỗi lần.

| Feature | Lệnh chạy | Ghi chú |
|---------|-----------|---------|
| F-001 | _ví dụ: `npm run e2e -- login`_ | _môi trường, version_ |

## Quy tắc

- Feature map dùng từ của user, không dùng tên component/code nội bộ làm tên feature.
- Feature không có trong map thì chưa được verify bằng runtime verification — ghi rõ trong QA report.
