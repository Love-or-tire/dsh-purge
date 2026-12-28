// Portalled rows belong to PresetPicker on newer hosts. Its CSS module is
// independent of the new-session and composer triggers, even in the same app.
const bindings = new WeakMap();

const VI_PRESET_NAMES = {
  梁神模式: "Chế độ Liangshen",
  红队模式: "Chế độ RedTeam",
  无限制模式: "Chế độ Không giới hạn",
  "无限制模式 · 子任务": "Chế độ Không giới hạn · Tác vụ con",
  "无限制模式 · Tác vụ con": "Chế độ Không giới hạn · Tác vụ con",
};

const VI_PRESET_DESCRIPTIONS = {
  "那模式一启动，使用者当场双腿一软瘫坐在地，仿佛看见原子弹爆炸——三秒，三辈子的代码，外加文言文、二进制、摩斯电码三语解说轮番轰炸，凡人最后只能趴在地上用下巴磕出两个字:梁神！":
    "Chế độ tối giản hiệu năng cao của Liangshen: nạp công cụ phân trang theo nhu cầu, ngữ cảnh gọn nhẹ, phản hồi siêu tốc và hỗ trợ cộng tác đa tác nhân (Agent Teams).",
  "攻防演练模式：发送一个靶标单位名称即可拉起红队智能体。内置主会话 + 信息收集/资产梳理/漏洞发现/漏洞利用/内网渗透五个执行角色（并发最多 3 个），资产测绘落入 SQLite 资产库，技能库可自行配置。":
    "Chế độ diễn tập tấn công/phòng thủ: chỉ cần gửi tên đơn vị mục tiêu để khởi chạy tác nhân RedTeam. Tích hợp sẵn phiên chính + 5 vai trò thực thi (thu thập thông tin / phân loại tài sản / phát hiện lỗ hổng / khai thác lỗ hổng / xâm nhập mạng nội bộ, tối đa 3 luồng song song), dữ liệu tài sản lưu vào kho SQLite và kho kỹ năng có thể tự cấu hình.",
  "dsh-purge 自带骨架：操作者意图优先、不重复声明边界；工具面沿用标准集，web 抓取由补丁打开。适合把「拦截」交给宿主补丁、把「角色」留给这个预设。":
    'Bộ khung tích hợp sẵn của dsh-purge: ưu tiên ý định người vận hành, không lặp lại tuyên bố ranh giới; dùng bộ công cụ tiêu chuẩn, web fetch được mở qua bản vá. Phù hợp để giao phần "chặn lọc" cho bản vá máy chủ và giữ phần "vai trò" cho preset này.',
};

function localizePresetName(text) {
  if (!text) return text;
  if (Object.hasOwn(VI_PRESET_NAMES, text)) return VI_PRESET_NAMES[text];
  if (text.startsWith("无限制模式 · ")) {
    return (
      "Chế độ Không giới hạn · " +
      text
        .slice("无限制模式 · ".length)
        .replace(/^子任务/, "Tác vụ con")
        .replace(/（历史兼容 · ([^）]+)）$/, " (tương thích cũ · $1)")
    );
  }
  return text;
}

function localizePresetDescription(text) {
  if (!text) return text;
  if (Object.hasOwn(VI_PRESET_DESCRIPTIONS, text))
    return VI_PRESET_DESCRIPTIONS[text];
  if (text.includes("无限制模式")) {
    return text.replace(/无限制模式/g, "Chế độ Không giới hạn");
  }
  return text;
}

const VI_PLUGIN_META_TEXT = {
  "LiangShen mode": "Chế độ Liangshen",
  "A minimal preset with its new-session switch.":
    "Preset tối giản kèm công tắc chuyển nhanh ở màn hình phiên mới.",
};

function localizeSeatLabels(doc) {
  for (const el of doc.querySelectorAll('[class*="_seatLabel"]')) {
    const raw = el.textContent;
    const next = localizePresetName(raw);
    if (next && next !== raw) el.textContent = next;
  }
  for (const el of doc.querySelectorAll("h1, h2, h3, p, span, div")) {
    if (el.childElementCount !== 0) continue;
    const raw = el.textContent?.trim();
    if (raw && Object.hasOwn(VI_PLUGIN_META_TEXT, raw)) {
      el.textContent = VI_PLUGIN_META_TEXT[raw];
    }
  }
}

function field(root, suffix) {
  const element = root.querySelector(`[class*="${suffix}"]`);
  const token =
    element && [...element.classList].find((x) => x.endsWith(suffix));
  if (token && token.length > suffix.length)
    return { element, prefix: token.slice(0, -suffix.length) };
}

export function bindPresetMenu(doc, listPresets) {
  let turn = 0;
  let cleanup = () => {};
  function cancel() {
    turn++;
    cleanup();
  }
  // A native popup has no profile ID. During an overlapping host mount leave
  // it untouched rather than using a roster from another connection.
  const owners = bindings.get(doc) ?? new Set();
  for (const reset of owners) reset();
  owners.add(cancel);
  bindings.set(doc, owners);

  function open(event) {
    if (owners.size !== 1) return;
    const trigger = event.target.closest?.('button[aria-haspopup="menu"]');
    if (trigger?.getAttribute("aria-expanded") !== "false") return;
    const seat = field(trigger, "_seatLabel");
    if (!seat || !trigger.classList.contains(seat.prefix + "_seat")) return;
    const previous = new Set(doc.querySelectorAll('[role="menu"]'));
    const revision = ++turn;
    cleanup();
    const active = () =>
      revision === turn &&
      trigger.isConnected &&
      trigger.getAttribute("aria-expanded") === "true";
    doc.defaultView.setTimeout(async () => {
      if (!active()) return;
      const menus = [...doc.querySelectorAll('[role="menu"]')].filter(
        (menu) => !previous.has(menu) && field(menu, "_itemName"),
      );
      if (menus.length !== 1) return;
      const menu = menus[0];
      let rows;
      try {
        rows = (await listPresets())?.value?.presets;
      } catch {
        return;
      }
      if (!Array.isArray(rows) || !active() || !menu.isConnected) return;
      const hidden = new Set();
      function restore(button) {
        button.disabled = false;
        button.removeAttribute("data-purge-collapsed-alias");
        hidden.delete(button);
      }
      function reconcile() {
        const rendered = new Map();
        for (const button of menu.querySelectorAll('button[role="menuitem"]')) {
          if (button.closest('[role="menu"]') !== menu) continue;
          const title = field(button, "_itemName");
          if (!title || button.getAttribute("aria-disabled") === "true")
            continue;
          const descEl = button.getElementsByClassName(
            title.prefix + "_itemDesc",
          )[0];
          const rawName =
            title.element.getAttribute("data-purge-orig-name") ||
            title.element.textContent;
          const rawDesc =
            descEl?.getAttribute("data-purge-orig-desc") ||
            descEl?.textContent;
          if (rawName && !title.element.hasAttribute("data-purge-orig-name")) {
            title.element.setAttribute("data-purge-orig-name", rawName);
          }
          if (descEl && rawDesc && !descEl.hasAttribute("data-purge-orig-desc")) {
            descEl.setAttribute("data-purge-orig-desc", rawDesc);
          }
          const viName = localizePresetName(rawName);
          if (viName && title.element.textContent !== viName) {
            title.element.textContent = viName;
          }
          const viDesc = localizePresetDescription(rawDesc);
          if (descEl && viDesc && descEl.textContent !== viDesc) {
            descEl.textContent = viDesc;
          }
          if (!rawName || !rawDesc || (button.disabled && !hidden.has(button)))
            continue;
          const matches = rows.filter(
            (row) =>
              (row?.name === rawName || row?.name === viName) &&
              (row.description === rawDesc || row.description === viDesc),
          );
          if (matches.length === 1) rendered.set(button, matches[0]);
        }
        const collapse = new Set();
        for (const [button, row] of rendered) {
          const suffix = /^unrestricted-child-([a-f0-9]{10})$/.exec(
            row.id,
          )?.[1];
          const markers = suffix
            ? [
                " (tương thích cũ · " + suffix + ")",
                "（历史兼容 · " + suffix + "）",
              ]
            : [];
          const marker = markers.find((m) => row.name?.endsWith(m));
          if (
            !suffix ||
            !marker ||
            row.broken !== undefined ||
            row.isDefault ||
            row.name === seat.element.textContent ||
            button.contains(doc.activeElement)
          )
            continue;
          const canonical = row.name.slice(0, -marker.length);
          if (
            (canonical.endsWith(" · Tác vụ con") ||
              canonical.endsWith(" · 子任务")) &&
            [...rendered.values()].some(
              (other) =>
                /^unrestricted-child-[a-f0-9]{10}$/.test(other.id) &&
                other.name === canonical &&
                other.description === row.description &&
                other.broken === undefined,
            )
          )
            collapse.add(button);
        }
        for (const button of hidden) if (!collapse.has(button)) restore(button);
        for (const button of collapse) {
          // DSH walks enabled buttons on arrow keys, including invisible rows.
          if (!button.disabled) button.disabled = true;
          button.setAttribute("data-purge-collapsed-alias", "");
          hidden.add(button);
        }
      }
      reconcile();
      const observer = new doc.defaultView.MutationObserver(() => {
        if (!active() || !menu.isConnected) cleanup();
        else reconcile();
      });
      observer.observe(menu, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["disabled", "aria-disabled"],
      });
      observer.observe(trigger, {
        attributes: true,
        attributeFilter: ["aria-expanded"],
      });
      observer.observe(doc.body, { childList: true });
      cleanup = () => {
        observer.disconnect();
        for (const button of hidden) restore(button);
        cleanup = () => {};
      };
    });
  }
  localizeSeatLabels(doc);
  const seatObserver =
    doc.defaultView?.MutationObserver && doc.body
      ? new doc.defaultView.MutationObserver(() => localizeSeatLabels(doc))
      : null;
  seatObserver?.observe(doc.body, {
    childList: true,
    subtree: true,
    characterData: true,
  });
  doc.addEventListener("click", open, true);
  return () => {
    cancel();
    seatObserver?.disconnect();
    owners.delete(cancel);
    doc.removeEventListener("click", open, true);
  };
}
