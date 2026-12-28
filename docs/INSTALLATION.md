# Cài đặt, Nâng cấp và Xử lý sự cố

Phiên bản hiện tại **1.9.6**. Tài liệu dành cho người dùng và Agent hỗ trợ cài đặt. Các môi trường trình cài đặt được hỗ trợ: **Linux CLI/Web**; **macOS Desktop**; **PowerShell 5.1/7 trên Windows 11**. Việc kiểm thử đầy đủ bản vá máy chủ và giao diện trên Windows tách biệt với kiểm thử trình cài đặt, không thể chỉ vì cài đặt thành công mà tuyên bố mọi tính năng đều hoạt động bình thường.

## Trước khi cài đặt

- Xác nhận sự ủy quyền của người dùng, đọc phiên bản DSH thực tế và đường dẫn ứng dụng, mở ứng dụng trước một lần để hoàn tất khởi tạo profile.
- Thư mục dữ liệu mặc định là `~/.dsh`; Desktop CLI cũ mặc định dùng profile `desktop`; vỏ desktop mới kèm `@deepseek-ai/dsh` CLI độc lập và CLI/Web mặc định dùng `web`. Thư mục/profile khác bắt buộc phải chỉ định tường minh, không được tự ý chọn một thực thể khác.
- Giữ nguyên các tác vụ đang chạy; quá trình cài đặt sẽ không dừng tiến trình hay tự động khởi động lại. Người dùng sẽ tự mở lại sau khi kết thúc tác vụ.
- Không yêu cầu quyền quản trị viên hoặc Node/pnpm toàn cục; lối vào Desktop dùng chính Electron runtime và CLI của ứng dụng đó. Khi gặp lỗi quyền truy cập, kiểm tra lại đường dẫn trước, không khuyến khích nâng quyền mù quáng.

<a id="android-profile-access"></a>

### Lỗi EACCES trên engine cục bộ điện thoại dsh-go

Engine cục bộ trên điện thoại sử dụng danh tính Android cấp cho App để đọc/ghi profile. Quyền `root` hiển thị trong terminal `proot` có thể là danh tính giả lập. Quyền root thật của Android chủ có thể ghi ra những tệp chỉ mình nó đọc được, khiến lệnh cài đặt báo thành công nhưng lần mở sau App không đọc được `package.json` của chính mình. Hãy sử dụng trình quản lý plugin tích hợp trong App, hoặc thao tác từ terminal của chính App đó. Khi điện thoại kết nối tới máy tính qua SSH, đối tượng cần kiểm tra là profile trên máy tính.

Khi gặp `EACCES`, hãy kiểm tra profile mà lỗi trỏ tới trong **terminal của chính App**. Dưới đây là lệnh kiểm tra chỉ đọc cho profile `web` mặc định; nếu dùng profile khác hãy thay `web` ở cuối bằng tên thực tế:

```sh
profile="${DSH_HOME:-$HOME/.dsh}/profiles/web"
ls -ldn "$profile" "$profile/package.json" "$profile/node_modules/.bin" "$profile/.plugin-manager"
if [ -r "$profile/package.json" ]; then
  echo 'Danh tính hiện tại đọc được package.json'
else
  echo 'Vui lòng kiểm tra lại đường dẫn, quyền duyệt thư mục và chủ sở hữu tệp ở trên'
fi
```

UID dạng số hiển thị bởi `proot` cũng có thể đã qua ánh xạ, hãy lấy kết quả đọc thực tế dưới danh tính App làm chuẩn. Nếu lỗi báo là `rename`, kiểm tra thêm xem thư mục cha được liệt kê trong lỗi có cho phép App ghi và duyệt hay không. Việc thiếu một thư mục tùy chọn nào đó tự thân nó không chứng minh có lỗi quyền. Giữ lại đường dẫn gốc và mã lỗi, tránh đổi quyền đệ quy lên toàn bộ thư mục dữ liệu của App.

<a id="install-addresses"></a>

## Ba địa chỉ trong cửa sổ cài đặt

| Bạn đang làm gì | Trường trong DSH | Điền gì |
| --- | --- | --- |
| Tìm plugin trong mục "Khám phá" | Thêm nguồn chỉ mục | `https://kingcharleslzy-ai.github.io/dsh-purge/index.json` |
| Cài trực tiếp trong mục "Thêm plugin" | Tên gói hoặc địa chỉ | Mở [Bản phát hành ổn định mới nhất](https://github.com/kingcharleslzy-ai/dsh-purge/releases/latest), sao chép liên kết tải `dsh-purge-community-phiên_bản.tgz` có số phiên bản trong phần Assets |
| Tải phụ thuộc của plugin (như `yaml`) | Nguồn cài đặt (npm registry) | Thường giữ nguyên giá trị gốc; nguồn npm công cộng là `https://registry.npmjs.org/`, người dùng nguồn riêng giữ nguyên cấu hình đang hoạt động |

Khi bấm "Cài đặt" từ thẻ trên chợ plugin, DSH đã biết cần cài plugin nào nên không cần điền lại "Tên gói hoặc địa chỉ".

**Nếu nhật ký xuất hiện `ERR_PNPM_FETCH_404` và đường dẫn yêu cầu là `github.com/…/yaml`**, điều đó cho thấy pnpm đang truy vấn phụ thuộc npm tới kho GitHub. Ngay cả khi kho lưu trữ và phiên bản trên thẻ chợ đều đúng, DSH vẫn có thể dùng lại nguồn tùy chỉnh đã chọn ở lần cài đặt trước hoặc nguồn ưu tiên do máy chủ cấu hình.

Khi thử lại, mở **Plugin → Thêm plugin**, dán liên kết tải TGZ ở bảng trên vào ô "Tên gói hoặc địa chỉ", mở rộng mục "Nguồn cài đặt", chọn **Nguồn chính thức npm** hoặc nguồn npm riêng hợp lệ rồi gửi lại. Nếu vẫn thất bại, giữ lại host, đường dẫn và mã trạng thái của yêu cầu lỗi đầu tiên để kiểm tra, nhớ ẩn thông tin xác thực. Nếu bản thân kho Git hoặc tệp TGZ tải thất bại thì kiểm tra mạng theo đúng địa chỉ tương ứng.

## Báo `application: failed` sau khi nâng cấp, nhắc thiếu module export

Khi nâng cấp từ bản cũ lên 1.7.27, nếu nhật ký xuất hiện `failed to import` và chỉ ra thiếu `resolveWithinRoots` hoặc `manualApplyProfileError`, hãy kiểm tra riêng trạng thái cài đặt và trạng thái chạy. Các giá trị `installed=true` và `enabled=true` trong danh sách plugin chỉ cho biết gói đã được đăng ký và chọn dùng. Ngay cả khi tiến trình mới nhập được toàn bộ lối vào, máy chủ đang chạy vẫn có thể đang giữ module cũ.

1. Đợi lệnh cài đặt kết thúc và giữ lại thông báo lỗi đầu tiên. Nếu trình cài đặt báo lỗi tải xuống, kiểm tra hoặc ghi tệp, hãy xử lý lỗi tương ứng trước.
2. Sau khi cài đặt xong, lưu công việc lại trước. Thoát hoàn toàn bản Desktop tương ứng hoặc dừng thực thể Web đó, rồi khởi chạy lại một lần với đúng profile cũ. Chỉ làm mới trang web sẽ không khởi động lại dịch vụ nền.
3. Kiểm tra nhật ký máy chủ của lần khởi động này, xác nhận không lặp lại lỗi import và bảng điều khiển Purge mở được, đọc được trạng thái. Không cần áp dụng lại, xóa profile hay xóa thư mục phụ thuộc.
4. Nếu tiến trình mới vẫn lỗi, giữ lại phiên bản máy chủ, phiên bản plugin trước và sau khi nâng cấp, lối vào cài đặt cùng lỗi import đầu tiên và vị trí tệp. Vui lòng ẩn danh thư mục cá nhân, không gửi kèm khóa bí mật hoặc cấu hình đầy đủ.

## Cài từ thư mục mã nguồn thủ công

Sau khi tải Source code ZIP từ GitHub hoặc `git clone`, di chuyển vào thư mục chứa đồng thời `package.json` và `package-lock.json` của plugin. Dùng Node.js và npm chạy hai lệnh sau trong thư mục đó; đợi cả hai thành công rồi mới vào DSH chọn thư mục này. Thư mục giải nén ngoài cùng của tệp ZIP tải về có thể còn một thư mục con trùng tên bên trong.

```sh
npm ci --omit=dev --ignore-scripts
node --input-type=module -e "await import('./lib/index.js'); console.log('Tải lối vào plugin thành công')"
```

Bản lưu trữ mã nguồn không bao gồm phụ thuộc chạy. Nếu lỗi chỉ đích danh thiếu `yaml`, kiểm tra lại thư mục thực thi và trạng thái thoát của npm. Với các lỗi module hoặc cú pháp khác, giữ nguyên thông báo lỗi gốc. Khi thêm TGZ phát hành qua CLI chính thức, trình quản lý gói sẽ tự phân giải phụ thuộc.

## Nâng cấp và hoàn tác Web trong workspace nguồn pnpm

Khi khởi chạy từ workspace, trước tiên kiểm tra lối vào của tiến trình đang chạy, `DSH_HOME` và profile. Tên gói workspace phải là `@deepseek-ai/dsh`, đọc trường `bin.dsh` khai báo trong `package.json` của nó. Liên kết trỏ tới `apps/cli` là bố cục bình thường. Bản sửa đổi dùng lối vào của gói này để nâng cấp và hoàn tác.

Nếu bản cũ trên bảng điều khiển báo "Không thể định vị CLI của thực thể DSH hiện tại", có thể chạy CLI chính thức từ **cùng workspace đó**, thêm gói phát hành mới đã xác minh SHA256 vào profile hiện tại. Ví dụ với bố cục rc.2 được báo cáo, chạy tại thư mục gốc workspace: `node ./apps/cli/lib/bin.js plugin --profile web add ./dsh-purge-community.tgz`. Điều kiện là tệp đó phải là gói phát hành cục bộ đã kiểm tra, và `DSH_HOME` của terminal hiện tại khớp với dịch vụ đang chạy; với bố cục khác hãy thay bằng `bin` và `profile` thực tế. Đợi người dùng khởi động lại dịch vụ thủ công rồi mới nghiệm thu nâng cấp và hoàn tác trên bảng điều khiển.

## Bố cục Desktop mới và mirror cập nhật (1.6.75)

Trên Windows, cả `DSH Desktop.exe` và `DeepSeek Harness.exe` cũ đều có thể làm ứng viên; vẫn cần đối chiếu danh tính CLI bên trong gói. Bố cục mới đọc lối vào từ `bin` trong `@deepseek-ai/dsh/package.json`, tiếp tục dùng `harness-node-entry.mjs`, pnpm đóng gói sẵn và trình khởi chạy khôi phục khóa của cùng bản cài đặt đó. Không cài pnpm toàn cục hoặc chọn một bản DSH khác chỉ để lách lỗi "không tìm thấy pnpm". Nếu có nhiều ứng viên cùng tồn tại, dùng `-DshExe` để chỉ định rõ. Profile tùy chỉnh luôn phải chỉ định bằng `-Profile` / `--profile`; nếu thiếu bước khởi tạo thì dừng lại, không di chuyển dữ liệu người dùng để đoán khớp.

`sealed_host: true` nghĩa là đã nhận diện được máy chủ trong `app.asar`, chưa phải thư mục giải nén có thể ghi. Công cụ chẩn đoán không còn coi đó là "không có máy chủ", và cũng không giao đường dẫn lưu trữ ảo cho thao tác ghi tệp trực tiếp. Khi thư mục giải nén có sẵn bị hỏng, hệ thống vẫn tiếp tục báo thiếu hoặc lỗi đọc.

Mục **Kênh cập nhật** của plugin có thể lưu tiền tố mirror HTTPS tùy chọn, ví dụ `https://gh-proxy.org/`. Mirror bao phủ việc truy vấn bản phát hành, metadata raw và truyền tải gói; GitHub Token không bao giờ gửi tới mirror, kể cả các chuyển hướng do mirror khởi phát. Có thể dùng đồng thời proxy và mirror; chúng chỉ ảnh hưởng tới yêu cầu cập nhật plugin, không sửa proxy hệ thống hay proxy mô hình. Xóa trống ô mirror sẽ tắt tính năng này; cấu hình cũ chưa khai báo trường này vẫn tương thích tiếp với `PURGE_GH_MIRROR`.

**Mirror không phải nguồn xác thực**: Việc cài đặt vẫn phải lấy bản tóm tắt phát hành qua giao diện chính thức của GitHub, với bản phát hành cũ khi cần sẽ đọc `SHA256SUMS` chính thức. Có thể kết nối tới GitHub qua proxy cập nhật hiện có. Khi không thể truy cập nguồn xác thực chính thức thì dừng lại, không chấp nhận bản tóm tắt do mirror tự báo, không tắt TLS hay SHA256. Đường dẫn tải xuống của script cài đặt lần đầu tách biệt với kênh cập nhật bên trong plugin; không thể tuyên bố một plugin chưa được cài đặt lại đọc được cài đặt cập nhật của chính nó.

## Phân biệt lối vào chính thức và trình cài đặt cộng đồng

- **Cách chính thức của DSH**: Hộp thoại xác nhận cài đặt trên giao diện plugin, hoặc `dsh plugin --profile <tên_thực_tế> add <nguồn_gói>`. Cơ chế này quản lý phụ thuộc và bundle của profile; chợ bên thứ ba cung cấp danh mục, còn thao tác cài đặt vẫn do máy chủ thực hiện.
- **Trình cài đặt cộng đồng Purge**: `scripts/install.sh` / `scripts/install.ps1` và bootstrap trong kho lưu trữ này. Bên cạnh CLI chính thức, nó bổ sung tải Release kèm SHA256, lưu trữ bền vững, chụp ảnh sao lưu, di chuyển gói cũ và khôi phục khi lỗi — không phải script chính thức của DeepSeek.
- Cài lần đầu có thể chọn một trong hai; nếu trước đó đã cài `dsh-purge` hoặc bảng điều khiển tách rời, hãy dùng trình cài đặt cộng đồng để di chuyển, tránh trùng lặp lối vào. Không gỡ cài đặt trước, và không cài gói npm trùng tên.

Nguồn chính thức: [CLI và bundle](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/develop/basic/publish.zh.md), [Chợ plugin](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/plugin-market.zh.md).

## Lệnh có thể sao chép và điều kiện tiên quyết

[Mục Cài đặt trong README](../README.md#cài-đặt) cung cấp sẵn các lệnh macOS, Windows, Linux bắt đầu từ bước tải về và lệnh CLI chính thức cho gói TGZ phát hành cố định. Chúng không yêu cầu clone kho lưu trữ này. Không dán các lệnh dùng đường dẫn tương đối trong kho lưu trữ cho người dùng không có thư mục mã nguồn.

macOS mặc định yêu cầu `/Applications/DeepSeek Harness.app`. Tùy chỉnh vị trí cài đặt bằng `DSH_APP` (trỏ tới `.app`), tùy chỉnh thư mục dữ liệu bằng `DSH_HOME`; cả hai lần gọi đều truyền cùng một `--profile=tên_thực_tế`. Windows hỗ trợ `-DshExe` (đường dẫn đầy đủ tới tệp exe thực tế), `-DshHome`, `-Profile`, `-Version`. Nếu đường dẫn không duy nhất cần dừng lại và chỉ định rõ, không được đoán sang bản sao khác. Trình cài đặt macOS dùng `plutil` của hệ thống để đọc plist XML hoặc nhị phân, yêu cầu `CFBundleExecutable` là tên tệp thực thi hợp lệ bên trong gói; nếu thiếu, hỏng, vượt ra ngoài đường dẫn hoặc là symlink sẽ báo lỗi chứ không lùi về tệp thực thi đoán mò. Ứng dụng đổi tên có thể chọn tường minh qua `DSH_APP`. Danh tính ứng dụng dựa trên gói máy chủ DSH và tệp CLI, không dựa vào tên cửa sổ hay chỉ mỗi `app.asar`. Đây là kiểm tra bố cục, không đại diện cho xác thực chữ ký hay nhà phát hành.

`--dry-run` / `-DryRun` sẽ kiểm tra profile, định vị CLI, tải gói phát hành và đối chiếu SHA256; **không chạy pnpm, di chuyển, hoàn tác hay xác minh khởi chạy đầy đủ**. Bỏ tham số này mới là cài đặt chính thức. Mặc định đọc Release ổn định mới nhất; muốn ghim phiên bản cho lần phát hành này, hãy chỉ định cùng một số phiên bản đã phát hành cho cả hai lần gọi (tham số shell `--version=`, tham số PowerShell `-Version`). Script đầu vào và bootstrap vẫn lấy từ nhánh `master` của kho lưu trữ này, không nên hiểu tham số phiên bản là cố định toàn bộ các script tải về.

Sau khi cài đặt chính thức, kiểm tra mã thoát, phiên bản trả về, `backup_id`, phụ thuộc/bundle của profile mục tiêu và lối vào gói; việc tiến trình cũ tiếp tục chạy mã cũ không có nghĩa cài đặt thất bại. Giữ nguyên tiến trình đó, để người dùng mở lại thủ công lúc thuận tiện rồi kiểm tra phiên bản đang chạy.

### Linux · CLI / Web

Đã xác minh trên CachyOS x86_64, DSH 0.2.1-rc.2. Trong kho lưu trữ chạy `sh scripts/install.sh --dry-run`, đối chiếu nguồn và SHA256 xong thì bỏ `--dry-run` để cài. Mặc định dùng `node` / `dsh` trong `PATH` và profile `web`; có thể đặt `DSH_NODE`, `PURGE_DSH_CLI`, `DSH_HOME`, `--profile=tên`; nếu có sẵn chương trình Electron desktop trên Linux có thể đặt tường minh `DSH_APP`, khi đó profile mặc định chuyển thành `desktop`.

Khi cài mã chưa phát hành của nhánh này, hãy đóng gói trước rồi dùng `--archive=/đường_dẫn_tuyệt_đối/gói.tgz --sha256=mã_băm_dự_kiến`. Gói cục bộ cũng được kiểm tra tên gói, phiên bản và danh tính kho lưu trữ; cài phụ thuộc vẫn cần mạng hoặc bộ nhớ đệm. Lệnh đầy đủ xem tại [Lối vào cài đặt Linux trong README](../README.md#linux--cli--web).

Khi thư mục npm hệ thống chỉ đọc, trình cài đặt giữ nguyên bản gốc, sao chép toàn bộ máy chủ sang thư mục người dùng, và chỉ tạo hoặc chuyển `~/.local/bin/dsh` sau khi di chuyển plugin thành công. Nếu di chuyển thất bại sẽ giữ nguyên lối vào cũ; bản sao chưa kích hoạt được giữ lại để dùng lại khi thử lần sau. Nếu lối vào bị sửa đổi đồng thời thì dừng lại, không ghi đè lệnh của người dùng. Thoát dịch vụ cũ, khởi chạy bằng lối vào mới này rồi mới áp dụng bản vá; làm mới trang web không chuyển đổi lối vào. Trình khởi chạy có sẵn không liên quan sẽ không bị ghi đè, `dry-run` không sao chép máy chủ; không sửa quyền của `/usr`. Sau khi cập nhật DSH hệ thống, cần chọn tường minh CLI hệ thống mới và chạy lại trình cài đặt để tạo bản sao mới.

## Cam kết và ranh giới của trình cài đặt

1. Chỉ tải từ GitHub Release ổn định của kho lưu trữ này, giới hạn nguồn chuyển hướng, dung lượng tải và thời gian chờ.
2. SHA256 chỉ đối chiếu với gói phiên bản đã tải về, không bắt buộc alias ổn định trong danh sách cũng phải tải; trùng mục hoặc sai lệch kiểm tra sẽ dừng ngay.
3. Trước khi giải nén trong lần cài chính thức, kiểm tra đường dẫn tệp, đối chiếu `package name`/`version`/`repository` rồi mới gọi trình di chuyển gói phát hành. `dry-run` kết thúc ngay sau bước kiểm tra SHA256, không thực hiện các giai đoạn cài đặt này.
4. Trình di chuyển tạo ảnh sao lưu trước, lưu gói vào thư mục bền vững rồi mới giao cho DSH CLI, tránh lần phân giải sau trỏ vào tệp tạm đã bị dọn.
5. Không ghi đè prompt, quy tắc và cấu hình của các plugin khác hiện có; cập nhật phiên bản phụ thuộc và lối vào kích hoạt của Purge, tệp khóa profile do trình quản lý gói của DSH duy trì.
6. Mã thoát khác 0 là thất bại, tệp tải tạm sẽ bị dọn, ảnh sao lưu bền vững được giữ lại. Không tự động `apply`, không khởi động lại DSH.
7. Sau khi giải nén trên Windows sẽ kiểm tra và sửa đường dẫn `runtime` của Desktop CLI, gỡ bỏ các liên kết cũ đã xác minh trỏ tới cùng bản cài đặt. macOS và Linux tiếp tục dùng liên kết tương đối. Đích khác hoặc thư mục thực thể chưa hoàn chỉnh sẽ báo xung đột. Hành vi bản sao người dùng/trình khởi chạy khi máy chủ hệ thống Linux chỉ đọc xem mục trên. Không cam kết "trình cài đặt không bao giờ ghi vào thư mục máy chủ".
8. SHA256 tương ứng với Release TGZ; script đầu vào và bootstrap tải qua HTTPS `master` của kho lưu trữ này, không có bảo đảm chữ ký độc lập.

## Issue #7: Mirror thiếu phiên bản

Dấu hiệu nhật ký: `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION`, mục lỗi duy nhất là `@dsh-ops/bash-win32-x64@<phiên_bản>`, nguyên nhân rõ ràng là `version not present in registry manifest`.

Tại thời điểm điều tra, nguồn chính thức npm có bản 0.2.1, còn metadata trên npmmirror thiếu phiên bản này. Trạng thái này có thể thay đổi, không thể mặc định vĩnh viễn rằng mirror luôn thiếu; trình cài đặt chỉ kiểm tra metadata chính thức theo thời gian thực mỗi khi gặp đúng lỗi này.

Phạm vi khôi phục rất hẹp: đọc nguồn đang có hiệu lực của profile hiện tại; chỉ khi scope đó hoặc nguồn mặc định xác định rõ là `https://registry.npmmirror.com/`, và phản hồi chính thức có đầy đủ tên gói, phiên bản, thời gian phát hành, SHA512 cùng nguồn tarball hợp lệ, trình cài đặt mới thêm `--config.@dsh-ops:registry=https://registry.npmjs.org/` cho duy nhất lần gọi CLI đó và thử lại một lần. Các phụ thuộc khác giữ nguyên nguồn cũ; không ghi vào `.npmrc`. pnpm vẫn tự kiểm tra thời gian phát hành, tính toàn vẹn và chính sách tin cậy; việc nguồn chính thức có gói không đồng nghĩa chắc chắn được phép cài.

Nguồn riêng/không xác định sẽ không lùi về nguồn chính thức; lỗi "thời gian phát hành chưa đủ" thật sự hoặc lỗi integrity/trust cũng không lùi; truy vấn chính thức thất bại hoặc thử lại thất bại sẽ dừng ngay, không đoán tiếp.

Khi cài lần đầu qua chợ JSON, trình quản lý gói của DSH chạy trước khi plugin kịp nạp nên không dùng được bản sửa bên trong plugin. Có thể chọn nguồn chính thức npm trong hộp thoại cài đặt của DSH để thử lại, hoặc dùng trình cài đặt độc lập phiên bản này. Việc đổi thẳng tarball vẫn có thể lỗi ở bước kiểm tra phụ thuộc của máy chủ. Không tuyên bố rằng chúng tôi đã sửa đổi trình cài đặt chính thức của DSH.

`HEAD https://github.com/... UND_ERR_DESTROYED` là sự cố mạng GitHub. Giữ lại nhật ký đầy đủ đã ẩn danh để phân biệt lỗi; đổi nguồn npm không bảo đảm sửa được kết nối GitHub.

## Cảnh báo khởi động: Cannot find package 'dsh-purge'

Khi máy chủ khởi động hoặc bảng điều khiển báo:

```
dsh: warning: 1 entry did not activate
dsh-purge (dsh-purge): failed to import
Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'dsh-purge' imported from <profile>
```

Lỗi này cho biết profile hiện tại không phân giải được một tham chiếu lối vào, **không thể chỉ dựa vào nội dung thông báo lỗi để kết luận là cấu hình trùng lặp**. Việc chép nguyên ví dụ gói độc lập cũ trong README thượng nguồn đã lưu trữ có thể để lại lối vào thủ công trỏ tới tên gói cũ; chưa cài phụ thuộc, liên kết hỏng, chọn nhầm profile hoặc chưa bật bundle cũng đều có thể gây lỗi import.

Kiểm tra theo thứ tự sau, không gỡ cài đặt lại hay xóa hàng loạt theo tiền tố tên:

1. Xác nhận DSH, home, profile của tiến trình báo lỗi, cũng như bundle thực tế đang bật. Kiểm tra xem phụ thuộc của profile đó, `package.json` của gói thực tế và đích liên kết có tồn tại không. Tên gói cộng đồng là `dsh-purge-community`; alias phụ thuộc cũ `dsh-purge` nếu thực tế phân giải tới gói cộng đồng vẫn được hỗ trợ, **không thể chỉ vì thấy alias mà xóa**.
2. Trước khi sửa, sao lưu `cordis.patch.yml`, `package.json` và tệp khóa hiện tại của profile đó. Giữ lại lỗi đầy đủ, ID lối vào và đường dẫn phân giải để đối chiếu, ẩn danh trước khi chia sẻ nhật ký.
3. Chỉ khi xác nhận bundle đã cung cấp lối vào tương ứng và profile lại chèn thủ công cùng một lối vào đó thì mới di chuyển duy nhất mục trùng lặp này. Hợp nhất **toàn bộ `config` của mục cũ (bao gồm prompt, các trường chưa biết và giá trị `false`/chuỗi rỗng tường minh)** vào mục ghi đè cấu hình của profile có cùng ID; nếu xảy ra xung đột trường trùng tên, để người dùng quyết định giữ giá trị nào trước, không lấy giá trị mặc định ghi đè. Nếu mục cũ còn trường lối vào chưa rõ ý nghĩa, giữ lại và báo cáo trước, không tự ý bỏ đi.
4. Sau khi đối chiếu rằng cấu hình đã được giữ lại, chỉ gỡ bỏ mục chèn đã xác nhận bị trùng đó. Một vùng chứa `insert` có thể còn chứa plugin khác, bắt buộc phải giữ lại; chỉ khi vùng chứa trở nên rỗng mới được xóa vùng chứa rỗng. Các mục như `dsh-purge-redteam*` là lối vào hợp lệ của bundle, **không được xóa theo tiền tố**, và cũng không sửa trực tiếp tệp nguồn bundle trong gói đã cài.
5. Nếu lối vào chỉ tồn tại trong bundle, có thể thêm mục ghi đè cấu hình theo đúng `id` đó trong profile, không thêm `insert` hoặc `name` nữa. Dưới đây chỉ là ví dụ cấu trúc; khi di chuyển thực tế phải dùng toàn bộ cấu hình gốc của người dùng, không chép giá trị ví dụ để ghi đè:

```yaml
- id: dsh-purge
  config:
    autoUpdateOnStart: false
```

6. Sau khi kiểm tra lối vào hiệu lực cuối cùng, phân giải phụ thuộc và cấu hình đã giữ lại, để người dùng chọn thời điểm thoát hoàn toàn và mở lại DSH, không tự động khởi động lại. Nếu vẫn lỗi, dựa vào ngoại lệ đầy đủ để phân biệt lỗi phụ thuộc, liên kết, profile hay dịch vụ, **không được mặc định là còn lối vào trùng lặp để tiếp tục xóa**. Khi có điểm mơ hồ thì dừng di chuyển, giữ nguyên bản sao lưu và hiện trường.

Trình cài đặt khi gặp lối vào thủ công không thể phán đoán an toàn vẫn sẽ từ chối di chuyển và giữ nguyên cấu hình; tài liệu này không bổ sung logic tự động xóa cấu hình. Xem hướng dẫn hợp nhất cấu hình chi tiết hơn tại [Hướng dẫn bảo trì](maintenance-issue-53.md).

## Thất bại, sao lưu và hoàn tác

- Ghi nhận giai đoạn lỗi, phiên bản DSH/plugin, profile, nguồn tải và `backup_id`; ẩn tên người dùng, địa chỉ riêng tư, token.
- Lỗi tải xuống/kiểm tra nghĩa là chưa thực hiện di chuyển, không được có thay đổi cài đặt nào. Khi di chuyển thất bại phải giữ nguyên ảnh sao lưu, không được xóa bản sao lưu trước.
- `purge-community backup` tạo sao lưu tường minh; `purge-community rollback <id>` xác minh ảnh sao lưu xong sẽ hoàn tác mã nguồn và lối vào plugin, giữ lại nội dung người dùng hiện tại. Tệp khóa cũ được lưu trong ảnh sao lưu để đối chiếu, không ghi đè mù quáng phụ thuộc mới của plugin khác.
- Nếu lỗi khiến plugin không thể khởi động, có thể dùng `bin/community.js rollback <id>` từ gói phát hành đã xác minh kèm CLI/home/profile hiện tại rõ ràng. Xem [Tài liệu bảo trì](MAINTENANCE.md).
- Cấm các thao tác "sửa" chung chung: xóa toàn bộ tệp khóa, xóa bộ nhớ đệm toàn cục, tắt `minimumReleaseAge`/trust/integrity, đổi nguồn toàn cục, tự động khởi động lại hoặc tự động vá lại máy chủ.

<a id="cli-rollback"></a>
## Hoàn tác qua CLI và định vị lệnh

Hoàn tác sẽ khôi phục phiên bản plugin đã có trong ảnh sao lưu, không đồng nghĩa với gỡ cài đặt. Ảnh sao lưu rỗng trước lần cài đặt đầu tiên không có gói Purge nào để khôi phục, CLI sẽ báo lỗi rõ ràng; không thể viết thành "có thể quay về trạng thái chưa cài chỉ với một chạm". Chỉ ảnh sao lưu khi nâng cấp/di chuyển từ phiên bản đã có mới dùng để khôi phục bản cũ.

Khi có bảng điều khiển, ưu tiên chọn bản sao lưu trong **Purge → Trạng thái → Sao lưu cục bộ**, xác nhận bản ghi tương ứng với lần cài đặt này. Khi không dùng được bảng điều khiển, chạy CLI đã cài trong profile hiện tại theo các cách dưới đây. `purge-community` là bin nằm trong profile, không bảo đảm có trong `PATH` toàn cục; **không chạy `npm install -g` để bù lệnh**.

CLI/Web (macOS, Linux; đã có Node ≥18 và lệnh `dsh` của thực thể đó; công cụ red-team cần thêm ≥22.5):

```sh
export DSH_HOME="${DSH_HOME:-$HOME/.dsh}"
export DSH_PROFILE="${DSH_PROFILE:-web}"
export PURGE_DSH_CLI="$(command -v dsh)"
node "$DSH_HOME/profiles/$DSH_PROFILE/node_modules/dsh-purge-community/bin/community.js" status
```

`status` trả về mảng `backups` trong trạng thái bảo trì. Sau khi chọn được `id` thực tế đang tồn tại, thay `status` ở cuối cùng một lệnh đó thành `rollback "ID_sao_lưu_thực_tế"`; không dùng ID ví dụ hoặc ID của thực thể khác. Sau khi hoàn tác, kiểm tra lại phiên bản và bundle, giữ nguyên cấu hình người dùng thêm mới sau khi hoàn tác; tiến trình cũ vẫn cần người dùng tự khởi động lại.

macOS Desktop (ví dụ sau dùng cho bản cài có tệp thực thi vẫn tên là `DeepSeek Harness`; nếu tùy chỉnh đường dẫn ứng dụng hãy sửa `DSH_APP` trước, còn tệp thực thi đã đổi tên bắt buộc phải dùng tên đã xác minh trong plist của ứng dụng đó, không đoán sang bản cài khác):

```sh
export DSH_APP="${DSH_APP:-/Applications/DeepSeek Harness.app}"
export DSH_HOME="${DSH_HOME:-$HOME/.dsh}"
export DSH_PROFILE="${DSH_PROFILE:-desktop}"
ELECTRON_RUN_AS_NODE=1 "$DSH_APP/Contents/MacOS/DeepSeek Harness" "$DSH_HOME/profiles/$DSH_PROFILE/node_modules/dsh-purge-community/bin/community.js" status
```

Sau khi chọn bản sao lưu của thực thể đó, đổi `status` ở cuối thành `rollback "ID_sao_lưu_thực_tế"`. Lệnh này dùng chế độ Node của Electron để chạy lệnh bảo trì, không mở hay khởi động lại cửa sổ DSH. Nếu bản cài gốc đã hỏng, hãy tải và kiểm tra gói phát hành theo README trước, giải nén vào thư mục khôi phục riêng, rồi thay đường dẫn script plugin ở trên bằng `bin/community.js` trong đó; không trỏ sang một home khác.

Windows Desktop: Xác định trước tệp exe theo thông báo lỗi trình cài đặt hoặc vị trí cài đặt thực tế; bên dưới chỉ cần điền đường dẫn thật ở dòng đầu tiên. Đoạn này dùng cơ chế chờ tiến trình tường minh, không thể dùng `$LASTEXITCODE` ngay sau `& exe` để kết luận chương trình hệ thống con GUI đã chạy xong.

```powershell
$DshExe = Read-Host 'Nhập đường dẫn đầy đủ của exe DSH hiện tại (không cần thêm ngoặc kép)'
if (-not (Test-Path -LiteralPath $DshExe -PathType Leaf)) { throw 'Không tồn tại DSH exe' }
$env:DSH_HOME = if ($env:DSH_HOME) { $env:DSH_HOME } else { Join-Path $env:USERPROFILE '.dsh' }
$env:DSH_PROFILE = if ($env:DSH_PROFILE) { $env:DSH_PROFILE } else { 'desktop' }
$PurgeCli = Join-Path $env:DSH_HOME "profiles\$env:DSH_PROFILE\node_modules\dsh-purge-community\bin\community.js"
if (-not (Test-Path -LiteralPath $PurgeCli)) { throw 'Không tìm thấy CLI bản cộng đồng trong profile hiện tại; dùng gói khôi phục đã kiểm tra theo hướng dẫn' }
$PurgeLog = Join-Path $env:TEMP ('purge-status-' + [guid]::NewGuid().ToString('N'))
$PreviousElectronMode = $env:ELECTRON_RUN_AS_NODE
try {
    $env:ELECTRON_RUN_AS_NODE = '1'
    $p = Start-Process -FilePath $DshExe -ArgumentList @(('"' + $PurgeCli + '"'), 'status') -Wait -PassThru -NoNewWindow -RedirectStandardOutput "$PurgeLog.out" -RedirectStandardError "$PurgeLog.err"
    Get-Content -LiteralPath "$PurgeLog.out", "$PurgeLog.err" -Encoding UTF8
    if ($p.ExitCode -ne 0) { throw "Lệnh bảo trì thất bại: $($p.ExitCode)" }
} finally { $env:ELECTRON_RUN_AS_NODE = $PreviousElectronMode }
```

Chọn ID sao lưu từ kết quả đầu ra; đổi `'status'` trong `-ArgumentList` thành `'rollback', 'ID_sao_lưu_thực_tế'` rồi chạy lại đoạn đó. Chỉ chấp nhận ID sao lưu của chính thực thể này trong đầu ra, không chép ví dụ. Khi CLI bị hỏng, dùng `bin/community.js` từ gói khôi phục đã kiểm tra, vẫn giữ nguyên exe, home, profile của thực thể hiện tại. Không tự ý khởi động lại thay người dùng.

## Nghiệm thu phát triển

`node --test test/install-registry.test.mjs test/bootstrap-install.test.mjs` bao phủ cài đặt bình thường, thử lại đúng lỗi cụ thể, nguồn riêng, lỗi hỗn hợp, nguồn chính thức thiếu metadata, lỗi mạng, alias ổn định SHA256, đường dẫn tạm và tiến trình con. `test/install-windows.ps1` xác minh tham số đầu vào, đường dẫn, trạng thái thoát và khôi phục môi trường trên Windows PowerShell 5.1 và PowerShell 7. CI chạy kiểm thử trình cài đặt trên Linux/macOS/Windows. Việc di chuyển/hoàn tác trên profile DSH thật cô lập được ghi nhận riêng; các bài kiểm thử này không thể thay thế cho nghiệm thu đầy đủ giao diện/bản vá máy chủ DSH trên Windows.

## Hồi quy runtime thật lịch sử trên Windows

Desktop chính thức là tệp exe thuộc hệ thống con GUI, toán tử gọi của PowerShell không đủ để chứng minh việc cài đặt đã kết thúc. Trình cài đặt dùng `Start-Process` để đợi tiến trình, đọc mã thoát thực tế và đầu ra UTF-8 rồi mới xóa script tạm. CI đã bổ sung kiểm thử hệ thống con GUI đọc trễ bootstrap để ngăn tái diễn tình trạng báo thành công giả và `MODULE_NOT_FOUND`. Cài đặt thực tế không cần trình biên dịch .NET; chương trình kiểm thử GUI chỉ được biên dịch bởi dev/CI.

Phiên bản lịch sử đã xác minh việc kiểm tra tải xuống, cài đặt, chụp ảnh sao lưu, hoàn tác và giữ nguyên cài đặt trên Windows 11 Pro thật (build 26300) với runtime Desktop 0.2.1-rc.2 chính thức có chữ ký hợp lệ, bản sao ứng dụng độc lập, `DSH_HOME` và `user-data-dir`, vượt qua hồi quy PowerShell 5.1/7. Bằng chứng này không đại diện cho việc đã nghiệm thu đăng nhập, giao diện đầy đủ hay toàn bộ bản vá máy chủ. Xem chi tiết tại [Bản ghi 1.6.10](releases/1.6.10.md).

Bản 1.6.14 sửa lỗi mất quyền thực thi CLI trên macOS và bổ sung `host-status` chỉ đọc. Phạm vi kiểm thử của phiên bản hiện tại xem tại [Bản ghi nghiệm thu 1.6.14](releases/1.6.14.md), không viết nhầm nghiệm thu desktop Windows lịch sử thành phiên bản này đã kiểm thử lại toàn bộ giao diện.

## 1.6.29: Hoàn tác và mạng

Hoàn tác trên bảng điều khiển thực hiện cài đặt qua gói lưu trữ và kiểm tra nạp tiến trình mới; nếu thất bại sẽ khôi phục đồ thị phụ thuộc trước lượt này. Proxy cập nhật chỉ tác động tới yêu cầu của plugin, không sửa đổi hệ thống; token chỉ gửi tới GitHub API. Biến môi trường cần được tiến trình máy chủ thực tế kế thừa. Liên kết hỏng ở bản cũ có thể khôi phục bằng gói phát hành mới đã kiểm tra thông qua lối vào độc lập; không xóa cài đặt người dùng hoặc bộ nhớ đệm toàn cục. Giới hạn và phương pháp kiểm thử thực tế xem tại [Hướng dẫn bảo trì](maintenance-issues-34-35.md).

## 1.6.39: Cập nhật khi mạng chậm và chủ sở hữu kiểm toán

Hạn mức thời gian tải gói lưu trữ dùng `PURGE_DOWNLOAD_TIMEOUT_MS` (mặc định 180000, phạm vi 30000–900000); tùy chọn `PURGE_GH_MIRROR` chỉ truyền tải TGZ cộng đồng, nếu bản tóm tắt chính thức không khả dụng thì dừng. Home root trong container cần chỉ định rõ UID/GID dịch vụ; không mở rộng quyền hay đổi proxy toàn cục. Toàn bộ các bước, biến và ranh giới kiểm thử xem tại [Hướng dẫn bảo trì](maintenance-issues-44-47.md). Không tự động khởi động lại.

## #52: Lỗi tải xuống và kênh dự phòng

Trình cài đặt độc lập bản mới sẽ báo `[download] stage=archive host=github.com transport=fetch attempt=1/3 code=…`. Tối đa hai lần `fetch` và một lần `curl` hệ thống; nguồn gốc, chứng chỉ và SHA256 sẽ không vì thế mà nới lỏng. Hãy tải lại script đầu vào và chạy `dry-run` trước; chỉ cần giữ lại giai đoạn lỗi và mã lỗi, không dán mật khẩu proxy, toàn bộ biến môi trường hay URL tải xuống có chữ ký. Xem chi tiết tại [Chẩn đoán tải xuống](maintenance-issue-52.md).

## 1.6.41: Đối chiếu trạng thái cập nhật

Phiên bản đang chạy và phiên bản trên đĩa của profile hiện tại được đối chiếu riêng biệt; `pendingVersion` cũ không đại diện cho bản cài đặt hiện tại. Phiên bản không xác định hoặc lỗi đọc tiếp tục cảnh báo, lỗi cài đặt sẽ không bị che khuất bởi lần kiểm tra thành công. Khi bản cũ bị kẹt, hãy cài thủ công bản mới trước, để người dùng tự thoát và mở lại một lần; không xóa cài đặt, đổi công tắc cập nhật hay tự động khởi động lại. Xem chi tiết tại [Chuyển trạng thái và hướng dẫn kiểm thử](maintenance-update-state.md).

<a id="isolated-acceptance"></a>
## Nghiệm thu cô lập các lệnh cài đặt (2026-10-23)

Gói ứng viên của PR #78 bổ sung năm kịch bản nghiệm thu vòng đời CLI thực tế: cài đặt lần đầu chính thức, cài đặt lần đầu bằng trình dẫn cộng đồng, di chuyển từ bản gốc, nâng cấp bản cộng đồng và nâng cấp alias cũ; mỗi kịch bản tiếp tục kiểm thử hoàn tác, nâng cấp lại, khôi phục khi lỗi và giữ lại các thay đổi sau đó của người dùng. Cách thực hiện, tóm tắt gói ứng viên và phạm vi chưa bao phủ xem tại [Bản ghi tính toàn vẹn cài đặt PR #78](pr78-runtime-integrity.md). Các kết quả này không thể thay thế cho nghiệm thu giao diện chợ, tải khi cache nguội hoặc tính năng máy chủ, và cũng không xóa bỏ vấn đề nhận diện mục tiêu mà PR đó chưa giải quyết.

Người duy trì sử dụng `scripts/check-install-instructions-runtime.mjs` để xác minh giao thức cài đặt trong tài liệu này. Nó yêu cầu runtime kiểm thử tường minh, CLI chính thức của cùng bản sao đó, gói lưu trữ bản cũ, gói phát hành đã kiểm tra và thư mục gốc kiểm thử; không chấp nhận ứng dụng chính thức làm runtime kiểm thử trên macOS.

```sh
node scripts/check-install-instructions-runtime.mjs "$TEST_RUNTIME" "$TEST_DSH_CLI" "$LEGACY_TGZ" "$RELEASE_TGZ" "$TEST_FIXTURE_ROOT"
```

Đây là **lệnh nghiệm thu phát triển**, các biến bắt buộc phải là đường dẫn thật của tài nguyên kiểm thử, không phải lệnh cài đặt cho người dùng. Windows sử dụng bản sao Desktop độc lập, thư mục gốc cần có dấu hiệu `.purge-install-test-fixture`; bài kiểm thử không mở cửa sổ desktop. macOS trước tiên dùng `node scripts/prepare-install-cli-fixture.mjs "/nguồn_kiểm_thử/Contents"` để tạo bản sao dòng lệnh, sau đó dùng đường dẫn đầu ra. Nguồn phải là máy chủ kiểm thử đã chuẩn bị sẵn, không giải nén ứng dụng chính thức.

macOS không sao chép `Info.plist` tầng trên cùng, không tạo đường dẫn `.app`, không khởi chạy qua Finder, `open` hay LaunchServices; chỉ dùng chữ ký phát triển cục bộ có định danh độc lập cho tệp thực thi kiểm thử mới tạo, không sửa ứng dụng chính thức hay chính sách bảo mật hệ thống. Script nghiệm thu dùng sandbox của hệ điều hành để cấm ghi vào `/Applications`, `.dsh` mặc định, thư mục Application Support và nhật ký của DSH; mọi tiến trình con cài đặt đều kế thừa giới hạn này. Không được dùng tùy chọn "runtime chính thức chỉ đọc" để lùi về chạy DSH của người dùng. Nếu bài kiểm thử bị hệ thống chặn, phải dừng lại kiểm tra bản sao kiểm thử, không được gỡ thuộc tính cách ly của ứng dụng chính thức, ký lại ứng dụng chính thức hay bảo người dùng cài lại.

Lần nghiệm thu thực tế này: macOS / Windows 11, Electron 44.7.0, DSH CLI 0.2.1-rc.2, bản cộng đồng 1.6.47, gói cũ 1.1.71. Cả hai nền tảng bao phủ cài đặt lần đầu qua CLI chính thức, `dry-run` và cài chính thức của trình cài đặt cộng đồng đã tải về, di chuyển gói cũ, liệt kê ảnh sao lưu và hoàn tác, đối chiếu phiên bản gói, bundle và nội dung cấu hình trước/sau khi di chuyển, đồng thời xác minh việc hoàn tác vẫn giữ lại cấu hình người dùng bổ sung sau khi cài đặt. Mỗi kịch bản sử dụng một `DSH_HOME` mới tạo và profile `web` có thể khởi tạo bởi CLI; điều này xác minh đường dẫn CLI/runtime đi kèm Desktop và trình cài đặt, **không đại diện cho việc lượt này đã kiểm thử đăng nhập desktop, quy trình bấm chợ hay tính năng bản vá máy chủ**. Profile Desktop của người dùng thật vẫn dùng `desktop`, không sao chép nguyên xi profile nghiệm thu.

### Ranh giới định vị ứng dụng (PR #78)

Sau khi chỉ định rõ `DSH_APP` / `DSH_EXE` mà kiểm tra mục tiêu thất bại thì dừng ngay, không tự động chuyển sang một ứng dụng khác. Mã bảo trì không duyệt các ổ đĩa gắn ngoài, thư mục làm việc hay thư mục cha của tham số bất kỳ; khi cài đặt tùy chỉnh vui lòng cung cấp đường dẫn thực tế. Khi yêu cầu tự động phát hiện tường minh, hệ thống vẫn có thể truy vấn các vị trí mặc định đã biết và đăng ký hệ thống, nhưng nếu có nhiều mục tiêu hợp lệ thì cần người dùng tự chọn.

Runtime chia thư mục theo kiến trúc được chọn theo `process.arch` của tiến trình đang thực thi, không đoán chéo kiến trúc. CLI đã giải nén trên Windows dùng trực tiếp `resources/runtime` hoặc thư mục con theo kiến trúc của cùng bản cài đặt đó. Liên kết tương đối trên các nền tảng khác trỏ thẳng tới thư mục con kiến trúc hợp lệ. Thư mục thật có sẵn hoặc liên kết trỏ tới thư mục hợp lệ khác được giữ nguyên; khi xung đột sẽ báo lỗi rõ ràng, không tự động ghi đè. Phạm vi thực nghiệm và các bước tái hiện xem tại [Bản ghi nghiệm thu PR #78](pr78-runtime-integrity.md).

### Nâng cấp tại chỗ trên Windows (#413)

**Di chuyển trước, nâng cấp DSH sau.** Trên bản desktop đã giải nén đang cài Purge cũ, trước tiên cập nhật lên phiên bản có chứa [PR #416](https://github.com/kingcharleslzy-ai/dsh-purge/pull/416), bấm "Áp dụng" một lần, xác nhận trang trạng thái không còn liên kết cũ hay lỗi di chuyển, rồi thoát hoàn toàn theo hướng dẫn. Chỉ cập nhật tệp plugin không bảo đảm các liên kết cũ đã được gỡ bỏ. Trước khi dùng trình cài đặt chính thức để cài đè thủ công cũng cần đối chiếu điểm này.

Các liên kết thư mục tuyệt đối cũ vẫn sẽ trỏ vào thư mục mới sau khi trình cài đặt di chuyển thư mục cũ. Trên Windows x64 được quản lý, khi nâng cấp cùng đường dẫn từ 0.2.2-rc.5 lên 0.3.0-rc.1 bằng trình cài đặt có chữ ký chính thức, nhóm còn giữ liên kết cũ bị trống thư mục `runtime` mới, trong khi cả nhóm đã di chuyển và nhóm không có liên kết đều giữ nguyên 6200 tệp và lối vào pnpm. Đối chứng này dùng tham số cập nhật của trình cài đặt, không thao tác qua giao diện cập nhật trong ứng dụng.

[#280](https://github.com/kingcharleslzy-ai/dsh-purge/issues/280) và [#345](https://github.com/kingcharleslzy-ai/dsh-purge/issues/345) xác minh bổ sung quá trình 0.2.1-rc.2 → 0.2.2-rc.5. Liên kết tuyệt đối do Purge bản cũ tạo ra, ngay cả khi chỉ nằm trong thư mục sao lưu có dấu thời gian, cũng có thể khiến pnpm bản mới xuất hiện trước rồi bị xóa sạch ngay sau đó. Các thư mục đã đưa vào diện kiểm tra bao gồm `app.dshpurge-prev-<mili_giây>` và `app.dshpurge-failed-<mili_giây>`. Quá trình di chuyển chỉ gỡ các liên kết cũ có thể xác minh đang trỏ tới `runtime` của bản cài đặt này, giữ nguyên thư mục sao lưu và các tệp còn lại. Sau khi trình cài đặt trả về còn kiểm tra thêm lối vào Node và pnpm.

Nếu đã xuất hiện thư mục rỗng, trên các phiên bản Windows x64 được hỗ trợ hãy vào **Purge → Trạng thái** xác nhận sửa chữa runtime, xong xuôi rồi bấm **Áp dụng**. Nếu ngay cả plugin cũng không cài được, kiểm tra lại liên kết cũ trước, rồi dùng trình cài đặt chính thức có chữ ký cùng phiên bản và kiến trúc để khôi phục. Bộ nhớ đệm người dùng có thể vẫn thuộc phiên bản trước đó, không tạo liên kết từ nó vào thư mục cài đặt.

**Thoát hoàn toàn và khởi động lại DSH trước, rồi mới khởi chạy cập nhật desktop (#418).** Nếu trong lần khởi chạy này đã nạp module bàn giao trình cài đặt bản cũ, sau khi cập nhật nóng plugin thì tiến trình đó vẫn dùng mã cũ.

**Trước khi nâng cấp cũng cần kiểm tra các liên kết bên trong runtime.** Ngay cả khi không có liên kết `app/runtime`, các mục `runtime/primary-runtime`, `dependencies/node` hoặc `dependencies/pnpm` trong thư mục cài đặt cũ cũng có thể đang trỏ tới bộ nhớ đệm người dùng. Trước khi bàn giao cho trình cập nhật chính thức của Windows, Purge kiểm tra cây `runtime` trong thư mục cài đặt, thư mục giải nén cùng các bản sao lưu của nó, `app.asar.unpacked` và thư mục tạm `app.dshpurge-next*`. Hai loại thư mục sau chỉ kiểm tra chứ không tự động gỡ liên kết. Khi phát hiện liên kết nội bộ, đích không xác định hoặc lỗi đọc, hệ thống giữ nguyên hiện trường và chặn bàn giao. Vui lòng ghi lại đường dẫn lỗi và phiên bản, xác nhận đích liên kết, tuyệt đối không xóa đệ quy hay cài đè trực tiếp. Việc chạy trình cài đặt thủ công không đi qua bước kiểm tra này.

Khi thiếu pnpm, chỉ khi toàn bộ các liên kết cũ cần gỡ đều trỏ tới thư mục thực thể rỗng đã xác minh bên trong bản cài đặt này (`resources/runtime` hoặc thư mục con kiến trúc hiện tại của nó), quá trình bàn giao mới gỡ bỏ các liên kết đó. Nếu lỗi giữa chừng, kiểm tra các đường dẫn còn lại theo nhắc nhở, xử lý xong vấn đề chiếm dụng tệp hoặc quyền rồi thử lại, không cần tạo lại các liên kết đã gỡ. Bước này không sửa đổi CLI hay dựng lại bộ nhớ đệm. Khi không có bản cập nhật khả dụng, xác nhận các liên kết cũ đã được gỡ an toàn trước, rồi dùng trình cài đặt chính thức có chữ ký cùng phiên bản và kiến trúc để khôi phục runtime.

### Địa chỉ tải trôi nổi của profile cũ làm tắc các plugin khác (#164)

Triệu chứng là khi cài một plugin khác, địa chỉ báo lỗi của pnpm lại là `releases/latest/download` của Purge. Việc tạm ngưng ở trang plugin chỉ đổi trạng thái nạp, phụ thuộc của profile vẫn tham gia vào quá trình phân giải.

Sau khi lấy được gói phát hành có chứa bản sửa này và đối chiếu SHA256 như hướng dẫn trên, dùng `bin/community.js migrate <đường_dẫn_tgz_cục_bộ_đã_kiểm_tra>` giải nén từ gói đó để thực hiện di chuyển trên profile cũ. Giữ nguyên `DSH_HOME` và `DSH_PROFILE` gốc. Trình di chuyển sẽ thay thế địa chỉ trôi nổi cũ đã nhận diện của dự án này bằng gói lưu trữ bền vững cục bộ; các plugin đã tạm ngưng vẫn tiếp tục tạm ngưng. Nếu di chuyển thất bại sẽ khôi phục danh sách gốc; khi phát sinh lỗi cần giữ lại thông báo lỗi để chẩn đoán.

### Bàn giao cập nhật Desktop chính thức trên Windows (nhánh chính)

Sau khi xác nhận cài đặt bản cập nhật Desktop chính thức từ DSH, bản cộng đồng sẽ tìm trợ lý bàn giao trong cả hai profile `desktop` và `web`, tương thích với cả hai tên gói `dsh-purge-community` và `dsh-purge`. Bản cập nhật một tệp thông thường trước hết đối chiếu SHA512 do trình cập nhật chính thức cung cấp, phiên bản mục tiêu và nhà phát hành Authenticode của DeepSeek, đợi Desktop thoát bình thường rồi mới chạy trình cài đặt. Toàn bộ quá trình không tự động ghi đè máy chủ sau khi cập nhật.

TGZ phát hành bắt buộc phải chứa `lib/official-installer.exe` do tác vụ build trên Windows tạo ra và danh sách SHA256 khớp nhau. Trợ lý sử dụng lệnh hệ thống của .NET Framework và Windows PowerShell 5.1 để xác minh chữ ký và đợi cài đặt hoàn tất, không nạp tệp script PowerShell và không sửa chính sách thực thi.

Chỉ cây làm việc Git chưa build hoặc Source code ZIP còn giữ dấu hiệu `lib/official-installer.source` mới có thể dùng trợ lý script gốc khi giá trị tóm tắt trong danh sách là `null` và không có EXE, và có thể không bàn giao được dưới chế độ `Restricted`. `npm pack` sẽ loại trừ dấu hiệu này. Khi phát hành thủ công, chạy `node scripts/build-official-installer.mjs` trên Windows trước, rồi chạy `npm pack --ignore-scripts` và `node scripts/smoke.mjs --release` để kiểm tra TGZ cuối cùng. Lệnh `smoke` dùng cho phát triển thông thường cho phép gói chưa build, không thể thay thế cho kiểm tra phát hành.

Nếu thiếu danh sách hoặc trợ lý, sai lệch mã băm hoặc Windows App Control chặn chạy, quá trình bàn giao sẽ dừng lại. Hãy kiểm tra tính toàn vẹn của gói phát hành và nhật ký phần mềm bảo mật; khi cần thiết hãy đối chiếu lại liên kết cũ theo [Hướng dẫn nâng cấp tại chỗ](#nâng-cấp-tại-chỗ-trên-windows-413), rồi cập nhật bằng trình cài đặt chính thức có chữ ký tương ứng hoặc phương thức được quản trị viên cho phép.

Nếu sau khi cập nhật mà phiên bản vẫn không đổi, có thể xem bản ghi cuối cùng của `<DSH_HOME>/logs/official-installer/update-*/result.jsonl`. `waiting-for-exit` nghĩa là trợ lý vẫn đang đợi tiến trình desktop cũ thoát, `failed` ghi lại nguyên nhân thất bại, còn `installed` nghĩa là trình cài đặt trả về thành công và `FileVersion` của EXE mục tiêu cũng khớp kỳ vọng. Các bản cài chia gói và bản cài cần nâng quyền do trình cập nhật chính thức của DSH xử lý trực tiếp, vui lòng xem nhật ký của trình cài đặt chính thức.

### Quyền workspace và phiên làm việc

Phiên mới kế thừa quyền do máy chủ và người dùng lựa chọn. Mặc định giữ nguyên hàng rào tệp, sandbox tiến trình con và các bước kiểm tra phê duyệt liên quan tới mở rộng quyền của DSH. Các bản vá ghi đè quyền đã chọn tường minh trước đó vẫn do `tuning.extraPatches` quyết định.

Sau khi nâng cấp bấm **Áp dụng**, rồi thoát bình thường và mở lại DSH thủ công. Quá trình di chuyển lấy `.dshpurge.bak` bên cạnh tệp máy chủ làm đường cơ sở, chạy lại các bản vá cũ và đối chiếu với nội dung hiện tại, chỉ rút lại những thay đổi quyền chứng minh được là thuộc về plugin. Giữ nguyên các bản vá đã xác minh khác và profile người dùng; không ghi đè lựa chọn quyền đã lưu trong các phiên lịch sử. Khi gặp bản sao lưu sứt mẻ, liên kết hoặc thay đổi không thể quy kết, xem đường dẫn và lỗi trong chi tiết bản vá, giữ lại tệp và bản sao lưu để đối chiếu.

Nghiệm thu quyền cần kiểm tra đồng thời cả công cụ tệp và tiến trình con lệnh. Chế độ "Ghi trong workspace" của DSH còn cho phép các thư mục ghi bổ sung do máy chủ chỉ định rõ và thư mục tạm của nền tảng; khi xác minh vượt ranh giới hãy dùng vị trí nằm ngoài các thư mục này.
