import fs from "node:fs/promises";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const inputPath = "E:/需求规划/20260830/云PLM原子功能.xlsx";
const outputPath = "E:/Axhub_Projects/3dplaza/outputs/019fea7f-b6c5-71e3-a962-2e4e5b9ff816/云PLM原子功能-模板管理口径确认临时成品.xlsx";
const renderPath = "E:/Axhub_Projects/3dplaza/outputs/019fea7f-b6c5-71e3-a962-2e4e5b9ff816/after-renders/模块清单-口径确认.png";

const workbook = await SpreadsheetFile.importXlsx(await FileBlob.load(inputPath));
const sheet = workbook.worksheets.getItem("模块清单");
const rows = sheet.getUsedRange().values;
const moduleRowIndex = rows.findIndex((row) => row?.[0] === "MOD-TPL") + 1;
if (moduleRowIndex < 2) throw new Error("MOD-TPL row not found");

sheet.getRange(`M${moduleRowIndex}`).values = [[
  "张航本尊确认：模板管理需求分散在各对象PRD中，无独立PRD；本轮新增AF-TPL 26条，复用CF-081～CF-108共28条，不重复造数。",
]];

const blob = await workbook.render({ sheetName: "模块清单", range: "A1:M5", scale: 0.8, format: "png" });
await fs.writeFile(renderPath, new Uint8Array(await blob.arrayBuffer()));
const exported = await SpreadsheetFile.exportXlsx(workbook);
await exported.save(outputPath);
console.log(JSON.stringify({ outputPath, renderPath, moduleRow: moduleRowIndex }));
