import fs from "node:fs/promises";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const outputDir = "E:/Axhub_Projects/3dplaza/outputs/019fea7f-b6c5-71e3-a962-2e4e5b9ff816/requirement-management";
const menuPath = "E:/需求规划/20260830/云PLM菜单功能-张航.xlsx";
const atomicPath = "E:/需求规划/20260830/云PLM原子功能.xlsx";
const pad = (number) => String(number).padStart(6, "0");
const compact = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const isRequirementText = (value) => /需求管理|原始需求|产品需求/.test(compact(value));

const [menuBook, atomicBook] = await Promise.all([
  SpreadsheetFile.importXlsx(await FileBlob.load(menuPath)),
  SpreadsheetFile.importXlsx(await FileBlob.load(atomicPath)),
]);

const menuSheet = menuBook.worksheets.getItem("菜单功能");
const navSheet = menuBook.worksheets.getItem("3DP功能导航");
const indexSheet = atomicBook.worksheets.getItem("细分功能索引");
const mappingSheet = atomicBook.worksheets.getItem("原子细分映射");
const atomSheet = atomicBook.worksheets.getItem("原子功能");
if (!menuSheet || !navSheet || !indexSheet || !mappingSheet || !atomSheet) throw new Error("Required sheet missing");

const menuValues = menuSheet.getUsedRange().values ?? [];
const navValues = navSheet.getUsedRange().values ?? [];
const indexValues = indexSheet.getUsedRange().values ?? [];
const mappingValues = mappingSheet.getUsedRange().values ?? [];
const atomValues = atomSheet.getUsedRange().values ?? [];

function normalizeMenuRow(values, row) {
  const operation = compact(values[6]);
  const module2 = compact(values[2]) || null;
  const level3 = compact(values[3]) || null;
  const level4 = compact(values[5]) || compact(values[4]) || null;
  return {
    row,
    id: "DF-NAV-" + pad(row),
    domain: compact(values[1]) || null,
    module2,
    level3,
    level4,
    operation,
    description: [module2, level3, level4, operation].filter(Boolean).join(" > "),
    raw: values,
  };
}

const currentMenus = menuValues
  .map((values, index) => normalizeMenuRow(values, index + 1))
  .filter((item) => item.row > 1 && item.operation && [item.raw[2], item.raw[3], item.raw[4], item.raw[5]].some(isRequirementText));

const currentMenuById = new Map(currentMenus.map((item) => [item.id, item]));
const requirementIndex = indexValues.slice(1).map((values, index) => ({ row: index + 2, values })).filter(({ values }) => values[1] === "MOD-REQ");
const menuFunctionIndex = requirementIndex.filter(({ values }) => values[2] === "菜单功能");
const menuNavigationIndex = requirementIndex.filter(({ values }) => values[2] === "菜单导航");
const indexedMenuById = new Map(menuFunctionIndex.map((item) => [item.values[0], item]));

const missingIndex = currentMenus.filter((item) => !indexedMenuById.has(item.id));
const staleIndex = menuFunctionIndex.filter(({ values }) => !currentMenuById.has(values[0]));
const changedIndex = [];
for (const menu of currentMenus) {
  const index = indexedMenuById.get(menu.id);
  if (!index) continue;
  const values = index.values;
  const mismatches = [];
  const pairs = [
    ["业务域", menu.domain, compact(values[3]) || null],
    ["模块（2级）", menu.module2, compact(values[4]) || null],
    ["细分功能（3级）", menu.level3, compact(values[5]) || null],
    ["细分功能（4级）", menu.level4, compact(values[6]) || null],
    ["细分功能（5级）", menu.operation, compact(values[7]) || null],
    ["功能描述", menu.description, compact(values[8]) || null],
    ["来源行号", menu.row, Number(values[12])],
  ];
  for (const [field, current, indexed] of pairs) if (current !== indexed) mismatches.push({ field, current, indexed });
  if (mismatches.length) changedIndex.push({ id: menu.id, row: menu.row, path: menu.description, mismatches });
}

const atomById = new Map(atomValues.slice(1).map((values) => [values[0], { name: values[8], status: values[23], module: values[1] }]));
const mappingByDetail = new Map();
for (const values of mappingValues.slice(1)) {
  const detailId = values[2];
  if (!mappingByDetail.has(detailId)) mappingByDetail.set(detailId, []);
  mappingByDetail.get(detailId).push({
    mappingId: values[0],
    atomicId: values[1],
    atomicName: atomById.get(values[1])?.name ?? null,
    mappingStatus: values[5],
    confidence: values[6],
    note: values[7],
    mappingSource: values[9],
  });
}

const genericOperation = (operation) => /^列表控件[：:]|^刷新$|^成员查询$|^任职信息查询$/.test(operation);
const currentCoverage = currentMenus.map((menu) => ({
  ...menu,
  generic: genericOperation(menu.operation),
  mappings: mappingByDetail.get(menu.id) ?? [],
}));
const unmappedGeneric = currentCoverage.filter((item) => item.generic && item.mappings.length === 0);
const menuOnlyBusinessActions = currentCoverage.filter((item) => !item.generic && item.mappings.length === 0);
const mappedCurrentMenus = currentCoverage.filter((item) => item.mappings.length > 0);

const duplicateSemantics = [];
const semanticGroups = new Map();
for (const menu of currentMenus) {
  const key = menu.description;
  if (!semanticGroups.has(key)) semanticGroups.set(key, []);
  semanticGroups.get(key).push(menu);
}
for (const [description, items] of semanticGroups) if (items.length > 1) duplicateSemantics.push({ description, ids: items.map((item) => item.id), rows: items.map((item) => item.row) });

const requirementNav = navValues.map((values, index) => ({ row: index + 1, values })).filter(({ values, row }) => row > 1 && values.some(isRequirementText));
const navChecks = requirementNav.map(({ row, values }) => {
  const id = "DF-NAV-" + pad(row);
  const indexed = menuNavigationIndex.find((item) => item.values[0] === id);
  return {
    row,
    id,
    path: [compact(values[1]), compact(values[2]), compact(values[3])].filter(Boolean).join(" > "),
    indexed: Boolean(indexed),
    indexedSourceFile: indexed?.values[10] ?? null,
  };
});

const mappedButNotCurrent = mappingValues.slice(1)
  .filter((values) => String(values[2]).startsWith("DF-NAV-") && String(values[1]).startsWith("AF-REQ-"))
  .filter((values) => !currentMenuById.has(values[2]) && !navChecks.some((item) => item.id === values[2]))
  .map((values) => ({ mappingId: values[0], atomicId: values[1], detailId: values[2], mappingStatus: values[5], note: values[7] }));

const result = {
  source: {
    menuPath,
    menuUsedRows: menuValues.length,
    atomicPath,
    atomicIndexRows: indexValues.length - 1,
    atomicMappingRows: mappingValues.length - 1,
  },
  counts: {
    currentRequirementMenuFunctions: currentMenus.length,
    indexedRequirementMenuFunctions: menuFunctionIndex.length,
    missingIndex: missingIndex.length,
    staleIndex: staleIndex.length,
    changedIndex: changedIndex.length,
    mappedCurrentMenus: mappedCurrentMenus.length,
    unmappedGeneric: unmappedGeneric.length,
    menuOnlyBusinessActions: menuOnlyBusinessActions.length,
    duplicateSemantics: duplicateSemantics.length,
    mappedButNotCurrent: mappedButNotCurrent.length,
    requirementNavigationRows: requirementNav.length,
  },
  rowRange: currentMenus.length ? [currentMenus[0].row, currentMenus.at(-1).row] : [],
  missingIndex,
  staleIndex: staleIndex.map(({ row, values }) => ({ indexRow: row, id: values[0], description: values[8], sourceRow: values[12] })),
  changedIndex,
  menuOnlyBusinessActions,
  unmappedGeneric,
  duplicateSemantics,
  mappedButNotCurrent,
  navChecks,
  mappedCurrentMenus,
};

await fs.writeFile(outputDir + "/updated-requirement-menu-check.json", JSON.stringify(result, null, 2), "utf8");
console.log(JSON.stringify({ counts: result.counts, rowRange: result.rowRange, missingRows: missingIndex.map((item) => item.row), staleIds: result.staleIndex.map((item) => item.id), changedIds: changedIndex.map((item) => item.id), businessActionRows: menuOnlyBusinessActions.map((item) => item.row), mappedButNotCurrent: mappedButNotCurrent.map((item) => item.detailId), output: outputDir + "/updated-requirement-menu-check.json" }, null, 2));
