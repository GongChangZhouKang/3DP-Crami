import fs from "node:fs/promises";
import path from "node:path";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const outputDir = "E:/Axhub_Projects/3dplaza/outputs/019fea7f-b6c5-71e3-a962-2e4e5b9ff816";
const sourcePath = "E:/需求规划/20260830/云PLM原子功能.xlsx";
const outputPath = process.argv[2] ?? `${outputDir}/云PLM原子功能-模板管理临时成品.xlsx`;
const renderDir = `${outputDir}/after-renders`;

const [source, workbook] = await Promise.all([
  SpreadsheetFile.importXlsx(await FileBlob.load(sourcePath)),
  SpreadsheetFile.importXlsx(await FileBlob.load(outputPath)),
]);

const changedSheets = ["README", "模块清单", "原子功能", "映射待确认", "细分功能索引", "原子细分映射"];
const data = Object.fromEntries(workbook.worksheets.items.map((sheet) => [sheet.name, {
  values: sheet.getUsedRange().values ?? [],
  formulas: sheet.getUsedRange().formulas ?? [],
}]));
const sourceData = Object.fromEntries(source.worksheets.items.map((sheet) => [sheet.name, {
  values: sheet.getUsedRange().values ?? [],
  formulas: sheet.getUsedRange().formulas ?? [],
}]));

const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const nonBlank = (value) => value !== null && value !== undefined && value !== "";

const expectedSizes = {
  README: [19, 8],
  模块清单: [5, 13],
  原子功能: [174, 33],
  映射待确认: [106, 18],
  细分功能索引: [107, 15],
  原子细分映射: [176, 11],
  非功能要求: [69, 20],
  字段字典: [14, 8],
};
for (const [sheetName, [rows, cols]] of Object.entries(expectedSizes)) {
  check(data[sheetName]?.values.length === rows, `${sheetName} row count expected ${rows}, got ${data[sheetName]?.values.length}`);
  check(Math.max(...data[sheetName].values.map((row) => row.length)) === cols, `${sheetName} column count expected ${cols}`);
}

for (const [sheetName, keyIndex] of [["模块清单", 0], ["原子功能", 0], ["映射待确认", 0], ["细分功能索引", 0], ["原子细分映射", 0], ["非功能要求", 0]]) {
  const ids = data[sheetName].values.slice(1).map((row) => row[keyIndex]).filter(nonBlank);
  const dupes = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
  check(dupes.length === 0, `${sheetName} duplicate keys: ${dupes.join(", ")}`);
}

// Preserve all existing records and all historical confirmations. Formula columns are checked separately.
const sourceAtomic = sourceData["原子功能"].values.slice(1);
const outputAtomic = data["原子功能"].values.slice(1, sourceAtomic.length + 1);
for (let i = 0; i < sourceAtomic.length; i += 1) {
  const sourceStable = [...sourceAtomic[i].slice(0, 27), ...sourceAtomic[i].slice(31, 33)];
  const outputStable = [...outputAtomic[i].slice(0, 27), ...outputAtomic[i].slice(31, 33)];
  check(same(sourceStable, outputStable), `existing atomic record changed at source row ${i + 2}`);
}
for (const sheetName of ["映射待确认", "细分功能索引", "原子细分映射", "非功能要求", "字段字典"]) {
  const oldRows = sourceData[sheetName].values.length;
  check(same(sourceData[sheetName].values, data[sheetName].values.slice(0, oldRows)), `${sheetName} existing rows changed`);
}

const atomRows = data["原子功能"].values.slice(1);
const atomIds = new Set(atomRows.map((row) => row[0]));
const indexRows = data["细分功能索引"].values.slice(1);
const detailIds = new Set(indexRows.map((row) => row[0]));
const moduleIds = new Set(data["模块清单"].values.slice(1).map((row) => row[0]));
const mappingRows = data["原子细分映射"].values.slice(1);
const queueRows = data["映射待确认"].values.slice(1);

for (const row of mappingRows) {
  check(atomIds.has(row[1]), `orphan mapping atomic ID ${row[1]}`);
  check(detailIds.has(row[2]), `orphan mapping detail ID ${row[2]}`);
  check(moduleIds.has(row[3]), `unknown atomic module ID ${row[3]}`);
  check(moduleIds.has(row[4]), `unknown detail module ID ${row[4]}`);
}
for (const row of queueRows) {
  check(atomIds.has(row[0]), `orphan queue atomic ID ${row[0]}`);
  for (const id of String(row[8] ?? "").split(/[、,，；;]/).map((v) => v.trim()).filter(Boolean)) {
    check(detailIds.has(id), `orphan queue candidate detail ID ${id}`);
  }
  for (const id of String(row[14] ?? "").split(/[、,，；;]/).map((v) => v.trim()).filter(Boolean)) {
    check(detailIds.has(id), `orphan queue confirmed detail ID ${id}`);
  }
}
for (const row of atomRows) check(moduleIds.has(row[1]), `unknown atom module ID ${row[1]}`);

const newAtoms = atomRows.filter((row) => String(row[0]).startsWith("AF-TPL-"));
const statusCounts = Object.fromEntries(["明确对应", "跨模块对应", "部分对应", "待确认", "无对应"].map((status) => [status, newAtoms.filter((row) => row[23] === status).length]));
check(newAtoms.length === 26, `expected 26 new template atoms, got ${newAtoms.length}`);
check(statusCounts["明确对应"] === 0, `expected 0 clear mappings, got ${statusCounts["明确对应"]}`);
check(statusCounts["跨模块对应"] === 2, `expected 2 cross-module mappings, got ${statusCounts["跨模块对应"]}`);
check(statusCounts["部分对应"] === 18, `expected 18 partial mappings, got ${statusCounts["部分对应"]}`);
check(statusCounts["待确认"] === 0, `expected 0 pending-only mappings, got ${statusCounts["待确认"]}`);
check(statusCounts["无对应"] === 6, `expected 6 unmapped atoms, got ${statusCounts["无对应"]}`);
check(newAtoms.filter((row) => row[24] === "是").length === 24, "new human-confirmation flag count is not 24");

const newQueue = queueRows.filter((row) => String(row[0]).startsWith("AF-TPL-"));
check(newQueue.length === 24, `expected 24 new queue rows, got ${newQueue.length}`);
check(newQueue.every((row) => row[13] === "未处理"), "new queue rows must remain 未处理");
check(queueRows.filter((row) => row[13] === "未处理").length === 42, "total unresolved queue rows must be 42");

const newIndexIds = [
  "DF-BL-001390", "DF-BL-001419", "DF-BL-001420", "DF-BL-001746", "DF-BL-001749",
  "DF-BL-002096", "DF-BL-002097", "DF-BL-002098", "DF-BL-002099", "DF-BL-002100", "DF-BL-002101", "DF-BL-002102",
  "DF-NAV-000066", "DF-NAV-000168", "DF-NAV-000278",
];
check(newIndexIds.every((id) => detailIds.has(id)), "one or more required new detail index IDs are missing");
check(mappingRows.filter((row) => row[0].startsWith("MAP-AF-TPL-")).length === 20, "expected 20 new AF-TPL mappings");
check(mappingRows.filter((row) => ["MAP-CF-082-DF-NAV-000168", "MAP-CF-096-DF-NAV-000278", "MAP-CF-083-DF-NAV-000066", "MAP-CF-097-DF-NAV-000066"].includes(row[0])).length === 4, "expected 4 reused CF menu mappings");

check(data["README"].values[5][6] === 173, "README atom count is not 173");
check(data["README"].values[6][6] === "42未处理 / 105总记录", "README unresolved count is incorrect");
check(data["README"].values[7][6] === 106, "README index count is not 106");
check(data["README"].values[8][6] === 175, "README mapping count is not 175");
check(data["README"].values[9][6] === 68, "README NFR count is not 68");

const allFormulaStrings = Object.values(data).flatMap((sheet) => sheet.formulas.flat()).filter(nonBlank).map(String);
for (const formula of allFormulaStrings) {
  check(!/#REF!|#NAME\?|#DIV\/0!|#VALUE!|#N\/A/i.test(formula), `formula contains error token: ${formula}`);
}
const requiredQuotedRefs = ["'原子功能'!", "'非功能要求'!", "'映射待确认'!", "'原子细分映射'!"];
for (const ref of requiredQuotedRefs) check(allFormulaStrings.some((formula) => formula.includes(ref)), `missing quoted Chinese sheet formula reference ${ref}`);
check(data["原子功能"].formulas.slice(1).every((row) => String(row[27] ?? "").includes(`'映射待确认'!$A$2:$R$106`)), "atomic lookup formula ranges were not extended to row 106");
check(data["细分功能索引"].formulas.slice(1).every((row) => String(row[13] ?? "").includes(`'原子细分映射'!$C$2:$C$176`)), "index mapping-count formula ranges were not extended to row 176");

const matchResult = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#NAME\\?|#DIV/0!|#VALUE!|#N/A",
  options: { useRegex: true, maxResults: 200 },
  summary: "final formula and cell error scan",
});
check(!matchResult.ndjson.includes('"match"'), `artifact error scan returned matches: ${matchResult.ndjson}`);

if (errors.length) {
  await fs.writeFile(`${outputDir}/validation-errors.json`, JSON.stringify(errors, null, 2), "utf8");
  throw new Error(`Validation failed with ${errors.length} issue(s):\n${errors.join("\n")}`);
}

await fs.mkdir(renderDir, { recursive: true });
const renderSpecs = [
  ["README", "A1:H19", "README"],
  ["模块清单", "A1:M5", "模块清单"],
  ["原子功能", "A1:AG174", "原子功能-全表"],
  ["原子功能", "A145:AG174", "原子功能-新增区"],
  ["映射待确认", "A1:R106", "映射待确认-全表"],
  ["映射待确认", "A78:R106", "映射待确认-新增区"],
  ["细分功能索引", "A1:O107", "细分功能索引-全表"],
  ["细分功能索引", "A88:O107", "细分功能索引-新增区"],
  ["原子细分映射", "A1:K176", "原子细分映射-全表"],
  ["原子细分映射", "A148:K176", "原子细分映射-新增区"],
];
for (const [sheetName, range, fileName] of renderSpecs) {
  const blob = await workbook.render({ sheetName, range, scale: fileName.includes("全表") ? 0.55 : 0.8, format: "png" });
  await fs.writeFile(path.join(renderDir, `${fileName}.png`), new Uint8Array(await blob.arrayBuffer()));
}

const summary = {
  valid: true,
  outputPath,
  statusCounts,
  totals: {
    atoms: atomRows.length,
    queue: queueRows.length,
    unresolved: queueRows.filter((row) => row[13] === "未处理").length,
    index: indexRows.length,
    mappings: mappingRows.length,
    nfr: data["非功能要求"].values.length - 1,
  },
  newRecords: {
    atoms: newAtoms.length,
    queue: newQueue.length,
    index: newIndexIds.length,
    mappings: 24,
    baselineRowsAdded: 0,
    nfr: 0,
  },
  changedSheets,
  renderDir,
};
await fs.writeFile(`${outputDir}/validation-summary.json`, JSON.stringify(summary, null, 2), "utf8");
console.log(JSON.stringify(summary, null, 2));
