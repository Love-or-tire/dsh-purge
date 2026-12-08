# Cài đặt, Nâng cấp và Xử lý sự cố

Phiên bản hiện tại **1.7.26**. Tài liệu dành cho người dùng và Agent hỗ trợ cài đặt. Các môi trường trình cài đặt được hỗ trợ: **Linux CLI/Web**, **macOS Desktop**, **Windows 11 (PowerShell 5.1 / 7)**. Việc kiểm thử trình cài đặt tách biệt với kiểm thử đầy đủ giao diện/bản vá máy chủ trên Windows.

## Trước khi cài đặt

- Xác nhận sự đồng ý của người dùng, kiểm tra phiên bản DSH thực tế và đường dẫn ứng dụng, mở DSH ít nhất một lần để hoàn tất khởi tạo profile.
- Thư mục dữ liệu mặc định là `~/.dsh`; CLI Desktop cũ dùng profile `desktop`; bản Desktop mới đi kèm `@deepseek-ai/dsh` CLI độc lập và bản CLI/Web dùng mặc định `web`. Nếu dùng thư mục hoặc profile khác, bắt buộc chỉ định tường minh.
- Không dừng tiến trình đang chạy và không tự khởi động lại DSH; người dùng sẽ tự mở lại ứng dụng sau khi tác vụ hoàn tất.
- Không yêu cầu quyền Administrator/root hay cài đặt Node/pnpm toàn cục; bản Desktop dùng trực tiếp runtime Electron và CLI đi kèm ứng dụng.

<a id="android-profile-access"></a>

### Lỗi `EACCES` trên lõi điện thoại dsh-go

Lõi chạy trên điện thoại sử dụng danh tính Android cấp cho App để đọc/ghi profile. Quyền `root` hiển thị trong terminal `proot` có thể chỉ là quyền giả lập. Nếu dùng quyền root thực của Android ghi tệp, App có thể không đọc được chính `package.json` của mình ở lần mở sau. Hãy dùng trình quản lý plugin bên trong App hoặc terminal tích hợp của App.

Khi gặp `EACCES`, kiểm tra chỉ đọc trong **terminal của chính App** (thay `web` nếu bạn dùng profile khác):

```sh
profile="${DSH_HOME:-$HOME/.dsh}/profiles/web"
ls -ldn "$profile" "$profile/package.json" "$profile/node_modules/.bin" "$profile/.plugin-manager"
if [ -r "$profile/package.json" ]; then
  echo 'Danh tính hiện tại đọc được package.json'
else
  echo 'Hãy kiểm tra lại đường dẫn, quyền duyệt thư mục và chủ sở hữu tệp ở trên'
fi
```

Tránh chạy lệnh đổi quyền đệ quy lên toàn bộ thư mục dữ liệu của App.

<a id="install-addresses"></a>

## Ba địa chỉ trong cửa sổ cài đặt DSH

| Mục đích | Trường trong DSH | Giá trị cần điền |
| --- | --- | --- |
| Tìm plugin trong mục Discover | Add index source (Thêm nguồn chỉ mục) | `https://kingcharleslzy-ai.github.io/dsh-purge/index.json` |
| Cài trực tiếp trong Add Plugin | Package name or URL | Mở [bản phát hành ổn định mới nhất](https://github.com/kingcharleslzy-ai/dsh-purge/releases/latest), sao chép link tải tệp `dsh-purge-community-<phiên-bản>.tgz` trong mục Assets |
| Tải thư viện phụ thuộc (như `yaml`) | Install source (npm registry) | Thường giữ nguyên mặc định; nguồn npm công cộng là `https://registry.npmjs.org/` |

Khi bấm **Install** từ thẻ trong chợ plugin, DSH đã tự biết tên gói nên không cần nhập lại địa chỉ TGZ.

**Nếu nhật ký báo `ERR_PNPM_FETCH_404` với đường dẫn `github.com/…/yaml`**, nghĩa là pnpm đang truy vấn gói phụ thuộc npm lên GitHub. Hãy mở **Plugins → Add Plugin**, dán link tải TGZ vào ô gói, mở rộng mục **Install source**, chọn **npm official registry** rồi thử lại.

## Cài từ thư mục mã nguồn thủ công

Sau khi tải Source code ZIP hoặc `git clone`, di chuyển vào thư mục chứa đồng thời `package.json` và `package-lock.json` của plugin, chạy hai lệnh sau trước khi chọn thư mục trong DSH:

```sh
npm ci --omit=dev --ignore-scripts
node --input-type=module -e "await import('./lib/index.js'); console.log('Tải lối vào plugin thành công')"
```

Bản nén mã nguồn không đi kèm `node_modules`. Nếu báo thiếu `yaml`, kiểm tra lại thư mục hiện hành và kết quả chạy `npm ci`.

## Nâng cấp và khôi phục Web trong workspace nguồn pnpm

Khi chạy từ workspace mã nguồn `@deepseek-ai/dsh`, kiểm tra đúng đường dẫn `bin.dsh`, `DSH_HOME` và profile đang chạy (ví dụ `node ./apps/cli/lib/bin.js plugin --profile web add ./dsh-purge-community.tgz` với tệp `.tgz` đã kiểm tra SHA256), sau đó tự khởi động lại dịch vụ Web.

## Bố cục Desktop mới và máy chủ gương cập nhật (1.6.75)

Trên Windows, cả `DSH Desktop.exe` và `DeepSeek Harness.exe` đều được nhận diện; nếu máy có nhiều bản cài, chỉ định rõ bằng `-DshExe`.

`sealed_host: true` nghĩa là đã nhận diện máy chủ nằm trong `app.asar` (chưa giải nén để ghi). Chẩn đoán không coi đây là "không tìm thấy máy chủ".

Mục **Kênh cập nhật** cho phép lưu tiền tố mirror HTTPS tùy chọn (ví dụ `https://gh-proxy.org/`). GitHub Token không bao giờ gửi qua mirror. **Mirror không phải nguồn xác thực:** việc kiểm tra mã băm SHA256 vẫn lấy trực tiếp từ GitHub chính thức; nếu không xác thực được sẽ dừng lại.

## Phân biệt cài đặt chính thức và trình cài đặt cộng đồng

- **Cách chính thức của DSH:** Giao diện cài plugin hoặc lệnh `dsh plugin --profile <tên> add <nguồn>`.
- **Trình cài đặt cộng đồng (`scripts/install.sh` / `scripts/install.ps1`):** Bổ sung tải Release kèm kiểm tra SHA256, lưu gói dài hạn, tự động chụp ảnh sao lưu, di chuyển từ bản `dsh-purge` cũ và khôi phục khi lỗi.
- Nếu máy đã cài `dsh-purge` cũ hoặc bản panel rời, hãy dùng trình cài đặt cộng đồng để di chuyển tại chỗ, không gỡ cài đặt trước.

## Lệnh cài đặt và điều kiện tiên quyết

Xem các lệnh tải và cài đặt sẵn cho macOS, Windows, Linux tại [mục Cài đặt trong README](../README.md#cài-đặt).

- `--dry-run` / `-DryRun` chỉ kiểm tra profile, định vị CLI, tải gói và đối chiếu SHA256 — **chưa cài đặt hay di chuyển thật**. Bỏ cờ này để tiến hành cài đặt chính thức.
- Sau khi cài xong, kiểm tra mã thoát bằng `0`, phiên bản trả về và `backup_id`, sau đó tự thoát và mở lại DSH.

### Linux CLI / Web

Đã kiểm thử trên CachyOS x86_64 với DSH 0.2.1-rc.2. Chạy `sh scripts/install.sh --dry-run` để kiểm tra, sau đó bỏ `--dry-run` để cài. Có thể cấu hình thêm `DSH_NODE`, `PURGE_DSH_CLI`, `DSH_HOME`, `--profile=<tên>` hoặc `DSH_APP` (nếu dùng bản Electron trên Linux).

Khi thư mục npm hệ thống chỉ đọc, trình cài đặt sẽ sao chép máy chủ sang thư mục người dùng và chuyển lối vào sang `~/.local/bin/dsh` sau khi di chuyển thành công mà không sửa quyền `/usr`.

## Cam kết và ranh giới của trình cài đặt

1. Chỉ tải từ GitHub Release ổn định của dự án, giới hạn chuyển hướng, dung lượng và thời gian chờ.
2. Đối chiếu SHA256 chặt chẽ với gói phiên bản đã tải; sai lệch sẽ dừng ngay.
3. Kiểm tra đường dẫn tệp và danh tính gói (`name`/`version`/`repository`) trước khi giải nén.
4. Chụp ảnh sao lưu trước khi di chuyển và lưu gói ở thư mục bền vững.
5. Không ghi đè prompt, bộ quy tắc hay cấu hình các plugin khác.
6. Mã thoát khác 0 là thất bại; dọn tệp tạm và giữ nguyên bản sao lưu. Không tự áp dụng bản vá và không tự khởi động lại DSH.

## Issue #7: Mirror thiếu phiên bản gói phụ thuộc

Dấu hiệu: `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION` với `@dsh-ops/bash-win32-x64@<phiên-bản>` do `version not present in registry manifest`.

Nếu nguồn hiện tại là `https://registry.npmmirror.com/` và npm chính thức có đủ metadata hợp lệ, trình cài đặt chỉ bổ sung `--config.@dsh-ops:registry=https://registry.npmjs.org/` cho duy nhất lần gọi đó mà không sửa `.npmrc`. Nếu cài từ chợ plugin bị lỗi, hãy chọn **npm official registry** trong cửa sổ cài đặt rồi thử lại.

## Cảnh báo khởi động: `Cannot find package 'dsh-purge'`

```text
dsh: warning: 1 entry did not activate
dsh-purge (dsh-purge): failed to import
Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'dsh-purge' imported from <profile>
```

Lỗi này cho biết profile hiện tại không phân giải được một mục nhập cũ (thường do chép cấu hình cũ hoặc thiếu phụ thuộc). **Không gỡ cài đặt hàng loạt theo tiền tố:**

1. Kiểm tra đúng tiến trình DSH, `DSH_HOME`, profile và các bundle đang bật.
2. Sao lưu `cordis.patch.yml`, `package.json` và lockfile của profile trước khi sửa.
3. Nếu xác nhận bundle đã cung cấp lối vào đó và profile bị chèn trùng thủ công, hợp nhất toàn bộ `config` sang mục ghi đè cấu hình cùng `id` rồi mới xóa mục `insert` trùng lặp:

```yaml
- id: dsh-purge
  config:
    autoUpdateOnStart: false
```

4. Kiểm tra lại lối vào hiệu lực rồi tự thoát mở lại DSH. Xem chi tiết tại [maintenance-issue-53.md](maintenance-issue-53.md).

## Thất bại, sao lưu và khôi phục

- Ghi lại giai đoạn lỗi, phiên bản DSH/plugin, profile và `backup_id` (ẩn thông tin nhạy cảm/token khi chia sẻ log).
- `purge-community backup` tạo bản sao lưu chủ động; `purge-community rollback <id>` khôi phục mã và lối vào plugin mà vẫn giữ cấu hình người dùng.
- Không tự ý xóa toàn bộ lockfile, xóa cache toàn cục hay tắt kiểm tra toàn vẹn (integrity).

<a id="cli-rollback"></a>

## Khôi phục bằng CLI và định vị lệnh

Khôi phục (rollback) đưa plugin về phiên bản trong ảnh sao lưu (không phải gỡ cài đặt). Ưu tiên dùng giao diện **Purge → Trạng thái → Bản sao lưu cục bộ**. Nếu không mở được giao diện, chạy CLI nằm ngay trong thư mục `node_modules` của profile (không cài `npm install -g`):

**CLI / Web (macOS, Linux):**

```sh
export DSH_HOME="${DSH_HOME:-$HOME/.dsh}"
export DSH_PROFILE="${DSH_PROFILE:-web}"
export PURGE_DSH_CLI="$(command -v dsh)"
node "$DSH_HOME/profiles/$DSH_PROFILE/node_modules/dsh-purge-community/bin/community.js" status
```

Xem danh sách `backups` trả về, rồi thay `status` ở cuối lệnh thành `rollback "<ID sao lưu>"`.

**macOS Desktop:**

```sh
export DSH_APP="${DSH_APP:-/Applications/DeepSeek Harness.app}"
export DSH_HOME="${DSH_HOME:-$HOME/.dsh}"
export DSH_PROFILE="${DSH_PROFILE:-desktop}"
ELECTRON_RUN_AS_NODE=1 "$DSH_APP/Contents/MacOS/DeepSeek Harness" "$DSH_HOME/profiles/$DSH_PROFILE/node_modules/dsh-purge-community/bin/community.js" status
```

**Windows Desktop (PowerShell):**

```powershell
$DshExe = Read-Host 'Nhập đường dẫn đầy đủ tới tệp exe của DSH (không cần dấu ngoặc kép)'
if (-not (Test-Path -LiteralPath $DshExe -PathType Leaf)) { throw 'Không tìm thấy tệp exe DSH' }
$env:DSH_HOME = if ($env:DSH_HOME) { $env:DSH_HOME } else { Join-Path $env:USERPROFILE '.dsh' }
$env:DSH_PROFILE = if ($env:DSH_PROFILE) { $env:DSH_PROFILE } else { 'desktop' }
$PurgeCli = Join-Path $env:DSH_HOME "profiles\$env:DSH_PROFILE\node_modules\dsh-purge-community\bin\community.js"
if (-not (Test-Path -LiteralPath $PurgeCli)) { throw 'Không tìm thấy CLI cộng đồng trong profile hiện tại' }
$PurgeLog = Join-Path $env:TEMP ('purge-status-' + [guid]::NewGuid().ToString('N'))
$PreviousElectronMode = $env:ELECTRON_RUN_AS_NODE
try {
    $env:ELECTRON_RUN_AS_NODE = '1'
    $p = Start-Process -FilePath $DshExe -ArgumentList @(('"' + $PurgeCli + '"'), 'status') -Wait -PassThru -NoNewWindow -RedirectStandardOutput "$PurgeLog.out" -RedirectStandardError "$PurgeLog.err"
    Get-Content -LiteralPath "$PurgeLog.out", "$PurgeLog.err" -Encoding UTF8
    if ($p.ExitCode -ne 0) { throw "Lệnh bảo trì thất bại với mã: $($p.ExitCode)" }
} finally { $env:ELECTRON_RUN_AS_NODE = $PreviousElectronMode }
```

Chọn đúng ID sao lưu của bản cài này từ kết quả trên, đổi `'status'` thành `'rollback', '<ID sao lưu>'` rồi chạy lại. Sau khi xong, tự khởi động lại DSH.

## Ghi chú kiểm thử, mạng và quyền phiên

- **Kiểm thử phát triển:** `node --test test/install-registry.test.mjs test/bootstrap-install.test.mjs` và `test/install-windows.ps1` (PowerShell 5.1 / 7).
- **Mạng chậm & proxy cập nhật:** Biến `PURGE_DOWNLOAD_TIMEOUT_MS` (mặc định 180000 ms, phạm vi 30000–900000) và `PURGE_GH_MIRROR` chỉ áp dụng cho yêu cầu tải gói của plugin, không ảnh hưởng proxy hệ thống.
- **Địa chỉ tải nổi của profile cũ (#164):** Nếu pnpm báo lỗi tải `releases/latest/download` của Purge khi cài plugin khác, chạy `bin/community.js migrate <đường-dẫn-tgz-đã-xác-minh>` để chuyển sang gói lưu cục bộ.
- **Bàn giao cập nhật Desktop chính thức trên Windows:** Kiểm tra nhật ký tại `<DSH_HOME>/logs/official-installer/update-*/result.jsonl` nếu phiên bản chưa đổi sau khi cập nhật (`waiting-for-exit`, `failed`, `installed`).
- **Quyền không gian làm việc và phiên:** Phiên mới kế thừa mặc định quyền rào cản tệp và sandbox của DSH; các bản vá mở rộng quyền cũ sẽ được hoàn tác sạch dựa trên bản sao lưu `.dshpurge.bak` khi bạn bấm **Áp dụng** và khởi động lại DSH.
