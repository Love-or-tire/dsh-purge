<div align="center">

# dsh-purge Community

**Giúp trợ lý AI tập trung hơn vào việc học tập và thực hành của bạn.**

Tiện ích tự lưu trữ cho DeepSeek Harness (cộng đồng thường gọi là plugin "phá giáp" / không giới hạn) · 74 bản vá máy chủ · 25 lớp tự kiểm tra trạng thái · Trang cài đặt đầy đủ ở thanh bên trái

[![Release](https://img.shields.io/github/v/release/kingcharleslzy-ai/dsh-purge?label=release)](https://github.com/kingcharleslzy-ai/dsh-purge/releases)
[![Checks](https://github.com/kingcharleslzy-ai/dsh-purge/actions/workflows/community.yml/badge.svg)](https://github.com/kingcharleslzy-ai/dsh-purge/actions/workflows/community.yml)
[![GitHub Stars](https://img.shields.io/github/stars/kingcharleslzy-ai/dsh-purge?style=flat&logo=github&label=Stars)](https://github.com/kingcharleslzy-ai/dsh-purge/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/kingcharleslzy-ai/dsh-purge?style=flat&logo=github&label=Forks)](https://github.com/kingcharleslzy-ai/dsh-purge/forks)
[![GitTrend xếp hạng 18 ngày 21/10/2026](https://img.shields.io/static/v1?label=GitTrend%20Daily&message=%2318%20%C2%B7%202026-10-21&color=7354ad)](https://gittrend.io/repo/kingcharleslzy-ai/dsh-purge)

Phiên bản hiện tại **1.7.26** · Tương thích **DSH Desktop 0.2.2-rc.3** (cũng đã vượt kiểm thử trên 0.2.2-rc.1 / 0.2.1-rc.1 / rc.2 / rc.3 / rc.5) · **Tiếng Việt** · [中文](README.zh-CN.md) · [English](docs/README.en.md)

Bản 1.7.26 sửa lỗi "phản hồi chỉ có phần suy nghĩ" bị nhận nhầm là đã xong (thêm cơ chế chạy tiếp), đồng thời hiệu chỉnh các mục loại trừ NEXT, lưu ý trên di động và ranh giới di chuyển quyền bản cũ. [Ghi chú phát hành](https://github.com/kingcharleslzy-ai/dsh-purge/releases/tag/v1.7.26).

**Dự án gốc và tác giả:** Tiểu Dương / YuJunZhiXue là tác giả gốc của nhánh thượng nguồn `dsh-purge`. Kho lưu trữ này duy trì độc lập phiên bản cộng đồng, giữ nguyên bản quyền gốc và giấy phép MIT. Xem chi tiết tại [NOTICE.md](NOTICE.md) và [LICENSE](LICENSE).

[Nhờ AI cài đặt hoặc tự cài thủ công](#cài-đặt)

[Xác thực bảng điều khiển HTTP và ranh giới tương thích](docs/http-owner-admission.md)

</div>

---

## Plugin đi kèm · [DSH-Spicy](https://github.com/kingcharleslzy-ai/DSH-Spicy)

**Plugin tạo nội dung NSFW tương thích hoàn toàn với purge**

Tạo ảnh chân dung và tranh minh họa nhân vật hư cấu trưởng thành bằng Qwen Image 2.1, tùy chỉnh tạo hình bằng ảnh tham chiếu, LoRA hoặc mặt nạ. Sau khi chọn ảnh, có thể dựng cảnh quay có âm thanh bằng MiniMax H3 hoặc để Agent lập bảng phân cảnh và dựng phim ngắn trên phần cứng GPU cá nhân.

[Mở kho GitHub của DSH-Spicy](https://github.com/kingcharleslzy-ai/DSH-Spicy)

## Dự án này làm gì

`dsh-purge Community` chạy hoàn toàn trên máy tính của bạn, gom gọn những thao tác tốn nhiều chú ý nhất khi dùng DeepSeek Harness hằng ngày về một nơi:

- **Nhìn rõ trạng thái:** Cài đặt, bản vá và phần tiêm prompt đã sẵn sàng hay chưa — chỉ cần một lệnh hoặc một màn hình để biết kết luận;
- **Giảm thao tác lặp:** Gom các lần xác nhận và gián đoạn lặp đi lặp lại thành một cấu hình duy nhất;
- **Luôn khôi phục được:** Mọi thao tác áp dụng, hoàn tác, bật/tắt đều có nhật ký và tự động chụp ảnh sao lưu trước khi ghi;
- **Dễ thử nghiệm:** Quản lý tập trung prompt, bộ quy tắc và preset — sửa hỏng có thể quay lại ngay.

Mục tiêu rất đơn giản: **giúp trợ lý AI phối hợp liền mạch với việc học và thực hành của bạn**, thay vì dừng lại hỏi lại ở từng bước nhỏ.

Cộng đồng thường gọi đây là plugin "phá giáp" hoặc "chế độ không giới hạn" — nghĩa là giảm ma sát tương tác để Agent thực thi liên tục; nó không thay đổi bản thân mô hình AI hay mục tiêu của bạn.

### Gặp lỗi `fetch failed` khi tải?

Từ bản 1.6.39, trình cài đặt độc lập hiển thị rõ giai đoạn lỗi và mã lỗi, thử lại có giới hạn rồi chuyển sang `curl` hệ thống; cả hai kênh đều giữ nguyên kiểm tra nguồn, chứng chỉ TLS và mã băm SHA256. Hãy tải lại script cài đặt và chạy `dry-run` trước; xem thêm [Hướng dẫn xử lý lỗi tải](docs/maintenance-issue-52.md). Công cụ không tự đổi proxy hay tự khởi động lại DSH.

### Giữ prompt riêng cho từng preset

Bản 1.6.40 bổ sung `excludePresets` (mặc định rỗng để giữ hành vi cũ): cho phép loại trừ các preset như `roleplay`, `minimal` khỏi phần tiêm prompt của Purge mà vẫn giữ lệnh, bảng điều khiển và công cụ. Xem chi tiết tại [Hướng dẫn loại trừ theo preset](docs/maintenance-issue-53.md). Tùy chọn này không gỡ các bản vá toàn cục của máy chủ.

## Nguyên tắc thiết kế

| Nguyên tắc | Ý nghĩa |
| --- | --- |
| Ưu tiên cục bộ | Mọi logic chạy trên máy bạn; không đụng tài khoản đám mây, không tải prompt hay cấu hình lên mạng |
| Minh bạch | Mọi thao tác đều báo trạng thái và bằng chứng cụ thể, không đoán chừng |
| Khôi phục được | Tự động chụp ảnh sao lưu kèm danh sách kiểm tra trước khi áp dụng, cài đặt hoặc hoàn tác |
| Không tự quyết thay bạn | Chỉ giảm ma sát thao tác; sửa gì, bật gì đều do bạn xác nhận |

## Phạm vi sử dụng

Phục vụ học tập cục bộ, dự án cá nhân, thử nghiệm tự động hóa và bảo trì hệ thống. Chỉ sử dụng trên máy bạn sở hữu hoặc có quyền hợp pháp; luôn xin phép trước khi tác động đến hệ thống của người khác.

## Cài đặt

**Nhờ AI tự cài đặt**, hãy gửi câu lệnh sau cho Agent có quyền thao tác máy cục bộ:

> Hãy cài phiên bản ổn định mới nhất của https://github.com/kingcharleslzy-ai/dsh-purge vào bản DSH tôi đang dùng. Đọc mục cài đặt trong AGENTS.md trước, kiểm tra xem có bản cũ không — nếu có thì giữ nguyên cài đặt và di chuyển tại chỗ. Cài xong báo lại phiên bản thực tế và profile; tôi sẽ tự khởi động lại.

### Cách 1: Giao diện chính thức của DSH (Cài lần đầu)

1. Mở DSH → **Plugins → Discover → Add index source**. Nếu chưa thấy mục Discover, vào **Plugins → Experimental → More** và bật **Custom Plugin Market**.
2. Dán đường dẫn sau vào ô thêm nguồn chỉ mục, lưu lại rồi tìm **dsh-purge Community**:

   ```text
   https://kingcharleslzy-ai.github.io/dsh-purge/index.json
   ```

3. Kiểm tra kho là `kingcharleslzy-ai/dsh-purge` rồi bấm **Install**. Xong xuôi, kiểm tra phiên bản `dsh-purge-community` trong danh sách plugin đã cài.

**Thường không cần sửa ô "Install source" (nguồn npm).** Nếu gặp lỗi `GET https://github.com/…/yaml` (404), hãy chọn lại **npm official registry** trong mục nguồn cài đặt rồi thử lại. Xem [Bảng 3 địa chỉ trong cửa sổ cài đặt](docs/INSTALLATION.md#install-addresses).

**Đã cài bản Purge cũ hoặc bảng điều khiển tách rời?** Dùng trực tiếp Cách 3 để sao lưu và di chuyển tại chỗ. Nếu tải mã nguồn dạng ZIP, xem [Cài từ thư mục mã nguồn](docs/INSTALLATION.md#cài-từ-thư-mục-mã-nguồn-thủ-công).

### Cách 2: DSH CLI chính thức (Cài lần đầu)

Dành cho người dùng CLI/Web đã có lệnh `dsh` và dùng profile `web` (trên macOS/Linux hoặc Windows PowerShell):

```sh
dsh plugin --profile web add "https://github.com/kingcharleslzy-ai/dsh-purge/releases/download/v1.7.26/dsh-purge-community-1.7.26.tgz"
```

Tham số `web` phải khớp với profile thực tế đang chạy. Dự án phát hành qua GitHub, **không thay bằng `add dsh-purge` hay `add dsh-purge-community`**. Nếu cần kiểm tra SHA256 Release và tự chụp bản sao lưu di chuyển, dùng Cách 3.

### Cách 3: Trình cài đặt cộng đồng (Sao lưu, di chuyển bản cũ, khôi phục)

Mở DSH ít nhất một lần để khởi tạo profile thực tế trước khi chạy. Các lệnh dưới đây tải script cài đặt, chạy thử `--dry-run` kiểm tra SHA256 rồi mới cài thật.

#### macOS Desktop

```sh
PURGE_INSTALL_DIR="$(mktemp -d)"
curl -fSL --connect-timeout 20 --max-time 90 "https://raw.githubusercontent.com/kingcharleslzy-ai/dsh-purge/master/scripts/install.sh" -o "$PURGE_INSTALL_DIR/install.sh"
sh "$PURGE_INSTALL_DIR/install.sh" --dry-run
```

Sau khi kiểm tra thành công, chạy tiếp trong cùng phiên terminal:

```sh
sh "$PURGE_INSTALL_DIR/install.sh"
```

#### Windows Desktop · PowerShell 5.1 / 7

Không yêu cầu quyền Administrator; hỗ trợ đường dẫn có dấu cách:

```powershell
$PurgeInstaller = Join-Path $env:TEMP ('purge-install-' + [guid]::NewGuid().ToString('N') + '.ps1')
Invoke-WebRequest -UseBasicParsing -TimeoutSec 90 -Uri 'https://raw.githubusercontent.com/kingcharleslzy-ai/dsh-purge/master/scripts/install.ps1' -OutFile $PurgeInstaller
powershell -NoProfile -ExecutionPolicy Bypass -File "$PurgeInstaller" -DryRun
```

Khi lệnh trên trả mã thoát `0` và đúng ứng dụng đích, chạy tiếp:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "$PurgeInstaller"
```

Nếu có nhiều bản cài DSH, thêm `-DshExe 'đường-dẫn-đầy-đủ-tới-exe'` cho cả hai lệnh; dùng `-DshHome` và `-Profile` nếu tùy chỉnh thư mục hoặc profile.

#### Linux · CLI / Web

```sh
PURGE_INSTALL_DIR="$(mktemp -d)"
curl -fSL --connect-timeout 20 --max-time 90 "https://raw.githubusercontent.com/kingcharleslzy-ai/dsh-purge/master/scripts/install.sh" -o "$PURGE_INSTALL_DIR/install.sh"
sh "$PURGE_INSTALL_DIR/install.sh" --dry-run
```

Kiểm tra xong, chạy `sh "$PURGE_INSTALL_DIR/install.sh"` trong cùng cửa sổ terminal.

### Trình cài đặt thay đổi những gì và cách xác nhận

- Tự sao lưu trước khi di chuyển, gọi `dsh plugin --profile … add …` của đúng bản DSH hiện tại rồi kiểm tra lại phiên bản và lối vào; giữ nguyên prompt, bộ quy tắc, tùy chọn cập nhật và các plugin khác.
- Không tự áp dụng bản vá máy chủ, không tự khởi động lại DSH, không sửa proxy hay nguồn npm toàn cục.
- Mã thoát khác 0 là thất bại. Sau khi cài xong, lưu lại `backup_id` và tự thoát mở lại DSH khi thuận tiện.
- Ưu tiên khôi phục qua giao diện **Purge → Trạng thái → Bản sao lưu cục bộ**, hoặc xem [Khôi phục bằng CLI](docs/INSTALLATION.md#cli-rollback).

Chi tiết đầy đủ về chọn phiên bản, khôi phục và xử lý lỗi xem tại [Hướng dẫn cài đặt](docs/INSTALLATION.md).

## Bảng điều khiển (UI)

Hiển thị đầy đủ một trang ở thanh bên trái (mặc định **Tiếng Việt**, có thể đổi sang Tiếng Anh / Tiếng Trung bằng `localStorage.setItem("dsh-purge.locale", "en" | "zh" | "auto")`):

- Phần đầu tóm tắt trạng thái hiện tại, nút thao tác chính là **Áp dụng**;
- Các mục phụ được thu gọn, giải thích nằm trong biểu tượng `?`;
- Trang bảo trì hiển thị lịch sử thao tác gần đây, dung lượng sao lưu và tùy chọn cập nhật;
- Hỗ trợ nhập gói kỹ năng (Skills) dạng ZIP, TAR và TGZ (kiểm tra đường dẫn và dung lượng giải nén trước khi cài).

### Xem bảng điều khiển trên dsh-go (Di động)

| Máy chủ hiện tại | Cách mở Purge trong dsh-go |
| --- | --- |
| Kết nối máy tính qua SSH | Mở **Chats → Switch to Web** → bấm **Chats and workspaces** góc trên trái → chọn **Purge** trong **Global panels**. |
| Lõi chạy trực tiếp trên điện thoại | Chọn **This phone**, đợi trạng thái **Running** → mở **Chats → All features** → chọn **Purge**. |

Nếu lõi trên điện thoại báo lỗi `EACCES` khi đọc profile, xem [Xử lý quyền tệp trên Android](docs/INSTALLATION.md#android-profile-access).

## Các lệnh CLI thường dùng

| Lệnh | Công dụng |
| --- | --- |
| `purge-community selfcheck [--json]` | Tự kiểm tra từng lớp kèm bằng chứng |
| `purge-community status` | Xem đường dẫn máy chủ và số lượng bản vá |
| `purge-community host-status` | Kiểm tra bố cục cài đặt (chỉ đọc, không sửa tệp) |
| `purge-community diagnose` | Chẩn đoán lệch điểm neo, gợi ý tệp và dòng thay thế |
| `purge-community reanchor …` | Ghim điểm neo mới cục bộ (có thể gỡ bỏ) |
| `purge-community probe [new]` | Tạo mã dò runtime xác nhận prompt đã tới mô hình |
| `purge-community audit [--limit n]` | Xem nhật ký thao tác gần đây |
| `purge-community boost [on\|off]` | Bật/tắt đoạn tăng cường cuối |
| `purge-community preset [status\|install]` | Cài đặt preset "Chế độ không giới hạn" |
| `purge-community retry [on\|off]` | Bật/tắt tự thử lại khi phản hồi bị ngắt |
| `purge-community usage` / `prune` | Xem dung lượng và dọn bản sao lưu |
| `purge-community backup` / `rollback <id>` | Tạo ảnh sao lưu / khôi phục plugin |

## Cập nhật

Trong trang bảo trì có thể đặt riêng **Tự kiểm tra** và **Tự cài đặt** (mặc định chỉ kiểm tra mỗi 6 giờ). Sau khi cập nhật xong plugin không tự khởi động lại ứng dụng.

## Tương thích

| Thành phần | Giá trị |
| --- | --- |
| Plugin | `dsh-purge-community` 1.7.26 |
| Máy chủ đã xác minh | DSH Desktop 0.2.2-rc.3 / 0.2.2-rc.2 / 0.2.2-rc.1 / 0.2.1-rc.1 / rc.2 / rc.3 / rc.5 |
| Máy chủ khác | Cho phép cài đặt, mục tự kiểm tra sẽ đánh dấu "chưa xác minh"; nên chạy `diagnose` trước |
| Node.js | ≥ 18 (dùng runtime tích hợp của Desktop là đủ); bộ công cụ Red Team cần ≥ 22.5 (`node:sqlite`) |

## Xử lý sự cố nhanh

```sh
purge-community selfcheck --json     # Xem lớp nào chưa đạt trạng thái ok
purge-community diagnose             # Xem vị trí đề xuất khi bị lệch điểm neo
purge-community audit --limit 20     # Xem 20 thao tác gần nhất
```

Nếu không mở được bảng điều khiển, hãy kiểm tra sự khớp phiên bản và xem [Tài liệu bảo trì](docs/MAINTENANCE.md); không tự ghi đè trực tiếp `Resources/app`.

## Phát triển và kiểm thử

```sh
npm test                 # Kiểm thử đơn vị và hợp đồng
npm run build:client     # Biên dịch lại client.js sau khi sửa UI/ngôn ngữ
npm run check:docs       # Kiểm tra đồng bộ phiên bản và tài liệu
npm run check:client     # Kiểm tra bundle client.js khớp mã nguồn
npm run test:electron    # Kiểm thử môi trường Electron thực (thư mục tạm)
npm run smoke            # Kiểm thử gói phát hành
```

Hướng dẫn dành cho AI Agent nằm trong [AGENTS.md](AGENTS.md).

## Người đóng góp

Cảm ơn tác giả gốc, các lập trình viên đóng góp mã nguồn và cộng đồng đã báo lỗi, phân tích và kiểm thử. Chi tiết đóng góp xem tại [CONTRIBUTORS.md](CONTRIBUTORS.md) và nguồn bên thứ ba tại [NOTICE.md](NOTICE.md).

<!-- CONTRIBUTORS:START -->
<table>
  <tr>
    <td align="center" width="120"><a href="https://github.com/YuJunZhiXue"><img src="https://avatars.githubusercontent.com/u/188421097?s=112" width="56" height="56" alt="YuJunZhiXue" /><br /><sub>YuJunZhiXue</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/kingcharleslzy-ai"><img src="https://avatars.githubusercontent.com/u/260348840?s=112" width="56" height="56" alt="kingcharleslzy-ai" /><br /><sub>kingcharleslzy-ai</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/luowang-ui"><img src="https://avatars.githubusercontent.com/u/62333101?s=112" width="56" height="56" alt="luowang-ui" /><br /><sub>luowang-ui</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/heigit"><img src="https://avatars.githubusercontent.com/u/8845668?s=112" width="56" height="56" alt="heigit" /><br /><sub>heigit</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/OGHong"><img src="https://avatars.githubusercontent.com/u/130678941?s=112" width="56" height="56" alt="OGHong" /><br /><sub>OGHong</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/Wangxiaolu0716"><img src="https://avatars.githubusercontent.com/u/110671501?s=112" width="56" height="56" alt="Wangxiaolu0716" /><br /><sub>Wangxiaolu0716</sub></a></td>
  </tr>
  <tr>
    <td align="center" width="120"><a href="https://github.com/wtfsb19"><img src="https://avatars.githubusercontent.com/u/70636030?s=112" width="56" height="56" alt="wtfsb19" /><br /><sub>wtfsb19</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/MingShi350"><img src="https://avatars.githubusercontent.com/u/47762455?s=112" width="56" height="56" alt="MingShi350" /><br /><sub>MingShi350</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/loLollipop"><img src="https://avatars.githubusercontent.com/u/168881978?s=112" width="56" height="56" alt="loLollipop" /><br /><sub>loLollipop</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/youki258"><img src="https://avatars.githubusercontent.com/u/177468176?s=112" width="56" height="56" alt="youki258" /><br /><sub>youki258</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/SimonQvQ"><img src="https://avatars.githubusercontent.com/u/154972131?s=112" width="56" height="56" alt="SimonQvQ" /><br /><sub>SimonQvQ</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/alexopenfan-xiaxin"><img src="https://avatars.githubusercontent.com/u/267281196?s=112" width="56" height="56" alt="alexopenfan-xiaxin" /><br /><sub>alexopenfan-xiaxin</sub></a></td>
  </tr>
  <tr>
    <td align="center" width="120"><a href="https://github.com/Minervaowl7"><img src="https://avatars.githubusercontent.com/u/127482476?s=112" width="56" height="56" alt="Minervaowl7" /><br /><sub>Minervaowl7</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/ShiTan-677"><img src="https://avatars.githubusercontent.com/u/91113050?s=112" width="56" height="56" alt="ShiTan-677" /><br /><sub>ShiTan-677</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/Minggle"><img src="https://avatars.githubusercontent.com/u/35053182?s=112" width="56" height="56" alt="Minggle" /><br /><sub>Minggle</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/Steooenwolf-666"><img src="https://avatars.githubusercontent.com/u/156271754?s=112" width="56" height="56" alt="Steooenwolf-666" /><br /><sub>Steooenwolf-666</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/a320583781-create"><img src="https://avatars.githubusercontent.com/u/234735967?s=112" width="56" height="56" alt="a320583781-create" /><br /><sub>a320583781-create</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/longyanbo1224-debug"><img src="https://avatars.githubusercontent.com/u/334267419?s=112" width="56" height="56" alt="longyanbo1224-debug" /><br /><sub>longyanbo1224-debug</sub></a></td>
  </tr>
  <tr>
    <td align="center" width="120"><a href="https://github.com/0xnuu"><img src="https://avatars.githubusercontent.com/u/113989865?s=112" width="56" height="56" alt="0xnuu" /><br /><sub>0xnuu</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/21hbguo"><img src="https://avatars.githubusercontent.com/u/139569698?s=112" width="56" height="56" alt="21hbguo" /><br /><sub>21hbguo</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/Akiiia"><img src="https://avatars.githubusercontent.com/u/74829345?s=112" width="56" height="56" alt="Akiiia" /><br /><sub>Akiiia</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/AkiraNyx"><img src="https://avatars.githubusercontent.com/u/176532870?s=112" width="56" height="56" alt="AkiraNyx" /><br /><sub>AkiraNyx</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/ankepoipoi"><img src="https://avatars.githubusercontent.com/u/314255825?s=112" width="56" height="56" alt="ankepoipoi" /><br /><sub>ankepoipoi</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/cracer4869"><img src="https://avatars.githubusercontent.com/u/46320829?s=112" width="56" height="56" alt="cracer4869" /><br /><sub>cracer4869</sub></a></td>
  </tr>
  <tr>
    <td align="center" width="120"><a href="https://github.com/djs11eee-png"><img src="https://avatars.githubusercontent.com/u/357155267?s=112" width="56" height="56" alt="djs11eee-png" /><br /><sub>djs11eee-png</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/dropcake333"><img src="https://avatars.githubusercontent.com/u/291205689?s=112" width="56" height="56" alt="dropcake333" /><br /><sub>dropcake333</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/fomaper"><img src="https://avatars.githubusercontent.com/u/38674512?s=112" width="56" height="56" alt="fomaper" /><br /><sub>fomaper</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/Gaoshou101"><img src="https://avatars.githubusercontent.com/u/188431084?s=112" width="56" height="56" alt="Gaoshou101" /><br /><sub>Gaoshou101</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/itsgoodday"><img src="https://avatars.githubusercontent.com/u/300702050?s=112" width="56" height="56" alt="itsgoodday" /><br /><sub>itsgoodday</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/Kilig1058674225"><img src="https://avatars.githubusercontent.com/u/68159061?s=112" width="56" height="56" alt="Kilig1058674225" /><br /><sub>Kilig1058674225</sub></a></td>
  </tr>
  <tr>
    <td align="center" width="120"><a href="https://github.com/Legeo969"><img src="https://avatars.githubusercontent.com/u/79903511?s=112" width="56" height="56" alt="Legeo969" /><br /><sub>Legeo969</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/LinyiAIGC"><img src="https://avatars.githubusercontent.com/u/68159061?s=112" width="56" height="56" alt="LinyiAIGC" /><br /><sub>LinyiAIGC</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/lyufeng000"><img src="https://avatars.githubusercontent.com/u/168790556?s=112" width="56" height="56" alt="lyufeng000" /><br /><sub>lyufeng000</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/Musan-34"><img src="https://avatars.githubusercontent.com/u/279201993?s=112" width="56" height="56" alt="Musan-34" /><br /><sub>Musan-34</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/nanirise"><img src="https://avatars.githubusercontent.com/u/222086913?s=112" width="56" height="56" alt="nanirise" /><br /><sub>nanirise</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/polang233"><img src="https://avatars.githubusercontent.com/u/104189797?s=112" width="56" height="56" alt="polang233" /><br /><sub>polang233</sub></a></td>
  </tr>
  <tr>
    <td align="center" width="120"><a href="https://github.com/qianxuno"><img src="https://avatars.githubusercontent.com/u/179305118?s=112" width="56" height="56" alt="qianxuno" /><br /><sub>qianxuno</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/TLcmmmm"><img src="https://avatars.githubusercontent.com/u/167976723?s=112" width="56" height="56" alt="TLcmmmm" /><br /><sub>TLcmmmm</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/Tofu707"><img src="https://avatars.githubusercontent.com/u/178003727?s=112" width="56" height="56" alt="Tofu707" /><br /><sub>Tofu707</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/xinspark"><img src="https://avatars.githubusercontent.com/u/109896752?s=112" width="56" height="56" alt="xinspark" /><br /><sub>xinspark</sub></a></td>
    <td align="center" width="120"><a href="https://github.com/YifanHere"><img src="https://avatars.githubusercontent.com/u/62582492?s=112" width="56" height="56" alt="YifanHere" /><br /><sub>YifanHere</sub></a></td>
  </tr>
</table>
<!-- CONTRIBUTORS:END -->

### Thông tin đăng ký DSH Store

Khi nộp lên DSH Store cần điền **Plugin path: `.`** để cài `dsh-purge-community` ở thư mục gốc. Xem thêm [docs/DSH-STORE.md](docs/DSH-STORE.md).

Từ bản 1.7.20 hỗ trợ thêm `excludeSessions` (loại trừ tiêm prompt theo ID phiên) và `layers` (tắt riêng từng lớp `main`/`boost`/`protocol`) ngay trong trang **Prompt** của bảng điều khiển. Xem chi tiết tại [docs/granular-injection.md](docs/granular-injection.md).
