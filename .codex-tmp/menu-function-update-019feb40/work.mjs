import fs from "node:fs/promises";
import path from "node:path";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const inputPath = "E:/需求规划/20260830/云PLM菜单功能-张航.xlsx";
const workDir = "E:/Axhub_Projects/3dplaza/.codex-tmp/menu-function-update-019feb40";

if (process.argv[2] === "source-lists") {
  for (const [label, sourcePath] of [
    ["BASELINE", "E:/需求规划/20260830/云PLM功能基线.xlsx"],
    ["ATOMIC", "E:/需求规划/20260830/云PLM原子功能.xlsx"],
  ]) {
    const sourceBlob = await FileBlob.load(sourcePath);
    const sourceWorkbook = await SpreadsheetFile.importXlsx(sourceBlob);
    const sourceSheets = await sourceWorkbook.inspect({ kind: "sheet", include: "id,name", maxChars: 12000 });
    console.log(label);
    console.log(sourceSheets.ndjson);
  }
  process.exit(0);
}

if (process.argv[2] === "source-extract") {
  const baselineBlob = await FileBlob.load("E:/需求规划/20260830/云PLM功能基线.xlsx");
  const baseline = await SpreadsheetFile.importXlsx(baselineBlob);
  const atomicBlob = await FileBlob.load("E:/需求规划/20260830/云PLM原子功能.xlsx");
  const atomic = await SpreadsheetFile.importXlsx(atomicBlob);
  const specs = [
    ["产品包", baseline.worksheets.getItem("PLM产品包（模块大类、功能模块）"), "A1:L138"],
    ["功能基线", baseline.worksheets.getItem("PLM功能基线"), "A1:P2809"],
    ["新增部分", baseline.worksheets.getItem("2026年新增部分"), "A1:H282"],
    ["原子功能", atomic.worksheets.getItem("原子功能"), "A1:AG325"],
    ["细分功能索引", atomic.worksheets.getItem("细分功能索引"), "A1:O368"],
  ];
  const terms = /分类|产品工作区|知识库|模板|变更|需求|配置变量|特性字典/;
  for (const [label, sheet, range] of specs) {
    const values = sheet.getRange(range).values;
    const matches = values
      .map((row, index) => ({ excelRow: index + 1, row }))
      .filter(({ excelRow, row }) => excelRow === 1 || row.some((cell) => terms.test(String(cell ?? ""))));
    await fs.writeFile(path.join(workDir, `${label}-matches.json`), JSON.stringify(matches, null, 2), "utf8");
    console.log(label, "header", JSON.stringify(values[0]));
    console.log(label, "matches", matches.length - 1);
    if (label === "产品包") console.log(JSON.stringify(matches, null, 2));
  }
  process.exit(0);
}

if (process.argv[2] === "target-actions") {
  const targetBlob = await FileBlob.load(inputPath);
  const targetWorkbook = await SpreadsheetFile.importXlsx(targetBlob);
  const values = targetWorkbook.worksheets.getItem("菜单功能").getRange("A1:K825").values;
  const rows = values.slice(1).map((row, index) => ({ excelRow: index + 2, row }));
  const actions = new Map();
  for (const { excelRow, row } of rows) {
    const action = String(row[6] ?? "<空>");
    const item = actions.get(action) ?? { count: 0, examples: [] };
    item.count += 1;
    if (item.examples.length < 5) item.examples.push([excelRow, ...row.slice(2, 7)]);
    actions.set(action, item);
  }
  const report = [...actions.entries()]
    .sort((a, b) => a[0].localeCompare(b[0], "zh-CN"))
    .map(([action, item]) => ({ action, ...item }));
  await fs.writeFile(path.join(workDir, "target-actions.json"), JSON.stringify(report, null, 2), "utf8");
  console.log("uniqueActions", report.length);
  console.log(JSON.stringify(report, null, 2));
  process.exit(0);
}

if (process.argv[2] === "product-range") {
  const sourceBlob = await FileBlob.load("E:/需求规划/20260830/云PLM功能基线.xlsx");
  const sourceWorkbook = await SpreadsheetFile.importXlsx(sourceBlob);
  const values = sourceWorkbook.worksheets.getItem("PLM产品包（模块大类、功能模块）").getRange("A78:L93").values;
  console.log(JSON.stringify(values, null, 2));
  process.exit(0);
}

if (process.argv[2] === "update") {
  const source = await FileBlob.load(inputPath);
  const workbook = await SpreadsheetFile.importXlsx(source);
  const sheet = workbook.worksheets.getItem("菜单功能");
  const values = sheet.getRange("A1:K825").values;

  const tabActions = new Set([
    "详情", "属性", "结构", "团队", "权限", "流程", "日志", "历史记录", "附件",
    "关联对象", "关联变更", "变更跟踪", "变更报告", "关联文档", "变更明细", "实施计划",
    "原始需求", "产品需求", "需求规格书", "相关项目", "产品任务书", "任务", "计划",
    "文件夹", "预算成本", "团队资源", "配置零组件", "交付物",
  ]);

  const exactPhrases = new Map([
    ["树查询", "按关键字查询并定位树节点"],
    ["树查询上一个/下一个", "切换至树查询结果中的上一个或下一个匹配节点"],
    ["列表控件：查询", "按条件查询列表数据"],
    ["列表控件：刷新", "刷新列表并显示最新数据"],
    ["列表控件：导出", "导出当前列表数据"],
    ["列表控件：设置", "配置列表字段与显示方式"],
    ["列表控件：保存布局", "保存当前列表布局"],
    ["列表控件：全屏", "切换为全屏查看列表"],
    ["列表控件-刷新", "刷新列表并显示最新数据"],
    ["列表控件-设置", "配置列表字段与显示方式"],
    ["列表控件-保存布局", "保存当前列表布局"],
    ["列表控件-全屏", "切换为全屏查看列表"],
    ["新建", "新建业务对象或记录"],
    ["编辑", "编辑所选对象或记录"],
    ["删除", "删除所选对象或记录"],
    ["查看", "查看所选对象详情"],
    ["刷新", "刷新数据并显示最新结果"],
    ["查询", "按条件查询数据"],
    ["添加", "添加对象或关联关系"],
    ["移除", "移除所选对象或关联关系"],
    ["复制", "复制所选对象或记录"],
    ["粘贴", "粘贴已复制的对象或记录"],
    ["粘贴复制", "粘贴并生成复制记录"],
    ["粘贴（引用）", "以引用方式粘贴所选对象"],
    ["粘贴（另存为）", "以另存为方式粘贴并生成新对象"],
    ["移动位置", "调整所选对象在当前结构中的位置"],
    ["保存", "保存当前配置或修改"],
    ["保存布局", "保存当前页面布局"],
    ["启用", "启用所选对象"],
    ["停用", "停用所选对象"],
    ["检出", "检出所选对象以进行受控编辑"],
    ["检入", "检入所选对象并提交当前修改"],
    ["撤销检出", "撤销所选对象的检出状态和未提交修改"],
    ["修订", "基于所选对象创建新修订版本"],
    ["发起流程", "为所选对象发起审批流程"],
    ["对象授权", "为所选对象配置访问权限"],
    ["成员查询", "查询可授权或可加入团队的成员"],
    ["成员选择", "选择成员并加入当前团队"],
    ["角色选择", "选择角色并加入当前团队"],
    ["移除成员", "从当前团队中移除所选成员"],
    ["移除角色", "从当前团队中移除所选角色"],
    ["下载", "下载所选文件"],
    ["下载轻量化文件", "下载所选图文档的轻量化文件"],
    ["导出", "导出当前数据"],
    ["导入", "按模板导入数据"],
    ["归类", "将所选对象归入指定分类"],
    ["根据编码方案生成", "根据编码方案生成分类编码"],
    ["影响性分析", "分析所选对象对变更范围的影响"],
    ["完整性检查", "检查当前数据及关联信息的完整性"],
    ["另存为", "将所选对象另存为新对象"],
    ["另存为模板", "将当前对象保存为可复用模板"],
    ["批量编辑", "批量编辑所选对象或记录"],
    ["批量删除", "批量删除所选对象或记录"],
    ["批量上传", "批量上传文件或业务数据"],
    ["批量上传零组件图文档", "批量上传零组件关联的图文档"],
    ["批量下载", "批量下载所选文件"],
    ["批量新建零组件", "批量创建零组件"],
    ["取消", "取消当前操作"],
    ["任职信息查询", "查询所选成员的任职信息"],
    ["删除预算模板", "删除所选预算模板"],
    ["收藏", "收藏所选对象，便于后续快速访问"],
    ["所有权转移", "将所选对象的所有权转移给指定成员"],
    ["提交", "提交所选需求进入后续处理"],
    ["接收", "接收所选原始需求并更新处理状态"],
    ["拒绝", "拒绝所选原始需求并记录拒绝原因"],
    ["引用", "查看或维护引用对象"],
    ["工艺推荐", "获取与所选零组件相关的工艺推荐"],
    ["零件工艺推理", "基于所选零组件执行工艺推理"],
    ["智能工艺生成", "基于所选零组件生成智能工艺结果"],
    ["消耗式构建", "按消耗式构建方式处理所选零组件"],
    ["制造目标工艺流程图", "查看或生成制造目标工艺流程图"],
    ["变更报告成册", "将变更报告汇总生成成册文件"],
    ["更新变更报告", "更新变更报告内容"],
    ["重新成册", "基于最新变更报告重新生成成册文件"],
    ["下发", "下发所选任务或实施计划"],
    ["产品需求", "查看原始需求关联的产品需求"],
    ["原始需求", "查看产品需求关联的原始需求"],
    ["附件", "查看或维护对象附件"],
    ["分类数量分布图", "展示分类数量分布统计图"],
    ["分类数量时间分布图", "展示分类数量随时间变化的统计图"],
    ["分类贡献分布图", "展示分类数据贡献分布统计图"],
    ["分类数据利用图", "展示分类数据利用情况统计图"],
    ["用户分类数据利用图", "展示按用户统计的分类数据利用情况"],
    ["查看配置BOM", "查看当前选配结果对应的配置BOM"],
    ["创建配置零组件", "根据当前选配结果创建配置零组件"],
  ]);

  function readableScope(row) {
    const parts = [row[3], row[4], row[5]]
      .filter((value) => value !== null && value !== undefined && String(value).trim() !== "")
      .map((value) => String(value).replaceAll("-", " / "));
    const compact = parts.filter((value, index) => index === 0 || value !== parts[index - 1]);
    return compact.join(" / ") || "当前功能区域";
  }

  function phraseFor(action) {
    if (!action) return "查看相关数据与关联信息";
    if (tabActions.has(action)) return `打开“${action}”页签，查看或维护相关信息`;
    if (exactPhrases.has(action)) return exactPhrases.get(action);
    const listControl = action.match(/^列表控件：(.*)$/);
    if (listControl) return `使用列表控件执行“${listControl[1]}”操作`;
    const addNested = action.match(/^添加-(.*)$/);
    if (addNested) return `添加${addNested[1].replace(/^添加/, "")}`;
    const newImage = action.match(/^新建附图-新建(.*)$/);
    if (newImage) return `新建${newImage[1] || "附图"}`;
    if (action.startsWith("新建")) return `新建${action.slice(2) || "对象"}`;
    if (action.startsWith("导入")) return `导入${action.slice(2) || "数据"}`;
    if (action.startsWith("导出")) return `导出${action.slice(2) || "数据"}`;
    if (action.startsWith("下载")) return `下载${action.slice(2) || "文件"}`;
    if (action.startsWith("查看")) return `查看${action.slice(2) || "相关信息"}`;
    if (action.startsWith("编辑")) return `编辑${action.slice(2) || "所选对象"}`;
    if (action.startsWith("移除")) return `移除${action.slice(2) || "所选对象"}`;
    if (action.startsWith("添加")) return `添加${action.slice(2) || "对象"}`;
    return `执行“${action}”操作并反馈处理结果`;
  }

  function descriptionFor(row) {
    const scope = readableScope(row);
    const action = row[6] == null ? "" : String(row[6]).trim();
    return `在“${scope}”中，${phraseFor(action)}。`;
  }

  function mappingFor(row) {
    const menu = row[3] == null ? "" : String(row[3]).trim();
    const mappings = new Map([
      ["分类管理", ["分类管理", "分类设计"]],
      ["分类应用", ["分类管理", "分类应用"]],
      ["特性字典", ["分类管理", "分类设计"]],
      ["产品工作区", ["容器管理", "产品工作区"]],
      ["知识库", ["容器管理", "知识库"]],
      ["模板管理", ["模板管理", "模板管理"]],
      ["变更申请", ["变更管理", "变更管理"]],
      ["变更通知", ["变更管理", "变更管理"]],
      ["我的原始需求", ["需求管理", "需求管理"]],
      ["我的产品需求", ["需求管理", "需求管理"]],
      ["原始需求库", ["需求管理", "需求管理"]],
      ["产品需求库", ["需求管理", "需求管理"]],
      ["配置变量", ["产品配置管理", "配置变量定义"]],
    ]);
    if (mappings.has(menu)) return mappings.get(menu);
    const objectPath = String(row[5] ?? "");
    if (objectPath.includes("变量配置")) return ["产品配置管理", "配置变量定义"];
    if (objectPath.includes("产品选配") || objectPath.includes("配置单对象查看器")) {
      return ["产品配置管理", "产品配置管理"];
    }
    throw new Error(`Unmapped row: ${JSON.stringify(row)}`);
  }

  const dataRows = values.slice(1);
  const descriptions = dataRows.map((row) => [descriptionFor(row)]);
  const mappings = dataRows.map((row) => mappingFor(row));

  sheet.getRange("H2:H825").values = descriptions;
  sheet.getRange("J2:K825").values = mappings;
  sheet.getRange("H1:H825").format.columnWidth = 56;
  sheet.getRange("H2:H825").format.wrapText = true;
  sheet.getRange("H2:H825").format.autofitRows();

  const check = await workbook.inspect({
    kind: "table",
    range: "菜单功能!C1:K825",
    include: "values,formulas",
    tableMaxRows: 20,
    tableMaxCols: 9,
    maxChars: 10000,
  });
  console.log("UPDATED_CHECK");
  console.log(check.ndjson);

  const errors = await workbook.inspect({
    kind: "match",
    searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
    options: { useRegex: true, maxResults: 300 },
    summary: "final formula error scan",
    maxChars: 6000,
  });
  console.log("FORMULA_ERRORS");
  console.log(errors.ndjson);

  const blanks = dataRows.filter((row, index) => {
    const d = descriptions[index][0];
    const m = mappings[index];
    return !d || !m[0] || !m[1];
  });
  console.log("QC", JSON.stringify({ rows: dataRows.length, blanks: blanks.length }));

  const previewDir = path.join(workDir, "updated-previews");
  await fs.mkdir(previewDir, { recursive: true });
  for (const [name, range] of [
    ["菜单功能-开头", "A1:K65"],
    ["菜单功能-中段", "A430:K620"],
    ["菜单功能-末段", "A650:K825"],
    ["3DP功能导航", "A1:D110"],
  ]) {
    const sheetName = name.startsWith("菜单功能") ? "菜单功能" : "3DP功能导航";
    const preview = await workbook.render({ sheetName, range, scale: 1.2, format: "png" });
    await fs.writeFile(path.join(previewDir, `${name}.png`), new Uint8Array(await preview.arrayBuffer()));
  }

  const outputDir = "E:/Axhub_Projects/3dplaza/outputs/019feb40-02fb-7683-92ff-ee9c1deb2d1a";
  await fs.mkdir(outputDir, { recursive: true });
  const output = await SpreadsheetFile.exportXlsx(workbook);
  await output.save(path.join(outputDir, "云PLM菜单功能-张航.xlsx"));
  console.log("OUTPUT", path.join(outputDir, "云PLM菜单功能-张航.xlsx"));
  process.exit(0);
}

if (process.argv[2] === "verify-export") {
  const outputPath = "E:/Axhub_Projects/3dplaza/outputs/019feb40-02fb-7683-92ff-ee9c1deb2d1a/云PLM菜单功能-张航.xlsx";
  const outputBlob = await FileBlob.load(outputPath);
  const workbook = await SpreadsheetFile.importXlsx(outputBlob);
  const sheet = workbook.worksheets.getItem("菜单功能");
  const values = sheet.getRange("A1:K825").values;
  const rows = values.slice(1);
  const comboCounts = new Map();
  const fallbackActions = new Map();
  let blankDescriptions = 0;
  let blankMappings = 0;
  for (const row of rows) {
    if (!row[7]) blankDescriptions += 1;
    if (!row[9] || !row[10]) blankMappings += 1;
    if (String(row[7] ?? "").includes("并反馈处理结果")) {
      const action = String(row[6] ?? "<空>");
      fallbackActions.set(action, (fallbackActions.get(action) ?? 0) + 1);
    }
    const key = `${row[9]} / ${row[10]}`;
    comboCounts.set(key, (comboCounts.get(key) ?? 0) + 1);
  }
  const keyRanges = await Promise.all([
    workbook.inspect({ kind: "table", range: "菜单功能!C1:K12", include: "values,formulas", tableMaxRows: 12, tableMaxCols: 9, maxChars: 7000 }),
    workbook.inspect({ kind: "table", range: "菜单功能!C585:K595", include: "values,formulas", tableMaxRows: 11, tableMaxCols: 9, maxChars: 7000 }),
    workbook.inspect({ kind: "table", range: "菜单功能!C790:K825", include: "values,formulas", tableMaxRows: 36, tableMaxCols: 9, maxChars: 16000 }),
    workbook.inspect({ kind: "match", searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A", options: { useRegex: true, maxResults: 300 }, summary: "post-export formula error scan", maxChars: 4000 }),
  ]);
  console.log(JSON.stringify({
    sheets: 2,
    rows: rows.length,
    blankDescriptions,
    blankMappings,
    combinations: Object.fromEntries([...comboCounts.entries()].sort()),
    fallbackActions: Object.fromEntries([...fallbackActions.entries()].sort((a, b) => a[0].localeCompare(b[0], "zh-CN"))),
  }, null, 2));
  for (const result of keyRanges) console.log(result.ndjson);
  process.exit(0);
}

if (process.argv[2] === "baseline-catalog") {
  const baselinePath = "E:/需求规划/20260830/云PLM功能基线.xlsx";
  const baselineBlob = await FileBlob.load(baselinePath);
  const baselineWorkbook = await SpreadsheetFile.importXlsx(baselineBlob);
  const values = baselineWorkbook.worksheets.getItem("PLM功能基线").getRange("A1:P2809").values;
  const modules = new Set([
    "分类设计", "分类应用", "产品工作区", "知识库", "模板管理", "变更管理",
    "需求管理", "配置变量定义", "产品配置管理",
  ]);
  const catalog = values.slice(1)
    .map((row, index) => ({
      excelRow: index + 2,
      module: row[1],
      level3: row[2],
      level4: row[3],
      level5: row[4],
      description: row[9],
      status: row[10],
      version: row[12],
      source: row[13],
      owner: row[15],
    }))
    .filter((item) => modules.has(String(item.module ?? "").trim()));
  await fs.writeFile(path.join(workDir, "baseline-catalog.json"), JSON.stringify(catalog, null, 2), "utf8");
  const summary = {};
  for (const item of catalog) {
    const module = String(item.module ?? "");
    summary[module] ??= { rows: 0, paths: new Set() };
    summary[module].rows += 1;
    summary[module].paths.add([item.level3, item.level4, item.level5].filter(Boolean).join(" > "));
  }
  console.log(JSON.stringify(Object.fromEntries(Object.entries(summary).map(([key, value]) => [key, {
    rows: value.rows,
    uniquePaths: value.paths.size,
    paths: [...value.paths],
  }])), null, 2));
  process.exit(0);
}

if (process.argv[2] === "refine-baseline") {
  const outputPath = "E:/Axhub_Projects/3dplaza/outputs/019feb40-02fb-7683-92ff-ee9c1deb2d1a/云PLM菜单功能-张航.xlsx";
  const source = await FileBlob.load(outputPath);
  const workbook = await SpreadsheetFile.importXlsx(source);
  const sheet = workbook.worksheets.getItem("菜单功能");
  const values = sheet.getRange("A1:K825").values;
  const catalog = JSON.parse(await fs.readFile(path.join(workDir, "baseline-catalog.json"), "utf8"));
  const validPaths = new Set(catalog.map((item) => [item.level3, item.level4, item.level5].filter(Boolean).join(" > ")));

  const P = {
    classFeatureDictionary: "特性字典维护 > 特性字典维护 > 特性字典维护",
    classGroup: "分类树维护 > 分组维护 > 分组维护",
    classAbstract: "分类树维护 > 抽象类维护 > 抽象类维护",
    classStorage: "分类树维护 > 存储类维护 > 存储类维护",
    classAuthorize: "分类树维护 > 对象授权 > 对象授权",
    classImportExport: "分类树维护 > 分类结构导入、导出 > 分类结构导入、导出",
    classCodeGenerate: "分类与编码关联维护 > 根据编码方案生成分类 > 根据编码方案生成分类",
    classFeatureAdd: "分类特性维护 > 分类特性添加 > 分类特性添加",
    classStructureDisplay: "分类结构树展示 > 分类结构树展示 > 分类结构树展示",
    classInstanceMaintain: "分类实例维护 > 添加实例 > 添加实例",
    classInstanceImportExport: "分类实例维护 > 导入、导出分类实例 > 导入、导出分类实例",
    classNewPart: "分类实例维护 > 新建零组件 > 新建零组件",
    classFeatureDisplay: "分类特性展示 > 分类特性展示 > 分类特性展示",
    classListQuery: "分类实例查询 > 列表查询 > 列表查询",
    classFeatureQuery: "分类实例查询 > 特性查询 > 特性查询",
    classManualClassify: "归类 > 手动归类 > 手动归类",
    classCount: "分类数据统计 > 分类数量分布图统计 > 分类数量分布图统计",
    classTime: "分类数据统计 > 分类数量时间分布图统计 > 分类数量时间分布图统计",
    classContribution: "分类数据统计 > 分类贡献分布图统计 > 分类贡献分布图统计",
    classUsage: "分类数据统计 > 分类数据利用图统计 > 分类数据利用图统计",
    classUserUsage: "分类数据统计 > 用户分类数据利用图统计 > 用户分类数据利用图统计",
    templateMaintain: "模板管理 > 模板对象维护 > 模板对象维护",
    templateProductDetail: "模板管理 > 产品库对象查看器-详情 > 产品库对象查看器-详情",
    templateProductTeam: "模板管理 > 产品库对象查看器-团队 > 产品库对象查看器-团队",
    templateProductFolder: "模板管理 > 产品库对象查看器-文件夹 > 产品库对象查看器-文件夹",
    templateProductLog: "模板管理 > 产品库对象查看器-相关日志 > 产品库对象查看器-相关日志",
    templateKnowledgeDetail: "模板管理 > 知识库对象查看器 > 详情",
    templateKnowledgeTeam: "模板管理 > 知识库对象查看器 > 团队",
    templateKnowledgeFolder: "模板管理 > 知识库对象查看器 > 文件夹",
    templateKnowledgeLog: "模板管理 > 知识库对象查看器 > 相关日志",
    templateDocumentDetail: "模板管理 > 图文档模板对象查看器-详情 > 图文档模板对象查看器-详情",
    templateDocumentLog: "模板管理 > 图文档模板对象查看器-相关日志 > 图文档模板对象查看器-相关日志",
    templateProductStatus: "模板管理 > 产品库模板 > 模板启停",
    templateKnowledgeStatus: "模板管理 > 知识库模板 > 模板启停",
    variableDefinition: "配置变量管理 > 配置变量定义 > 配置变量定义",
    variableValue: "配置变量管理 > 配置变量值定义 > 配置变量值定义",
    variablePanel: "配置面板-选配规则维护 > 配置变量维护 > 配置变量维护",
    variableCondition: "配置面板-选配规则维护 > 配置变量条件维护 > 配置变量条件维护",
    variableConstraint: "配置面板-选配规则维护 > 约束维护 > 约束维护",
    productSelection: "产品选配 > 产品选配 > 产品选配",
    configurationAttributes: "配置单管理 > 配置单对象属性 > 配置单对象属性",
    configurationList: "配置单管理 > 配置单列表 > 配置单列表",
    configurationPartCreate: "配置零组件管理 > 配置零组件对象创建 > 配置零组件对象创建",
    configurationPartView: "配置零组件管理 > 配置零组件对象查看 > 配置零组件对象查看",
  };

  const classTreeAll = [P.classGroup, P.classAbstract, P.classStorage].join("；");

  function containerPaths(kind) {
    if (kind === "产品工作区") {
      return {
        create: "产品工作区 > 产品库 > 新建产品库",
        list: "产品工作区 > 产品库 > 查看产品库库列表",
        edit: "产品工作区 > 产品库 > 编辑产品库",
        delete: "产品工作区 > 产品库 > 删除产品库",
        saveTemplate: "产品工作区 > 产品库 > 另存为模板",
        saveCopy: "产品工作区 > 产品库 > 另存为产品库",
        folderList: "产品工作区 > 文件夹 > 文件夹列表展示",
        folderSearch: "产品工作区 > 文件夹 > 文件夹列表搜索",
        folderView: "产品工作区 > 文件夹 > 查看文件夹内容",
        folderMenu: "产品工作区 > 文件夹 > 文件夹管理菜单",
        selection: "产品工作区 > 文件夹 > 表格选择",
        toolbar: "产品工作区 > 文件夹 > 文件夹内容菜单栏",
        rowAction: "产品工作区 > 文件夹 > 条目行内操作",
        filter: "产品工作区 > 文件夹 > 内容过滤区",
        teamView: "产品工作区 > 产品库团队 > 团队内容展示",
        teamRole: "产品工作区 > 产品库团队 > 团队角色维护",
        teamMember: "产品工作区 > 产品库团队 > 角色成员维护",
        teamGroup: "产品工作区 > 产品库团队 > 用户组关联",
        teamPermission: "产品工作区 > 产品库团队 > 团队角色基本权限管理",
      };
    }
    return {
      create: "知识库 > 存储库 > 新建存储库",
      list: "知识库 > 存储库 > 查看存储库库列表",
      edit: "知识库 > 存储库 > 编辑存储库",
      delete: "知识库 > 存储库 > 删除存储库",
      saveTemplate: "知识库 > 存储库 > 另存为模板",
      saveCopy: "知识库 > 存储库 > 另存为存储库",
      folderList: "知识库 > 文件夹 > 文件夹列表展示",
      folderSearch: "知识库 > 文件夹 > 文件夹列表搜索",
      folderView: "知识库 > 文件夹 > 查看文件夹内容",
      folderMenu: "知识库 > 文件夹 > 文件夹管理菜单",
      selection: "知识库 > 文件夹 > 表格选择",
      toolbar: "知识库 > 文件夹 > 文件夹内容菜单栏",
      rowAction: "知识库 > 文件夹 > 条目行内操作",
      filter: "知识库 > 文件夹 > 内容过滤区",
      teamView: "知识库 > 存储库团队 > 团队内容展示",
      teamRole: "知识库 > 存储库团队 > 团队角色维护",
      teamMember: "知识库 > 存储库团队 > 角色成员维护",
      teamPermission: "知识库 > 存储库团队 > 团队角色基本权限管理",
    };
  }

  function classifyContainer(row) {
    const menu = String(row[3] ?? "");
    const third = String(row[4] ?? "");
    const object = String(row[5] ?? "");
    const action = String(row[6] ?? "");
    const p = containerPaths(menu);
    if (object.includes("对象查看器-团队")) {
      if (action.includes("角色")) return p.teamRole;
      if (action.includes("成员") || action.includes("任职")) return p.teamMember;
      return p.teamView;
    }
    if (object.includes("对象查看器-权限")) return p.teamPermission;
    if (object.includes("文件夹对象查看器")) {
      if (object.includes("权限") || action === "对象授权" || action === "权限") return p.teamPermission;
      if (object.includes("日志")) return p.rowAction;
      if (["编辑", "删除"].includes(action)) return p.rowAction;
      return p.folderView;
    }
    if (object.includes("对象查看器-日志")) return p.list;
    if (object === `${menu}对象查看器`) {
      if (action === "编辑") return p.edit;
      if (action === "另存为模板") return p.saveTemplate;
      if (action === "另存为") return p.saveCopy;
      if (action === "团队") return p.teamView;
      if (action === "权限") return p.teamPermission;
      return p.list;
    }
    if (third === `${menu}树`) {
      if (action === "新建") return p.create;
      if (action === "编辑") return p.edit;
      if (action === "删除") return p.delete;
      if (action === "另存为模板") return p.saveTemplate;
      if (action === "另存为") return p.saveCopy;
      if (action === "新建文件夹") return p.folderMenu;
      if (action === "对象授权") return p.teamPermission;
      if (action.includes("查询")) return p.folderSearch;
      if (action === "查看") return p.list;
      return p.folderList;
    }
    if (third.includes("树-节点")) {
      if (object.includes("行数据")) return p.rowAction;
      if (action.includes("查询") || action.includes("筛选")) return p.filter;
      if (action.includes("保存布局") || action.includes("设置") || action.includes("全屏") || action.includes("刷新") || action.includes("导出")) return p.toolbar;
      if (object.includes("文件夹") && ["编辑", "删除", "对象授权"].includes(action)) return p.rowAction;
      if (action === "新建文件夹" || action === "移动位置") return p.folderMenu;
      if (action === "查看") return p.folderView;
      return p.toolbar;
    }
    return p.list;
  }

  function changePath(row) {
    const menu = String(row[3] ?? "");
    const object = String(row[5] ?? "");
    const action = String(row[6] ?? "");
    const prefix = menu === "变更申请" ? "变更申请" : "变更通知";
    const list = `${prefix} > ${prefix}管理列表 > ${prefix}管理列表`;
    const viewer = `${prefix} > ${prefix}对象查看器`;
    if (object.includes(`${prefix}列表`)) return list;
    if (object.includes("实施计划")) return list;
    if (object.includes("权限") || action === "权限" || action.includes("成员查询")) return `${viewer} > 权限`;
    if (object.includes("流程") || action === "流程") return `${viewer} > 流程`;
    if (object.includes("关联文档") || action === "关联文档") return `${viewer} > 相关文档`;
    if (object.includes("关联变更") || action === "关联变更" || action === "变更跟踪") {
      return action === "变更跟踪" ? `${viewer} > 变更跟踪` : `${viewer} > 关联变更`;
    }
    if (action === "引用") return `${viewer} > 引用`;
    if (object.includes("问题对象") || action.includes("问题对象") || object.includes("产生对象") || action.includes("产生对象")) return `${viewer} > 问题对象`;
    if (object.includes("受影响对象") || action.includes("受影响对象")) return `${viewer} > 影响对象`;
    if (object.includes("参考对象") || action.includes("参考对象")) return `${viewer} > 参考对象`;
    if (object.includes("关联对象") || action === "关联对象") {
      return [`${viewer} > 问题对象`, `${viewer} > 影响对象`, `${viewer} > 参考对象`].join("；");
    }
    if (object.includes("变更附图")) return prefix === "变更通知" ? `${viewer} > 文档` : `${viewer} > 相关文档`;
    if (object.includes("变更报告") || action.includes("变更报告") || action.includes("成册")) {
      return prefix === "变更通知" ? `${viewer} > 变更卡片` : `${viewer} > 相关文档`;
    }
    if (object.includes("变更明细") || action === "变更明细") {
      return [`${viewer} > 问题对象`, `${viewer} > 影响对象`].join("；");
    }
    if (object.includes("日志")) return `${viewer} > 基本信息`;
    return `${viewer} > 基本信息`;
  }

  function requirementPath(row) {
    const menu = String(row[3] ?? "");
    const third = String(row[4] ?? "");
    const object = String(row[5] ?? "");
    const action = String(row[6] ?? "");
    if (menu === "我的原始需求") {
      if (third.includes("我创建的原始需求") || object.includes("我创建的原始需求")) return "原始需求 > 我的原始需求 > 我创建的原始需求";
      if (third.includes("我接收的原始需求") || object.includes("我接收的原始需求")) return "原始需求 > 我的原始需求 > 我接收的原始需求";
      if (object.includes("产品需求") || action === "产品需求") return "原始需求 > 原始需求对象查看器 > 产品需求";
      if (object.includes("附件") || action === "附件") return "原始需求 > 原始需求对象查看器 > 附件";
      if (action.includes("项目")) return "原始需求 > 原始需求对象查看器 > 产品研发项目";
      return "原始需求 > 原始需求对象查看器 > 属性";
    }
    if (menu === "原始需求库") {
      if (action.includes("查看") || action === "详情") return "原始需求 > 原始需求库 > 原始需求查看";
      if (["编辑", "删除", "提交"].includes(action)) return "原始需求 > 我的原始需求 > 我创建的原始需求";
      return "原始需求 > 原始需求库 > 原始需求查询";
    }
    if (menu === "我的产品需求") {
      if (!object) {
        if (action === "新建") return "产品需求 > 我的产品需求 > 新建";
        if (action === "编辑") return "产品需求 > 我的产品需求 > 编辑";
        if (action === "删除") return "产品需求 > 我的产品需求 > 删除";
        if (action === "发起流程") return "产品需求 > 我的产品需求 > 发起流程";
        return "产品需求 > 我的产品需求 > 我创建的产品需求";
      }
      if (object.includes("原始需求") || action === "原始需求") return "产品需求 > 产品需求对象查看器 > 原始需求";
      if (object.includes("需求规格书") || object.includes("产品任务书") || object.includes("交付物") || ["需求规格书", "产品任务书", "交付物"].includes(action)) return "产品需求 > 产品需求对象查看器 > 需求规格书";
      if (object.includes("附件") || action === "附件") return "产品需求 > 产品需求对象查看器 > 附件";
      if (object.includes("流程") || action === "流程") return "产品需求 > 产品需求对象查看器 > 流程";
      if (object.includes("权限") || action === "权限" || action.includes("成员查询")) return "产品需求 > 产品需求对象查看器 > 权限";
      if (object.includes("日志") || action === "日志") return "产品需求 > 产品需求对象查看器 > 日志";
      if (object.includes("任务") || object.includes("相关项目") || action.includes("任务") || action.includes("项目")) return "产品需求 > 产品需求对象查看器 > 任务";
      return "产品需求 > 产品需求对象查看器 > 属性";
    }
    if (menu === "产品需求库") {
      if (action.includes("查看") || action === "详情") return "产品需求 > 产品需求库 > 产品需求查看";
      if (action === "编辑") return "产品需求 > 我的产品需求 > 编辑";
      if (action === "删除") return "产品需求 > 我的产品需求 > 删除";
      if (action === "发起流程") return "产品需求 > 我的产品需求 > 发起流程";
      return "产品需求 > 产品需求库 > 产品需求查询";
    }
    throw new Error(`Unsupported requirement row: ${JSON.stringify(row)}`);
  }

  function detailPathFor(row) {
    const menu = String(row[3] ?? "");
    const third = String(row[4] ?? "");
    const object = String(row[5] ?? "");
    const action = String(row[6] ?? "");
    if (menu === "特性字典") return P.classFeatureDictionary;
    if (menu === "分类管理") {
      if (action.includes("根据编码方案生成")) return P.classCodeGenerate;
      if (action === "对象授权") return P.classAuthorize;
      if (["导入", "导出"].includes(action) && (third.includes("分类树") || object === "下级列表" || object === "树节点")) return P.classImportExport;
      if (object.includes("属性列表") || object.includes("变量管理")) return P.classFeatureAdd;
      if (action.includes("分组")) return P.classGroup;
      return classTreeAll;
    }
    if (menu === "分类应用") {
      if (action === "分类数量分布图") return P.classCount;
      if (action === "分类数量时间分布图") return P.classTime;
      if (action === "分类贡献分布图") return P.classContribution;
      if (action === "分类数据利用图") return P.classUsage;
      if (action === "用户分类数据利用图") return P.classUserUsage;
      if (action.includes("导入分类实例") || action.includes("导出分类实例")) return P.classInstanceImportExport;
      if (action === "新建零组件") return P.classNewPart;
      if (action === "归类") return P.classManualClassify;
      if (action.includes("筛选") || action.includes("特性查询")) return P.classFeatureQuery;
      if (action.includes("导出") && object.includes("分类实例")) return P.classInstanceImportExport;
      if (action.includes("查询") && object.includes("分类实例")) return P.classListQuery;
      if (action.includes("列表控件") && object.includes("分类实例")) return P.classListQuery;
      if (object.includes("分类实例")) return P.classInstanceMaintain;
      if (object.includes("属性") || action === "属性") return P.classFeatureDisplay;
      return P.classStructureDisplay;
    }
    if (menu === "产品工作区" || menu === "知识库") return classifyContainer(row);
    if (menu === "模板管理") {
      if (third === "产品工作区模板") {
        if (["启用", "停用"].includes(action)) return P.templateProductStatus;
        if (object.includes("团队")) return P.templateProductTeam;
        if (object.includes("结构") || object.includes("文件夹")) return P.templateProductFolder;
        if (object.includes("日志")) return P.templateProductLog;
        if (object === "产品工作区模板" || ["详情", "属性"].includes(action)) return P.templateProductDetail;
        return P.templateMaintain;
      }
      if (third === "知识库模板") {
        if (["启用", "停用"].includes(action)) return P.templateKnowledgeStatus;
        if (object.includes("团队")) return P.templateKnowledgeTeam;
        if (object.includes("结构") || object.includes("文件夹")) return P.templateKnowledgeFolder;
        if (object.includes("日志")) return P.templateKnowledgeLog;
        if (object === "知识库模板" || ["详情", "属性"].includes(action)) return P.templateKnowledgeDetail;
        return P.templateMaintain;
      }
      if (third === "图文档模板") {
        if (object.includes("日志") || action === "日志") return P.templateDocumentLog;
        if (["详情", "属性", "查看"].includes(action)) return P.templateDocumentDetail;
        return P.templateMaintain;
      }
      return P.templateMaintain;
    }
    if (menu === "变更申请" || menu === "变更通知") return changePath(row);
    if (["我的原始需求", "我的产品需求", "原始需求库", "产品需求库"].includes(menu)) return requirementPath(row);
    if (menu === "配置变量") return third === "变量值详情" ? P.variableValue : P.variableDefinition;
    if (!menu) {
      if (object.includes("变量配置-变量")) return P.variablePanel;
      if (object.includes("变量配置-条件")) return P.variableCondition;
      if (object.includes("变量配置-约束")) return P.variableConstraint;
      if (object.includes("产品选配-配置单对象查看器") && action === "属性") return P.configurationAttributes;
      if (action === "创建配置零组件") return P.configurationPartCreate;
      if (object.includes("配置单对象查看器") && action === "配置零组件") return P.configurationPartView;
      if (action === "查看配置BOM") return P.configurationList;
      return P.productSelection;
    }
    throw new Error(`Unmapped row: ${JSON.stringify(row)}`);
  }

  function subjectFor(row) {
    const menu = String(row[3] ?? "");
    const third = String(row[4] ?? "");
    const object = String(row[5] ?? "");
    const action = String(row[6] ?? "");
    if (menu === "分类管理") return object.includes("属性") || object.includes("变量") ? "分类特性" : "分类结构";
    if (menu === "特性字典") return "特性字典";
    if (menu === "分类应用") return object.includes("分类实例") ? "分类实例" : "分类数据";
    if (menu === "产品工作区" || menu === "知识库") {
      if (object.includes("零组件")) return "零组件";
      if (object.includes("图文档")) return "图文档";
      if (object.includes("变更申请")) return "变更申请";
      if (object.includes("变更通知")) return "变更通知";
      if (object.includes("文件夹")) return "文件夹";
      if (object.includes("团队")) return `${menu}团队`;
      if (object.includes("权限")) return `${menu}权限`;
      if (object.includes("日志")) return `${menu}操作日志`;
      if (third.includes("树-节点")) return `${menu}文件夹内容`;
      return menu;
    }
    if (menu === "模板管理") {
      if (object.includes("任务模板")) return "任务模板";
      if (object.includes("预算成本")) return "项目预算模板";
      if (object.includes("团队资源")) return "项目模板团队资源";
      return third || "模板";
    }
    if (menu === "变更申请" || menu === "变更通知") {
      if (object.includes("变更报告")) return `${menu}变更报告`;
      if (object.includes("变更附图")) return `${menu}附图`;
      if (object.includes("变更明细")) return `${menu}变更明细`;
      if (object.includes("关联文档")) return `${menu}关联文档`;
      if (object.includes("关联变更")) return `${menu}关联变更`;
      if (object.includes("实施计划")) return `${menu}实施计划`;
      if (object.includes("流程")) return `${menu}流程任务`;
      if (object.includes("权限")) return `${menu}权限`;
      if (object.includes("日志")) return `${menu}操作日志`;
      if (object.includes("问题对象")) return `${menu}问题对象`;
      if (object.includes("受影响对象")) return `${menu}影响对象`;
      if (object.includes("参考对象")) return `${menu}参考对象`;
      if (object.includes("产生对象")) return `${menu}产生对象`;
      if (object.includes("关联对象")) return `${menu}关联对象`;
      return menu;
    }
    if (["我的原始需求", "原始需求库"].includes(menu)) return object.includes("产品需求") ? "关联产品需求" : object.includes("附件") ? "原始需求附件" : "原始需求";
    if (["我的产品需求", "产品需求库"].includes(menu)) {
      if (object.includes("原始需求")) return "关联原始需求";
      if (object.includes("需求规格书")) return "需求规格书";
      if (object.includes("产品任务书")) return "产品任务书";
      if (object.includes("附件")) return "产品需求附件";
      if (object.includes("任务")) return "产品需求任务";
      if (object.includes("项目")) return "产品需求关联项目";
      if (object.includes("交付物")) return "产品需求交付物";
      return "产品需求";
    }
    if (menu === "配置变量") return third === "变量值详情" ? "配置变量值" : "配置变量";
    if (!menu) {
      if (object.includes("变量配置-变量")) return "配置变量";
      if (object.includes("变量配置-条件")) return "变量条件";
      if (object.includes("变量配置-约束")) return "变量约束";
      if (action === "创建配置零组件") return "配置零组件";
      if (action === "查看配置BOM") return "配置BOM";
      if (action === "属性") return "配置单属性";
      if (action === "配置零组件") return "配置零组件";
      return "产品选配配置单";
    }
    return "业务对象";
  }

  const tabActions = new Set(["详情", "属性", "结构", "团队", "权限", "流程", "日志", "附件", "关联对象", "关联变更", "变更跟踪", "变更报告", "关联文档", "变更明细", "实施计划", "原始需求", "产品需求", "需求规格书", "相关项目", "产品任务书", "任务", "计划", "文件夹", "预算成本", "团队资源", "配置零组件", "交付物"]);

  function summarize(row) {
    const action = String(row[6] ?? "").trim();
    const subject = subjectFor(row);
    const dataSubject = subject.endsWith("数据") ? subject : `${subject}数据`;
    if (!action) return `展示${subject}及其关联信息。`;
    const exact = new Map([
      ["树查询", `按关键字查询并定位${subject}节点`],
      ["树查询上一个/下一个", `在${subject}查询结果中切换上一个或下一个匹配节点`],
      ["列表控件：查询", `按条件查询${subject}`], ["列表控件-查询", `按条件查询${subject}`],
      ["列表控件：刷新", `刷新${dataSubject}`], ["列表控件-刷新", `刷新${dataSubject}`],
      ["列表控件：导出", `导出${dataSubject}`], ["列表控件-导出", `导出${dataSubject}`],
      ["列表控件：设置", `设置${subject}列表字段与显示方式`], ["列表控件-设置", `设置${subject}列表字段与显示方式`],
      ["列表控件：保存布局", `保存${subject}列表布局`], ["列表控件-保存布局", `保存${subject}列表布局`],
      ["列表控件：全屏", `全屏查看${subject}列表`], ["列表控件-全屏", `全屏查看${subject}列表`],
      ["新建", `新建${subject}`], ["编辑", `编辑${subject}`], ["删除", `删除${subject}`],
      ["查看", `查看${subject}`], ["刷新", `刷新${dataSubject}`], ["查询", `查询${subject}`],
      ["导入", `导入${dataSubject}`], ["导出", `导出${dataSubject}`],
      ["添加", `添加${subject}`], ["移除", `移除${subject}`], ["复制", `复制${subject}`],
      ["保存", `保存${subject}配置`], ["启用", `启用${subject}`], ["停用", `停用${subject}`],
      ["对象授权", `配置${subject}访问权限`], ["成员查询", `查询可授权的成员`],
      ["成员选择", `为${subject}选择成员`], ["角色选择", `为${subject}选择角色`],
      ["移除成员", `从${subject}中移除成员`], ["移除角色", `从${subject}中移除角色`],
      ["检出", `检出${subject}以进行受控编辑`], ["检入", `检入${subject}并提交修改`],
      ["撤销检出", `撤销${subject}的检出状态`], ["修订", `创建${subject}的新修订版本`],
      ["发起流程", `为${subject}发起审批流程`], ["下载", `下载${subject}`],
      ["下载轻量化文件", `下载${subject}的轻量化文件`], ["归类", `将${subject}归入指定分类`],
      ["影响性分析", `分析${subject}的变更影响范围`], ["完整性检查", `检查${subject}及其关联信息的完整性`],
      ["变更报告成册", `汇总${subject}并生成成册文件`], ["更新变更报告", `更新${subject}内容`],
      ["重新成册", `根据最新内容重新生成${subject}成册文件`], ["下发", `下发${subject}`],
      ["查看配置BOM", `查看当前选配结果对应的配置BOM`], ["创建配置零组件", `根据选配结果创建配置零组件`],
      ["分类数量分布图", `按分类展示实例数量分布`], ["分类数量时间分布图", `按时间展示分类实例数量变化`],
      ["分类贡献分布图", `按用户展示分类数据贡献分布`], ["分类数据利用图", `展示分类数据在BOM中的利用情况`],
      ["用户分类数据利用图", `按用户展示分类数据利用情况`],
      ["列表控件：筛选", `按条件筛选${subject}`], ["列表控件-筛选", `按条件筛选${subject}`],
      ["根据编码方案生成", `根据编码方案生成分类结构`],
      ["提交", subject === "原始需求" ? `提交原始需求给接收人` : `提交${subject}`],
      ["接收", `接收原始需求并更新为已受理状态`], ["拒绝", `拒绝原始需求并记录原因`],
      ["产品需求", `查看原始需求关联的产品需求`], ["原始需求", `查看产品需求关联的原始需求`],
      ["属性", subject.includes("属性") ? `查看或维护${subject}` : `查看或维护${subject}属性`],
      ["附件", subject.includes("附件") ? `查看或维护${subject}` : `查看或维护${subject}附件`],
      ["配置零组件", `查看${subject}`],
      ["批量编辑", `批量编辑${subject}`], ["批量删除", `批量删除${subject}`],
      ["批量上传", `向${subject}批量上传数据或文件`], ["批量下载", `批量下载${subject}`],
      ["另存为", `将${subject}另存为新对象`], ["另存为模板", `将${subject}保存为模板`],
      ["收藏", `收藏${subject}，便于快速访问`], ["任职信息查询", `查询授权成员的任职信息`],
      ["所有权转移", `将${subject}所有权转移给指定成员`],
      ["工艺推荐", `获取${subject}的工艺推荐`], ["零件工艺推理", `对${subject}执行工艺推理`],
      ["智能工艺生成", `基于${subject}生成智能工艺`], ["消耗式构建", `按消耗式方式构建${subject}`],
      ["移动位置", `调整${subject}在结构中的位置`], ["引用", `查看或维护${subject}引用关系`],
      ["粘贴", `粘贴${subject}`], ["粘贴（引用）", `以引用方式粘贴${subject}`],
      ["粘贴（另存为）", `将复制内容另存为新的${subject}`], ["粘贴复制", `粘贴并生成新的${subject}`],
      ["取消", `取消当前操作`], ["保存布局", `保存${subject}页面布局`],
      ["删除预算模板", `删除项目预算模板`],
      ["制造目标工艺流程图", `基于${subject}查看或生成制造目标工艺流程图`],
    ]);
    if (exact.has(action)) return `支持${exact.get(action)}。`;
    const addToMatch = action.match(/^添加-添加到(.+)$/);
    if (addToMatch) return `支持将对象添加到${addToMatch[1]}。`;
    const addMatch = action.match(/^添加-添加(.+)$/);
    if (addMatch) return `支持添加${addMatch[1]}。`;
    if (tabActions.has(action)) {
      if (action === "详情") return `支持查看${subject}详情。`;
      if (subject.includes(action)) return `支持查看或维护${subject}。`;
      return `支持查看或维护${subject}的${action}信息。`;
    }
    if (action.startsWith("新建") || action.startsWith("导入") || action.startsWith("导出") || action.startsWith("下载") || action.startsWith("查看") || action.startsWith("编辑") || action.startsWith("添加") || action.startsWith("移除") || action.startsWith("批量")) return `支持${action}。`;
    return `支持${subject}的${action}操作。`;
  }

  const dataRows = values.slice(1);
  const details = dataRows.map((row) => detailPathFor(row));
  const descriptions = dataRows.map((row) => summarize(row));
  const invalid = [];
  for (let index = 0; index < details.length; index += 1) {
    for (const pathValue of details[index].split("；")) {
      if (!validPaths.has(pathValue)) invalid.push({ excelRow: index + 2, path: pathValue });
    }
  }
  if (invalid.length) throw new Error(`Invalid baseline paths: ${JSON.stringify(invalid.slice(0, 20))}`);

  sheet.getRange("H2:H825").values = descriptions.map((value) => [value]);
  sheet.getRange("K2:K825").values = details.map((value) => [value]);
  sheet.getRange("H1:H825").format.columnWidth = 42;
  sheet.getRange("K1:K825").format.columnWidth = 54;
  sheet.getRange("H2:H825").format.wrapText = true;
  sheet.getRange("K2:K825").format.wrapText = true;
  sheet.getRange("H2:K825").format.autofitRows();

  const combo = new Map();
  for (let index = 0; index < dataRows.length; index += 1) {
    combo.set(details[index], (combo.get(details[index]) ?? 0) + 1);
  }
  const check = await workbook.inspect({
    kind: "table",
    range: "菜单功能!C1:K20",
    include: "values,formulas",
    tableMaxRows: 20,
    tableMaxCols: 9,
    maxChars: 12000,
  });
  console.log(check.ndjson);
  console.log(JSON.stringify({
    rows: dataRows.length,
    blankDescriptions: descriptions.filter((value) => !value).length,
    blankDetails: details.filter((value) => !value).length,
    uniqueBaselineDetails: combo.size,
    multipleBaselineRows: details.filter((value) => value.includes("；")).length,
    topMappings: [...combo.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20),
  }, null, 2));

  const errors = await workbook.inspect({
    kind: "match",
    searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
    options: { useRegex: true, maxResults: 300 },
    summary: "refined workbook formula error scan",
    maxChars: 4000,
  });
  console.log(errors.ndjson);

  const previewDir = path.join(workDir, "refined-previews");
  await fs.mkdir(previewDir, { recursive: true });
  for (const [name, range] of [
    ["菜单功能-开头", "A1:K70"],
    ["菜单功能-容器", "A85:K305"],
    ["菜单功能-变更", "A430:K665"],
    ["菜单功能-末段", "A665:K825"],
    ["3DP功能导航", "A1:D110"],
  ]) {
    const sheetName = name.startsWith("菜单功能") ? "菜单功能" : "3DP功能导航";
    const preview = await workbook.render({ sheetName, range, scale: 1.15, format: "png" });
    await fs.writeFile(path.join(previewDir, `${name}.png`), new Uint8Array(await preview.arrayBuffer()));
  }

  const temporaryOutputPath = "E:/Axhub_Projects/3dplaza/.codex-tmp/menu-function-update-019feb40/refined-output.xlsx";
  const output = await SpreadsheetFile.exportXlsx(workbook);
  await output.save(temporaryOutputPath);
  console.log("OUTPUT", temporaryOutputPath);
  process.exit(0);
}

if (process.argv[2] === "verify-refined") {
  const inputPath = process.argv[3] || "E:/Axhub_Projects/3dplaza/.codex-tmp/menu-function-update-019feb40/refined-output.xlsx";
  const blob = await FileBlob.load(inputPath);
  const workbook = await SpreadsheetFile.importXlsx(blob);
  const sheet = workbook.worksheets.getItem("菜单功能");
  const values = sheet.getRange("A1:K825").values;
  const rows = values.slice(1);
  const catalog = JSON.parse(await fs.readFile(path.join(workDir, "baseline-catalog.json"), "utf8"));
  const validPaths = new Set(catalog.map((item) => [item.level3, item.level4, item.level5].filter(Boolean).join(" > ")));
  const invalid = [];
  const awkward = [];
  const genericDescriptions = new Map();
  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];
    const description = String(row[7] ?? "");
    const detail = String(row[10] ?? "");
    if (!description.startsWith("支持") && !description.startsWith("展示")) awkward.push({ excelRow: index + 2, description });
    if (description.includes("支持支持") || description.includes("操作并反馈") || description.length > 80) awkward.push({ excelRow: index + 2, description });
    if (description.includes("的") && description.endsWith("操作。") || /^支持批量(编辑|删除|上传|下载)。$/.test(description) || description.includes("添加-添加")) {
      const action = String(row[6] ?? "<空>");
      genericDescriptions.set(action, (genericDescriptions.get(action) ?? 0) + 1);
    }
    for (const pathValue of detail.split("；").filter(Boolean)) {
      if (!validPaths.has(pathValue)) invalid.push({ excelRow: index + 2, path: pathValue });
    }
  }
  const detailCounts = new Map();
  for (const row of rows) detailCounts.set(row[10], (detailCounts.get(row[10]) ?? 0) + 1);
  console.log(JSON.stringify({
    rows: rows.length,
    blankH: rows.filter((row) => !row[7]).length,
    blankJ: rows.filter((row) => !row[9]).length,
    blankK: rows.filter((row) => !row[10]).length,
    uniqueBaselineDetails: detailCounts.size,
    invalidBaselinePaths: invalid.length,
    awkwardDescriptions: awkward.length,
    awkwardSamples: awkward.slice(0, 20),
    genericDescriptions: Object.fromEntries([...genericDescriptions.entries()].sort((a, b) => a[0].localeCompare(b[0], "zh-CN"))),
  }, null, 2));
  for (const [range, maxRows] of [["C40:K75", 36], ["C160:K195", 36], ["C430:K470", 41], ["C668:K715", 48], ["C790:K825", 36]]) {
    const inspect = await workbook.inspect({ kind: "table", range: `菜单功能!${range}`, include: "values,formulas", tableMaxRows: maxRows, tableMaxCols: 9, maxChars: 18000 });
    console.log(inspect.ndjson);
  }
  const errors = await workbook.inspect({ kind: "match", searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A", options: { useRegex: true, maxResults: 300 }, summary: "post-export refined formula error scan", maxChars: 4000 });
  console.log(errors.ndjson);
  process.exit(0);
}

await fs.mkdir(path.join(workDir, "previews"), { recursive: true });
const input = await FileBlob.load(inputPath);
const workbook = await SpreadsheetFile.importXlsx(input);

const overview = await workbook.inspect({
  kind: "workbook,sheet,table",
  maxChars: 12000,
  tableMaxRows: 12,
  tableMaxCols: 16,
  tableMaxCellChars: 160,
});
console.log("OVERVIEW");
console.log(overview.ndjson);

const sheets = await workbook.inspect({ kind: "sheet", include: "id,name", maxChars: 4000 });
console.log("SHEETS");
console.log(sheets.ndjson);

const menuSheet = workbook.worksheets.getItem("菜单功能");
const menuValues = menuSheet.getRange("A1:K825").values;
const targetRows = menuValues
  .map((row, index) => ({ excelRow: index + 1, row }))
  .filter(({ excelRow, row }) => excelRow > 1 && row[8] === "张航");
const incomplete = targetRows.filter(({ row }) => !row[7] || !row[9] || !row[10]);
const byNav = new Map();
for (const { row } of targetRows) {
  const key = [row[1], row[2], row[3], row[4]].map((x) => x ?? "").join(" / ");
  const bucket = byNav.get(key) ?? { count: 0, missingH: 0, missingJ: 0, missingK: 0, l1: new Set(), detail: new Set() };
  bucket.count += 1;
  bucket.missingH += row[7] ? 0 : 1;
  bucket.missingJ += row[9] ? 0 : 1;
  bucket.missingK += row[10] ? 0 : 1;
  if (row[9]) bucket.l1.add(row[9]);
  if (row[10]) bucket.detail.add(row[10]);
  byNav.set(key, bucket);
}
console.log("TARGET_SUMMARY");
console.log(JSON.stringify({
  targetCount: targetRows.length,
  incompleteCount: incomplete.length,
  firstTargetRow: targetRows[0]?.excelRow,
  lastTargetRow: targetRows.at(-1)?.excelRow,
  groups: [...byNav.entries()].map(([key, value]) => ({
    key,
    count: value.count,
    missingH: value.missingH,
    missingJ: value.missingJ,
    missingK: value.missingK,
    l1: [...value.l1],
    detail: [...value.detail],
  })),
}, null, 2));
await fs.writeFile(path.join(workDir, "target-rows.json"), JSON.stringify(targetRows, null, 2), "utf8");

const style = await workbook.inspect({
  kind: "computedStyle",
  sheetId: "菜单功能",
  range: "A1:K20",
  maxChars: 6000,
});
console.log("STYLE");
console.log(style.ndjson);

for (const [sheetName, range] of [["菜单功能", "A1:K60"], ["3DP功能导航", "A1:D110"]]) {
  const preview = await workbook.render({ sheetName, range, scale: 1.3, format: "png" });
  await fs.writeFile(path.join(workDir, "previews", `${sheetName}.png`), new Uint8Array(await preview.arrayBuffer()));
}

for (const [label, sourcePath] of [
  ["BASELINE", "E:/需求规划/20260830/云PLM功能基线.xlsx"],
  ["ATOMIC", "E:/需求规划/20260830/云PLM原子功能.xlsx"],
]) {
  const sourceBlob = await FileBlob.load(sourcePath);
  const sourceWorkbook = await SpreadsheetFile.importXlsx(sourceBlob);
  const sourceOverview = await sourceWorkbook.inspect({
    kind: "workbook,sheet,table",
    maxChars: 24000,
    tableMaxRows: 12,
    tableMaxCols: 20,
    tableMaxCellChars: 220,
  });
  console.log(label);
  console.log(sourceOverview.ndjson);
}
