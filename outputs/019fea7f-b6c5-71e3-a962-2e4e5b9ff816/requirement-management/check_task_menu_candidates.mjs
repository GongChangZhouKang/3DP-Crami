import fs from "node:fs/promises";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const outputDir = "E:/Axhub_Projects/3dplaza/outputs/019fea7f-b6c5-71e3-a962-2e4e5b9ff816/requirement-management";
const baselinePath = "E:/需求规划/20260830/云PLM功能基线.xlsx";
const atomicPath = "E:/需求规划/20260830/云PLM原子功能.xlsx";
const [book, atomicBook] = await Promise.all([
  SpreadsheetFile.importXlsx(await FileBlob.load(baselinePath)),
  SpreadsheetFile.importXlsx(await FileBlob.load(atomicPath)),
]);
const sheet = book.worksheets.getItem("PLM功能基线");
if (!sheet) throw new Error("Missing PLM功能基线");
const indexRows = atomicBook.worksheets.getItem("细分功能索引").getUsedRange().values ?? [];
const mappingRows = atomicBook.worksheets.getItem("原子细分映射").getUsedRange().values ?? [];
const indexedIds = new Set(indexRows.slice(1).map((values) => values[0]));
const rows = sheet.getUsedRange().values ?? [];
const candidates = rows.map((values, index) => ({ row: index + 1, values })).filter(({ row, values }) => {
  if (row === 1) return false;
  const hierarchy = [values[1], values[2], values[3], values[4]].join(" > ");
  const description = String(values[9] ?? "");
  const hasTaskContext = /任务/.test(hierarchy) || /任务/.test(description);
  const hasOperation = /下发|取消|删除|批量编辑/.test(description) || /下发|取消|删除|批量编辑/.test(hierarchy);
  return hasTaskContext && hasOperation;
}).map(({ row, values }) => ({
  row,
  id: "DF-BL-" + String(row).padStart(6, "0"),
  path: [values[1], values[2], values[3], values[4]].filter(Boolean).join(" > "),
  description: values[9],
  sourceStatus: values[10],
  indexedInAtomicLibrary: indexedIds.has("DF-BL-" + String(row).padStart(6, "0")),
  atomicMappingCount: mappingRows.slice(1).filter((mapping) => mapping[2] === "DF-BL-" + String(row).padStart(6, "0")).length,
}));
await fs.writeFile(outputDir + "/task-menu-baseline-candidates.json", JSON.stringify(candidates, null, 2), "utf8");
console.log(JSON.stringify({ count: candidates.length, candidates }, null, 2));
