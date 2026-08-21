import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const outputDir = "E:/Axhub_Projects/3dplaza/outputs/019fea7f-b6c5-71e3-a962-2e4e5b9ff816/requirement-management";
const sourcePath = "E:/需求规划/20260830/云PLM原子功能.xlsx";
const outputPath = `${outputDir}/云PLM原子功能-需求管理映射确认.xlsx`;
const renderDir = `${outputDir}/final-renders`;
const summaryPath = `${outputDir}/final-mapping-summary.json`;
const expectedSourceHash = "3B78AF1C61C5AA09D506CEBAA8336D3AF8204CBABE645601FE052691C7F0B42F";
const buildDateSerial = 46244;
const mainUrl = "https://www.feishu.cn/docx/U6DtdEBXcobzPMxB0dVclMgfnif";

async function sha256(filePath) {
  const data = await fs.readFile(filePath);
  return crypto.createHash("sha256").update(data).digest("hex").toUpperCase();
}

const sourceHash = await sha256(sourcePath);
if (sourceHash !== expectedSourceHash) throw new Error("正式原子功能工作簿已变化，请从最新版本重新执行确认。\n当前：" + sourceHash);

const workbook = await SpreadsheetFile.importXlsx(await FileBlob.load(sourcePath));
const sheet = (name) => {
  const item = workbook.worksheets.getItem(name);
  if (!item) throw new Error("缺少工作表：" + name);
  return item;
};
const atomicSheet = sheet("原子功能");
const queueSheet = sheet("映射待确认");
const indexSheet = sheet("细分功能索引");
const mappingSheet = sheet("原子细分映射");
const moduleSheet = sheet("模块清单");
const nfrSheet = sheet("非功能要求");
const readmeSheet = sheet("README");

const atomicRows = atomicSheet.getUsedRange().values ?? [];
const queueRows = queueSheet.getUsedRange().values ?? [];
const indexRowsBefore = indexSheet.getUsedRange().values ?? [];
const mappingRowsBefore = mappingSheet.getUsedRange().values ?? [];
const moduleRows = moduleSheet.getUsedRange().values ?? [];
const nfrRows = nfrSheet.getUsedRange().values ?? [];

const atomRowById = new Map(atomicRows.slice(1).map((row, offset) => [row[0], { row, sheetRow: offset + 2 }]));
const queueRowById = new Map(queueRows.slice(1).map((row, offset) => [row[0], { row, sheetRow: offset + 2 }]));
const indexName = (row) => [row[4], row[5], row[6], row[7]].filter(Boolean).join(" > ");

const linkFixes = {
  "AF-REQ-000129": ["UZqzdKuzwoUnulxdIOKcMiOxnHb", "功能性需求设计 > 迭代3 > 产品需求基线 > 保存"],
  "AF-REQ-000130": ["UZqzdKuzwoUnulxdIOKcMiOxnHb", "功能性需求设计 > 迭代3 > 产品需求基线 > 当前基线"],
  "AF-REQ-000131": ["UZqzdKuzwoUnulxdIOKcMiOxnHb", "功能性需求设计 > 迭代3 > 产品需求基线 > 全部基线"],
  "AF-REQ-000132": ["UZqzdKuzwoUnulxdIOKcMiOxnHb", "功能性需求设计 > 迭代3 > 产品需求基线 > 编辑"],
  "AF-REQ-000133": ["UZqzdKuzwoUnulxdIOKcMiOxnHb", "功能性需求设计 > 迭代3 > 产品需求基线 > 删除"],
  "AF-REQ-000134": ["UZqzdKuzwoUnulxdIOKcMiOxnHb", "功能性需求设计 > 迭代3 > 产品需求基线 > 查看基线结构"],
  "AF-REQ-000136": ["WlFDdm43Xo8D3SxktnzcPe66nWg", "功能性需求设计 > 迭代4 > 需求排期"],
  "AF-REQ-000137": ["T8SGdiH3JooWo3xUOLBcGlbJn2f", "功能性需求设计 > 迭代4 > 问题转需求"],
  "AF-REQ-000138": ["R5K6dKdrrofvKgxlzBKc1xfFntb", "功能性需求设计 > 迭代4 > 需求统计"],
  "AF-REQ-000139": ["LOcrduDF4ojUmnxrrpOctVuDnee", "功能性需求设计 > 迭代4 > 我的需求"],
  "AF-REQ-000140": ["OBrFdYn2RoETBLxsQ7RcrtMpnwc", "功能性需求设计 > 迭代2 > 需求配置 > 消息模板 > 提交通知"],
  "AF-REQ-000141": ["OBrFdYn2RoETBLxsQ7RcrtMpnwc", "功能性需求设计 > 迭代2 > 需求配置 > 消息模板 > 撤回通知"],
  "AF-REQ-000142": ["OBrFdYn2RoETBLxsQ7RcrtMpnwc", "功能性需求设计 > 迭代2 > 需求配置 > 消息模板 > 接受通知"],
  "AF-REQ-000143": ["OBrFdYn2RoETBLxsQ7RcrtMpnwc", "功能性需求设计 > 迭代2 > 需求配置 > 消息模板 > 拒绝通知"],
  "AF-REQ-000144": ["XEepdSAAIoYvS7xacAjcS3QvnFf", "功能性需求设计 > 需求小版本迭代 > 需求关联任务 > 需求对象查看器【任务】页签 > 查看"],
  "AF-REQ-000145": ["MretdMjsxoVBHexhAoJctkjlnyh", "功能性需求设计 > 需求小版本迭代 > 需求关联任务 > 新建并关联"],
  "AF-REQ-000146": ["MretdMjsxoVBHexhAoJctkjlnyh", "功能性需求设计 > 需求小版本迭代 > 需求关联任务 > 解除关联"],
  "AF-REQ-000147": ["XEepdSAAIoYvS7xacAjcS3QvnFf", "功能性需求设计 > 需求小版本迭代 > 需求关联任务 > 需求对象查看器【任务】页签 > 筛选"],
  "AF-REQ-000148": ["I5ANd2qGoo97bDxZiHDcvJAgnzd", "功能性需求设计 > 需求小版本迭代 > 需求对象查看器【交付物】页签"],
  "AF-REQ-000149": ["Mw7MdC5jboQuTSx7TSPccfIQn1D", "功能性需求设计 > 需求小版本迭代 > 任务对象查看器【需求】页签"],
};

for (const [atomId, [anchor, position]] of Object.entries(linkFixes)) {
  const hit = atomRowById.get(atomId);
  if (!hit) throw new Error("缺少待补链接原子：" + atomId);
  hit.row[19] = position;
  hit.row[20] = `${mainUrl}#${anchor}`;
}

const supplements = [
  {
    id: "DF-PRD-000136", atomIds: ["AF-REQ-000136"], level2: "产品需求", level3: "需求排期", level4: "产品需求排期",
    description: "为产品需求维护计划安排并用于需求排程。", anchor: "WlFDdm43Xo8D3SxktnzcPe66nWg",
    position: "功能性需求设计 > 迭代4 > 需求排期",
  },
  {
    id: "DF-PRD-000137", atomIds: ["AF-REQ-000137"], level2: "产品需求", level3: "问题转需求", level4: "问题转产品需求",
    description: "从问题对象生成产品需求并保留来源关联。", anchor: "T8SGdiH3JooWo3xUOLBcGlbJn2f",
    position: "功能性需求设计 > 迭代4 > 问题转需求",
  },
  {
    id: "DF-PRD-000138", atomIds: ["AF-REQ-000138"], level2: "产品需求", level3: "需求统计", level4: "产品需求统计",
    description: "按PRD定义的维度统计产品需求数据。", anchor: "R5K6dKdrrofvKgxlzBKc1xfFntb",
    position: "功能性需求设计 > 迭代4 > 需求统计",
  },
  {
    id: "DF-PRD-000140", atomIds: ["AF-REQ-000140", "AF-REQ-000141", "AF-REQ-000142", "AF-REQ-000143"], level2: "原始需求", level3: "消息通知", level4: "原始需求评审消息通知",
    description: "在原始需求提交、撤回、接受和拒绝时向对应评审人或提交人发送消息通知。", anchor: "OBrFdYn2RoETBLxsQ7RcrtMpnwc",
    position: "功能性需求设计 > 迭代2 > 需求配置 > 消息模板",
  },
  {
    id: "DF-PRD-000148", atomIds: ["AF-REQ-000148"], level2: "产品需求", level3: "交付物", level4: "产品需求任务交付物查看",
    description: "在产品需求中只读查看由关联任务带回的交付物。", anchor: "I5ANd2qGoo97bDxZiHDcvJAgnzd",
    position: "功能性需求设计 > 需求小版本迭代 > 需求对象查看器【交付物】页签",
  },
  {
    id: "DF-PRD-000149", atomIds: ["AF-REQ-000149"], level2: "产品需求", level3: "任务关联", level4: "任务关联需求反向查看",
    description: "在任务对象查看器中反向查看与任务关联的需求。", anchor: "Mw7MdC5jboQuTSx7TSPccfIQn1D",
    position: "功能性需求设计 > 需求小版本迭代 > 任务对象查看器【需求】页签",
  },
];

const existingIndexIds = new Set(indexRowsBefore.slice(1).map((row) => row[0]));
for (const supplement of supplements) {
  if (existingIndexIds.has(supplement.id)) throw new Error("补充细分功能ID已存在：" + supplement.id);
}
const supplementIndexRows = supplements.map((item) => {
  const url = `${mainUrl}#${item.anchor}`;
  return [
    item.id, "MOD-REQ", "PRD原子功能补充", "PDM", "需求管理", item.level2, item.level3, item.level4,
    item.description, "待验证", url, "飞书文档", `block:${item.anchor}`, item.atomIds.length,
    `来源PRD原子功能：${item.atomIds.join("、")}；来源位置：${item.position}；飞书直达：${url}。仅作为已确认的补充细分功能，不代表当前已实现。`,
  ];
});
indexSheet.tables.items[0].appendRows(supplementIndexRows);

const supplementalIdByAtom = new Map();
for (const item of supplements) for (const atomId of item.atomIds) supplementalIdByAtom.set(atomId, item.id);

const indexRowsAfterAppend = indexSheet.getUsedRange().values ?? [];
const indexNameById = new Map(indexRowsAfterAppend.slice(1).map((row) => [row[0], indexName(row)]));
const processedIds = [];
const processedMappings = new Set();

for (const [atomId, queueHit] of queueRowById) {
  if (!String(atomId ?? "").startsWith("AF-REQ-")) continue;
  const manualResult = String(queueHit.row[13] ?? "").trim();
  if (!manualResult || manualResult === "未处理") continue;
  if (!["确认对应", "新增原子功能"].includes(manualResult)) throw new Error(`未知人工确认结果 ${atomId}: ${manualResult}`);
  const atomHit = atomRowById.get(atomId);
  if (!atomHit) throw new Error("确认入口未找到原子功能：" + atomId);

  const confirmedIds = manualResult === "确认对应"
    ? String(queueHit.row[8] ?? "").split(/[、,，；;]/).map((value) => value.trim()).filter(Boolean)
    : [supplementalIdByAtom.get(atomId)];
  if (!confirmedIds.length || confirmedIds.some((id) => !id)) throw new Error("确认后细分功能为空：" + atomId);
  const confirmedNames = confirmedIds.map((id) => indexNameById.get(id));
  if (confirmedNames.some((name) => !name)) throw new Error("确认后细分功能名称缺失：" + atomId);

  const atomUrl = String(atomHit.row[20] ?? "");
  const decisionNote = manualResult === "确认对应"
    ? `张航本尊已确认沿用候选细分功能；来源为PRD原子功能 ${atomId}；飞书直达：${atomUrl}。`
    : `张航本尊已确认新增补充细分功能；来源为PRD原子功能 ${atomId}；飞书直达：${atomUrl}。`;
  const idText = confirmedIds.join("、");
  const nameText = confirmedNames.join("；");

  queueHit.row[10] = "明确对应";
  queueHit.row[12] = "已按人工确认结果处理";
  queueHit.row[14] = idText;
  queueHit.row[15] = nameText;
  queueHit.row[16] = decisionNote;
  queueHit.row[17] = `${atomHit.row[19]}\n飞书：${atomUrl}`;

  atomHit.row[23] = "明确对应";
  atomHit.row[24] = "否";
  atomHit.row[25] = "已按人工确认结果处理";
  atomHit.row[26] = [atomHit.row[26], decisionNote].filter(Boolean).join("；");
  atomHit.row[27] = manualResult;
  atomHit.row[28] = idText;
  atomHit.row[29] = nameText;
  atomHit.row[30] = decisionNote;
  processedIds.push(atomId);
  for (const id of confirmedIds) processedMappings.add(`${atomId}::${id}`);
}

if (processedIds.length !== 52) throw new Error("预期处理52条人工确认，实际：" + processedIds.length);
if (processedIds.filter((id) => supplementalIdByAtom.has(id)).length !== 9) throw new Error("预期9条新增原子功能确认");

const mappingRows = mappingSheet.getUsedRange().values ?? [];
for (const row of mappingRows.slice(1)) {
  const key = `${row[1]}::${row[2]}`;
  if (!processedMappings.has(key)) continue;
  if (row[9] !== "PRD-功能基线初始映射") continue;
  row[5] = "明确对应";
  row[6] = "高";
  row[7] = [row[7], "张航本尊已确认该原子功能与候选细分功能的对应关系。"].filter(Boolean).join("；");
  row[9] = "PRD-功能基线映射（已确认）";
  row[10] = buildDateSerial;
}

const existingMappingIds = new Set(mappingRows.slice(1).map((row) => row[0]));
const supplementalMappingRows = [];
for (const item of supplements) {
  for (const atomId of item.atomIds) {
    const mappingId = `MAP-${atomId}-${item.id}`;
    if (existingMappingIds.has(mappingId)) throw new Error("补充映射ID已存在：" + mappingId);
    supplementalMappingRows.push([
      mappingId, atomId, item.id, "MOD-REQ", "MOD-REQ", "明确对应", "高",
      `张航本尊确认新增补充细分功能；来源PRD原子功能 ${atomId}；飞书直达：${mainUrl}#${item.anchor}。`,
      "待验证；不代表当前已实现", "PRD原子功能补充映射（已确认）", buildDateSerial,
    ]);
  }
}
mappingSheet.tables.items[0].appendRows(supplementalMappingRows);

// 写回人工确认与链接修订后的主表；保留所有格式、表和数据验证。
atomicSheet.getRange(`A2:AG${atomicRows.length}`).values = atomicRows.slice(1);
queueSheet.getRange(`A2:R${queueRows.length}`).values = queueRows.slice(1);
mappingSheet.getRange(`A2:K${mappingRows.length}`).values = mappingRows.slice(1);

const finalMappingRows = mappingSheet.getUsedRange().values ?? [];
const finalIndexRows = indexSheet.getUsedRange().values ?? [];

// 将导出环境无法计算的派生公式改成当前工作簿内可审计的确定值，消除 #NAME?。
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
for (const row of finalMappingRows.slice(1)) mappingCountByDetail.set(row[2], (mappingCountByDetail.get(row[2]) ?? 0) + 1);
const indexCounts = finalIndexRows.slice(1).map((row) => [mappingCountByDetail.get(row[0]) ?? 0]);
indexSheet.getRange(`N2:N${finalIndexRows.length}`).clear({ applyTo: "contents" });
indexSheet.getRange(`N2:N${finalIndexRows.length}`).values = indexCounts;

const atomCountByModule = new Map();
for (const row of atomicRows.slice(1)) atomCountByModule.set(row[1], (atomCountByModule.get(row[1]) ?? 0) + 1);
const nfrCountByModule = new Map();
for (const row of nfrRows.slice(1)) nfrCountByModule.set(row[1], (nfrCountByModule.get(row[1]) ?? 0) + 1);
const unresolvedByModule = new Map();
for (const row of queueRows.slice(1)) if (row[13] === "未处理") unresolvedByModule.set(row[1], (unresolvedByModule.get(row[1]) ?? 0) + 1);
const moduleCounts = moduleRows.slice(1).map((row) => [atomCountByModule.get(row[0]) ?? 0, nfrCountByModule.get(row[0]) ?? 0, unresolvedByModule.get(row[0]) ?? 0]);
moduleSheet.getRange(`F2:H${moduleRows.length}`).clear({ applyTo: "contents" });
moduleSheet.getRange(`F2:H${moduleRows.length}`).values = moduleCounts;

const unresolvedTotal = queueRows.slice(1).filter((row) => row[13] === "未处理").length;
readmeSheet.getRange("G6:G10").values = [
  [atomicRows.length - 1],
  [`${unresolvedTotal}未处理 / ${queueRows.length - 1}总记录`],
  [finalIndexRows.length - 1],
  [finalMappingRows.length - 1],
  [nfrRows.length - 1],
];

// 让本轮新增的来源、备注和确认结论在常规缩放下可直接阅读。
const supplementStartRow = finalIndexRows.length - supplements.length + 1;
indexSheet.getRange(`K1:K${finalIndexRows.length}`).format.columnWidth = 42;
indexSheet.getRange(`O1:O${finalIndexRows.length}`).format.columnWidth = 58;
indexSheet.getRange(`K${supplementStartRow}:O${finalIndexRows.length}`).format.wrapText = true;
indexSheet.getRange(`A${supplementStartRow}:O${finalIndexRows.length}`).format.rowHeight = 46;
const supplementalMappingStartRow = finalMappingRows.length - supplementalMappingRows.length + 1;
mappingSheet.getRange(`H1:H${finalMappingRows.length}`).format.columnWidth = 62;
mappingSheet.getRange(`H${supplementalMappingStartRow}:J${finalMappingRows.length}`).format.wrapText = true;
mappingSheet.getRange(`A${supplementalMappingStartRow}:K${finalMappingRows.length}`).format.rowHeight = 38;
queueSheet.getRange("R1:R158").format.columnWidth = 58;
queueSheet.getRange("Q107:R158").format.wrapText = true;
queueSheet.getRange("A107:R158").format.rowHeight = 42;

const finalAtomicRows = atomicSheet.getUsedRange().values ?? [];
const finalQueueRows = queueSheet.getUsedRange().values ?? [];
const finalIndexValues = indexSheet.getUsedRange().values ?? [];
const finalMappingValues = mappingSheet.getUsedRange().values ?? [];

const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };
const unique = (items) => new Set(items).size === items.length;
const reqAtoms = finalAtomicRows.slice(1).filter((row) => String(row[0] ?? "").startsWith("AF-REQ-"));
const reqQueue = finalQueueRows.slice(1).filter((row) => String(row[0] ?? "").startsWith("AF-REQ-"));
const reqConfirmed = reqQueue.filter((row) => ["确认对应", "新增原子功能"].includes(String(row[13] ?? "")));
const supplementalIndex = finalIndexValues.slice(1).filter((row) => String(row[0] ?? "").startsWith("DF-PRD-"));
const supplementalMappings = finalMappingValues.slice(1).filter((row) => row[9] === "PRD原子功能补充映射（已确认）");

check(reqAtoms.length === 151, "需求管理原子功能应为151条");
check(reqConfirmed.length === 52, "需求管理人工确认应为52条");
check(reqConfirmed.filter((row) => row[13] === "确认对应").length === 43, "确认对应应为43条");
check(reqConfirmed.filter((row) => row[13] === "新增原子功能").length === 9, "新增原子功能应为9条");
check(reqConfirmed.every((row) => row[10] === "明确对应" && row[14] && row[15] && row[16]), "确认入口未完整填写确认后字段");
check(reqAtoms.every((row) => row[20] && String(row[20]).startsWith(mainUrl + "#")), "存在未精确到飞书区块的需求原子来源链接");
check(reqAtoms.every((row) => row[23] === "明确对应"), "存在未转为明确对应的需求原子功能");
check(reqAtoms.every((row) => row[24] === "否"), "存在仍标记需人工确认的需求原子功能");
check(supplementalIndex.length === 6, "PRD补充细分功能应为6条");
check(supplementalIndex.every((row) => row[2] === "PRD原子功能补充" && row[10] && String(row[10]).startsWith(mainUrl + "#") && /来源PRD原子功能/.test(String(row[14] ?? ""))), "补充细分功能来源标识或飞书链接不完整");
check(supplementalMappings.length === 9, "PRD补充原子映射应为9条");
check(supplementalMappings.every((row) => row[5] === "明确对应" && row[6] === "高"), "补充映射未标记为明确对应/高置信度");
check(unique(finalIndexValues.slice(1).map((row) => row[0])), "细分功能ID重复");
check(unique(finalMappingValues.slice(1).map((row) => row[0])), "映射ID重复");
check(unresolvedTotal === 18, "全库未处理映射应降为18条，实际" + unresolvedTotal);
check(moduleCounts[moduleRows.slice(1).findIndex((row) => row[0] === "MOD-REQ")][2] === 0, "MOD-REQ待确认数应为0");

const formulaInspection = await workbook.inspect({ kind: "formula", maxChars: 4000, options: { maxResults: 200 } });
check(!formulaInspection.ndjson.includes("#NAME?") && !formulaInspection.ndjson.includes("#REF!"), "仍存在错误公式");
const errorInspection = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 300 },
  summary: "final formula and value error scan",
});
check(!errorInspection.ndjson.includes('"match"'), "单元格仍存在公式错误：" + errorInspection.ndjson);

if (errors.length) {
  await fs.writeFile(`${outputDir}/final-mapping-errors.json`, JSON.stringify(errors, null, 2), "utf8");
  throw new Error("最终确认校验失败：\n" + errors.join("\n"));
}

await fs.mkdir(outputDir, { recursive: true });
const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(outputPath);

await fs.mkdir(renderDir, { recursive: true });
for (const current of workbook.worksheets.items) {
  const blob = await workbook.render({ sheetName: current.name, autoCrop: "all", scale: 0.38, format: "png" });
  await fs.writeFile(path.join(renderDir, `${current.name}.png`), new Uint8Array(await blob.arrayBuffer()));
}
for (const [sheetName, range, name, scale] of [
  ["README", "A1:H19", "README-确认后", 0.9],
  ["模块清单", "A1:M6", "模块清单-确认后", 0.85],
  ["映射待确认", "A107:R158", "需求管理映射确认", 0.75],
  ["细分功能索引", `A${finalIndexValues.length - 5}:O${finalIndexValues.length}`, "PRD补充细分功能", 0.9],
  ["原子细分映射", `A${finalMappingValues.length - 8}:K${finalMappingValues.length}`, "PRD补充映射", 0.9],
]) {
  const blob = await workbook.render({ sheetName, range, scale, format: "png" });
  await fs.writeFile(path.join(renderDir, `${name}.png`), new Uint8Array(await blob.arrayBuffer()));
}

const summary = {
  valid: true,
  sourcePath,
  sourceHash,
  outputPath,
  requirement: {
    atoms: reqAtoms.length,
    confirmed: reqConfirmed.length,
    confirmedExisting: reqConfirmed.filter((row) => row[13] === "确认对应").length,
    confirmedSupplement: reqConfirmed.filter((row) => row[13] === "新增原子功能").length,
    supplementalDetails: supplementalIndex.length,
    supplementalMappings: supplementalMappings.length,
    exactFeishuLinks: reqAtoms.filter((row) => String(row[20] ?? "").startsWith(mainUrl + "#")).length,
    pending: reqAtoms.filter((row) => row[24] === "是").length,
  },
  totals: {
    atoms: finalAtomicRows.length - 1,
    queue: finalQueueRows.length - 1,
    unresolved: unresolvedTotal,
    index: finalIndexValues.length - 1,
    mappings: finalMappingValues.length - 1,
    nfr: nfrRows.length - 1,
  },
  renderDir,
};
await fs.writeFile(summaryPath, JSON.stringify(summary, null, 2), "utf8");
console.log(JSON.stringify(summary, null, 2));
