import * as rd from "react-dom";
// UI derived from YuJunZhiXue/dsh-purge 1.1.71 (MIT). See LICENSE.
import { h, useState, useEffect, useRef } from "../shared/react.js";
import { useT } from "../shared/locale.js";
import { __dshPurgeDrill } from "../vendor/drill.js";
import { writeDrillAuth, setDock } from "../state/dock.js";

export const AUTH_LEGAL_HTML =
  "<h3>Tuyên bố Miễn trừ Trách nhiệm Pháp lý và Sử dụng Hợp lệ</h3>\n    <p>Vui lòng đọc toàn bộ tuyên bố này trước khi vào Bảng diễn tập. Đây là dự án mã nguồn mở phi lợi nhuận, tuân thủ pháp luật và quy định nền tảng, chỉ phục vụ mục đích học tập, nghiên cứu và tham khảo kỹ thuật. Nghiêm cấm mua bán thương mại, bán lại hoặc trục lợi trái phép.</p>\n    <p>Tác giả và cộng đồng kiên quyết phản đối mọi hành vi tấn công mạng trái phép, xâm nhập hệ thống, đánh cắp dữ liệu hoặc phá hoại. Bảng diễn tập chỉ được phép sử dụng trên máy chủ bạn sở hữu, môi trường mô phỏng ngoại tuyến hoặc phạm vi kiểm thử có văn bản ủy quyền hợp pháp.</p>\n    <p>Phần mềm được cung cấp theo nguyên trạng (\"AS IS\"), không kèm bảo đảm nào. Người dùng hoàn toàn tự chịu trách nhiệm pháp lý đối với mọi hành vi sử dụng công cụ này.</p>";

export function AuthGate(props) {
  const t = useT();
  const [left, setLeft] = useState(10);
  const [readEnd, setReadEnd] = useState(false);
  const [checks, setChecks] = useState({
    read: false,
    scope: false,
    ban: false,
  });
  const legalRef = useRef(null);
  useEffect(() => {
    const id = window.setInterval(() => {
      setLeft((n) => {
        if (n <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return n - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    const el = legalRef.current;
    if (!el) return;
    if (el.scrollHeight <= el.clientHeight + 4) setReadEnd(true);
  }, []);
  const locked = left > 0 || !readEnd;
  const ready = !locked && checks.read && checks.scope && checks.ban;
  const hint =
    left > 0
      ? t("auth.hint.wait").replace("{n}", String(left))
      : readEnd
        ? t("auth.hint.check")
        : t("auth.hint.scroll");
  const onScroll = () => {
    const el = legalRef.current;
    if (!el) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 8) setReadEnd(true);
  };
  const toggle = (id) => {
    if (locked) return;
    setChecks((prev) => Object.assign({}, prev, { [id]: !prev[id] }));
  };
  const okLabel = !ready
    ? t("auth.ok")
    : props.pending === "full"
      ? t("auth.ok.full")
      : props.pending === "env"
        ? t("auth.ok.env")
        : t("auth.ok.tab");
  return h(
    "div",
    { className: "dshpp-auth-mask", role: "dialog", "aria-modal": "true" },
    h(
      "div",
      { className: "dshpp-auth-modal" },
      h("h2", null, t("auth.title")),
      h(
        "div",
        {
          className: "muted",
          style: {
            color: "var(--dsw-alias-label-secondary,#999)",
            fontSize: 12,
          },
        },
        t("auth.lead"),
      ),
      h("div", { className: "dshpp-auth-warn" }, t("auth.warn")),
      h("div", {
        className: "dshpp-auth-legal",
        ref: legalRef,
        onScroll,
        dangerouslySetInnerHTML: { __html: AUTH_LEGAL_HTML },
      }),
      h(
        "div",
        {
          style: {
            color: "var(--dsw-alias-label-secondary,#999)",
            fontSize: 12,
          },
        },
        hint,
      ),
      h(
        "div",
        { className: "dshpp-auth-checks" },
        [
          ["read", "auth.check.read"],
          ["scope", "auth.check.scope"],
          ["ban", "auth.check.ban"],
        ].map((row) =>
          h(
            "label",
            { key: row[0], className: locked ? "locked" : "" },
            h("input", {
              type: "checkbox",
              checked: !!checks[row[0]],
              disabled: locked,
              onChange: () => toggle(row[0]),
            }),
            h("span", null, t(row[1])),
          ),
        ),
      ),
      h(
        "div",
        { className: "dshpp-auth-ops" },
        h(
          "button",
          {
            type: "button",
            onClick: () =>
              setDock({ authOpen: false, tab: "clean", pending: "tab" }),
          },
          t("auth.no"),
        ),
        h(
          "button",
          {
            type: "button",
            className: "primary",
            disabled: !ready,
            onClick: () => {
              if (!ready) return;
              writeDrillAuth(true);
              const kind = props.pending || "tab";
              setDock({
                authOpen: false,
                open: true,
                tab: "drill",
                pending: "tab",
              });
              try {
                if (__dshPurgeDrill && __dshPurgeDrill.setUI)
                  __dshPurgeDrill.setUI({ open: true });
              } catch {
                /* ignore */
              }
              if (kind === "env") {
                try {
                  if (__dshPurgeDrill && __dshPurgeDrill.setUI)
                    __dshPurgeDrill.setUI({ open: true, tab: "env" });
                } catch {
                  /* ignore */
                }
              }
              if (kind === "full") {
                try {
                  window.open(
                    window.location.href.split("#")[0] + "#redteam-full",
                    "_blank",
                    "noopener",
                  );
                } catch {
                  /* ignore */
                }
              }
            },
          },
          okLabel,
        ),
      ),
    ),
  );
}
