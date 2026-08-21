import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const mode = process.argv[2] ?? "inspect";
const outputDir = "E:/Axhub_Projects/3dplaza/outputs/019fea7f-b6c5-71e3-a962-2e4e5b9ff816/requirement-management";
const atomicPath = "E:/需求规划/20260830/云PLM原子功能.xlsx";
const baselinePath = "E:/需求规划/20260830/云PLM功能基线.xlsx";
const inspectionPath = `${outputDir}/exact-anchor-inspection.json`;
const feishuPath = `${outputDir}/feishu-full-with-ids.json`;
const beforeRenderDir = `${outputDir}/exact-anchor-before-renders`;
const businessContainerBaseUrl = "https://www.feishu.cn/docx/Pdyydm4Ewo3lXjx1eAaclj4ynNb";
const businessContainerLinkTargets = [
  {
    atomId: "CF-092",
    detailId: "DF-BL-002807",
    expectedRow: 2807,
    expectedPath: ["模板管理", "模板管理", "产品库模板", "模板启停"],
    sourceSuffix: "模板启停按钮",
    anchor: "doxcnO9oCIluCMv6bIj7nTvlLSe",
    anchorTag: "li",
    anchorText: "模板启停按钮：切换模板为启用或停用状态",
  },
  {
    atomId: "CF-106",
    detailId: "DF-BL-002808",
    expectedRow: 2808,
    expectedPath: ["模板管理", "模板管理", "知识库模板", "模板启停"],
    sourceSuffix: "模板启停按钮",
    anchor: "doxcnLhIv9VuYtxHDdnkFiw2pje",
    anchorTag: "li",
    anchorText: "模板启停按钮：切换模板为启用或停用状态",
  },
  {
    atomId: "CF-117",
    detailId: "DF-BL-002809",
    expectedRow: 2809,
    expectedPath: ["知识库", "知识库", "存储库", "存储库启停"],
    sourceSuffix: "点击启停，切换为对象的启用或停用状态",
    anchor: "doxcnyZ1Ed0WzJKDdDJ8cVtf2Ke",
    anchorTag: "p",
    anchorText: "点击启停，切换为对象的启用或停用状态。",
  },
];

async function sha256(filePath) {
  const data = await fs.readFile(filePath);
  return crypto.createHash("sha256").update(data).digest("hex").toUpperCase();
}

const [atomicBook, baselineBook] = await Promise.all([
  SpreadsheetFile.importXlsx(await FileBlob.load(atomicPath)),
  SpreadsheetFile.importXlsx(await FileBlob.load(baselinePath)),
]);

const atomicSheet = atomicBook.worksheets.getItem("原子功能");
const detailSheet = atomicBook.worksheets.getItem("细分功能索引");
const relationSheet = atomicBook.worksheets.getItem("原子细分映射");
const baselineSheet = baselineBook.worksheets.getItem("PLM功能基线");
const supplementSheet = baselineBook.worksheets.getItem("2026年新增部分");

const atomicRows = atomicSheet.getUsedRange().values ?? [];
const detailRows = detailSheet.getUsedRange().values ?? [];
const relationRows = relationSheet.getUsedRange().values ?? [];
const baselineRows = baselineSheet.getUsedRange().values ?? [];
const supplementRows = supplementSheet.getUsedRange().values ?? [];

const targetDetails = [
  ["DF-PRD-000136", "产品需求排期"],
  ["DF-PRD-000137", "问题转产品需求"],
  ["DF-PRD-000138", "产品需求统计"],
  ["DF-PRD-000140", "原始需求评审消息通知"],
  ["DF-PRD-000148", "产品需求任务交付物查看"],
  ["DF-PRD-000149", "任务关联需求反向查看"],
];

function nonEmpty(row) {
  return row.map((value, index) => ({ column: index + 1, value })).filter(({ value }) => value !== null && value !== undefined && value !== "");
}

function matchingRows(rows, predicate) {
  return rows.map((row, index) => ({ row: index + 1, values: nonEmpty(row) })).filter((item) => predicate(rows[item.row - 1]));
}

const reqAtoms = atomicRows.slice(1)
  .map((row, index) => ({ sheetRow: index + 2, row }))
  .filter(({ row }) => String(row[0] ?? "").startsWith("AF-REQ-"));
const reqDetails = detailRows.slice(1)
  .map((row, index) => ({ sheetRow: index + 2, row }))
  .filter(({ row }) => row[1] === "MOD-REQ");
const targetAtomIds = new Set(relationRows.slice(1)
  .filter((row) => targetDetails.some(([detailId]) => row[2] === detailId))
  .map((row) => String(row[1] ?? "")));

const sourceLinkGroups = new Map();
for (const { sheetRow, row } of reqAtoms) {
  const link = String(row[20] ?? "");
  const anchor = link.includes("#") ? link.split("#").pop() : "";
  const key = `${String(row[19] ?? "")}\n${link}`;
  if (!sourceLinkGroups.has(key)) sourceLinkGroups.set(key, { sourcePosition: row[19], link, anchor, atoms: [] });
  sourceLinkGroups.get(key).atoms.push({ sheetRow, id: row[0], name: row[6], requirement: row[7] });
}

function decodeXml(value) {
  return String(value ?? "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function parseXmlBlocks(xml) {
  const blocks = [];
  const byId = new Map();
  const stack = [];
  const headingState = [];
  const tokenRe = /<\/?[A-Za-z0-9_-]+\b[^>]*>|[^<]+/g;
  let match;
  let order = 0;
  while ((match = tokenRe.exec(xml)) !== null) {
    const token = match[0];
    if (!token.startsWith("<")) {
      const value = decodeXml(token);
      if (value) for (const node of stack) node.textParts.push(value);
      continue;
    }
    const close = token.match(/^<\/([A-Za-z0-9_-]+)/);
    if (close) {
      const node = stack.pop();
      if (!node) continue;
      node.end = tokenRe.lastIndex;
      node.text = decodeXml(node.textParts.join(" "));
      blocks.push(node);
      if (node.id) byId.set(node.id, node);
      if (/^h[1-6]$/.test(node.tag)) {
        const level = Number(node.tag.slice(1));
        headingState.splice(level - 1);
        headingState[level - 1] = { id: node.id, tag: node.tag, text: node.text, order: node.order };
      }
      continue;
    }
    const open = token.match(/^<([A-Za-z0-9_-]+)\b([^>]*)>/);
    if (!open) continue;
    const tag = open[1].toLowerCase();
    const attrs = open[2] ?? "";
    const id = attrs.match(/\bid="([^"]+)"/)?.[1] ?? "";
    const node = {
      tag,
      id,
      order: order++,
      start: match.index,
      end: null,
      text: "",
      textParts: [],
      parentIds: stack.map((item) => item.id).filter(Boolean),
      headingPath: headingState.filter(Boolean).map((item) => ({ ...item })),
    };
    if (token.endsWith("/>")) {
      node.end = tokenRe.lastIndex;
      blocks.push(node);
      if (id) byId.set(id, node);
    } else {
      stack.push(node);
    }
  }
  blocks.sort((a, b) => a.order - b.order);
  return { blocks, byId };
}

function meaningfulTerms(value) {
  const stop = new Set(["功能", "需求", "产品", "原始", "对象", "查看器", "支持", "进行", "相关", "管理", "配置", "页面", "操作", "当前", "可以", "用于", "信息", "内容", "数据"]);
  return decodeXml(value).split(/[\s，。、；：:（）()【】>\-_/]+/).filter((term) => term.length >= 2 && !stop.has(term));
}

let feishuDiagnostics = null;
let feishuParsed = null;
let feishuRevisionId = null;
try {
  const feishuEnvelope = JSON.parse(await fs.readFile(feishuPath, "utf8"));
  const xml = feishuEnvelope?.data?.document?.content ?? "";
  const parsed = parseXmlBlocks(xml);
  feishuParsed = parsed;
  feishuRevisionId = feishuEnvelope?.data?.document?.revision_id ?? null;
  const diagnosticRows = [];
  for (const { sheetRow, row } of reqAtoms) {
    const sourcePosition = String(row[19] ?? "");
    const sourceLink = String(row[20] ?? "");
    const anchor = sourceLink.includes("#") ? sourceLink.split("#").pop() : "";
    const current = parsed.byId.get(anchor) ?? null;
    const pathParts = sourcePosition.split(" > ").map((part) => part.trim()).filter(Boolean);
    const finalTerm = pathParts.at(-1) ?? "";
    const previousTerm = pathParts.at(-2) ?? "";
    let sectionStart = current?.order ?? 0;
    let sectionEnd = parsed.blocks.length;
    if (current && /^h[1-6]$/.test(current.tag)) {
      const level = Number(current.tag.slice(1));
      const next = parsed.blocks.find((block) => block.order > current.order && /^h[1-6]$/.test(block.tag) && Number(block.tag.slice(1)) <= level);
      if (next) sectionEnd = next.order;
    } else if (current) {
      sectionEnd = current.order + 1;
    }
    const atomTerms = [finalTerm, previousTerm, row[8], row[9], row[11]].flatMap(meaningfulTerms);
    const candidates = parsed.blocks
      .filter((block) => block.id && block.order >= sectionStart && block.order < sectionEnd && ["p", "li", "h4", "h5", "h6"].includes(block.tag) && block.text)
      .map((block) => {
        let score = 0;
        if (finalTerm && block.text === finalTerm) score += 120;
        else if (finalTerm && block.text.includes(finalTerm)) score += 80;
        if (previousTerm && block.text.includes(previousTerm)) score += 25;
        for (const term of new Set(atomTerms)) if (term && block.text.includes(term)) score += Math.min(15, 2 + term.length);
        if (block.tag === "p") score += 4;
        if (block.tag === "li") score += 3;
        score -= Math.min(25, Math.floor(block.text.length / 120));
        return { id: block.id, tag: block.tag, text: block.text, order: block.order, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score || a.text.length - b.text.length)
      .slice(0, 8);
    diagnosticRows.push({
      sheetRow,
      id: row[0],
      atomicFeature: row[8],
      requirement: row[9],
      sourcePosition,
      current: current ? { id: current.id, tag: current.tag, text: current.text, order: current.order, sectionEnd } : null,
      candidates,
    });
  }
  const currentTagCounts = Object.fromEntries([...new Set(diagnosticRows.map((row) => row.current?.tag ?? "missing"))].sort().map((tag) => [tag, diagnosticRows.filter((row) => (row.current?.tag ?? "missing") === tag).length]));
  feishuDiagnostics = {
    revisionId: feishuRevisionId,
    parsedBlockCount: parsed.blocks.length,
    currentTagCounts,
    rows: diagnosticRows,
  };
} catch (error) {
  feishuDiagnostics = { error: String(error?.stack ?? error) };
}

const targetDetailRecords = targetDetails.map(([id, name]) => {
  const detail = reqDetails.find(({ row }) => row[0] === id);
  const atomIds = relationRows.slice(1).filter((row) => row[2] === id).map((row) => row[1]);
  const atoms = reqAtoms.filter(({ row }) => atomIds.includes(row[0])).map(({ sheetRow, row }) => ({
    sheetRow,
    id: row[0],
    name: row[6],
    requirement: row[7],
    sourcePosition: row[19],
    sourceLink: row[20],
  }));
  const mainMatches = matchingRows(baselineRows, (row) => row.some((cell) => String(cell ?? "").trim() === name || String(cell ?? "").includes(id)));
  const supplementMatches = matchingRows(supplementRows, (row) => row.some((cell) => String(cell ?? "").trim() === name || String(cell ?? "").includes(id)));
  return {
    id,
    name,
    detailSheetRow: detail?.sheetRow ?? null,
    detail: detail ? nonEmpty(detail.row) : [],
    atomIds,
    atoms,
    mainMatches,
    supplementMatches,
  };
});

const inspection = {
  hashes: { atomic: await sha256(atomicPath), baseline: await sha256(baselinePath) },
  sheets: {
    atomic: atomicBook.worksheets.items.map((sheet) => ({ name: sheet.name, rows: (sheet.getUsedRange().values ?? []).length })),
    baseline: baselineBook.worksheets.items.map((sheet) => ({ name: sheet.name, rows: (sheet.getUsedRange().values ?? []).length })),
  },
  headers: {
    atomic: atomicRows[0],
    detail: detailRows[0],
    relation: relationRows[0],
    baseline: baselineRows[0],
    supplement: supplementRows[0],
  },
  requirementAtoms: {
    count: reqAtoms.length,
    uniqueSourceLinkGroups: sourceLinkGroups.size,
    groups: [...sourceLinkGroups.values()],
    targetAtomIds: [...targetAtomIds],
  },
  feishuDiagnostics,
  targetDetailRecords,
};

if (mode === "help") {
  console.log(atomicBook.help("range.hyperlink", { include: "index,examples,notes", maxChars: 4000 }).ndjson);
  process.exit(0);
}

async function saveRender(book, sheetName, range, fileName, renderDir, scale = 1) {
  const blob = await book.render({ sheetName, range, scale, format: "png" });
  await fs.mkdir(renderDir, { recursive: true });
  await fs.writeFile(path.join(renderDir, `${fileName}.png`), new Uint8Array(await blob.arrayBuffer()));
}

if (mode === "render-before") {
  await saveRender(atomicBook, "原子功能", "A300:AE325", "原子功能-需求补充区", beforeRenderDir, 0.65);
  await saveRender(atomicBook, "细分功能索引", "A360:O374", "细分功能索引-补充区", beforeRenderDir, 0.85);
  await saveRender(baselineBook, "PLM功能基线", "A2805:P2820", "PLM功能基线-手工补充区", beforeRenderDir, 0.8);
  await saveRender(baselineBook, "2026年新增部分", "A278:H292", "2026新增-误补区", beforeRenderDir, 0.95);
  console.log(JSON.stringify({ beforeRenderDir }, null, 2));
  process.exit(0);
}

await fs.writeFile(inspectionPath, JSON.stringify(inspection, null, 2), "utf8");
console.log(JSON.stringify({
  mode,
  hashes: inspection.hashes,
  reqAtoms: inspection.requirementAtoms.count,
  sourceLinkGroups: inspection.requirementAtoms.uniqueSourceLinkGroups,
  currentAnchorTags: inspection.feishuDiagnostics?.currentTagCounts ?? inspection.feishuDiagnostics?.error,
  targets: targetDetailRecords.map((item) => ({ id: item.id, atoms: item.atomIds, mainRows: item.mainMatches.map((x) => x.row), supplementRows: item.supplementMatches.map((x) => x.row) })),
  inspectionPath,
}, null, 2));

function resolveBusinessContainerTargets(rows) {
  return businessContainerLinkTargets.map((target) => {
    const atomMatches = atomicRows.slice(1)
      .map((row, index) => ({ row: index + 2, values: row }))
      .filter((item) => item.values[0] === target.atomId);
    const baselineMatches = rows.slice(1)
      .map((row, index) => ({ row: index + 2, values: row }))
      .filter((item) => String(item.values[13] ?? "").includes(target.atomId));
    if (atomMatches.length !== 1) throw new Error(`${target.atomId} 在原子功能表中不唯一：${atomMatches.length}`);
    if (baselineMatches.length !== 1) throw new Error(`${target.atomId} 在PLM功能基线中不唯一：${baselineMatches.length}`);
    const atom = atomMatches[0];
    const baseline = baselineMatches[0];
    if (baseline.row !== target.expectedRow) throw new Error(`${target.atomId} 的基线行已变化：${baseline.row}`);
    const actualPath = baseline.values.slice(1, 5).map((value) => String(value ?? ""));
    if (JSON.stringify(actualPath) !== JSON.stringify(target.expectedPath)) {
      throw new Error(`${target.atomId} 的基线路径已变化：${actualPath.join(" > ")}`);
    }
    if (String(baseline.values[10] ?? "") !== "未实现") throw new Error(`${target.atomId} 的状态不是预期的“未实现”`);
    if (String(atom.values[28] ?? "") !== target.detailId) throw new Error(`${target.atomId} 的补充ID已变化：${atom.values[28]}`);
    return {
      ...target,
      atomRow: atom.row,
      baselineRow: baseline.row,
      atomSourcePosition: String(atom.values[19] ?? ""),
      currentAtomicLink: String(atom.values[20] ?? ""),
      currentNote: String(baseline.values[14] ?? ""),
      sourceLink: `${businessContainerBaseUrl}#${target.anchor}`,
      baselineValues: baseline.values,
    };
  });
}

if (mode === "inspect-business-container-links") {
  const targets = resolveBusinessContainerTargets(baselineRows).map((target) => ({
    atomId: target.atomId,
    detailId: target.detailId,
    atomRow: target.atomRow,
    baselineRow: target.baselineRow,
    baselinePath: target.expectedPath.join(" > "),
    status: target.baselineValues[10],
    demandSource: target.baselineValues[13],
    currentNote: target.currentNote,
    atomSourcePosition: target.atomSourcePosition,
    currentAtomicLink: target.currentAtomicLink,
    exactAnchor: { tag: target.anchorTag, text: target.anchorText, link: target.sourceLink },
  }));
  console.log(JSON.stringify({ valid: true, hashes: inspection.hashes, targets }, null, 2));
  process.exit(0);
}

if (mode === "apply-business-container-links") {
  const expectedAtomicHash = "E8E3C80FE0E52765D8BBCF65B550C6E327A402C0A9F36C5B914997FD229ECD7B";
  const expectedBaselineHash = "1022E426C4DD6A4368A58CA22BC04D2DFB89FE4B615C7BCD22ABD75DDB73BB42";
  if (inspection.hashes.atomic !== expectedAtomicHash) throw new Error(`原子功能正式文件已变化，停止写入：${inspection.hashes.atomic}`);
  if (inspection.hashes.baseline !== expectedBaselineHash) throw new Error(`功能基线正式文件已变化，停止写入：${inspection.hashes.baseline}`);

  const targets = resolveBusinessContainerTargets(baselineRows);
  const originalRows = new Map(targets.map((target) => [target.baselineRow, [...target.baselineValues]]));
  for (const target of targets) {
    const sourcePosition = `${target.atomSourcePosition} > ${target.sourceSuffix}`;
    const note = `根据PRD新增；补充ID：${target.detailId}；来源PRD原子功能：${target.atomId}；来源位置：${sourcePosition}；飞书直达：${target.sourceLink}；实施/UAT状态沿用当前“未实现”，链接仅作为PRD来源，不作为实现证据。`;
    baselineSheet.getRange(`O${target.baselineRow}`).values = [[note]];
  }
  baselineSheet.getRange("O2807:O2809").format.wrapText = true;
  baselineSheet.getRange("A2807:P2809").format.rowHeight = 130;
  baselineSheet.getRange("A2807:P2809").format.verticalAlignment = "middle";

  const finalRows = baselineSheet.getUsedRange().values ?? [];
  for (const target of targets) {
    const before = originalRows.get(target.baselineRow);
    const after = finalRows[target.baselineRow - 1];
    for (let column = 0; column < Math.max(before.length, after.length); column += 1) {
      if (column === 14) continue;
      if (JSON.stringify(before[column] ?? null) !== JSON.stringify(after[column] ?? null)) {
        throw new Error(`${target.atomId} 第${target.baselineRow}行第${column + 1}列发生非预期变化`);
      }
    }
    const note = String(after[14] ?? "");
    if (!note.includes(target.detailId) || !note.includes(target.atomId) || !note.includes(target.anchor) || !note.includes("来源PRD原子功能")) {
      throw new Error(`${target.atomId} 第${target.baselineRow}行的精确来源备注不完整`);
    }
  }

  const baselineErrors = await baselineBook.inspect({
    kind: "match",
    searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
    options: { useRegex: true, maxResults: 300 },
    summary: "business container exact-link baseline error scan",
  });
  if (baselineErrors.ndjson.includes('"match"')) throw new Error(`功能基线工作簿存在错误值：${baselineErrors.ndjson}`);

  const outputPath = `${outputDir}/云PLM功能基线-业务容器三项精确链接.xlsx`;
  const backupPath = `${outputDir}/云PLM功能基线-业务容器三项链接补充前备份.xlsx`;
  const renderDir = `${outputDir}/business-container-link-final-renders`;
  const exported = await SpreadsheetFile.exportXlsx(baselineBook);
  await exported.save(outputPath);

  const verifiedBook = await SpreadsheetFile.importXlsx(await FileBlob.load(outputPath));
  const verifiedSheet = verifiedBook.worksheets.getItem("PLM功能基线");
  const verifiedRows = verifiedSheet.getUsedRange().values ?? [];
  const verifiedTargets = resolveBusinessContainerTargets(verifiedRows);
  for (const target of verifiedTargets) {
    const note = String(verifiedRows[target.baselineRow - 1]?.[14] ?? "");
    if (!note.includes(target.anchor) || !note.includes(target.detailId) || !note.includes(target.atomId)) {
      throw new Error(`${target.atomId} 导出成品复读失败`);
    }
  }
  const exportedErrors = await verifiedBook.inspect({
    kind: "match",
    searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
    options: { useRegex: true, maxResults: 300 },
    summary: "exported business container exact-link baseline error scan",
  });
  if (exportedErrors.ndjson.includes('"match"')) throw new Error(`导出功能基线存在错误值：${exportedErrors.ndjson}`);

  await saveRender(verifiedBook, "PLM功能基线", "A2805:P2811", "业务容器三项精确飞书链接", renderDir, 0.72);
  await fs.copyFile(baselinePath, backupPath);
  await fs.copyFile(outputPath, baselinePath);
  const outputHash = await sha256(outputPath);
  const formalHash = await sha256(baselinePath);
  if (formalHash !== outputHash) throw new Error(`正式文件与验证成品哈希不一致：${formalHash} / ${outputHash}`);

  const summaryPath = `${outputDir}/business-container-link-summary.json`;
  const summary = {
    valid: true,
    sourceHashes: inspection.hashes,
    outputPath,
    formalPath: baselinePath,
    backupPath,
    outputHash,
    formalHash,
    updatedRows: targets.map((target) => ({
      row: target.baselineRow,
      atomId: target.atomId,
      detailId: target.detailId,
      path: target.expectedPath.join(" > "),
      sourceLink: target.sourceLink,
      anchorTag: target.anchorTag,
      anchorText: target.anchorText,
    })),
    unchangedFields: "A:N and P preserved for rows 2807:2809",
    renderDir,
  };
  await fs.writeFile(summaryPath, JSON.stringify(summary, null, 2), "utf8");
  console.log(JSON.stringify({ ...summary, summaryPath }, null, 2));
  process.exit(0);
}

if (mode === "verify-output") {
  const atomicOutputPath = `${outputDir}/云PLM原子功能-精确锚点.xlsx`;
  const baselineOutputPath = `${outputDir}/云PLM功能基线-精确锚点.xlsx`;
  const [atomicOut, baselineOut] = await Promise.all([
    SpreadsheetFile.importXlsx(await FileBlob.load(atomicOutputPath)),
    SpreadsheetFile.importXlsx(await FileBlob.load(baselineOutputPath)),
  ]);
  const outAtoms = atomicOut.worksheets.getItem("原子功能").getUsedRange().values ?? [];
  const outDetails = atomicOut.worksheets.getItem("细分功能索引").getUsedRange().values ?? [];
  const outRelations = atomicOut.worksheets.getItem("原子细分映射").getUsedRange().values ?? [];
  const outMain = baselineOut.worksheets.getItem("PLM功能基线").getUsedRange().values ?? [];
  const outSupplement = baselineOut.worksheets.getItem("2026年新增部分").getUsedRange().values ?? [];
  const outReqAtoms = outAtoms.slice(1).filter((row) => String(row[0] ?? "").startsWith("AF-REQ-"));
  const tags = {};
  for (const row of outReqAtoms) {
    const anchor = String(row[20] ?? "").split("#").pop();
    const block = feishuParsed?.byId.get(anchor);
    if (!block || /^h[1-6]$/.test(block.tag) || !block.text) throw new Error(`导出文件中的原子锚点无效：${row[0]} / ${anchor}`);
    tags[block.tag] = (tags[block.tag] ?? 0) + 1;
  }
  const tracedDetails = outDetails.slice(1).filter((row) => /PRD原子直达：[\s\S]*https:\/\/www\.feishu\.cn\/docx\//.test(String(row[14] ?? "")));
  const tracedRelations = outRelations.slice(1).filter((row) => String(row[1] ?? "").startsWith("AF-REQ-") && /PRD直达：https:\/\/www\.feishu\.cn\/docx\//.test(String(row[7] ?? "")));
  const mainTraceRows = [2810, 2811, 2812, 2813, 2814, 2815].filter((rowNumber) => /来源PRD原子功能/.test(String(outMain[rowNumber - 1]?.[14] ?? "")) && String(outMain[rowNumber - 1]?.[14] ?? "").includes("#"));
  const duplicateCells = outSupplement.slice(282, 288).flatMap((row) => row.slice(0, 8)).filter((cell) => cell !== null && cell !== undefined && cell !== "");
  const keyAtomic = await atomicOut.inspect({ kind: "table", range: "原子功能!T300:U325", include: "values,formulas", tableMaxRows: 26, tableMaxCols: 2, maxChars: 9000 });
  const keyBaseline = await baselineOut.inspect({ kind: "table", range: "PLM功能基线!O2810:O2815", include: "values,formulas", tableMaxRows: 6, tableMaxCols: 1, maxChars: 9000 });
  const [atomicErrors, baselineErrors] = await Promise.all([
    atomicOut.inspect({ kind: "match", searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A", options: { useRegex: true, maxResults: 300 }, summary: "exported atomic error scan" }),
    baselineOut.inspect({ kind: "match", searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A", options: { useRegex: true, maxResults: 300 }, summary: "exported baseline error scan" }),
  ]);
  if (outReqAtoms.length !== 151) throw new Error(`导出原子数量异常：${outReqAtoms.length}`);
  if (tracedDetails.length !== 193) throw new Error(`导出细分追溯数量异常：${tracedDetails.length}`);
  if (tracedRelations.length !== 233) throw new Error(`导出映射追溯数量异常：${tracedRelations.length}`);
  if (mainTraceRows.length !== 6) throw new Error(`导出主基线补充追溯数量异常：${mainTraceRows.length}`);
  if (duplicateCells.length) throw new Error("导出功能基线仍有2026新增页重复补充内容");
  if (atomicErrors.ndjson.includes('"match"') || baselineErrors.ndjson.includes('"match"')) throw new Error("导出工作簿存在错误值");
  const verification = {
    valid: true,
    atomicOutputPath,
    baselineOutputPath,
    hashes: { atomic: await sha256(atomicOutputPath), baseline: await sha256(baselineOutputPath) },
    atomCount: outReqAtoms.length,
    anchorTags: tags,
    tracedDetailCount: tracedDetails.length,
    tracedRelationCount: tracedRelations.length,
    mainTraceRows,
    duplicateCells: duplicateCells.length,
    keyAtomicInspection: keyAtomic.ndjson,
    keyBaselineInspection: keyBaseline.ndjson,
  };
  await fs.writeFile(`${outputDir}/exact-anchor-output-verification.json`, JSON.stringify(verification, null, 2), "utf8");
  console.log(JSON.stringify({ ...verification, keyAtomicInspection: "saved", keyBaselineInspection: "saved" }, null, 2));
  process.exit(0);
}

if (mode === "apply") {
  const expectedAtomicHash = "9FC2B999FAFE7F5F1CADFD7DBAD2E684ECC30085584C732F2FB5C506F75716B0";
  const expectedBaselineHash = "0CAAE75EAEFAD6873952ACDB51D386AAFE1E0B62C9A52D2CB0DC32040220AFD8";
  if (inspection.hashes.atomic !== expectedAtomicHash) throw new Error(`原子功能正式文件已变化，停止写入：${inspection.hashes.atomic}`);
  if (inspection.hashes.baseline !== expectedBaselineHash) throw new Error(`功能基线正式文件已变化，停止写入：${inspection.hashes.baseline}`);
  if (!feishuParsed || feishuDiagnostics?.error) throw new Error(`飞书区块解析失败：${feishuDiagnostics?.error ?? "未知错误"}`);
  if (feishuRevisionId !== 18495) throw new Error(`飞书文档版本已变化，停止写入：${feishuRevisionId}`);

  const baseUrl = "https://www.feishu.cn/docx/U6DtdEBXcobzPMxB0dVclMgfnif";
  const exactRows = new Map(feishuDiagnostics.rows.map((row) => [row.id, row]));
  const anchorOverrides = {
    "AF-REQ-000041": "LQjLdAXh7o4RtmxrUZacsL6ynKd",
    "AF-REQ-000044": "OPj9dcmpxoEqh9xWt8HcvWHmnYf",
    "AF-REQ-000045": "ZT0ndDGtho8toHxbaxNcR8Qonnh",
    "AF-REQ-000121": "PP6ddKU6Lo1YSBxTiVhcw9stnGc",
    "AF-REQ-000122": "SuQkdTpHooi72BxNoq8cvYeanWh",
    "AF-REQ-000123": "XTSidMWg7o7pUbxbzrmcADRFngL",
    "AF-REQ-000124": "B5YOdCTswoE2ojxOa3ucfjLNn8c",
    "AF-REQ-000125": "Nt6xda7YIoSx7PxV3WEc2XZXnCg",
    "AF-REQ-000126": "VcTBdVx1koOqObxxxGhc9juSnF9",
    "AF-REQ-000127": "BCR6dGdveoQfk8xCaNlc8F8Cnpc",
    "AF-REQ-000128": "BCR6dGdveoQfk8xCaNlc8F8Cnpc",
    "AF-REQ-000129": "G7Z6dhvUwoV8nUxGelyc3biInnb",
    "AF-REQ-000130": "YxUPdAx00oTJi1xjePycLb5ense",
    "AF-REQ-000131": "YxUPdAx00oTJi1xjePycLb5ense",
    "AF-REQ-000132": "Ak0GdQqEyoKCrTxEYGScZ9bgnGc",
    "AF-REQ-000133": "WUGudXbo2ooR3FxGlhKc6bhYnFc",
    "AF-REQ-000134": "YevQd3z0lokg0ZxMCcIcVKnTn0d",
    "AF-REQ-000135": "NolxdWRdxo5q1bxgBKEcTyZwncd",
    "AF-REQ-000136": "SKKIdQelToeA49xchYDc979PnMh",
    "AF-REQ-000137": "KCYddJStqoaDezxze70cOBdrnxc",
    "AF-REQ-000138": "OlYzdWeDTouKTwxEZE4cSQkdnWf",
    "AF-REQ-000139": "Ox2Yd06czo85DnxXGaMcw6iUnUf",
    "AF-REQ-000140": "YQx7d3yeho93rvx82opcIQeRnry",
    "AF-REQ-000141": "DPYjdNl5GowNM3xJHTTc2qJGnNc",
    "AF-REQ-000142": "Wd5xdoKDuohCOdxxp4dcVqCEnne",
    "AF-REQ-000143": "Wd5xdoKDuohCOdxxp4dcVqCEnne",
    "AF-REQ-000144": "FbjKd4LmZoziTQxUO4Uc9E0GniD",
    "AF-REQ-000145": "Sqnwd8NOUoPipqxmchuceHnmngb",
    "AF-REQ-000146": "WMGsdtSmMoHHL0xe2XwcfOPsn4D",
    "AF-REQ-000147": "FyMsdr2uZoV5UwxXejRcqPZjnfz",
    "AF-REQ-000148": "BBksd4Yzho2iAdxbK9ccakxdn9b",
    "AF-REQ-000149": "PCQudJKgnom77GxglDkcOFotn4d",
    "AF-REQ-000150": "QEPPdoCC0oFu2vxcV7KcCRlSnhd",
    "AF-REQ-000151": "VrOHdXJiCogTtMxMNMCcUlhIndg",
  };
  const positionOverrides = {
    "AF-REQ-000044": "功能性需求设计 > 迭代1 > 产品需求列表 > 页面操作 > 导入",
    "AF-REQ-000045": "功能性需求设计 > 迭代1 > 产品需求列表 > 页面操作 > 导出",
    "AF-REQ-000121": "功能性需求设计 > 迭代1 > 需求配置 > 产品需求结构 > 产品需求结构列表",
    "AF-REQ-000122": "功能性需求设计 > 迭代1 > 需求配置 > 产品需求结构 > 列表搜索",
    "AF-REQ-000123": "功能性需求设计 > 迭代1 > 需求配置 > 产品需求结构 > 新建产品需求结构",
    "AF-REQ-000124": "功能性需求设计 > 迭代1 > 需求配置 > 产品需求结构 > 查看",
    "AF-REQ-000125": "功能性需求设计 > 迭代1 > 需求配置 > 产品需求结构 > 编辑",
    "AF-REQ-000126": "功能性需求设计 > 迭代1 > 需求配置 > 产品需求结构 > 删除",
    "AF-REQ-000127": "功能性需求设计 > 迭代1 > 需求配置 > 产品需求结构 > 启用/停用",
    "AF-REQ-000128": "功能性需求设计 > 迭代1 > 需求配置 > 产品需求结构 > 启用/停用",
    "AF-REQ-000129": "功能性需求设计 > 迭代3 > 产品需求基线 > 保存当前版本基线",
    "AF-REQ-000130": "功能性需求设计 > 迭代3 > 产品需求基线 > 基线范围筛选 > 当前版本基线",
    "AF-REQ-000131": "功能性需求设计 > 迭代3 > 产品需求基线 > 基线范围筛选 > 所有版本基线",
    "AF-REQ-000132": "功能性需求设计 > 迭代3 > 产品需求基线 > 基线操作 > 编辑",
    "AF-REQ-000133": "功能性需求设计 > 迭代3 > 产品需求基线 > 基线操作 > 删除",
    "AF-REQ-000134": "功能性需求设计 > 迭代3 > 产品需求基线 > 查看基线结构",
    "AF-REQ-000135": "功能性需求设计 > 迭代3 > 产品需求基线 > 基本场景 > 产品需求发布后自动保存基线",
    "AF-REQ-000136": "功能性需求设计 > 迭代4 > 需求排期 > 页面注解 > 批量选择研发排期",
    "AF-REQ-000137": "功能性需求设计 > 迭代4 > 问题转需求 > 页面注解 > 问题转换生成产品需求",
    "AF-REQ-000138": "功能性需求设计 > 迭代4 > 需求统计 > 页面注解 > 共性需求统计报表",
    "AF-REQ-000139": "功能性需求设计 > 迭代4 > 我的需求 > 功能页面 > 单独管理页面",
    "AF-REQ-000140": "功能性需求设计 > 迭代2 > 需求配置 > 消息模板 > 原始需求待审核通知",
    "AF-REQ-000141": "功能性需求设计 > 迭代2 > 需求配置 > 消息模板说明（状态流转通知，未单列撤回模板）",
    "AF-REQ-000142": "功能性需求设计 > 迭代2 > 需求配置 > 消息模板 > 原始需求审核结果通知（接受）",
    "AF-REQ-000143": "功能性需求设计 > 迭代2 > 需求配置 > 消息模板 > 原始需求审核结果通知（拒绝）",
    "AF-REQ-000144": "功能性需求设计 > 需求小版本迭代 > 需求关联任务 > 需求对象查看器【任务】页签 > 行操作 > 查看",
    "AF-REQ-000145": "功能性需求设计 > 需求小版本迭代 > 需求关联任务 > 需求对象查看器【任务】页签 > 列表批量操作 > 新建任务并建立关联",
    "AF-REQ-000146": "功能性需求设计 > 需求小版本迭代 > 需求关联任务 > 需求对象查看器【任务】页签 > 列表批量操作 > 移除关联",
    "AF-REQ-000147": "功能性需求设计 > 需求小版本迭代 > 需求关联任务 > 需求对象查看器【任务】页签 > 列表筛选",
    "AF-REQ-000148": "功能性需求设计 > 需求小版本迭代 > 需求对象查看器【交付物】页签 > 功能描述",
    "AF-REQ-000149": "功能性需求设计 > 需求小版本迭代 > 任务对象查看器【需求】页签 > 功能描述",
    "AF-REQ-000150": "功能性需求设计 > 迭代1 > 产品需求对象查看器 > 页签 > 权限",
    "AF-REQ-000151": "功能性需求设计 > 迭代1 > 产品需求对象查看器 > 页签 > 日志",
  };

  const exactSourceByAtom = new Map();
  for (const { sheetRow, row } of reqAtoms) {
    const id = String(row[0]);
    const diagnostic = exactRows.get(id);
    const anchor = anchorOverrides[id] ?? diagnostic?.candidates?.[0]?.id;
    const block = feishuParsed.byId.get(anchor);
    if (!block) throw new Error(`${id} 的精确锚点不存在：${anchor}`);
    if (/^h[1-6]$/.test(block.tag)) throw new Error(`${id} 仍指向标题块：${anchor}`);
    if (!block.text) throw new Error(`${id} 的精确锚点内容为空：${anchor}`);
    exactSourceByAtom.set(id, {
      id,
      sheetRow,
      anchor,
      tag: block.tag,
      text: block.text,
      position: positionOverrides[id] ?? String(row[19] ?? ""),
      link: `${baseUrl}#${anchor}`,
    });
  }
  if (exactSourceByAtom.size !== 151) throw new Error(`精确锚点数量异常：${exactSourceByAtom.size}`);

  const minAtomicRow = Math.min(...reqAtoms.map(({ sheetRow }) => sheetRow));
  const maxAtomicRow = Math.max(...reqAtoms.map(({ sheetRow }) => sheetRow));
  const atomicSourceMatrix = [];
  for (let sheetRow = minAtomicRow; sheetRow <= maxAtomicRow; sheetRow += 1) {
    const atomId = String(atomicRows[sheetRow - 1]?.[0] ?? "");
    const source = exactSourceByAtom.get(atomId);
    atomicSourceMatrix.push(source ? [source.position, source.link] : [atomicRows[sheetRow - 1]?.[19] ?? null, atomicRows[sheetRow - 1]?.[20] ?? null]);
  }
  atomicSheet.getRange(`T${minAtomicRow}:U${maxAtomicRow}`).values = atomicSourceMatrix;

  const mappedAtomsByDetail = new Map();
  for (const row of relationRows.slice(1)) {
    const atomId = String(row[1] ?? "");
    const detailId = String(row[2] ?? "");
    if (!exactSourceByAtom.has(atomId)) continue;
    if (!mappedAtomsByDetail.has(detailId)) mappedAtomsByDetail.set(detailId, []);
    mappedAtomsByDetail.get(detailId).push(atomId);
  }
  const detailK = [];
  const detailM = [];
  const detailO = [];
  const aggregateAnchorOverrides = { "DF-PRD-000140": "DPYjdNl5GowNM3xJHTTc2qJGnNc" };
  for (let index = 1; index < detailRows.length; index += 1) {
    const row = detailRows[index];
    const detailId = String(row[0] ?? "");
    const atomIds = [...new Set(mappedAtomsByDetail.get(detailId) ?? [])].sort();
    let sourceFile = row[10] ?? null;
    let sourceLocator = row[12] ?? null;
    let note = String(row[14] ?? "");
    if (atomIds.length) {
      const traces = atomIds.map((atomId) => exactSourceByAtom.get(atomId));
      const traceText = `PRD原子直达：${traces.map((source) => `${source.id}（${source.position}）=${source.link}`).join("；")}`;
      note = note.replace(/\n?PRD原子直达：[\s\S]*$/u, "").trim();
      note = note ? `${note}\n${traceText}` : traceText;
      if (targetDetails.some(([id]) => id === detailId)) {
        const primaryAnchor = aggregateAnchorOverrides[detailId] ?? traces[0].anchor;
        sourceFile = `${baseUrl}#${primaryAnchor}`;
        sourceLocator = `block:${primaryAnchor}`;
      }
    }
    detailK.push([sourceFile]);
    detailM.push([sourceLocator]);
    detailO.push([note || null]);
  }
  detailSheet.getRange(`K2:K${detailRows.length}`).values = detailK;
  detailSheet.getRange(`M2:M${detailRows.length}`).values = detailM;
  detailSheet.getRange(`O2:O${detailRows.length}`).values = detailO;
  detailSheet.getRange("K369:O374").format.wrapText = true;
  detailSheet.getRange("A369:O371").format.rowHeight = 84;
  detailSheet.getRange("A372:O372").format.rowHeight = 210;
  detailSheet.getRange("A373:O374").format.rowHeight = 84;
  detailSheet.getRange("A369:O374").format.verticalAlignment = "middle";

  const relationNotes = relationRows.slice(1).map((row) => {
    const atomId = String(row[1] ?? "");
    const source = exactSourceByAtom.get(atomId);
    let note = String(row[7] ?? "").replace(/\n?PRD直达：https:\/\/www\.feishu\.cn\/docx\/[^\s；]+/gu, "").trim();
    if (source) note = note ? `${note}\nPRD直达：${source.link}` : `PRD直达：${source.link}`;
    return [note || null];
  });
  relationSheet.getRange(`H2:H${relationRows.length}`).values = relationNotes;

  const targetById = new Map(targetDetailRecords.map((item) => [item.id, item]));
  const mainNotes = [];
  for (const [detailId, detailName] of targetDetails) {
    const target = targetById.get(detailId);
    if (!target || target.mainMatches.length !== 1) throw new Error(`${detailId} 在主功能基线中的手工补充行不唯一`);
    const atomIds = target.atomIds;
    const traces = atomIds.map((atomId) => exactSourceByAtom.get(atomId));
    const note = `补充ID：${detailId}；来源PRD原子功能：${atomIds.join("、")}；来源位置：${traces.map((source) => `${source.id}=${source.position}`).join("；")}；飞书直达：${traces.map((source) => `${source.id}=${source.link}`).join("；")}；实施/UAT状态沿用当前“未实现”，链接仅作为PRD来源，不作为实现证据。`;
    mainNotes.push({ row: target.mainMatches[0].row, detailId, detailName, note });
  }
  for (const item of mainNotes) baselineSheet.getRange(`O${item.row}`).values = [[item.note]];
  baselineSheet.getRange("O2810:O2815").format.wrapText = true;
  baselineSheet.getRange("A2810:P2812").format.rowHeight = 110;
  baselineSheet.getRange("A2813:P2813").format.rowHeight = 240;
  baselineSheet.getRange("A2814:P2815").format.rowHeight = 110;
  baselineSheet.getRange("A2810:P2815").format.verticalAlignment = "middle";

  const expectedSupplementIds = targetDetails.map(([id]) => id);
  for (let rowNumber = 283; rowNumber <= 288; rowNumber += 1) {
    const row = supplementRows[rowNumber - 1] ?? [];
    const expectedId = expectedSupplementIds[rowNumber - 283];
    if (!row.some((cell) => String(cell ?? "").includes(expectedId))) throw new Error(`2026年新增部分第${rowNumber}行不是预期的重复补充项：${expectedId}`);
  }
  for (const range of ["A283:A288", "B283:B288", "C283:C285", "C287:C288"]) supplementSheet.unmergeCells(range);
  supplementSheet.getRange("A283:H288").clear({ applyTo: "all" });

  const finalAtomicRows = atomicSheet.getUsedRange().values ?? [];
  const finalDetailRows = detailSheet.getUsedRange().values ?? [];
  const finalRelationRows = relationSheet.getUsedRange().values ?? [];
  const finalMainRows = baselineSheet.getUsedRange().values ?? [];
  const finalSupplementRows = supplementSheet.getUsedRange().values ?? [];
  const finalReqAtoms = finalAtomicRows.slice(1).filter((row) => String(row[0] ?? "").startsWith("AF-REQ-"));
  const finalAnchorTags = {};
  for (const row of finalReqAtoms) {
    const link = String(row[20] ?? "");
    const anchor = link.split("#").pop();
    const block = feishuParsed.byId.get(anchor);
    if (!block || /^h[1-6]$/.test(block.tag) || !block.text) throw new Error(`${row[0]} 最终链接不是具体内容块：${link}`);
    finalAnchorTags[block.tag] = (finalAnchorTags[block.tag] ?? 0) + 1;
  }
  if (finalReqAtoms.length !== 151) throw new Error(`最终需求原子功能数量异常：${finalReqAtoms.length}`);
  const mappedDetailIds = new Set(mappedAtomsByDetail.keys());
  const tracedDetails = finalDetailRows.slice(1).filter((row) => mappedDetailIds.has(String(row[0] ?? "")) && /PRD原子直达：[\s\S]*https:\/\/www\.feishu\.cn\/docx\//.test(String(row[14] ?? "")));
  if (tracedDetails.length !== mappedDetailIds.size) throw new Error(`细分功能精确追溯未全量补齐：${tracedDetails.length}/${mappedDetailIds.size}`);
  const tracedRelations = finalRelationRows.slice(1).filter((row) => String(row[1] ?? "").startsWith("AF-REQ-") && /PRD直达：https:\/\/www\.feishu\.cn\/docx\//.test(String(row[7] ?? "")));
  if (tracedRelations.length !== 233) throw new Error(`原子细分映射精确追溯未全量补齐：${tracedRelations.length}/233`);
  for (const item of mainNotes) {
    const note = String(finalMainRows[item.row - 1]?.[14] ?? "");
    if (!note.includes(item.detailId) || !note.includes("#") || !note.includes("来源PRD原子功能")) throw new Error(`主功能基线第${item.row}行追溯信息不完整`);
  }
  if (finalSupplementRows.slice(282, 288).some((row) => row.slice(0, 8).some((cell) => cell !== null && cell !== undefined && cell !== ""))) throw new Error("2026年新增部分的重复补充项未清理干净");

  const atomicErrors = await atomicBook.inspect({
    kind: "match",
    searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
    options: { useRegex: true, maxResults: 300 },
    summary: "atomic final formula and value error scan",
  });
  const baselineErrors = await baselineBook.inspect({
    kind: "match",
    searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
    options: { useRegex: true, maxResults: 300 },
    summary: "baseline final formula and value error scan",
  });
  if (atomicErrors.ndjson.includes('"match"')) throw new Error(`原子功能工作簿存在错误值：${atomicErrors.ndjson}`);
  if (baselineErrors.ndjson.includes('"match"')) throw new Error(`功能基线工作簿存在错误值：${baselineErrors.ndjson}`);

  const atomicOutputPath = `${outputDir}/云PLM原子功能-精确锚点.xlsx`;
  const baselineOutputPath = `${outputDir}/云PLM功能基线-精确锚点.xlsx`;
  const atomicBackupPath = `${outputDir}/云PLM原子功能-精确锚点修复前备份.xlsx`;
  const baselineBackupPath = `${outputDir}/云PLM功能基线-精确锚点修复前备份.xlsx`;
  await Promise.all([fs.copyFile(atomicPath, atomicBackupPath), fs.copyFile(baselinePath, baselineBackupPath)]);
  const [atomicOutput, baselineOutput] = await Promise.all([
    SpreadsheetFile.exportXlsx(atomicBook),
    SpreadsheetFile.exportXlsx(baselineBook),
  ]);
  await Promise.all([atomicOutput.save(atomicOutputPath), baselineOutput.save(baselineOutputPath)]);

  const finalRenderDir = `${outputDir}/exact-anchor-final-renders`;
  const renderSpecs = [
    [atomicBook, "README", "A1:H19", "原子-README", 0.9],
    [atomicBook, "模块清单", "A1:J6", "原子-模块清单", 0.9],
    [atomicBook, "原子功能", "A1:AE25", "原子-原子功能顶部", 0.45],
    [atomicBook, "原子功能", "A300:AE325", "原子-原子功能精确锚点", 0.55],
    [atomicBook, "映射待确认", "A1:P25", "原子-映射待确认", 0.6],
    [atomicBook, "细分功能索引", "A1:O25", "原子-细分功能索引顶部", 0.65],
    [atomicBook, "细分功能索引", "A360:O374", "原子-细分功能精确来源", 0.7],
    [atomicBook, "原子细分映射", "A1:K25", "原子-原子细分映射", 0.65],
    [atomicBook, "非功能要求", "A1:V25", "原子-非功能要求", 0.6],
    [atomicBook, "字段字典", "A1:H14", "原子-字段字典", 0.85],
    [baselineBook, "PLM产品包（模块大类、功能模块）", "A1:U40", "基线-产品包", 0.55],
    [baselineBook, "PLM功能基线", "A1:P25", "基线-主表顶部", 0.6],
    [baselineBook, "PLM功能基线", "A2805:P2820", "基线-手工补充精确来源", 0.72],
    [baselineBook, "2026年新增部分", "A1:H40", "基线-2026新增顶部", 0.72],
    [baselineBook, "2026年新增部分", "A278:H292", "基线-2026重复清理", 0.9],
  ];
  for (const [book, sheetName, range, fileName, scale] of renderSpecs) await saveRender(book, sheetName, range, fileName, finalRenderDir, scale);

  const summary = {
    valid: true,
    feishuRevisionId,
    sourceHashes: inspection.hashes,
    atomicOutputPath,
    baselineOutputPath,
    atomicBackupPath,
    baselineBackupPath,
    requirementAtomCount: finalReqAtoms.length,
    finalAnchorTags,
    exactContentAnchorCount: Object.values(finalAnchorTags).reduce((sum, count) => sum + count, 0),
    tracedDetailCount: tracedDetails.length,
    tracedRelationCount: tracedRelations.length,
    mainBaselineRows: mainNotes.map((item) => ({ row: item.row, detailId: item.detailId, detailName: item.detailName })),
    clearedDuplicateRange: "2026年新增部分!A283:H288",
    finalRenderDir,
  };
  await fs.writeFile(`${outputDir}/exact-anchor-repair-summary.json`, JSON.stringify(summary, null, 2), "utf8");
  console.log(JSON.stringify(summary, null, 2));
  process.exit(0);
}

if (mode !== "inspect") throw new Error(`未知模式：${mode}`);
