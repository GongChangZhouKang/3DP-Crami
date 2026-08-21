import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const mode = process.argv[2] ?? "inspect";
const outputDir = "E:/Axhub_Projects/3dplaza/outputs/019fea7f-b6c5-71e3-a962-2e4e5b9ff816/requirement-management";
const sourcePath = "E:/需求规划/20260830/云PLM原子功能.xlsx";
const outputPath = `${outputDir}/云PLM原子功能-全库候选映射确认.xlsx`;
const backupPath = `${outputDir}/云PLM原子功能-全库候选确认前备份.xlsx`;
const inspectionPath = `${outputDir}/confirm-all-candidates-inspection.json`;
const summaryPath = `${outputDir}/confirm-all-candidates-summary.json`;
const beforeRenderDir = `${outputDir}/confirm-all-before-renders`;
const finalRenderDir = `${outputDir}/confirm-all-final-renders`;
const buildDateSerial = 46244;

async function sha256(filePath) {
  const data = await fs.readFile(filePath);
  return crypto.createHash("sha256").update(data).digest("hex").toUpperCase();
}

function splitIds(value) {
  return String(value ?? "").split(/[、,，；;\s]+/).map((item) => item.trim()).filter(Boolean);
}

function appendOnce(existing, addition) {
  const text = String(existing ?? "").trim();
  if (!text) return addition;
  if (text.includes(addition)) return text;
  return `${text}；${addition}`;
}

async function renderAll(workbook, renderDir) {
  await fs.mkdir(renderDir, { recursive: true });
  for (const current of workbook.worksheets.items) {
    const blob = await workbook.render({ sheetName: current.name, autoCrop: "all", scale: 0.38, format: "png" });
    await fs.writeFile(path.join(renderDir, `${current.name}.png`), new Uint8Array(await blob.arrayBuffer()));
  }
}

const sourceHash = await sha256(sourcePath);
const workbook = await SpreadsheetFile.importXlsx(await FileBlob.load(sourcePath));
const sheet = (name) => {
  const item = workbook.worksheets.getItem(name);
  if (!item) throw new Error(`缺少工作表：${name}`);
  return item;
};

const readmeSheet = sheet("README");
const moduleSheet = sheet("模块清单");
const atomicSheet = sheet("原子功能");
const queueSheet = sheet("映射待确认");
const indexSheet = sheet("细分功能索引");
const mappingSheet = sheet("原子细分映射");
const nfrSheet = sheet("非功能要求");

const readmeRows = readmeSheet.getUsedRange().values ?? [];
const moduleRows = moduleSheet.getUsedRange().values ?? [];
const atomicRows = atomicSheet.getUsedRange().values ?? [];
const queueRows = queueSheet.getUsedRange().values ?? [];
const indexRows = indexSheet.getUsedRange().values ?? [];
const mappingRows = mappingSheet.getUsedRange().values ?? [];
const nfrRows = nfrSheet.getUsedRange().values ?? [];

const atomById = new Map(atomicRows.slice(1).map((row, offset) => [String(row[0] ?? ""), { row, sheetRow: offset + 2 }]));
const detailById = new Map(indexRows.slice(1).map((row) => [String(row[0] ?? ""), row]));
const detailNameById = new Map(indexRows.slice(1).map((row) => [
  String(row[0] ?? ""),
  [row[4], row[5], row[6], row[7]].filter(Boolean).join(" > "),
]));
const mappingsByPair = new Map();
for (const row of mappingRows.slice(1)) {
  const key = `${row[1]}::${row[2]}`;
  if (!mappingsByPair.has(key)) mappingsByPair.set(key, []);
  mappingsByPair.get(key).push(row);
}

const unresolved = queueRows.slice(1)
  .map((row, offset) => ({ row, sheetRow: offset + 2 }))
  .filter(({ row }) => String(row[13] ?? "").trim() === "未处理");

const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };
check(unresolved.length === 18, `预期18条未明确项，实际${unresolved.length}条`);

const candidateRecords = unresolved.map(({ row, sheetRow }) => {
  const atomId = String(row[0] ?? "").trim();
  const atom = atomById.get(atomId);
  const candidateIds = splitIds(row[8]);
  const candidateNames = candidateIds.map((id) => detailNameById.get(id) ?? "");
  check(Boolean(atom), `未找到原子功能：${atomId}`);
  check(candidateIds.length > 0, `${atomId}没有候选细分功能`);
  check(candidateIds.every((id) => detailById.has(id)), `${atomId}存在无效候选细分功能：${candidateIds.filter((id) => !detailById.has(id)).join("、")}`);
  check(candidateNames.every(Boolean), `${atomId}存在候选名称缺失`);
  for (const detailId of candidateIds) {
    check((mappingsByPair.get(`${atomId}::${detailId}`) ?? []).length > 0, `${atomId}缺少候选映射：${detailId}`);
  }
  return {
    atomId,
    atomName: String(row[6] ?? atom?.row?.[6] ?? ""),
    moduleId: String(row[1] ?? atom?.row?.[1] ?? ""),
    sheetRow,
    candidateIds,
    candidateNames,
    currentMappingStatus: String(row[10] ?? ""),
    reason: String(row[12] ?? ""),
  };
});

if (errors.length) throw new Error(`候选确认前置校验失败：\n${errors.join("\n")}`);

if (mode === "inspect") {
  const styleInspection = await workbook.inspect({
    kind: "computedStyle",
    sheetId: "映射待确认",
    range: "A1:R4",
    maxChars: 3500,
  });
  const inspection = {
    valid: true,
    sourcePath,
    sourceHash,
    unresolved: candidateRecords,
    countsByModule: Object.fromEntries([...new Set(candidateRecords.map((item) => item.moduleId))].sort().map((moduleId) => [
      moduleId,
      candidateRecords.filter((item) => item.moduleId === moduleId).length,
    ])),
    styleInspection: styleInspection.ndjson,
  };
  await fs.writeFile(inspectionPath, JSON.stringify(inspection, null, 2), "utf8");
  await renderAll(workbook, beforeRenderDir);
  console.log(JSON.stringify({
    valid: true,
    sourceHash,
    unresolvedCount: candidateRecords.length,
    countsByModule: inspection.countsByModule,
    candidates: candidateRecords,
    beforeRenderDir,
  }, null, 2));
  process.exit(0);
}

if (mode !== "apply") throw new Error(`未知模式：${mode}`);

const priorInspection = JSON.parse(await fs.readFile(inspectionPath, "utf8"));
check(priorInspection.sourceHash === sourceHash, "正式工作簿在检查后发生变化，已停止写入");
check(JSON.stringify(priorInspection.unresolved.map((item) => item.atomId)) === JSON.stringify(candidateRecords.map((item) => item.atomId)), "未明确项列表在检查后发生变化，已停止写入");
if (errors.length) throw new Error(`候选确认并发校验失败：\n${errors.join("\n")}`);

await fs.copyFile(sourcePath, backupPath);

const affectedPairs = new Set();
const decisionText = "张航本尊已确认全部剩余未明确项按候选细分功能对应。";
for (const record of candidateRecords) {
  const queueRow = queueRows[record.sheetRow - 1];
  const atomHit = atomById.get(record.atomId);
  const atomRow = atomHit.row;
  const confirmedIdText = record.candidateIds.join("、");
  const confirmedNameText = record.candidateNames.join("；");
  const sourceLink = String(atomRow[20] ?? "").trim();
  const decisionNote = sourceLink ? `${decisionText} 来源：${sourceLink}` : decisionText;

  queueRow[10] = "明确对应";
  queueRow[12] = "已按候选对应确认";
  queueRow[13] = "确认对应";
  queueRow[14] = confirmedIdText;
  queueRow[15] = confirmedNameText;
  queueRow[16] = decisionNote;

  atomRow[23] = "明确对应";
  atomRow[24] = "否";
  atomRow[25] = "已按候选对应确认";
  atomRow[26] = appendOnce(atomRow[26], decisionText);
  atomRow[27] = "确认对应";
  atomRow[28] = confirmedIdText;
  atomRow[29] = confirmedNameText;
  atomRow[30] = decisionNote;

  for (const detailId of record.candidateIds) affectedPairs.add(`${record.atomId}::${detailId}`);
}

let updatedMappingRows = 0;
for (const row of mappingRows.slice(1)) {
  const key = `${row[1]}::${row[2]}`;
  if (!affectedPairs.has(key)) continue;
  row[5] = "明确对应";
  row[6] = "高";
  row[7] = appendOnce(row[7], decisionText);
  const source = String(row[9] ?? "").trim();
  row[9] = source.includes("已确认") ? source : (source ? `${source}（已确认）` : "候选映射（已确认）");
  row[10] = buildDateSerial;
  updatedMappingRows += 1;
}

atomicSheet.getRange(`A2:AG${atomicRows.length}`).values = atomicRows.slice(1);
queueSheet.getRange(`A2:R${queueRows.length}`).values = queueRows.slice(1);
mappingSheet.getRange(`A2:K${mappingRows.length}`).values = mappingRows.slice(1);

const queueByAtom = new Map(queueRows.slice(1).map((row) => [row[0], row]));
const atomicConfirmationValues = atomicRows.slice(1).map((row) => {
  const queueRow = queueByAtom.get(row[0]);
  if (queueRow && queueRow[13] && queueRow[13] !== "未处理") {
    return [queueRow[13], queueRow[14] || null, queueRow[15] || null, queueRow[16] || null];
  }
  if (row[24] === "否") return ["无需确认", null, null, null];
  return ["未处理", null, null, null];
});
atomicSheet.getRange(`AB2:AE${atomicRows.length}`).clear({ applyTo: "contents" });
atomicSheet.getRange(`AB2:AE${atomicRows.length}`).values = atomicConfirmationValues;

const mappingCountByDetail = new Map();
for (const row of mappingRows.slice(1)) mappingCountByDetail.set(row[2], (mappingCountByDetail.get(row[2]) ?? 0) + 1);
indexSheet.getRange(`N2:N${indexRows.length}`).clear({ applyTo: "contents" });
indexSheet.getRange(`N2:N${indexRows.length}`).values = indexRows.slice(1).map((row) => [mappingCountByDetail.get(row[0]) ?? 0]);

const atomCountByModule = new Map();
for (const row of atomicRows.slice(1)) atomCountByModule.set(row[1], (atomCountByModule.get(row[1]) ?? 0) + 1);
const nfrCountByModule = new Map();
for (const row of nfrRows.slice(1)) nfrCountByModule.set(row[1], (nfrCountByModule.get(row[1]) ?? 0) + 1);
const unresolvedByModule = new Map();
for (const row of queueRows.slice(1)) {
  if (String(row[13] ?? "").trim() === "未处理") unresolvedByModule.set(row[1], (unresolvedByModule.get(row[1]) ?? 0) + 1);
}
const moduleCounts = moduleRows.slice(1).map((row) => [
  atomCountByModule.get(row[0]) ?? 0,
  nfrCountByModule.get(row[0]) ?? 0,
  unresolvedByModule.get(row[0]) ?? 0,
]);
moduleSheet.getRange(`F2:H${moduleRows.length}`).clear({ applyTo: "contents" });
moduleSheet.getRange(`F2:H${moduleRows.length}`).values = moduleCounts;

const unresolvedTotal = queueRows.slice(1).filter((row) => String(row[13] ?? "").trim() === "未处理").length;
readmeSheet.getRange("G6:G10").values = [
  [atomicRows.length - 1],
  [`${unresolvedTotal}未处理 / ${queueRows.length - 1}总记录`],
  [indexRows.length - 1],
  [mappingRows.length - 1],
  [nfrRows.length - 1],
];

queueSheet.getRange(`Q1:R${queueRows.length}`).format.columnWidth = 58;
queueSheet.getRange(`Q2:R${queueRows.length}`).format.wrapText = true;
for (const record of candidateRecords) queueSheet.getRange(`A${record.sheetRow}:R${record.sheetRow}`).format.rowHeight = 42;

const finalQueueRows = queueSheet.getUsedRange().values ?? [];
const finalAtomicRows = atomicSheet.getUsedRange().values ?? [];
const finalMappingRows = mappingSheet.getUsedRange().values ?? [];
const finalModuleRows = moduleSheet.getUsedRange().values ?? [];
const finalReadmeRows = readmeSheet.getUsedRange().values ?? [];
const finalAtomById = new Map(finalAtomicRows.slice(1).map((row) => [row[0], row]));
const finalMappingByPair = new Map(finalMappingRows.slice(1).map((row) => [`${row[1]}::${row[2]}`, row]));

check(finalQueueRows.slice(1).filter((row) => String(row[13] ?? "").trim() === "未处理").length === 0, "仍存在未处理映射");
check(candidateRecords.every((record) => {
  const row = finalQueueRows[record.sheetRow - 1];
  return row[10] === "明确对应" && row[13] === "确认对应" && row[14] === record.candidateIds.join("、") && Boolean(row[15]) && Boolean(row[16]);
}), "18条确认入口存在未完整写入项");
check(candidateRecords.every((record) => {
  const row = finalAtomById.get(record.atomId);
  return row && row[23] === "明确对应" && row[24] === "否" && row[27] === "确认对应" && row[28] === record.candidateIds.join("、");
}), "18条原子功能存在未同步确认项");
check([...affectedPairs].every((key) => {
  const row = finalMappingByPair.get(key);
  return row && row[5] === "明确对应" && row[6] === "高" && String(row[9] ?? "").includes("已确认");
}), "候选映射存在未转为明确对应/高置信度项");
check(updatedMappingRows >= affectedPairs.size, "更新的候选映射数量异常");
check(new Set(finalMappingRows.slice(1).map((row) => row[0])).size === finalMappingRows.length - 1, "映射ID重复");
check(new Set(indexRows.slice(1).map((row) => row[0])).size === indexRows.length - 1, "细分功能ID重复");
check(finalModuleRows.slice(1).every((row) => Number(row[7] ?? 0) === 0), "模块清单仍存在待确认计数");
check(finalReadmeRows[6][6] === `0未处理 / ${queueRows.length - 1}总记录`, "README未处理汇总未归零");

const keyInspection = await workbook.inspect({
  kind: "table",
  range: "README!A1:H10",
  include: "values,formulas",
  tableMaxRows: 10,
  tableMaxCols: 8,
  maxChars: 4000,
});
const errorInspection = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 300 },
  summary: "final formula and value error scan",
});
check(!errorInspection.ndjson.includes('"match"'), `单元格仍存在公式错误：${errorInspection.ndjson}`);

if (errors.length) throw new Error(`最终候选确认校验失败：\n${errors.join("\n")}`);

await fs.mkdir(outputDir, { recursive: true });
const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(outputPath);
await renderAll(workbook, finalRenderDir);

const minQueueRow = Math.min(...candidateRecords.map((item) => item.sheetRow));
const maxQueueRow = Math.max(...candidateRecords.map((item) => item.sheetRow));
for (const [sheetName, range, fileName, scale] of [
  ["README", "A1:H19", "README-全库确认后", 0.9],
  ["模块清单", `A1:M${moduleRows.length}`, "模块清单-全库确认后", 0.85],
  ["映射待确认", `A${Math.max(1, minQueueRow - 1)}:R${Math.min(queueRows.length, maxQueueRow + 1)}`, "18条候选确认", 0.58],
]) {
  const blob = await workbook.render({ sheetName, range, scale, format: "png" });
  await fs.writeFile(path.join(finalRenderDir, `${fileName}.png`), new Uint8Array(await blob.arrayBuffer()));
}

const summary = {
  valid: true,
  sourcePath,
  sourceHash,
  outputPath,
  backupPath,
  confirmedCount: candidateRecords.length,
  confirmedAtomIds: candidateRecords.map((item) => item.atomId),
  countsByModule: Object.fromEntries([...new Set(candidateRecords.map((item) => item.moduleId))].sort().map((moduleId) => [
    moduleId,
    candidateRecords.filter((item) => item.moduleId === moduleId).length,
  ])),
  confirmedMappingPairs: affectedPairs.size,
  updatedMappingRows,
  totals: {
    atoms: finalAtomicRows.length - 1,
    queue: finalQueueRows.length - 1,
    unresolved: 0,
    index: indexRows.length - 1,
    mappings: finalMappingRows.length - 1,
    nfr: nfrRows.length - 1,
  },
  keyInspection: keyInspection.ndjson,
  finalRenderDir,
};
await fs.writeFile(summaryPath, JSON.stringify(summary, null, 2), "utf8");
console.log(JSON.stringify(summary, null, 2));
