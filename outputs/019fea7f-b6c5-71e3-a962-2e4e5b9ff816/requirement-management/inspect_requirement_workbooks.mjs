import fs from "node:fs/promises";
import path from "node:path";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const out = "E:/Axhub_Projects/3dplaza/outputs/019fea7f-b6c5-71e3-a962-2e4e5b9ff816/requirement-management";
const inputs = {
  atomic: "E:/需求规划/20260830/云PLM原子功能.xlsx",
  baseline: `${out}/baseline-saved-snapshot.xlsx`,
  navigation: "E:/需求规划/20260830/云PLM3DP菜单导航.xlsx",
  menu: `${out}/menu-saved-snapshot.xlsx`,
};

const result = {};
for (const [key, inputPath] of Object.entries(inputs)) {
  const wb = await SpreadsheetFile.importXlsx(await FileBlob.load(inputPath));
  const sheets = {};
  for (const sheet of wb.worksheets.items) {
    const used = sheet.getUsedRange();
    sheets[sheet.name] = { values: used?.values ?? [], formulas: used?.formulas ?? [] };
  }
  result[key] = { inputPath, sheets };
}

const atomicSheets = result.atomic.sheets;
const baselineProductSheet = Object.entries(result.baseline.sheets).find(([name]) => name.includes("产品包"));
const baselineFunctionSheet = result.baseline.sheets["PLM功能基线"];
const menuSheet = result.menu.sheets["菜单功能"];
const menuNavSheet = result.menu.sheets["3DP功能导航"];
const externalNavSheet = Object.values(result.navigation.sheets)[0];

function rowsContaining(sheetData, regex) {
  return sheetData.values.map((values, index) => ({ row: index + 1, values })).filter(({ values }) => values.some((v) => regex.test(String(v ?? ""))));
}

const concise = {
  atomic: {
    sheets: Object.fromEntries(Object.entries(atomicSheets).map(([name, data]) => [name, { rows: data.values.length, cols: Math.max(...data.values.map((r) => r.length)) }])),
    moduleRows: atomicSheets["模块清单"].values,
    readme: atomicSheets["README"].values,
    headers: Object.fromEntries(["原子功能", "映射待确认", "细分功能索引", "原子细分映射", "非功能要求"].map((name) => [name, atomicSheets[name].values[0]])),
    existingReqAtoms: rowsContaining(atomicSheets["原子功能"], /需求管理|产品需求|原始需求/),
    existingReqIndex: rowsContaining(atomicSheets["细分功能索引"], /需求管理|产品需求|原始需求/),
    existingReqQueue: rowsContaining(atomicSheets["映射待确认"], /需求管理|产品需求|原始需求/),
  },
  productPackage: {
    sheet: baselineProductSheet?.[0],
    rows: baselineProductSheet ? rowsContaining(baselineProductSheet[1], /需求管理|产品需求|原始需求/) : [],
  },
  functionBaseline: {
    headers: baselineFunctionSheet.values[0],
    rows: rowsContaining(baselineFunctionSheet, /需求管理|产品需求|原始需求/),
    crossModuleRows: rowsContaining(baselineFunctionSheet, /富文本|格式刷|特殊字符|数学方程|结构化需求状态|需求负责人|基线保存插件|需求基线|SysML|仿真/),
    fullRequirementScope: baselineFunctionSheet.values
      .map((values, index) => ({ row: index + 1, values }))
      .filter(({ row }) => (row >= 1611 && row <= 1744) || row === 2791),
  },
  navigation: rowsContaining(externalNavSheet, /需求管理|产品需求|原始需求/),
  menuNavigation: rowsContaining(menuNavSheet, /需求管理|产品需求|原始需求/),
  menuFunctions: rowsContaining(menuSheet, /需求管理|产品需求|原始需求/),
};
await fs.writeFile(`${out}/requirement-workbook-inspection.json`, JSON.stringify(concise, null, 2), "utf8");

const renderDir = `${out}/before-renders`;
if (!process.argv.includes("--no-render")) {
  await fs.mkdir(renderDir, { recursive: true });
  const atomicWb = await SpreadsheetFile.importXlsx(await FileBlob.load(inputs.atomic));
  for (const sheet of atomicWb.worksheets.items) {
    const blob = await atomicWb.render({ sheetName: sheet.name, autoCrop: "all", scale: 0.55, format: "png" });
    await fs.writeFile(path.join(renderDir, `${sheet.name}.png`), new Uint8Array(await blob.arrayBuffer()));
  }
}

console.log(JSON.stringify({
  out: `${out}/requirement-workbook-inspection.json`,
  productPackageRows: concise.productPackage.rows.length,
  functionBaselineRows: concise.functionBaseline.rows.length,
  navRows: concise.navigation.length,
  menuRows: concise.menuFunctions.length,
  existingReqAtoms: concise.atomic.existingReqAtoms.length,
  renderedSheets: Object.keys(atomicSheets),
}, null, 2));
