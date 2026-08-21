import fs from "node:fs/promises";
import path from "node:path";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const outputDir = "E:/Axhub_Projects/3dplaza/outputs/019fea7f-b6c5-71e3-a962-2e4e5b9ff816";
const shouldRender = !process.argv.includes("--no-render");
const inputs = {
  atomic: "E:/需求规划/20260830/云PLM原子功能.xlsx",
  baseline: "E:/需求规划/20260830/云PLM功能基线.xlsx",
  navigation: "E:/需求规划/20260830/云PLM3DP菜单导航.xlsx",
  menu: `${outputDir}/menu-saved-snapshot.xlsx`,
};

await fs.mkdir(path.join(outputDir, "before-renders"), { recursive: true });

function fileSafe(value) {
  return value.replace(/[\\/:*?"<>|]/g, "_");
}

const result = {};
for (const [key, inputPath] of Object.entries(inputs)) {
  const workbook = await SpreadsheetFile.importXlsx(await FileBlob.load(inputPath));
  const overview = await workbook.inspect({
    kind: "workbook,sheet,table",
    maxChars: 12000,
    tableMaxRows: 4,
    tableMaxCols: 8,
    tableMaxCellChars: 120,
  });
  const sheets = [];
  for (const sheet of workbook.worksheets.items) {
    const used = sheet.getUsedRange();
    const values = used ? used.values : [];
    const formulas = used ? used.formulas : [];
    const rowCount = values?.length ?? 0;
    const colCount = rowCount ? Math.max(...values.map((row) => row?.length ?? 0)) : 0;
    const headerEnd = Math.min(rowCount, 8);
    const tailStart = Math.max(0, rowCount - 8);
    let styles = "";
    if (rowCount && colCount) {
      const styleInspect = await workbook.inspect({
        kind: "computedStyle",
        sheetId: sheet.name,
        range: `A1:${columnName(Math.min(colCount, 12))}${Math.min(rowCount, 8)}`,
        maxChars: 6000,
      });
      styles = styleInspect.ndjson;
    }
    sheets.push({
      name: sheet.name,
      rowCount,
      colCount,
      headersAndSample: values?.slice(0, headerEnd) ?? [],
      tailSample: values?.slice(tailStart) ?? [],
      formulasHead: formulas?.slice(0, headerEnd) ?? [],
      formulasTail: formulas?.slice(tailStart) ?? [],
      allValues: values ?? [],
      allFormulas: formulas ?? [],
      styles,
    });

    if (shouldRender) {
      const renderBlob = await workbook.render({
        sheetName: sheet.name,
        autoCrop: "all",
        scale: 0.7,
        format: "png",
      });
      await fs.writeFile(
        path.join(outputDir, "before-renders", `${key}-${fileSafe(sheet.name)}.png`),
        new Uint8Array(await renderBlob.arrayBuffer()),
      );
    }
  }
  result[key] = { inputPath, overview: overview.ndjson, sheets };
}

await fs.writeFile(path.join(outputDir, "workbook-inspection.json"), JSON.stringify(result, null, 2), "utf8");
console.log(JSON.stringify(Object.fromEntries(Object.entries(result).map(([key, value]) => [key, value.sheets.map((sheet) => ({ name: sheet.name, rows: sheet.rowCount, cols: sheet.colCount }))])), null, 2));

function columnName(index1Based) {
  let n = index1Based;
  let name = "";
  while (n > 0) {
    n -= 1;
    name = String.fromCharCode(65 + (n % 26)) + name;
    n = Math.floor(n / 26);
  }
  return name || "A";
}
