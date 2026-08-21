import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const mode = process.argv[2] ?? "inspect";
const outputDir = "E:/Axhub_Projects/3dplaza/outputs/019fea7f-b6c5-71e3-a962-2e4e5b9ff816/requirement-management";
const beforeRenderDir = `${outputDir}/baseline-supplement-before-renders`;
const finalRenderDir = `${outputDir}/baseline-supplement-final-renders`;
const outputPath = `${outputDir}/云PLM功能基线-补充功能同步.xlsx`;
const backupPath = `${outputDir}/云PLM功能基线-补充同步前备份.xlsx`;
const summaryPath = `${outputDir}/baseline-supplement-sync-summary.json`;
const expectedSourceHash = "B523EF32BAF135847B915103BBBBD8783A3AE13B4F9976017F4579B145F1EC43";

const atomicPath = "E:/需求规划/20260830/云PLM原子功能.xlsx";
const baselinePath = "E:/需求规划/20260830/云PLM功能基线.xlsx";

async function sha256(filePath) {
  const data = await fs.readFile(filePath);
  return crypto.createHash("sha256").update(data).digest("hex").toUpperCase();
}

const [atomicBook, baselineBook] = await Promise.all([
  SpreadsheetFile.importXlsx(await FileBlob.load(atomicPath)),
  SpreadsheetFile.importXlsx(await FileBlob.load(baselinePath)),
]);

const atomicRows = atomicBook.worksheets.getItem("细分功能索引").getUsedRange().values ?? [];
const baselineSheet = baselineBook.worksheets.getItem("PLM功能基线");
const baselineRows = baselineSheet.getUsedRange().values ?? [];
const supplementSheet = baselineBook.worksheets.getItem("2026年新增部分");
const supplementRows = supplementSheet.getUsedRange().values ?? [];

const supplements = atomicRows.slice(1)
  .map((row, offset) => ({ row, sheetRow: offset + 2 }))
  .filter(({ row }) => String(row[0] ?? "").startsWith("DF-PRD-"))
  .map(({ row, sheetRow }) => ({
    id: String(row[0] ?? ""),
    sheetRow,
    name: String(row[7] ?? ""),
    path: [row[4], row[5], row[6], row[7]].filter(Boolean).join(" > "),
    description: String(row[8] ?? ""),
    sourceUrl: String(row[10] ?? ""),
    note: String(row[14] ?? ""),
  }));

function rowMatches(row, term) {
  return row.some((cell) => String(cell ?? "").includes(term));
}

function compactRow(row, sheetRow) {
  return {
    sheetRow,
    nonEmpty: row.map((value, index) => ({ column: index + 1, value })).filter((item) => item.value !== null && item.value !== undefined && item.value !== ""),
  };
}

const comparisons = supplements.map((item) => {
  const exactNameRows = [];
  const sourceIdRows = [];
  for (let i = 1; i < baselineRows.length; i += 1) {
    const row = baselineRows[i];
    if (row.some((cell) => String(cell ?? "").trim() === item.name)) exactNameRows.push(compactRow(row, i + 1));
    if (rowMatches(row, item.id) || rowMatches(row, "来源PRD原子功能")) sourceIdRows.push(compactRow(row, i + 1));
  }
  return { ...item, exactNameRows, sourceIdRows };
});

const terms = ["需求排期", "问题转需求", "需求统计", "消息通知", "交付物", "任务关联", "反向查看", "产品需求"];
const termMatches = Object.fromEntries(terms.map((term) => [term, baselineRows
  .map((row, index) => ({ row, sheetRow: index + 1 }))
  .filter(({ row, sheetRow }) => sheetRow > 1 && rowMatches(row, term))
  .slice(0, 30)
  .map(({ row, sheetRow }) => compactRow(row, sheetRow))]));

const sourceMarkedRows = baselineRows
  .map((row, index) => ({ row, sheetRow: index + 1 }))
  .filter(({ row, sheetRow }) => sheetRow > 1 && (rowMatches(row, "PRD原子功能补充") || rowMatches(row, "来源PRD原子功能") || rowMatches(row, "DF-PRD-")))
  .map(({ row, sheetRow }) => compactRow(row, sheetRow));

const sourceHash = await sha256(baselinePath);
const supplementStyle = await baselineBook.inspect({
  kind: "computedStyle",
  sheetId: "2026年新增部分",
  range: `A1:U${Math.max(1, supplementRows.length)}`,
  maxChars: 5000,
});
const supplementFormulas = supplementSheet.getUsedRange().formulas ?? [];

const result = {
  atomicWorkbook: {
    supplementCount: supplements.length,
    supplements,
  },
  baselineWorkbook: {
    sourceHash,
    sheets: baselineBook.worksheets.items.map((sheet) => sheet.name),
    targetSheet: baselineSheet.name,
    rowCount: baselineRows.length,
    columnCount: Math.max(0, ...baselineRows.map((row) => row.length)),
    header: baselineRows[0],
    sourceMarkedRowCount: sourceMarkedRows.length,
    sourceMarkedRows,
    comparisons,
    termMatches,
    tailRows: baselineRows.slice(Math.max(1, baselineRows.length - 12)).map((row, offset) => compactRow(row, Math.max(2, baselineRows.length - 11) + offset)),
    supplementSheet: {
      name: supplementSheet.name,
      rowCount: supplementRows.length,
      columnCount: Math.max(0, ...supplementRows.map((row) => row.length)),
      rows: supplementRows.map((row, index) => compactRow(row, index + 1)),
      formulas: supplementFormulas,
      tableCount: supplementSheet.tables.items.length,
      tableNames: supplementSheet.tables.items.map((table) => table.name),
      styleInspection: supplementStyle.ndjson,
    },
  },
};

const inspectionSummary = {
  valid: true,
  sourceHash,
  sourceSupplementCount: supplements.length,
  sourceSupplements: supplements,
  baselineSheetSourceMarkedRowCount: sourceMarkedRows.length,
  supplementSheet: {
    name: supplementSheet.name,
    rowCount: supplementRows.length,
    columnCount: Math.max(0, ...supplementRows.map((row) => row.length)),
    header: supplementRows[0],
    lastNonEmptyRow: supplementRows.reduce((last, row, index) => row.some((cell) => cell !== null && cell !== undefined && cell !== "") ? index + 1 : last, 0),
    maxSequence: Math.max(0, ...supplementRows.slice(1).map((row) => Number(row[0])).filter(Number.isFinite)),
    relevantRows: supplementRows.map((row, index) => ({ row, sheetRow: index + 1 }))
      .filter(({ row, sheetRow }) => sheetRow > 1 && row.some((cell) => /需求管理|产品需求|原始需求|需求排期|问题转需求|需求统计|任务关联|交付物|DF-PRD|来源PRD原子功能/.test(String(cell ?? ""))))
      .map(({ row, sheetRow }) => compactRow(row, sheetRow)),
    tailNonEmptyRows: supplementRows.map((row, index) => ({ row, sheetRow: index + 1 }))
      .filter(({ row }) => row.some((cell) => cell !== null && cell !== undefined && cell !== ""))
      .slice(-12)
      .map(({ row, sheetRow }) => compactRow(row, sheetRow)),
    formulaCellCount: supplementFormulas.flat().filter(Boolean).length,
    tableCount: supplementSheet.tables.items.length,
  },
  beforeRenderDir,
};

async function renderVerification(renderDir, focusedEndRow) {
  await fs.mkdir(renderDir, { recursive: true });
  for (const [sheetName, range, fileName, scale] of [
    ["PLM产品包（模块大类、功能模块）", "A1:U120", "PLM产品包-顶部", 0.55],
    ["PLM功能基线", "A1:U100", "PLM功能基线-顶部", 0.4],
    ["PLM功能基线", "A1600:U1690", "PLM功能基线-需求管理", 0.48],
    ["2026年新增部分", `A1:U${Math.max(1, supplementRows.length)}`, "2026年新增部分", 0.75],
    ["2026年新增部分", `A275:H${focusedEndRow}`, "需求管理补充功能", 1.15],
  ]) {
    const blob = await baselineBook.render({ sheetName, range, scale, format: "png" });
    await fs.writeFile(path.join(renderDir, `${fileName}.png`), new Uint8Array(await blob.arrayBuffer()));
  }
}

if (mode === "inspect") {
  await renderVerification(beforeRenderDir, Math.max(282, inspectionSummary.supplementSheet.lastNonEmptyRow));
  console.log(JSON.stringify(inspectionSummary, null, 2));
  process.exit(0);
}

if (mode !== "apply") throw new Error(`未知模式：${mode}`);

const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };
const expectedIds = ["DF-PRD-000136", "DF-PRD-000137", "DF-PRD-000138", "DF-PRD-000140", "DF-PRD-000148", "DF-PRD-000149"];
check(sourceHash === expectedSourceHash, `正式功能基线工作簿已变化，已停止写入：${sourceHash}`);
check(JSON.stringify(supplements.map((item) => item.id)) === JSON.stringify(expectedIds), "原子功能主库中的补充功能集合已变化");
check(inspectionSummary.supplementSheet.lastNonEmptyRow === 282, `补充页最后数据行已变化：${inspectionSummary.supplementSheet.lastNonEmptyRow}`);
check(inspectionSummary.supplementSheet.maxSequence === 134, `补充页最大序号已变化：${inspectionSummary.supplementSheet.maxSequence}`);
check(sourceMarkedRows.length === 0, "主PLM功能基线页已存在补充来源标识，请先复核避免重复");
check(supplementRows.slice(1).every((row) => !expectedIds.some((id) => row.some((cell) => String(cell ?? "").includes(id)))), "补充页已存在相同补充ID");
check(supplementRows.slice(1).every((row) => !supplements.some((item) => row.some((cell) => String(cell ?? "").trim() === item.name))), "补充页已存在同名功能");
check(supplementRows.slice(282, 288).every((row) => row.slice(0, 8).every((cell) => cell === null || cell === undefined || cell === "")), "目标写入区域A283:H288不是空白");
if (errors.length) throw new Error(`补充同步前置校验失败：\n${errors.join("\n")}`);

await fs.copyFile(baselinePath, backupPath);

const startRow = 283;
const endRow = 288;
const atomIdsFromNote = (note) => {
  const match = String(note ?? "").match(/来源PRD原子功能：([^；]+)/);
  return match ? match[1] : "";
};
const byId = new Map(supplements.map((item) => [item.id, item]));
const rowDefs = [
  ["DF-PRD-000136", "产品需求", "需求排期", "产品需求排期"],
  ["DF-PRD-000137", null, "问题转需求", "问题转产品需求"],
  ["DF-PRD-000138", null, "需求统计", "产品需求统计"],
  ["DF-PRD-000140", "原始需求", "消息通知", "原始需求评审消息通知"],
  ["DF-PRD-000148", "产品需求", "交付物", "产品需求任务交付物查看"],
  ["DF-PRD-000149", null, "任务关联", "任务关联需求反向查看"],
];
const newRows = rowDefs.map(([id, level3, level4, level5], index) => {
  const item = byId.get(id);
  const atomIds = atomIdsFromNote(item.note);
  const note = `补充ID：${id}；来源PRD原子功能：${atomIds}；飞书直达：${item.sourceUrl}；本条为已确认的功能基线补充，实施/UAT状态待核对，不代表当前已实现。`;
  return [index === 0 ? 135 : null, index === 0 ? "需求管理" : null, level3, level4, level5, item.description, "待核对", note];
});

supplementSheet.unmergeCells(`A${startRow}:H${endRow}`);
supplementSheet.getRange(`A${startRow}:H${endRow}`).values = newRows;
supplementSheet.mergeCells(`A${startRow}:A${endRow}`);
supplementSheet.mergeCells(`B${startRow}:B${endRow}`);
supplementSheet.mergeCells(`C${startRow}:C${startRow + 2}`);
supplementSheet.mergeCells(`C${startRow + 4}:C${endRow}`);

supplementSheet.getRange(`A${startRow}:H${endRow}`).format.wrapText = true;
supplementSheet.getRange(`A${startRow}:H${endRow}`).format.rowHeight = 58;
supplementSheet.getRange(`A${startRow}:H${endRow}`).format.verticalAlignment = "middle";
supplementSheet.getRange(`A${startRow}:H${endRow}`).format.borders = { preset: "all", style: "thin", color: "#1F2329" };
supplementSheet.getRange(`D1:D${endRow}`).format.columnWidth = 22;
supplementSheet.getRange(`E1:E${endRow}`).format.columnWidth = 30;
supplementSheet.getRange(`F1:F${endRow}`).format.columnWidth = 46;
supplementSheet.getRange(`G1:G${endRow}`).format.columnWidth = 12;
supplementSheet.getRange(`H1:H${endRow}`).format.columnWidth = 68;

const finalSupplementRows = supplementSheet.getUsedRange().values ?? [];
const finalMainRows = baselineSheet.getUsedRange().values ?? [];
const finalRows = finalSupplementRows.slice(startRow - 1, endRow);
check(finalRows.length === 6, "补充功能行数不是6条");
check(finalRows.every((row, index) => row[4] === rowDefs[index][3]), "补充功能名称未完整写入");
check(finalRows.every((row, index) => String(row[7] ?? "").includes(rowDefs[index][0])), "补充ID未写入备注");
check(finalRows.every((row) => row[6] === "待核对"), "补充功能状态未保持为待核对");
check(finalRows.every((row) => /来源PRD原子功能/.test(String(row[7] ?? "")) && /https:\/\/www\.feishu\.cn\/docx\//.test(String(row[7] ?? ""))), "补充功能来源原子功能或飞书链接不完整");
check(finalMainRows.every((row) => !row.some((cell) => expectedIds.some((id) => String(cell ?? "").includes(id)))), "主PLM功能基线页被误写入补充记录");
check(new Set(finalRows.map((row) => row[4])).size === 6, "补充功能名称重复");

const keyInspection = await baselineBook.inspect({
  kind: "table",
  range: `2026年新增部分!A${startRow}:H${endRow}`,
  include: "values,formulas",
  tableMaxRows: 6,
  tableMaxCols: 8,
  maxChars: 7000,
});
const errorInspection = await baselineBook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 300 },
  summary: "final formula and value error scan",
});
check(!errorInspection.ndjson.includes('"match"'), `工作簿存在公式或值错误：${errorInspection.ndjson}`);
if (errors.length) throw new Error(`补充同步最终校验失败：\n${errors.join("\n")}`);

const output = await SpreadsheetFile.exportXlsx(baselineBook);
await output.save(outputPath);
await renderVerification(finalRenderDir, endRow);

const summary = {
  valid: true,
  sourcePath: baselinePath,
  sourceHash,
  outputPath,
  backupPath,
  targetSheet: "2026年新增部分",
  addedRange: `A${startRow}:H${endRow}`,
  addedCount: 6,
  addedIds: expectedIds,
  status: "待核对",
  mainBaselineChanged: false,
  keyInspection: keyInspection.ndjson,
  finalRenderDir,
};
await fs.writeFile(summaryPath, JSON.stringify(summary, null, 2), "utf8");
console.log(JSON.stringify(summary, null, 2));
