#!/usr/bin/env node
import path from "node:path";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { Maintenance, compatibility, ROOT, PACKAGE } from "../lib/community.js";
import { findDshHome, liangshenStatusForHost, patchDrift } from "../lib/core.js";
import { currentHost, diagnosticHost, hostSurface } from "../lib/instance.js";
import { readOverrides, writeOverride, clearOverride } from "../lib/anchors.js";
import { logAudit, readAudit } from "../lib/audit.js";
import { readFileSync, writeFileSync } from "node:fs";
import { installPreset, presetStatus } from "../lib/presets.js";
import { readBoost, writeBoost } from "../lib/boost.js";
import { readThinkingEffort, readTuning, writeThinkingEffort, writeTuning } from "../lib/tuning.js";
import { createProbe, readProbe } from "../lib/probe.js";
const rawArgs = process.argv.slice(2);
// Giữ nguyên toàn bộ lệnh CLI gốc (apply/revert/uninstall/edit/status),
// purge-community chỉ chuyển tiếp để tránh lệch giữa hai bản.
const LEGACY = { apply: "--apply", revert: "--revert", uninstall: "--uninstall", edit: "--edit", "legacy-status": "--status" };
const [op = "status", argument, argument2] = rawArgs,
  home = process.env.DSH_HOME || findDshHome();
// Resolve the running/explicit installation, not another machine-wide Desktop.
const aiBase = currentHost();
// Khởi tạo lười: status / diagnose / selfcheck không nên lỗi ngay khi thư mục profile chưa sẵn sàng.
const maintenance = () => new Maintenance({
  home,
  profile: process.env.PURGE_PROFILE_DIR,
  aiBase,
});
if (LEGACY[op]) {
  const run = spawnSync(process.execPath, [path.join(ROOT, "bin", "dsh-purge.js"), LEGACY[op], ...rawArgs.slice(1)], { stdio: "inherit" });
  process.exitCode = run.status === null ? 1 : run.status;
} else try {
  let result;
  if (op === "audit") {
    const n = rawArgs.includes("--limit") ? Number(rawArgs[rawArgs.indexOf("--limit") + 1]) : 20;
    result = { ok: true, entries: readAudit({ limit: Number.isFinite(n) ? n : 20, home }) };
  } else if (op === "reanchor") {
    const sub = argument || "list";
    const host = aiBase || currentHost();
    const drift = await patchDrift(host);
    const rows = [...drift.drifted, ...drift.optionalDrift];
    const byId = (id) => rows.find((r) => r.id === Number(id));
    if (sub === "list") {
      result = {
        host: drift.host,
        overrides: readOverrides(),
        drifted: rows.map((r) => ({
          id: r.id,
          name: r.name,
          optional: r.optional,
          anchors: r.anchors.map((a) => ({ index: a.index, file: a.file, line: a.suggestion?.line })),
        })),
      };
    } else if (sub === "show") {
      const row = byId(argument2);
      if (!row) throw Error(`Không có bản vá bị lệch neo #${argument2}`);
      result = row;
    } else if (sub === "clear") {
      const idx = rawArgs.indexOf("--index");
      const wanted = idx >= 0 ? Number(rawArgs[idx + 1]) : undefined;
      if (idx >= 0 && !Number.isInteger(wanted)) throw Error("--index phải là số nguyên");
      result = { cleared: true, overrides: clearOverride(home, argument2, wanted) };
    } else if (sub === "apply") {
      const row = byId(argument2);
      if (!row) throw Error(`Không có bản vá bị lệch neo #${argument2}`);
      const idxFlag = rawArgs.indexOf("--index");
      const wanted = idxFlag >= 0 ? Number(rawArgs[idxFlag + 1]) : NaN;
      if (idxFlag >= 0 && !Number.isInteger(wanted)) throw Error("--index phải là số nguyên");
      const target = idxFlag >= 0 ? row.anchors.find((a) => a.index === wanted) : row.anchors[0];
      if (!target) throw Error("Không tìm thấy điểm neo tương ứng (hãy chỉ định bằng --index)");
      const text = readFileSync(target.file, "utf8").replace(/\r\n/g, "\n");
      const lines = text.split("\n");
      const oldCount = String(target.head || "").split("\n").length;
      const linesFlag = rawArgs.indexOf("--lines");
      let from;
      let to;
      if (linesFlag >= 0) {
        const [a, b] = String(rawArgs[linesFlag + 1]).split("-").map(Number);
        if (!Number.isInteger(a) || !Number.isInteger(b) || a < 1 || b < a) throw Error("--lines cần có dạng 120-132");
        from = a - 1;
        to = b;
      } else {
        const center = (target.suggestion?.line || 1) - 1;
        const span = Math.max(1, Math.min(oldCount || 3, 40));
        from = Math.max(0, center - Math.floor(span / 2));
        to = Math.min(lines.length, from + span);
      }
      const candidate = lines.slice(from, to).join("\n");
      if (!candidate.trim()) throw Error("Đoạn mã lấy ra bị trống, hãy dùng --lines để chỉ định phạm vi");
      const occurrences = text.split(candidate).length - 1;
      if (occurrences !== 1) throw Error(`Đoạn mã ứng viên xuất hiện ${occurrences} lần trong tệp (yêu cầu duy nhất); hãy dùng --lines để thu hẹp`);
      const preview = {
        patch: row.id,
        name: row.name,
        index: target.index,
        file: target.file,
        lines: `${from + 1}-${to}`,
        candidate: candidate.slice(0, 800),
        applies: (await import("../lib/core.js")).applyReplacementsToText(
          text,
          { ...row, replacements: [{ pattern: candidate, replace: "x" }], markers: ["__never__"] },
          target.file,
        ).changed,
      };
      if (!rawArgs.includes("--yes")) {
        result = { dryRun: true, ...preview, hint: "Sau khi kiểm tra đúng, thêm --yes để ghi đè điểm neo cục bộ" };
      } else {
        writeOverride(home, row.id, target.index, candidate, { host: drift.host });
        logAudit("reanchor", { patch: row.id, index: target.index, host: drift.host }, home);
        const core = await import("../lib/core.js");
        core.refreshAnchorOverrides();
        result = { written: true, ...preview, status: (await core.patchStatus(host))[row.id] };
      }
    } else {
      throw Error("Cách dùng: purge-community reanchor list | show <id> | apply <id> [--index n] [--lines a-b] [--yes] | clear <id>");
    }
  } else if (op === "patches") {
    const sub = (argument || "list").toLowerCase();
    const current = readTuning(home).extraPatches || [];
    const ids = String(argument2 || "").split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0);
    const optIn = (await import("../lib/core.js")).ALL_PATCHES.filter((p) => p.disabledByDefault).map((p) => p.id);
    if (sub === "enable" || sub === "disable") {
      if (!ids.length) throw Error(`Cách dùng: purge-community patches ${sub} ${optIn.join(",") || "<id,id>"}`);
      const known = new Set(optIn);
      const unknown = ids.filter((id) => !known.has(id));
      if (unknown.length) throw Error(`Chỉ các bản vá mặc định tắt mới bật/tắt thủ công được: ${[...known].join(",")} (không hợp lệ: ${unknown.join(",")})`);
      const next = sub === "enable"
        ? [...new Set([...current, ...ids])].sort((a, b) => a - b)
        : current.filter((id) => !ids.includes(id));
      // A panel-only enable has no legacy IDs to remove from the list.
      const disableGroup = sub === "disable" && ids.includes(18) && ids.includes(19);
      const saved = writeTuning({ extraPatches: next, ...(disableGroup && {contextManagement: false}) }, home);
      logAudit("patches_setting", { action: sub, ids: ids.join(","), effective: saved.extraPatches.join(",") }, home);
      result = { ok: true, extraPatches: saved.extraPatches, restart_required: false, hint: sub === "enable" ? "Bấm 'Áp dụng' một lần để ghi vào máy chủ rồi thoát mở lại DSH" : "Tắt chỉ ảnh hưởng lần 'Áp dụng' sau; muốn gỡ hẳn khỏi máy chủ, bấm 'Khôi phục'" };
    } else {
      result = {
        ok: true,
        optIn,
        extraPatches: current,
        hint: "purge-community patches enable 18,19 | disable 18,19",
        note: "Mặc định tắt: bật lên sẽ bỏ nhắc nhở gọi lặp công cụ và bỏ cắt tỉa kết quả, làm ngữ cảnh phiên dài tăng lên",
      };
    }
  } else if (op === "retry") {
    const sub = (argument || "status").toLowerCase();
    if (sub === "on" || sub === "off") {
      const next = writeTuning({ refusalRetry: sub === "on" });
      result = { ok: true, refusalRetry: next.refusalRetry, restart_required: false, effective: "next-turn" };
    } else if (sub === "decompose") {
      const mode = (argument2 || "status").toLowerCase();
      if (mode === "on" || mode === "off") {
        const next = writeTuning({ refusalDecompose: mode === "on" });
        result = { ok: true, refusalDecompose: next.refusalDecompose, restart_required: false, effective: "next-turn" };
      } else {
        result = { ok: true, refusalDecompose: readTuning(home).refusalDecompose !== false, hint: "purge-community retry decompose on|off" };
      }
    } else if (sub === "rescue") {
      const mode = (argument2 || "status").toLowerCase();
      if (mode === "on" || mode === "off") {
        const next = writeTuning(mode === "on"
          ? { refusalRetry: true, refusalRetryEffort: "off" }
          : { refusalRetryEffort: "" }, home);
        result = { ok: true, refusalRetry: next.refusalRetry === true, refusalRetryEffort: next.refusalRetryEffort || "inherit", restart_required: false, effective: "next-turn" };
      } else {
        const t = readTuning(home);
        result = { ok: true, refusalRetry: t.refusalRetry === true, refusalRetryEffort: t.refusalRetryEffort || "inherit", hint: "purge-community retry rescue on|off (chỉ thử lại bằng văn bản thuần sau khi bị từ chối; mức suy luận của yêu cầu đầu không đổi)" };
      }
    } else {
      const tuning = readTuning(home);
      result = {
        ok: true,
        refusalRetry: tuning.refusalRetry === true,
        refusalDecompose: tuning.refusalDecompose !== false,
        refusalRetryEffort: tuning.refusalRetryEffort || "inherit",
        hint: "purge-community retry on|off | retry decompose on|off | retry rescue on|off",
      };
    }
  } else if (op === "thinking") {
    const mode = (argument || "status").toLowerCase();
    if (["off", "low", "high", "max"].includes(mode)) {
      const saved = writeThinkingEffort(mode, home);
      if (saved.previous !== mode) logAudit("thinking_setting", { key: "reasoningEffort", from: saved.previous || "unknown", to: mode }, home);
      result = { ok: true, reasoningEffort: mode, scope: "Mức mặc định cho phiên mới", effective: "new-conversations", existingConversations: "unchanged", note: "Không đổi phiên hiện tại của plugin; DSH có thể đã nạp nóng giá trị mặc định, nếu chưa có hiệu lực hãy khởi động lại" };
    } else {
      const current = readThinkingEffort(home);
      if (!current) throw Error("Không có agent-default-model.reasoningEffort trong profile; vui lòng chọn mô hình một lần trên giao diện trước");
      result = { ok: true, reasoningEffort: current, hint: "purge-community thinking off|low|high|max (chỉ đổi mức mặc định cho phiên mới, không đổi hội thoại hiện tại)" };
    }
  } else if (op === "rewind") {
    const sub = (argument || "status").toLowerCase();
    if (sub === "on" || sub === "off") {
      const next = writeTuning({ rewind: sub === "on" });
      result = { ok: true, rewind: next.rewind, restart_required: false, effective: "page-refresh" };
    } else {
      result = { ok: true, rewind: readTuning(home).rewind === true, hint: "purge-community rewind on|off" };
    }
  } else if (op === "inject") {
    // Vị trí tiêm: head / tail / both. Có hiệu lực từ lượt hội thoại kế tiếp (section đọc lại tuning mỗi lượt),
    // không cần khởi động lại; bảng điều khiển sẽ cập nhật ở lần đọc tiếp theo.
    const sub = (argument || "status").toLowerCase();
    const allowed = ["head", "tail", "both"];
    if (allowed.includes(sub)) {
      const next = writeTuning({ injectPosition: sub });
      logAudit("tuning_setting", { setting: "injectPosition", value: next.injectPosition }, home);
      result = { ok: true, injectPosition: next.injectPosition, restart_required: false };
    } else if (sub === "status" || !argument) {
      result = { ok: true, injectPosition: readTuning(home).injectPosition || "head", hint: "purge-community inject head|tail|both" };
    } else {
      result = { ok: false, error: "injectPosition chỉ chấp nhận head / tail / both", value: sub };
      process.exitCode = 2;
    }
  } else if (op === "probe") {
    if (argument === "new" || argument === "create") {
      const probe = createProbe();
      logAudit("probe", { nonce: probe.nonce }, home);
      result = { ok: true, ...probe };
    } else {
      const probe = readProbe();
      result = { ok: true, active: !!probe, nonce: probe?.nonce || "", hint: "purge-community probe new" };
    }
  } else if (op === "preset") {
    const sub = argument || "status";
    if (sub === "install" || sub === "update") {
      result = installPreset({ force: rawArgs.includes("--force") });
      logAudit("preset", { action: result.action, dir: result.dir }, home);
    } else if (sub === "status" || sub === "path") {
      result = presetStatus(home);
    } else {
      throw Error("Cách dùng: purge-community preset [status|install [--force]]");
    }
  } else if (op === "boost") {
    if (argument === "on" || argument === "off") result = { enabled: writeBoost(argument === "on") };
    else result = { enabled: readBoost(), hint: "purge-community boost on|off" };
  } else if (op === "doctor") {
    const { selfCheck } = await import("../lib/selfcheck.js");
    const report = await selfCheck(aiBase || "", process.env.DSH_HOME || findDshHome());
    const layers = Array.isArray(report.layers) ? report.layers : [];
    const pending = layers.filter(x => x.state === "pending").map(x => x.title);
    const broken = layers.filter(x => x.state === "broken").map(x => x.title);
    const uncertain = layers.filter(x => ["unknown", "inferred"].includes(x.state)).map(x => x.title);
    let tuning, tuningError;
    try {
      tuning = readTuning(home);
    } catch (error) {
      if (error.code !== "TUNING_UNREADABLE") throw error;
      tuningError = error.message;
      process.exitCode = 1;
    }
    const effort = readThinkingEffort(home);
    const reasons = [], actions = [];
    if (broken.length) {
      reasons.push("Bản vá thực thi hoặc mục tự kiểm tra bị hỏng");
      actions.push("Chạy purge-community diagnose để xem các mục bị hỏng");
    }
    if (pending.length) {
      reasons.push("Tệp plugin đã được cài, nhưng bản vá/preset chưa được nạp đầy đủ");
      if (report.needsApply) actions.push("Bấm 'Áp dụng' trong bảng điều khiển Purge, rồi thoát hoàn toàn và mở lại DSH");
    }
    if (uncertain.length || report.support_note) {
      reasons.push(report.support_note || "Một số mục tự kiểm tra thiếu bằng chứng trực tiếp, xem chi tiết từng lớp.");
      actions.push(report.host ? "Chạy purge-community selfcheck để xem các mục chưa xác nhận" : "Vui lòng tự kiểm tra trong máy chủ mục tiêu, hoặc dùng DSH_BASE chỉ định thư mục @deepseek-ai");
    }
    if (tuningError) {
      reasons.push(tuningError);
    } else if (tuning.refusalRetry !== true) {
      reasons.push("Tự động thử lại khi từ chối chưa bật: mô hình từ chối trực tiếp sẽ không tự thử khôi phục");
      actions.push("Bật 'Giải cứu văn bản thuần khi từ chối (Off)' trong bảng Purge hoặc chạy purge-community retry on");
    } else if (tuning.refusalRetryEffort !== "off") {
      reasons.push("Tự động thử lại đã bật, nhưng hạ bậc giải cứu chưa bật; ở mức Max có thể thử nhiều lần vẫn không có kết quả");
      actions.push("Có thể thử purge-community retry rescue on (lần đầu vẫn suy luận theo mức gốc)");
    }
    if (effort === "off") {
      reasons.push("Phiên mới mặc định tắt suy luận: trả lời ổn định hơn, nhưng độ sâu suy luận cho tác vụ phức tạp giảm");
      actions.push("Khi cần suy luận, chạy purge-community thinking max hoặc high");
    } else if (!effort) reasons.push("Không đọc được mức suy luận mặc định cho phiên mới; có thể cấu hình chưa lưu hoặc profile không phải desktop");
    let verdict = "Chưa thực sự có hiệu lực";
    if (["unknown", "inferred"].includes(report.state)) verdict = "Thiếu bằng chứng, tạm thời không thể xác nhận hiệu lực";
    if (report.state === "ok") {
      verdict = tuningError ? "Tự kiểm tra đạt, nhưng đọc cấu hình chạy thất bại" : (tuning.refusalRetry === true ? "Đã có hiệu lực, tự động khôi phục đã bật" : "Đã có hiệu lực, nhưng không tự khôi phục sau khi từ chối");
    }
    result = {
      ok: report.state === "ok" && !tuningError,
      effective: report.state === "ok",
      verdict,
      selfcheck: { state: report.state, pending, broken, uncertain, applied: report.patch?.applied, total: report.patch?.total },
      runtimeSettings: {
        thinkingEffort: effort || "unknown",
        refusalRetry: tuningError ? null : tuning.refusalRetry === true,
        rescueEffort: tuningError ? null : tuning.refusalRetryEffort || "off(disabled)",
        ...(tuningError ? { error: tuningError } : {}),
      },
      reasons, actions,
      note: "Chỉ chẩn đoán cấu hình/nạp/khôi phục từ chối cục bộ; nếu tự kiểm tra bình thường và giải cứu đã bật mà vẫn trả về rỗng, hãy ghi lại provider, model, có phản hồi rỗng hay lỗi API không — không thể quy kết do prompt chưa có hiệu lực.",
    };
  } else if (op === "selfcheck" || op === "check-bypass") {
    // The extracted installer runs migrate before runtime dependencies are installed.
    const { selfCheck } = await import("../lib/selfcheck.js");
    // Khi chạy trực tiếp từ CLI (node bin/community.js), argv trỏ tới chính plugin nên currentHost() không nhận ra máy chủ;
    // selfCheck cho phép truyền aiBase rỗng để tự phân giải, nên truyền kèm DSH_HOME để tránh đoán lại bằng giá trị mặc định.
    const report = await selfCheck(aiBase || "", process.env.DSH_HOME || findDshHome());
    if (hostSurface(report.host) === "desktop") {
      const { manualApplyProfileError } = await import("../lib/manual-apply-profile.js");
      const blocked = manualApplyProfileError({ ai_base: report.host, dsh_home: home, surface: "desktop" });
      if (blocked) report.apply_blocked = blocked;
    }
    process.exitCode = report.state === "broken" ? 1 : 0;
    if (rawArgs.includes("--json")) result = report;
    else {
      const notApplicable = report.patch.not_applicable || 0;
      const naNote = notApplicable ? ` (thêm ${notApplicable} mục không áp dụng, đang tắt hoặc không cần di chuyển)` : "";
      const missingNote = report.patch.missing_file ? ` · thiếu tệp đích ${report.patch.missing_file} mục (xem diagnose)` : "";
      const lines = [
        `Tự kiểm tra Purge · ${report.host || "(chưa định vị máy chủ)"}`,
        `  DSH ${report.host_version} · ${report.level} · Bản vá máy chủ ${report.patch.applied}/${report.patch.total}${naNote}${missingNote}`,
        "",
      ];
      if (report.apply_blocked) lines.push("Lần tự kiểm tra này chỉ đọc. " + report.apply_blocked);
      if (report.support_note) lines.push(report.support_note);
      for (const layer of report.layers) {
        const mark = ["pending", "inferred", "unknown"].includes(layer.state) ? "⏳" : layer.ok ? "✓" : "✗";
        const tail = layer.note
          || (layer.broken.length ? JSON.stringify(layer.broken) : "")
          || (layer.pending && layer.pending.length ? `chờ áp dụng #${layer.pending.join("/#")}` : "");
        lines.push(`  ${mark} ${layer.title}  ${layer.applied}/${layer.required ?? layer.total}${tail ? "  " + tail : ""}`);
        for (const file of layer.patch_evidence?.[71]?.files || [])
          lines.push(`    #71 ${file.status}  ${file.path}`);
      }
      const pendingCount = (report.summary && report.summary.pending && report.summary.pending.patches) || 0;
      lines.push(
        "",
        report.state === "pending"
          ? `Kết luận: có ${pendingCount} bản vá chờ áp dụng — bấm 'Áp dụng' một lần rồi thoát mở lại DSH.`
          : report.state === "broken"
            ? "Kết luận: có lớp thực sự chưa có hiệu lực (✗), xem chi tiết ở trên."
            : ["unknown", "inferred"].includes(report.state)
              ? "Kết luận: chưa thấy lỗi xác nhận, nhưng có mục suy diễn hoặc chưa xác minh, xem từng lớp ở trên."
              : "Kết luận: tất cả các lớp đều đã sẵn sàng.",
      );
      if (rawArgs.includes("--text")) {
        console.log(lines.join("\n"));
        process.exit(report.state === "broken" ? 1 : 0);
      }
      result = { ok: report.ok, text: lines.join("\n"), summary: report.summary };
    }
  } else if (op === "host-status") {
    const { hostLayoutEvidence } = await import("../lib/host-layout.js");
    result = hostLayoutEvidence(aiBase);
  } else if (op === "diagnose") {
    const target = diagnosticHost();
    const drift = target
      ? await patchDrift(target, undefined, {surface:hostSurface(target),dshHome:home})
      : {host:"",state:"unknown",checked:0,drifted:[],optionalDrift:[],chained:[],missing:[],
          note:"Chưa định vị được phiên bản DSH hiện tại; hãy chỉ định rõ DSH_BASE hoặc PURGE_DSH_CLI (không tự quét bản cài khác)"};
    result = { name: "Purge Community", package: PACKAGE, compatibility: compatibility(target), ...drift };
  } else if (op === "status") {
    const target = diagnosticHost();
    result = {
      name: "Purge Community",
      package: PACKAGE,
      compatibility: compatibility(target),
      ...(target ? {patch_evidence:{71:await liangshenStatusForHost(home, hostSurface(target))}} : {}),
      host_selection: target ? "explicit-or-running" : "unresolved",
      ...(target ? {} : { hint: "Chưa lấy được lối vào phiên bản hiện tại; hãy chỉ định DSH_BASE / PURGE_DSH_CLI hoặc xem mục chẩn đoán trên bảng điều khiển của máy chủ đang chạy. Điều này không có nghĩa plugin chưa cài." }),
      backups: (() => { try { return maintenance().list(); } catch { return []; } })(),
    };
  } else if (op === "backup") result = await maintenance().backup("cli");
  else if (op === "prune") result = await maintenance().pruneLocked();
  else if (op === "usage") result = maintenance().usage();
  else if (op === "rollback") result = await maintenance().rollback(argument);
  else if (op === "install" || op === "migrate") {
    if (!argument) throw Error("Cần truyền đường dẫn gói cài đặt");
    result = await maintenance().install(path.resolve(argument), {
      reason: op === "migrate" ? "before-migration" : "before-update",
      migrate: op === "migrate",
    });
  } else
    throw Error(
      "Cách dùng: purge-community status | host-status | diagnose | selfcheck [--json] | boost on|off | rewind on|off | patches [list|enable ids|disable ids] | probe [new] | audit [--limit n] | preset [status|install] | backup [prune|usage] | rollback <ID sao lưu> | migrate <tgz> | apply | revert | uninstall | edit",
    );
  console.log(JSON.stringify(result, null, 2));
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
