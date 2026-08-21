import fs from "node:fs/promises";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const outDir = "E:/Axhub_Projects/3dplaza/outputs/019fea7f-b6c5-71e3-a962-2e4e5b9ff816/requirement-management";
const atomicPath = "E:/需求规划/20260830/云PLM原子功能.xlsx";
const baselinePath = "E:/需求规划/20260830/云PLM功能基线.xlsx";

const [atomicBook, baselineBook] = await Promise.all([
  SpreadsheetFile.importXlsx(await FileBlob.load(atomicPath)),
  SpreadsheetFile.importXlsx(await FileBlob.load(baselinePath)),
]);

const values = (book, sheetName) => book.worksheets.getItem(sheetName).getUsedRange().values ?? [];
const atoms = values(atomicBook, "原子功能");
const queue = values(atomicBook, "映射待确认");
const index = values(atomicBook, "细分功能索引");
const mappings = values(atomicBook, "原子细分映射");
const baseline = values(baselineBook, "PLM功能基线");

const reqAtoms = atoms.slice(1).filter((row) => String(row[0] ?? "").startsWith("AF-REQ-"));
const reqQueue = queue.slice(1).filter((row) => String(row[0] ?? "").startsWith("AF-REQ-"));
const reqIndex = index.slice(1).filter((row) => row[1] === "MOD-REQ");
const supplementalIndex = reqIndex.filter((row) => /PRD|补充/.test(String(row[2] ?? "")) || /PRD|补充/.test(String(row[14] ?? "")) || String(row[0] ?? "").startsWith("DF-PRD-"));
const reqMappings = mappings.slice(1).filter((row) => String(row[1] ?? "").startsWith("AF-REQ-"));

function counts(rows, col) {
  return Object.fromEntries([...new Set(rows.map((row) => String(row[col] ?? "(空)")))].sort().map((key) => [key, rows.filter((row) => String(row[col] ?? "(空)") === key).length]));
}

const links = reqAtoms.map((row) => String(row[20] ?? ""));
const result = {
  atomicWorkbook: {
    sheetSizes: Object.fromEntries(atomicBook.worksheets.items.map((sheet) => {
      const used = sheet.getUsedRange().values ?? [];
      return [sheet.name, [used.length, Math.max(0, ...used.map((row) => row.length))]];
    })),
    reqAtomCount: reqAtoms.length,
    reqAtomMappingStatus: counts(reqAtoms, 23),
    reqAtomNeedsConfirmation: counts(reqAtoms, 24),
    reqAtomConfirmationResult: counts(reqAtoms, 27),
    reqAtomConfirmedDetailId: counts(reqAtoms, 28),
    reqAtomConfirmedDetailName: counts(reqAtoms, 29),
    reqAtomConfirmationNote: counts(reqAtoms, 30),
    sourceLinkCount: links.filter(Boolean).length,
    anchoredLinkCount: links.filter((link) => link.includes("#")).length,
    unanchoredAtomIds: reqAtoms.filter((row) => !String(row[20] ?? "").includes("#")).map((row) => row[0]),
    reqQueueCount: reqQueue.length,
    reqQueueStatus: counts(reqQueue, 10),
    reqQueueConfirmationResult: counts(reqQueue, 13),
    unresolvedReqQueue: reqQueue.filter((row) => !["已确认", "确认新增补充细分功能", "确认沿用候选细分功能"].includes(String(row[13] ?? ""))).map((row) => ({ id: row[0], status: row[10], result: row[13], candidates: row[8], name: row[6] })),
    reqIndexCount: reqIndex.length,
    supplementalIndexCount: supplementalIndex.length,
    supplementalIndexRows: supplementalIndex,
    reqMappingCount: reqMappings.length,
    reqMappingStatus: counts(reqMappings, 5),
    reqMappingSource: counts(reqMappings, 9),
  },
  baselineWorkbook: {
    rowCount: baseline.length,
    tailRows: baseline.slice(Math.max(1, baseline.length - 80)).map((row, i) => ({ row: baseline.length - 79 + i, values: row })).filter(({ values: row }) => row.some((cell) => /需求管理|PRD原子功能|补充细分/.test(String(cell ?? "")))),
    supplementalRows: baseline.map((row, i) => ({ row: i + 1, values: row })).filter(({ values: row }) => row.some((cell) => /PRD原子功能|补充细分/.test(String(cell ?? "")))),
  },
};

await fs.writeFile(`${outDir}/latest-state-inspection.json`, JSON.stringify(result, null, 2), "utf8");
console.log(JSON.stringify({
  reqAtomCount: result.atomicWorkbook.reqAtomCount,
  mappingStatus: result.atomicWorkbook.reqAtomMappingStatus,
  needsConfirmation: result.atomicWorkbook.reqAtomNeedsConfirmation,
  confirmationResult: result.atomicWorkbook.reqAtomConfirmationResult,
  sourceLinkCount: result.atomicWorkbook.sourceLinkCount,
  anchoredLinkCount: result.atomicWorkbook.anchoredLinkCount,
  reqQueueCount: result.atomicWorkbook.reqQueueCount,
  unresolvedReqQueue: result.atomicWorkbook.unresolvedReqQueue.length,
  supplementalIndexCount: result.atomicWorkbook.supplementalIndexCount,
  reqMappingCount: result.atomicWorkbook.reqMappingCount,
  baselineRowCount: result.baselineWorkbook.rowCount,
  baselineSupplementalRows: result.baselineWorkbook.supplementalRows.length,
}, null, 2));
