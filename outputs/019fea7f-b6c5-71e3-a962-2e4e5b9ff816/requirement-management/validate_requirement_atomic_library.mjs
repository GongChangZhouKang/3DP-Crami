import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const outputDir = "E:/Axhub_Projects/3dplaza/outputs/019fea7f-b6c5-71e3-a962-2e4e5b9ff816/requirement-management";
const sourcePath = process.argv[3] ?? "E:/需求规划/20260830/云PLM原子功能.xlsx";
const baselineFormalPath = "E:/需求规划/20260830/云PLM功能基线.xlsx";
const baselineSnapshotPath = outputDir + "/baseline-saved-snapshot-latest.xlsx";
const menuFormalPath = "E:/需求规划/20260830/云PLM菜单功能-张航.xlsx";
const menuSnapshotPath = outputDir + "/menu-saved-snapshot-latest2.xlsx";
const outputPath = process.argv[2] ?? outputDir + "/云PLM原子功能-需求管理临时成品.xlsx";
const renderDir = outputDir + "/after-renders";
const sourceHashAtStart = "0DC80B0B905729F2C4815BB98ADD9B21640F116CB2BD4EACD8220F04F8A2F4B0";

async function sha256(filePath) {
  const data = await fs.readFile(filePath);
  return crypto.createHash("sha256").update(data).digest("hex").toUpperCase();
}

const [source, workbook, baselineFormalBook, baselineSnapshotBook, menuFormalBook, menuSnapshotBook, sourceHash, baselineFormalHash, baselineSnapshotHash, menuFormalHash, menuSnapshotHash] = await Promise.all([
  SpreadsheetFile.importXlsx(await FileBlob.load(sourcePath)),
  SpreadsheetFile.importXlsx(await FileBlob.load(outputPath)),
  SpreadsheetFile.importXlsx(await FileBlob.load(baselineFormalPath)),
  SpreadsheetFile.importXlsx(await FileBlob.load(baselineSnapshotPath)),
  SpreadsheetFile.importXlsx(await FileBlob.load(menuFormalPath)),
  SpreadsheetFile.importXlsx(await FileBlob.load(menuSnapshotPath)),
  sha256(sourcePath),
  sha256(baselineFormalPath),
  sha256(baselineSnapshotPath),
  sha256(menuFormalPath),
  sha256(menuSnapshotPath),
]);

const data = Object.fromEntries(workbook.worksheets.items.map((sheet) => [sheet.name, {
  values: sheet.getUsedRange().values ?? [],
  formulas: sheet.getUsedRange().formulas ?? [],
  tableAddresses: sheet.tables.items.map((table) => table.address),
}]));
const sourceData = Object.fromEntries(source.worksheets.items.map((sheet) => [sheet.name, {
  values: sheet.getUsedRange().values ?? [],
  formulas: sheet.getUsedRange().formulas ?? [],
}]));

const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const nonBlank = (value) => value !== null && value !== undefined && value !== "";
const maxCols = (rows) => Math.max(...rows.map((row) => row.length));

check(sourceHash === sourceHashAtStart, "formal atomic workbook changed after task start; rebuild from latest saved source");
const baselineFormalRows = baselineFormalBook.worksheets.getItem("PLM功能基线").getUsedRange().values ?? [];
const baselineSnapshotRows = baselineSnapshotBook.worksheets.getItem("PLM功能基线").getUsedRange().values ?? [];
check(same(baselineFormalRows.slice(1610, 1744), baselineSnapshotRows.slice(1610, 1744)), "latest formal function baseline differs from the snapshot within rows 1611-1744");
const menuFormalNav = menuFormalBook.worksheets.getItem("3DP功能导航").getUsedRange().values ?? [];
const menuSnapshotNav = menuSnapshotBook.worksheets.getItem("3DP功能导航").getUsedRange().values ?? [];
for (const row of [9, 10, 25, 26]) check(same(menuFormalNav[row - 1], menuSnapshotNav[row - 1]), "latest menu navigation differs at source row " + row);
const menuFormalFunctions = menuFormalBook.worksheets.getItem("菜单功能").getUsedRange().values ?? [];
const menuSnapshotFunctions = menuSnapshotBook.worksheets.getItem("菜单功能").getUsedRange().values ?? [];
for (const row of [...Array(123).keys()].map((offset) => 668 + offset)) check(same(menuFormalFunctions[row - 1], menuSnapshotFunctions[row - 1]), "latest menu functions differ at source row " + row);

const expectedSizes = {
  README: [19, 8],
  模块清单: [6, 13],
  原子功能: [325, 33],
  映射待确认: [158, 18],
  细分功能索引: [368, 15],
  原子细分映射: [400, 11],
  非功能要求: [77, 20],
  字段字典: [14, 8],
};
for (const [sheetName, [rows, cols]] of Object.entries(expectedSizes)) {
  check(data[sheetName]?.values.length === rows, sheetName + " row count expected " + rows + ", got " + data[sheetName]?.values.length);
  check(maxCols(data[sheetName].values) === cols, sheetName + " column count expected " + cols + ", got " + maxCols(data[sheetName].values));
}

const expectedHeaders = {
  原子功能: ["原子ID", "模块ID", "业务域", "一级模块", "二级模块", "三级模块", "对象类型", "可复用能力族", "原子功能", "需求语义", "前置条件", "关键规则", "异常/校验", "输出/后置", "依赖原子ID", "历史优先级", "原子来源类型", "来源文档", "来源版本", "来源位置", "来源链接/文件", "建议归属模块ID", "建议归属模块名称", "映射状态", "需人工确认", "建议处理", "映射说明", "确认结果", "确认后细分功能ID", "确认后细分功能名称", "确认备注", "现状验证", "执行状态"],
  映射待确认: ["原子ID", "模块ID", "业务域", "一级模块", "二级模块", "对象类型", "原子功能", "需求语义", "候选细分功能ID", "候选细分功能名称", "映射状态", "待确认原因", "建议处理", "确认结果", "确认后细分功能ID", "确认后细分功能名称", "确认备注", "来源位置"],
  细分功能索引: ["细分功能ID", "模块ID", "来源类型", "业务域", "模块（2级）", "细分功能（3级）", "细分功能（4级）", "细分功能（5级）", "功能描述", "当前状态", "来源文件", "来源工作表", "来源行号", "映射原子数", "备注"],
  原子细分映射: ["映射ID", "原子ID", "细分功能ID", "原子模块ID", "细分功能模块ID", "映射状态", "置信度", "映射说明", "细分功能当前状态", "映射来源", "更新时间"],
  非功能要求: ["NFR_ID", "模块ID", "业务域", "一级模块", "能力域", "非功能要求", "需求语义", "指标/阈值", "建议验收方式", "冲突/风险", "执行状态", "现状验证", "来源文档", "来源版本", "来源位置", "来源链接", "备注", "建议归属", "是否计入功能覆盖", "处理说明"],
};
for (const [sheetName, header] of Object.entries(expectedHeaders)) check(same(data[sheetName].values[0], header), sheetName + " header changed");

for (const [sheetName, keyIndex] of [["模块清单", 0], ["原子功能", 0], ["映射待确认", 0], ["细分功能索引", 0], ["原子细分映射", 0], ["非功能要求", 0]]) {
  const ids = data[sheetName].values.slice(1).map((row) => row[keyIndex]).filter(nonBlank);
  const dupes = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
  check(dupes.length === 0, sheetName + " duplicate keys: " + dupes.join(", "));
}

// Preserve every existing user record. Only formula columns and README counters are allowed to change.
check(same(sourceData.README.values.slice(0, 5), data.README.values.slice(0, 5)), "README rows 1-5 changed");
check(same(sourceData.README.values.slice(10), data.README.values.slice(10)), "README rows 11+ changed");

for (let i = 1; i < sourceData["模块清单"].values.length; i += 1) {
  const before = sourceData["模块清单"].values[i];
  const after = data["模块清单"].values[i];
  check(same([...before.slice(0, 5), ...before.slice(8)], [...after.slice(0, 5), ...after.slice(8)]), "existing module record changed at row " + (i + 1));
}

const sourceAtomic = sourceData["原子功能"].values.slice(1);
const outputAtomic = data["原子功能"].values.slice(1, sourceAtomic.length + 1);
for (let i = 0; i < sourceAtomic.length; i += 1) {
  const before = [...sourceAtomic[i].slice(0, 27), ...sourceAtomic[i].slice(31, 33)];
  const after = [...outputAtomic[i].slice(0, 27), ...outputAtomic[i].slice(31, 33)];
  check(same(before, after), "existing atomic record changed at source row " + (i + 2));
}

for (const sheetName of ["映射待确认", "原子细分映射", "非功能要求", "字段字典"]) {
  const oldRows = sourceData[sheetName].values.length;
  check(same(sourceData[sheetName].values, data[sheetName].values.slice(0, oldRows)), sheetName + " existing rows changed");
}
const oldIndexRows = sourceData["细分功能索引"].values.length;
for (let i = 1; i < oldIndexRows; i += 1) {
  const before = sourceData["细分功能索引"].values[i];
  const after = data["细分功能索引"].values[i];
  check(same([...before.slice(0, 13), before[14]], [...after.slice(0, 13), after[14]]), "existing detail index record changed at row " + (i + 1));
}

const moduleRows = data["模块清单"].values.slice(1);
const moduleIds = new Set(moduleRows.map((row) => row[0]));
check(moduleRows.filter((row) => row[0] === "MOD-REQ").length === 1, "MOD-REQ must occur exactly once");
const atomRows = data["原子功能"].values.slice(1);
const atomIds = new Set(atomRows.map((row) => row[0]));
const detailRows = data["细分功能索引"].values.slice(1);
const detailIds = new Set(detailRows.map((row) => row[0]));
const queueRows = data["映射待确认"].values.slice(1);
const mappingRows = data["原子细分映射"].values.slice(1);

for (const row of mappingRows) {
  check(atomIds.has(row[1]), "orphan mapping atomic ID " + row[1]);
  check(detailIds.has(row[2]), "orphan mapping detail ID " + row[2]);
  check(moduleIds.has(row[3]), "unknown atomic module ID " + row[3]);
  check(moduleIds.has(row[4]), "unknown detail module ID " + row[4]);
}
for (const row of queueRows) {
  check(atomIds.has(row[0]), "orphan queue atomic ID " + row[0]);
  for (const id of String(row[8] ?? "").split(/[、,，；;]/).map((value) => value.trim()).filter(Boolean)) check(detailIds.has(id), "orphan queue candidate detail ID " + id);
  for (const id of String(row[14] ?? "").split(/[、,，；;]/).map((value) => value.trim()).filter(Boolean)) check(detailIds.has(id), "orphan queue confirmed detail ID " + id);
}
for (const row of atomRows) check(moduleIds.has(row[1]), "unknown atom module ID " + row[1]);

const newAtoms = atomRows.filter((row) => String(row[0]).startsWith("AF-REQ-"));
const statusCounts = Object.fromEntries(["明确对应", "跨模块对应", "部分对应", "待确认", "无对应"].map((status) => [status, newAtoms.filter((row) => row[23] === status).length]));
check(newAtoms.length === 151, "expected 151 requirement atoms, got " + newAtoms.length);
check(statusCounts["明确对应"] === 99, "expected 99 clear atoms");
check(statusCounts["跨模块对应"] === 0, "expected 0 cross-module atom-level statuses");
check(statusCounts["部分对应"] === 42, "expected 42 partial atoms");
check(statusCounts["待确认"] === 1, "expected 1 pending atom");
check(statusCounts["无对应"] === 9, "expected 9 unmapped atoms");
check(newAtoms.every((row) => nonBlank(row[17]) && nonBlank(row[18]) && nonBlank(row[19]) && nonBlank(row[20])), "one or more new atoms lacks source document/version/location/link");
check(newAtoms.every((row) => row[20] === "https://www.feishu.cn/docx/U6DtdEBXcobzPMxB0dVclMgfnif" || /^https:\/\/www\.feishu\.cn\/docx\/U6DtdEBXcobzPMxB0dVclMgfnif#[A-Za-z0-9]{20,}$/.test(String(row[20]))), "one or more new atom source links is not a stable PRD link");
check(newAtoms.every((row) => row[31] === "未验证" && row[32] === "待评估"), "new atoms must remain 未验证/待评估");
check(newAtoms.filter((row) => row[24] === "是").length === 52, "human-confirmation flag count must be 52");

const newQueue = queueRows.filter((row) => String(row[0]).startsWith("AF-REQ-"));
check(newQueue.length === 52, "expected 52 requirement queue rows");
check(newQueue.every((row) => row[13] === "未处理"), "new requirement queue rows must remain 未处理");
check(queueRows.filter((row) => row[13] === "未处理").length === 94, "total unresolved queue rows must be 94");
const queueIds = new Set(newQueue.map((row) => row[0]));
for (const row of newAtoms) check((row[24] === "是") === queueIds.has(row[0]), "queue/confirmation mismatch for " + row[0]);

const newIndex = detailRows.filter((row) => row[1] === "MOD-REQ");
check(newIndex.length === 261, "expected 261 requirement detail index rows");
for (let row = 1611; row <= 1744; row += 1) check(detailIds.has("DF-BL-" + String(row).padStart(6, "0")), "missing complete baseline detail row " + row);
for (const row of [9, 10, 25, 26]) check(detailIds.has("DF-NAV-" + String(row).padStart(6, "0")), "missing navigation detail row " + row);
for (const row of [...Array(123).keys()].map((offset) => 668 + offset)) check(detailIds.has("DF-NAV-" + String(row).padStart(6, "0")), "missing current menu function row " + row);

const newMappings = mappingRows.filter((row) => String(row[0]).startsWith("MAP-AF-REQ-"));
check(newMappings.length === 224, "expected 224 requirement mappings");
check(newMappings.every((row) => row[8] === "未验证" || String(row[8]).includes("本轮未验证")), "new mapping incorrectly claims implementation evidence");
for (const atom of newAtoms.filter((row) => ["明确对应", "部分对应", "待确认"].includes(row[23]))) {
  const primary = newMappings.filter((mapping) => mapping[1] === atom[0] && mapping[9] === "PRD-功能基线初始映射");
  check(primary.length >= 1, "atom lacks primary candidate mapping " + atom[0]);
}
for (const atom of newAtoms.filter((row) => row[23] === "无对应")) check(newMappings.filter((mapping) => mapping[1] === atom[0] && mapping[9] === "PRD-功能基线初始映射").length === 0, "unmapped atom has unexpected primary mapping " + atom[0]);

const newNfr = data["非功能要求"].values.slice(1).filter((row) => String(row[0]).startsWith("NFR-REQ-"));
check(newNfr.length === 8, "expected 8 requirement-specific NFR rows");
check(newNfr.every((row) => row[10] === "待评估" && row[11] === "未验证" && row[18] === "否"), "new NFR rows must remain non-functional and unverified");
check(newNfr.every((row) => nonBlank(row[12]) && nonBlank(row[13]) && nonBlank(row[14]) && nonBlank(row[15])), "new NFR source trace is incomplete");

check(data.README.values[5][6] === 324, "README atom count is not 324");
check(data.README.values[6][6] === "94未处理 / 157总记录", "README unresolved count is incorrect");
check(data.README.values[7][6] === 367, "README detail index count is not 367");
check(data.README.values[8][6] === 399, "README mapping count is not 399");
check(data.README.values[9][6] === 76, "README NFR count is not 76");

const allFormulaStrings = Object.values(data).flatMap((sheet) => sheet.formulas.flat()).filter(nonBlank).map(String);
for (const formula of allFormulaStrings) check(!/#REF!|#NAME\?|#DIV\/0!|#VALUE!|#N\/A/i.test(formula), "formula contains error token: " + formula);
for (const ref of ["'原子功能'!", "'非功能要求'!", "'映射待确认'!", "'原子细分映射'!"]) check(allFormulaStrings.some((formula) => formula.includes(ref)), "missing quoted Chinese sheet formula reference " + ref);
check(data["原子功能"].formulas.slice(1).every((row) => String(row[27] ?? "").includes("'映射待确认'!$A$2:$R$158")), "atomic lookup formulas were not extended to queue row 158");
check(data["细分功能索引"].formulas.slice(1).every((row) => String(row[13] ?? "").includes("'原子细分映射'!$C$2:$C$400")), "index count formulas were not extended to mapping row 400");
check(data["模块清单"].formulas.slice(1).every((row) => String(row[5] ?? "").includes("'原子功能'!$B$2:$B$325")), "module atom-count formulas were not extended");
check(data["模块清单"].formulas.slice(1).every((row) => String(row[6] ?? "").includes("'非功能要求'!$B$2:$B$77")), "module NFR-count formulas were not extended");
check(data["模块清单"].formulas.slice(1).every((row) => String(row[7] ?? "").includes("'映射待确认'!$N$2:$N$158")), "module unresolved-count formulas were not extended");

const matchResult = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#NAME\\?|#DIV/0!|#VALUE!|#N/A",
  options: { useRegex: true, maxResults: 500 },
  summary: "final formula and cell error scan",
});
check(!matchResult.ndjson.includes('"match"'), "artifact error scan returned matches: " + matchResult.ndjson);

if (errors.length) {
  await fs.writeFile(outputDir + "/requirement-validation-errors.json", JSON.stringify(errors, null, 2), "utf8");
  throw new Error("Validation failed with " + errors.length + " issue(s):\n" + errors.join("\n"));
}

await fs.mkdir(renderDir, { recursive: true });
const renderSpecs = [
  ["README", "A1:H19", "README", 0.85],
  ["模块清单", "A1:M6", "模块清单", 0.8],
  ["原子功能", "A1:AG325", "原子功能-全表", 0.3],
  ["原子功能", "A175:AG205", "原子功能-需求管理首段", 0.7],
  ["原子功能", "A295:AG325", "原子功能-需求管理末段", 0.7],
  ["映射待确认", "A1:R158", "映射待确认-全表", 0.35],
  ["映射待确认", "A107:R138", "映射待确认-需求管理首段", 0.75],
  ["映射待确认", "A139:R158", "映射待确认-需求管理末段", 0.75],
  ["细分功能索引", "A1:O368", "细分功能索引-全表", 0.35],
  ["细分功能索引", "A108:O138", "细分功能索引-需求管理首段", 0.75],
  ["细分功能索引", "A338:O368", "细分功能索引-需求管理末段", 0.75],
  ["原子细分映射", "A1:K400", "原子细分映射-全表", 0.35],
  ["原子细分映射", "A177:K207", "原子细分映射-需求管理首段", 0.75],
  ["原子细分映射", "A370:K400", "原子细分映射-需求管理末段", 0.75],
  ["非功能要求", "A1:T77", "非功能要求-全表", 0.5],
  ["非功能要求", "A70:T77", "非功能要求-需求管理", 0.85],
];
for (const [sheetName, range, fileName, scale] of renderSpecs) {
  const blob = await workbook.render({ sheetName, range, scale, format: "png" });
  await fs.writeFile(path.join(renderDir, fileName + ".png"), new Uint8Array(await blob.arrayBuffer()));
}

const summary = {
  valid: true,
  outputPath,
  sourceHashes: { sourceHash, baselineFormalHash, baselineSnapshotHash, menuFormalHash, menuSnapshotHash },
  statusCounts,
  totals: { atoms: atomRows.length, queue: queueRows.length, unresolved: 94, index: detailRows.length, mappings: mappingRows.length, nfr: data["非功能要求"].values.length - 1 },
  newRecords: { atoms: 151, clear: 99, partial: 42, pending: 1, unmapped: 9, queue: 52, index: 261, mappings: 224, nfr: 8, baselineRowsAdded: 0 },
  changedSheets: ["README", "模块清单", "原子功能", "映射待确认", "细分功能索引", "原子细分映射", "非功能要求"],
  renderDir,
};
await fs.writeFile(outputDir + "/requirement-validation-summary.json", JSON.stringify(summary, null, 2), "utf8");
console.log(JSON.stringify(summary, null, 2));
