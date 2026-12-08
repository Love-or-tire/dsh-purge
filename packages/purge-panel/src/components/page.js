// Full-page shell for the left sidebar entry. Replaces the old right-sidebar
// drawer: same components, but laid out like a DSH settings page (host font,
// host tokens, one column, explanations in "?" tips instead of paragraphs).
import { h, useState, useCallback } from "../shared/react.js";
import { PURGE_CSS, NATIVE_CSS, PAGE_CSS } from "../styles/index.js";
import { compatibilityLevelText, useT } from "../shared/locale.js";
import { InjectSettings } from "./inject-settings.js";
import { Btn, HelpTip } from "./primitives.js";
import { patchEvidence, patchGroupCounts } from "./patch-status.js";
import { PurgifySection } from "./settings-form.js";
import { RulesSection } from "./rules.js";
import { SkillsSection } from "./skills.js";
import { CommunityMaintenance, StatusExtras } from "./maintenance.js";
import { __dshPurgeDrill } from "../vendor/drill.js";
import { readDrillAuth, setDock, requestDrill } from "../state/dock.js";

const TABS = [
  ["status", "Trạng thái", "Tương thích máy chủ, bản vá, tự kiểm tra"],
  ["prompt", "Prompt", "Nội dung tiêm prompt và đoạn tăng cường"],
  ["rules", "Quy tắc", "Bộ quy tắc và chính sách workspace"],
  ["skills", "Kỹ năng", "Danh mục kỹ năng DSH"],
  ["drill", "Diễn tập", "Diễn tập Red Team và thích ứng môi trường"],
  ["more", "Thêm", "Giao diện phiên và cài đặt máy chủ"],
];

function PurgeGlyph({ size = 18 } = {}) {
  return h(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.6,
      "aria-hidden": true,
    },
    h("path", { d: "M12 3l7 3v6c0 4.2-2.9 7.4-7 9-4.1-1.6-7-4.8-7-9V6l7-3z" }),
    h("path", { d: "M9.5 12.2l1.8 1.8 3.4-3.6" }),
  );
}

export function StatusStrip({ info }) {
  const t = useT();
  const evidence = patchEvidence(info);
  const counts =
    evidence.kind === "detail" ? patchGroupCounts(evidence.rows) : null;
  const compat = info?.compatibility || {};
  const level = compat.level || "";
  const ok = level === "qualified";
  return h(
    "div",
    { className: "dshpp-strip" },
    h(
      "span",
      { className: "dshpp-strip-item" },
      h("i", {
        className: "dshpp-dot " + (ok ? "is-ok" : level ? "is-warn" : ""),
      }),
      "DSH ",
      h("b", null, compat.host_version || "…"),
      compat.cli_version &&
        compat.cli_version !== "unknown" &&
        compat.cli_version !== compat.host_version
        ? h("small", null, " · CLI ", compat.cli_version)
        : null,
    ),
    h(
      "span",
      { className: "dshpp-strip-item" },
      "Mức tương thích ",
      h(
        "b",
        null,
        level
          ? compatibilityLevelText(t, level)
          : info?.ok === false
            ? "Đọc thất bại"
            : "Đang kiểm tra",
      ),
      h(
        HelpTip,
        { title: "Mức tương thích" },
        compat.message ||
          "Đọc phiên bản thành phần máy chủ để kết luận. qualified nghĩa là các điểm neo bản vá đã được kiểm thử hồi quy.",
      ),
    ),
    h(
      "span",
      { className: "dshpp-strip-item" },
      "Số bản vá ghi đĩa ",
      h(
        "b",
        null,
        counts
          ? `${counts.applied}/${counts.denom}`
          : t("evidence." + evidence.kind),
        counts?.na > 0 ? ` · ${counts.na} mục không áp dụng` : "",
      ),
      h(
        HelpTip,
        { title: "Bản vá máy chủ" },
        "Chỉ đếm số mục đã ghi thực tế khi có chi tiết từng mục. Một phần, thiếu hoặc lỗi đọc không tính là đã ghi.",
      ),
    ),
    h(
      "span",
      { className: "dshpp-strip-item" },
      "Plugin ",
      h("b", null, info?.plugin_version || __PANEL_VERSION__),
    ),
  );
}

/** 磁盘归档与进程入口分别呈现；不能从磁盘写入推断运行时已加载。 */
export function LayoutNotice({ info }) {
  if (!info || (!info.asar_still_sealed && !info.host_layout)) return null;
  if (info.host_layout?.family === "tauri") {
    return h(
      "p",
      { className: "dshpp-note", role: "status" },
      info.host_layout.note,
    );
  }
  const sealed = info.asar_still_sealed === true;
  const note =
    info.host_layout?.note ||
    "Đĩa đích vẫn còn app.asar; chưa xác nhận nguồn nạp của tiến trình hiện tại.";
  const handoff = info.asar_handoff
    ? ` Trạng thái thay gói: ${{ not_scheduled: "Chưa áp dụng: bấm «Áp dụng» để lên lịch thay gói", archive_reappeared: "Gói lưu trữ xuất hiện lại, bản ghi thay gói cũ không còn hiệu lực", backup_missing: "Thiếu bản sao lưu gói gốc, vui lòng xem chẩn đoán", unknown_target: "目标实例未确定", unreadable: "换包记录不可读，请检查诊断", starting: "助手启动中（尚未确认就绪）", ready: "助手已就绪", waiting_for_quit: "等待完整退出（macOS ⌘Q / Windows 系统托盘）", waiting_for_unlock: "等待归档解锁", moving: "正在保留原归档", complete: "换包完成，请手动打开 DSH", already_unsealed: "归档已移走，请手动打开 DSH", failed: "失败，请查看诊断并按恢复文档操作", expired: "等待超时，请重新应用或按恢复文档操作", helper_stopped: "助手意外结束，请重新应用或按恢复文档操作" }[info.asar_handoff.phase] || info.asar_handoff.phase}。`
    : "";
  const failure = info.asar_handoff?.error;
  const detail = info.asar_handoff?.detail
    ? ` Chi tiết: ${info.asar_handoff.detail}${failure?.win32_code != null ? ` (Lỗi Windows ${failure.win32_code})` : ""}`
    : "";
  const layout = info.host_layout;
  if (
    info.ok !== false &&
    info.surface === "web" &&
    layout?.disk?.surface === "web" &&
    layout.state === "unknown_runtime" &&
    layout.process?.entry_layout === "unknown" &&
    layout.process.matches_target === null &&
    layout.disk.archive_exists === null &&
    layout.disk.unpacked_exists === null &&
    !info.desktop_exe &&
    !info.desktop_install &&
    !sealed &&
    !layout.errors?.length &&
    info.asar_handoff?.phase === "unknown_target" &&
    !info.asar_handoff.error &&
    !info.asar_handoff.detail
  ) {
    return h(
      "details",
      { className: "dshpp-layout-details" },
      h("summary", null, "Trạng thái thay gói: Không áp dụng (máy chủ Web)"),
      h(
        "p",
        { className: "dshpp-note" },
        "Dịch vụ Web không cần thay gói Desktop. Chẩn đoán gốc: ",
        layout.state,
        " / ",
        info.asar_handoff.phase,
      ),
    );
  }
  const confirmed =
    info.host_layout?.state === "unpacked_entry" &&
    info.host_layout?.process?.matches_target === true &&
    info.host_layout?.disk?.archive_exists === false;
  const diskNote =
    info.host_layout?.disk?.archive_exists === true
      ? " Đĩa đích vẫn còn app.asar."
      : "";
  if (sealed || !confirmed) {
    return h(
      "p",
      { className: "dshpp-warn", role: "status" },
      note,
      diskNote,
      handoff,
      detail,
    );
  }
  // 换包正常时只留一行确认，说明折进 details：它讲的是"入口不代表已重载"，
  // 属于常驻解释，不该每次都占一行注意力。
  return h(
    "details",
    { className: "dshpp-layout-details" },
    h("summary", null, "✓ Đã khởi chạy từ thư mục giải nén (thay gói xong)"),
    h("p", { className: "dshpp-note" }, note, diskNote, handoff, detail),
  );
}

/** 界面与后端不是同一份包时，必须显眼提示——否则用户会以为设置没生效。 */
export function VersionNotice({ info }) {
  if (info && info.ok === false) {
    return h(
      "p",
      { className: "dshpp-warn", role: "status" },
      `Đọc trạng thái thất bại: ${info.error || "API không khả dụng"}. Chưa rõ trạng thái máy chủ và bản vá, hãy bấm Làm mới để thử lại.`,
    );
  }
  const backend = info?.plugin_version;
  if (!backend || backend === __PANEL_VERSION__) return null;
  return h(
    "p",
    { className: "dshpp-warn", role: "status" },
    `Bản backend ${backend}; giao diện ${__PANEL_VERSION__}. Khi lệch phiên bản, cài đặt có thể không có hiệu lực; hãy cập nhật đồng bộ rồi khởi động lại DSH.`,
  );
}

export function PurgePage() {
  const t = useT();
  const [tab, setTab] = useState("status");
  const [visited, setVisited] = useState({ status: true });
  const [info, setInfo] = useState(null);
  const select = (id) => {
    setTab(id);
    setVisited((v) => Object.assign({}, v, { [id]: true }));
  };
  const mergeInfo = useCallback((s) => s && setInfo(s), []);
  const active = TABS.find((row) => row[0] === tab) || TABS[0];
  return h(
    "div",
    { className: "dshpp-page" },
    h("style", null, PURGE_CSS + NATIVE_CSS + PAGE_CSS),
    h(
      "header",
      { className: "dshpp-page-head" },
      h("span", { className: "dshpp-page-glyph" }, h(PurgeGlyph, { size: 20 })),
      h(
        "div",
        { className: "dshpp-page-title" },
        h("h1", null, "Purge"),
        h(
          "p",
          null,
          active[2],
          __COMMUNITY__
            ? h(
                "span",
                { className: "dshpp-page-ver" },
                "Bản cộng đồng " + __PANEL_VERSION__,
              )
            : null,
        ),
      ),
    ),
    h(VersionNotice, { info }),
    h(LayoutNotice, { info }),
    h(
      "nav",
      { className: "dshpp-page-tabs", role: "tablist" },
      TABS.map(([id, label]) =>
        h(
          "button",
          {
            key: id,
            type: "button",
            role: "tab",
            "aria-selected": tab === id ? "true" : "false",
            className: tab === id ? "is-on" : "",
            onClick: () => select(id),
          },
          label,
        ),
      ),
    ),
    h(
      "div",
      { className: "dshpp-page-body" },
      h(
        "div",
        { hidden: tab !== "status", className: "dshpp-sec" },
        h(StatusStrip, { info }),
        h(PurgifySection, {
          page: "status",
          active: tab === "status",
          onStatus: mergeInfo,
        }),
        h(StatusExtras),
        h(CommunityMaintenance, { localVersion: info?.plugin_version || "" }),
      ),
      h(
        "div",
        { hidden: tab !== "prompt", className: "dshpp-sec" },
        visited.prompt ? h(PurgifySection, { page: "prompt" }) : null,
        visited.prompt ? h(InjectSettings) : null,
      ),
      h(
        "div",
        { hidden: tab !== "rules", className: "dshpp-sec" },
        visited.rules ? h(RulesSection) : null,
      ),
      h(
        "div",
        { hidden: tab !== "skills", className: "dshpp-sec" },
        visited.skills ? h(SkillsSection) : null,
      ),
      h(
        "div",
        { hidden: tab !== "more", className: "dshpp-sec" },
        visited.more ? h(PurgifySection, { page: "more" }) : null,
      ),
      tab === "drill"
        ? h(
            "div",
            { className: "dshpp-sec dshpp-page-drill" },
            __dshPurgeDrill && __dshPurgeDrill.CSS
              ? h("style", { "data-dsh-purge-drill": "1" }, __dshPurgeDrill.CSS)
              : null,
            readDrillAuth()
              ? h(__dshPurgeDrill.Panel, { embedded: true })
              : h(
                  "div",
                  { className: "dshpp-card" },
                  h(
                    "p",
                    { className: "dshpp-muted" },
                    "Bảng diễn tập cần xác nhận ủy quyền một lần trước khi dùng.",
                  ),
                  h(
                    Btn,
                    {
                      kind: "primary",
                      onClick: () => {
                        setDock({ tab: "drill", authOpen: true });
                        requestDrill("auth");
                      },
                    },
                    "Đi ủy quyền",
                  ),
                ),
          )
        : null,
    ),
    h(
      "footer",
      { className: "dshpp-page-foot" },
      __COMMUNITY__
        ? "Duy trì độc lập từ YuJunZhiXue/dsh-purge 1.1.71 · MIT · Giữ nguyên ghi công tác giả gốc"
        : "Giao diện duy trì độc lập · Dựa trên YuJunZhiXue/dsh-purge 1.1.71 (MIT)",
    ),
  );
}

export { PurgeGlyph };
