#!/usr/bin/env node

import * as core from "../lib/core.js";
import * as rules from "../lib/rules.js";

import { pathToFileURL } from "node:url";
import { realpathSync } from "node:fs";

function printStatus(state) {
  const out = [];
  out.push("Trạng thái dsh-purge / Status");
  out.push("  Máy chủ / surface " + (state.surface || "web"));
  out.push("  DSH_HOME          " + state.dsh_home);
  if (state.desktop_install) out.push("  Bản cài Desktop   " + state.desktop_install);
  if (state.ai_base) {
    out.push("  Gốc plugin / root " + state.ai_base);
    for (const [key, fp] of Object.entries(state.files)) {
      out.push(`    ${key.padEnd(22)} ${fp}`);
    }
  } else {
    out.push("  Gốc plugin / root " + core.missingAiBaseMessage());
  }
  out.push(`  Thư mục shim      ${state.shim_dir || "chưa tìm thấy / not found"}`);
  out.push(`  Sao lưu / backup  ${state.has_backup ? "có / yes" : "không / no"}`);
  out.push(`  Tệp tiêm prompt   ${state.override_path}`);
  out.push(`  Trạng thái tiêm   ${state.override_status}`);
  out.push("");
  out.push(`  Bản vá: ${state.patches_applied}/${core.ALL_PATCHES.length} đã áp dụng, ${state.patches_pending} chờ áp dụng`);
  for (const p of core.ALL_PATCHES) {
    const s = state.patch_status[p.id];
    const mark = s === "applied" ? "✓" : s === "pending" ? "✗" : "·";
    out.push(`    ${mark} [#${String(p.id).padEnd(2)}] ${p.name.padEnd(30)} ${p.layer}/${p.layer_en} — ${s}`);
    if (p.id === 71) {
      for (const file of state.patch_files?.[71] || []) out.push(`      ${file.status}  ${file.path}`);
    }
  }
  out.push("");
  out.push(`  shim: dsh.cmd=${state.shim_cmd}  dsh.ps1=${state.shim_ps1}  dsh=${state.shim_bin}`);
  return out.join("\n");
}

export async function main(args = process.argv.slice(2), dependencies = {}) {
  const hostCore = dependencies.core || core;
  const hostRules = dependencies.rules || rules;
  const mode = args.find((a) => ["--apply", "--revert", "--uninstall", "--status", "--edit", "--help"].includes(a));

  if (mode === "--help" || args.includes("-h")) {
    console.log(`Cách dùng dsh-purge:
  dsh-purge --status     Hiển thị trạng thái
  dsh-purge --apply      Áp dụng toàn bộ bản vá (prompt + mã nguồn + shim + override)
  dsh-purge --revert     Khôi phục (hoàn tác) về nguyên bản
  dsh-purge --uninstall  Gỡ cài đặt plugin (tự khôi phục nếu đã áp dụng)
  dsh-purge --edit       Mở chỉnh sửa tệp tiêm prompt-inject.md
  dsh-purge --help       Hiển thị trợ giúp`);
    return;
  }

  const state = await hostCore.gatherState();
  console.log(printStatus(state));
  console.log("");

  if (mode === "--apply") {
    let failed = false;
    if (!state.ai_base) {
      console.log("[ERROR] " + hostCore.missingAiBaseMessage());
      process.exit(1);
    }
    const inject = hostRules.resolveInjectText(state.dsh_home);
    if (!inject.text) {
      console.log("[ERROR] Cả prompt và bộ quy tắc đều đang trống, cần thêm prompt trước");
      process.exit(1);
    }
    const { hosts, report } = await hostCore.applyPatchesAllHosts(hostCore.ALL_PATCHES, {
      preserveClientBundles: false,
      forApply: true,
    });
    for (const h of hosts) console.log(`  Máy chủ / host → ${h.aiBase}`);
    for (const r of report) {
      const m = r.status === "applied" ? "✓ Đã áp dụng" : r.status === "already" ? "- Đã mới nhất" : r.status === "missing_file" ? "⚠ Thiếu tệp" : `✗ ${r.status}`;
      console.log(`  ${m} patch #${String(r.patch_id).padEnd(2)} ${r.name}`);
    }
    const summary = hostCore.summarizeApplyReport(report);
    failed = summary.failed.length > 0;
    const flashHost = hosts[0]?.aiBase || state.ai_base;
    const flash = hostCore.silenceCmdFlash(flashHost);
    console.log(`  cmd-flash=${flash.entry} phase-1=${flash.phase1} ok=${flash.ok}`);
    if (flash.ok === false) failed = true;
    if (hosts.length > 1) {
      console.log(`  Đa máy chủ / multi-host: đã xử lý ${hosts.length} bản @deepseek-ai`);
    }
    console.log(inject.source === "rule"
      ? "  - Đang dùng bộ quy tắc hiện tại, không ghi đè tệp prompt"
      : "  - Đang dùng tệp prompt hiện có");
    if (state.shim_dir) {
      const r = await hostCore.patchShim(state.shim_dir);
      for (const [fname, st] of Object.entries(r)) {
        if (typeof st === "string" && /^(error:|write_error|failed)/.test(st)) failed = true;
        if (st === "patched") console.log(`  ✓ shim ${fname}: đã tiêm / injected`);
        else if (st === "already_patched") console.log(`  - shim ${fname}: đã tiêm trước đó / already injected`);
        else if (st === "missing") console.log(`  - shim ${fname}: không tồn tại / missing`);
        else console.log(`  ⚠ shim ${fname}: ${st}`);
      }
    } else {
      console.log("  ⚠ Chưa tìm thấy thư mục shim, bỏ qua bước tiêm");
    }
    console.log("");
    if (failed) {
      console.error("Áp dụng chưa hoàn tất / Apply incomplete. Vui lòng xử lý các lỗi trên; khởi động lại không sửa được lỗi ghi tệp.");
      process.exitCode = 1;
    } else console.log("Hoàn tất / All done. Khởi động lại dsh để có hiệu lực / Restart dsh to take effect.");
  } else if (mode === "--revert") {
    let failed = false;
    if (state.ai_base || hostCore.enumeratePatchAiBases().length) {
      const { reverted, errors } = await hostCore.revertAllHosts();
      if (errors.length) failed = true;
      for (const p of reverted) console.log(`  ✓ Đã khôi phục / Reverted ${p}`);
      for (const [p, e] of errors) console.log(`  ⚠ Khôi phục thất bại ${p}: ${e}`);
      if (reverted.length === 0) console.log("  - Không có bản sao lưu bản vá để khôi phục / no patch backup");
    }
    if (state.shim_dir) {
      const r = await hostCore.revertShim(state.shim_dir);
      for (const [fname, st] of Object.entries(r)) {
        if (typeof st === "string" && /^error:/.test(st)) failed = true;
        if (st === "reverted" || st === "stripped_inject") console.log(`  ✓ shim ${fname}: ${st}`);
        else console.log(`  - shim ${fname}: ${st}`);
      }
    }
    console.log("");
    if (failed) {
      console.error("Khôi phục chưa hoàn tất / Revert incomplete. Tệp gốc và bản sao lưu lỗi vẫn được giữ lại, vui lòng kiểm tra.");
      process.exitCode = 1;
    } else console.log("Khôi phục hoàn tất / Revert done. Khởi động lại dsh để trở về nguyên bản.");
    console.log("Lưu ý: prompt-inject.md vẫn được giữ lại (tệp người dùng) / prompt-inject.md kept (user file)");
  } else if (mode === "--uninstall") {
    const { uninstallPurge, finishUninstallCleanup } = await import("../lib/uninstall.js");
    const result = await finishUninstallCleanup(await uninstallPurge());
    if (result.applied) console.log("  Đã phát hiện bản vá và khôi phục về bản gốc.");
    else console.log("  Không phát hiện bản vá đang áp dụng, vẫn tiến hành xóa tệp plugin.");
    if (result.override?.removed) console.log(`  Đã xóa ${result.override.path}`);
    if (result.stripped?.length) console.log(`  Đã gỡ khỏi profile: ${result.stripped.join(", ")}`);
    for (const e of result.errors || []) console.log(`  ⚠ ${e}`);
    if (!result.ok) {
      console.log("  Gỡ cài đặt chưa hoàn tất: vui lòng kiểm tra các lỗi khôi phục, hủy đăng ký hoặc dọn tệp ở trên.");
      process.exit(1);
    }
    console.log("");
    console.log("Gỡ cài đặt hoàn tất. Vui lòng khởi động lại dsh.");
  } else if (mode === "--edit") {
    const r = hostCore.editOverride(state.dsh_home);
    if (!r.ok && r.needCreate) {
      await hostCore.installOverride(state.dsh_home, true);
      console.log(`  ✓ Đã tạo tệp tiêm prompt mặc định: ${state.override_path}`);
      hostCore.editOverride(state.dsh_home);
    } else {
      console.log(`  → Đã mở ${r.editor} để chỉnh sửa tệp tiêm: ${r.path}`);
    }
    console.log("  Khởi động lại dsh sau khi chỉnh sửa để có hiệu lực.");
  } else {
    console.log("Mặc định chỉ xem trạng thái; thêm --apply để áp dụng bản vá.");
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) main().catch((e) => {
  console.error("[dsh-purge] lỗi:", e);
  process.exit(1);
});
