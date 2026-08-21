import fs from "node:fs/promises";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const dir = "E:/Axhub_Projects/3dplaza/outputs/019fea7f-b6c5-71e3-a962-2e4e5b9ff816/requirement-management";
const oldBook = await SpreadsheetFile.importXlsx(await FileBlob.load(dir + "/baseline-saved-snapshot.xlsx"));
const newBook = await SpreadsheetFile.importXlsx(await FileBlob.load(dir + "/baseline-saved-snapshot-latest.xlsx"));
const oldRows = oldBook.worksheets.getItem("PLM功能基线").getUsedRange().values ?? [];
const newRows = newBook.worksheets.getItem("PLM功能基线").getUsedRange().values ?? [];
const changes = [];
for (let row = 1611; row <= 1744; row += 1) {
  const before = oldRows[row - 1];
  const after = newRows[row - 1];
  if (JSON.stringify(before) !== JSON.stringify(after)) changes.push({ row, before, after });
}
const oldMenuBook = await SpreadsheetFile.importXlsx(await FileBlob.load(dir + "/menu-saved-snapshot.xlsx"));
const newMenuBook = await SpreadsheetFile.importXlsx(await FileBlob.load(dir + "/menu-saved-snapshot-latest.xlsx"));
const newestMenuBook = await SpreadsheetFile.importXlsx(await FileBlob.load(dir + "/menu-saved-snapshot-latest2.xlsx"));
const menuChanges = [];
for (const sheetName of ["3DP功能导航", "菜单功能"]) {
  const beforeRows = oldMenuBook.worksheets.getItem(sheetName).getUsedRange().values ?? [];
  const afterRows = newMenuBook.worksheets.getItem(sheetName).getUsedRange().values ?? [];
  const beforeRelevant = beforeRows.map((values, index) => ({ row: index + 1, values })).filter(({ values }) => values.some((value) => /需求管理|产品需求|原始需求/.test(String(value ?? ""))));
  const afterRelevant = afterRows.map((values, index) => ({ row: index + 1, values })).filter(({ values }) => values.some((value) => /需求管理|产品需求|原始需求/.test(String(value ?? ""))));
  if (JSON.stringify(beforeRelevant) !== JSON.stringify(afterRelevant)) menuChanges.push({ sheetName, beforeRelevant, afterRelevant });
}
await fs.writeFile(dir + "/latest-menu-requirement-rows.json", JSON.stringify(menuChanges, null, 2), "utf8");
const previousFunctions = newMenuBook.worksheets.getItem("菜单功能").getUsedRange().values ?? [];
const newestFunctions = newestMenuBook.worksheets.getItem("菜单功能").getUsedRange().values ?? [];
const newestRequirementRows = newestFunctions.map((values, index) => ({ row: index + 1, values })).filter(({ values }) => values.some((value) => /需求管理|产品需求|原始需求/.test(String(value ?? ""))));
const latestDeltas = [];
for (let row = 668; row <= 787; row += 1) if (JSON.stringify(previousFunctions[row - 1]) !== JSON.stringify(newestFunctions[row - 1])) latestDeltas.push({ row, before: previousFunctions[row - 1], after: newestFunctions[row - 1] });
await fs.writeFile(dir + "/latest-menu-deltas.json", JSON.stringify(latestDeltas, null, 2), "utf8");
await fs.writeFile(dir + "/latest2-menu-requirement-rows.json", JSON.stringify(newestRequirementRows, null, 2), "utf8");
console.log(JSON.stringify({ oldRowCount: oldRows.length, newRowCount: newRows.length, requirementScopeChanges: changes.length, requirementMenuChangeSheets: menuChanges.map((item) => ({ sheetName: item.sheetName, before: item.beforeRelevant.length, after: item.afterRelevant.length })), latestMenuDeltaRows: latestDeltas.map((item) => item.row), newestRequirementRowRange: newestRequirementRows.length ? [newestRequirementRows[0].row, newestRequirementRows.at(-1).row] : [], newestRequirementRowCount: newestRequirementRows.length, output: dir + "/latest2-menu-requirement-rows.json" }, null, 2));
