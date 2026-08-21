import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const wb = await SpreadsheetFile.importXlsx(await FileBlob.load("E:/需求规划/20260830/云PLM原子功能.xlsx"));
for (const sheet of wb.worksheets.items) {
  const table = sheet.tables.items?.[0];
  console.log(JSON.stringify({
    sheet: sheet.name,
    tableCount: sheet.tables.items?.length ?? 0,
    tableName: table?.name,
    tableProps: table ? Object.getOwnPropertyNames(Object.getPrototypeOf(table)) : [],
    rangeProps: table?.getRange ? Object.getOwnPropertyNames(Object.getPrototypeOf(table.getRange())) : [],
  }));
}
