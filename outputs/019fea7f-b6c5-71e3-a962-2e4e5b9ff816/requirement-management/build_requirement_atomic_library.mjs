import fs from "node:fs/promises";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const outputDir = "E:/Axhub_Projects/3dplaza/outputs/019fea7f-b6c5-71e3-a962-2e4e5b9ff816/requirement-management";
const sourcePath = "E:/需求规划/20260830/云PLM原子功能.xlsx";
const baselineInputPath = outputDir + "/baseline-saved-snapshot-latest.xlsx";
const baselineSourcePath = "E:/需求规划/20260830/云PLM功能基线.xlsx";
const navPath = "E:/需求规划/20260830/云PLM3DP菜单导航.xlsx";
const menuInputPath = outputDir + "/menu-saved-snapshot-latest2.xlsx";
const menuSourcePath = "E:/需求规划/20260830/云PLM菜单功能-张航.xlsx";
const outputPath = outputDir + "/云PLM原子功能-需求管理临时成品.xlsx";
const summaryPath = outputDir + "/requirement-build-summary.json";
const buildDateSerial = 46244;

const mainDoc = "【云PLM】需求管理功能需求规格说明书";
const mainVersion = "revision 18495；评审定稿2026-01-21，后续修订至2026-03-30";
const mainUrl = "https://www.feishu.cn/docx/U6DtdEBXcobzPMxB0dVclMgfnif";
const scenarioDoc = "需求管理业务场景";
const scenarioVersion = "revision 1112";
const scenarioUrl = "https://www.feishu.cn/docx/RAF1dnLmLoTXnCx5bivcyl3Unsg";
const functionListAnchor = "doxcnfIPRvsn1CGZrwNmF8NJoWf";
const nfrAnchor = "doxcnnXP2MctH60QN5NyiWK2kwg";

const anchors = {
  productStructure: "HsAvdilnEoPoCfxB3sectm6knLf",
  productViewer: "JrKmdMa2FoNhJ9x6Fr5cFl3ynOh",
  originalReview: null,
  baseline: null,
  scheduling: null,
  issue: null,
  statistics: null,
  myDemand: null,
  taskAssociation: null,
  taskTab: null,
  deliverables: null,
  reverseDemand: null,
};

const pad = (n) => String(n).padStart(6, "0");
const atomicId = (n) => "AF-REQ-" + pad(n);
const detailId = (row) => "DF-BL-" + pad(row);
const navId = (row) => "DF-NAV-" + pad(row);
const sourceLink = (anchor) => mainUrl + (anchor ? "#" + anchor : "");
const compact = (value) => String(value ?? "").replace(/\s+/g, " ").trim();

const baselineWorkbook = await SpreadsheetFile.importXlsx(await FileBlob.load(baselineInputPath));
const baselineSheet = baselineWorkbook.worksheets.getItem("PLM功能基线");
if (!baselineSheet) throw new Error("Missing PLM功能基线 in saved baseline snapshot");
const baselineValues = baselineSheet.getUsedRange().values ?? [];

const baselineByRow = new Map();
for (let row = 2; row <= baselineValues.length; row += 1) baselineByRow.set(row, baselineValues[row - 1]);

const splitSpecs = new Map([
  [1640, [
    { tag: "all", name: "查看全部原始需求", semantic: "在原始需求列表查看权限范围内的全部原始需求。", rule: "列表范围为全部原始需求。" },
    { tag: "created", name: "查看我创建的原始需求", semantic: "在原始需求列表查看由当前用户创建的原始需求。", rule: "以创建人为当前用户过滤。" },
    { tag: "responsible", name: "查看我负责的原始需求", semantic: "在原始需求列表查看由当前用户负责的原始需求。", rule: "以需求负责人为当前用户过滤。" },
  ]],
  [1646, [
    { tag: "import", name: "导入原始需求", semantic: "通过文件批量导入原始需求。", validation: "导入格式、重复项和失败行处理按PRD导入规则执行。" },
    { tag: "export", name: "导出原始需求", semantic: "按当前范围导出原始需求。", output: "生成原始需求导出文件。" },
  ]],
  [1647, [
    { tag: "submit", name: "提交原始需求评审", semantic: "将新建或已拒绝的原始需求提交评审。", pre: "原始需求状态为新建或已拒绝。", rule: "提交后状态变为待评审。", validation: "其他状态不得提交。" },
    { tag: "revoke", name: "撤回原始需求评审", semantic: "撤回待评审的原始需求。", pre: "原始需求状态为待评审。", rule: "撤回后状态恢复为新建。", validation: "非待评审状态不得撤回。" },
    { tag: "review", name: "评审原始需求", semantic: "对待评审原始需求给出接受或拒绝结论。", pre: "原始需求状态为待评审。", rule: "评审结果必填，支持批量评审；评审意见不超过200字。", validation: "非待评审状态不得评审。" },
    { tag: "close", name: "关闭原始需求", semantic: "在具备权限时关闭原始需求。", pre: "当前用户具有关闭权限。", rule: "PRD允许在各状态执行关闭。" },
  ]],
  [1662, [
    { tag: "create", name: "新建产品需求分组", semantic: "新建用于组织产品需求的需求分组。", rule: "分组名称全局唯一；选择启用的产品需求结构，绑定后不可修改。" },
    { tag: "edit", name: "编辑产品需求分组", semantic: "编辑既有产品需求分组的可维护信息。", validation: "已绑定的产品需求结构不可修改。" },
    { tag: "delete", name: "删除产品需求分组", semantic: "删除满足删除条件的产品需求分组。", validation: "分组包含需求数据时不得直接删除。" },
  ]],
  [1666, [
    { tag: "create", name: "新建需求文件夹", semantic: "在产品需求分组或文件夹下新建需求文件夹。", rule: "同一父级下文件夹名称唯一。" },
    { tag: "edit", name: "编辑需求文件夹", semantic: "编辑既有需求文件夹的可维护信息。", validation: "修改后仍需满足同父级名称唯一。" },
    { tag: "delete", name: "删除需求文件夹", semantic: "删除满足删除条件的需求文件夹。", validation: "包含子级或需求数据时按PRD限制处理。" },
  ]],
  [1673, [
    { tag: "import", name: "通过Excel导入产品需求", semantic: "按Excel模板批量导入产品需求。", output: "生成或更新导入范围内的产品需求。" },
    { tag: "export", name: "导出产品需求Excel", semantic: "按当前范围导出产品需求Excel。", output: "生成产品需求Excel文件。" },
  ]],
  [1677, [
    { tag: "checkout", name: "检出产品需求", semantic: "将产品需求检出给当前用户进行受控编辑。", rule: "同一需求同时只允许一个有效检出人。" },
    { tag: "checkin", name: "检入产品需求", semantic: "保存检出期间的修改并检入产品需求。", pre: "当前用户持有该需求的检出。", output: "形成可追溯的新版本并释放检出。" },
    { tag: "cancel", name: "取消检出产品需求", semantic: "放弃检出期间尚未检入的修改并释放检出。", pre: "当前用户持有该需求的检出。" },
  ]],
  [1680, [
    { tag: "newChild", name: "新建下级产品需求", semantic: "在当前产品需求下新建符合结构配置的下级产品需求。", rule: "上下级类型必须符合产品需求结构配置且位于同一路径。", validation: "不得形成循环层级。" },
    { tag: "addChild", name: "添加既有产品需求为下级", semantic: "将既有产品需求添加为当前产品需求的下级。", rule: "上下级类型必须符合结构配置且位于同一路径。", validation: "不得形成循环层级或重复关系。" },
    { tag: "changeParent", name: "修改产品需求上级", semantic: "将产品需求调整到新的上级节点。", rule: "2026-03-26修订记录将该能力标记为延期，需确认本轮范围。", validation: "新上级必须符合结构配置、同路径且不形成循环。", status: "待确认" },
  ]],
]);

function iterationFor(row) {
  if (row >= 1640 && row <= 1661) return row === 1643 ? "迭代4" : "迭代2";
  if ([1664, 1665, 1674, 1675, 1682, 1685, 1702].includes(row)) return "迭代3";
  if ([1672, 1686, 1687, 1688, 1694, 1699, 1735, 1736, 1737, 1741].includes(row)) return "迭代4";
  return "迭代1";
}

function objectFor(level3) {
  if (String(level3).includes("原始需求")) return "原始需求";
  if (String(level3).includes("产品需求")) return "产品需求";
  if (String(level3).includes("描述组件")) return "富文本描述";
  if (String(level3).includes("需求配置")) return "需求配置";
  if (String(level3).includes("关联对象")) return "关联对象";
  return level3 || "需求对象";
}

const atoms = [];
function addAtom(spec) {
  const atom = {
    n: atoms.length + 1,
    domain: spec.domain ?? "PDM",
    level2: spec.level2 ?? "需求管理",
    level3: spec.level3 ?? "需求能力",
    object: spec.object ?? "需求对象",
    family: spec.family ?? spec.level3 ?? "需求能力",
    name: spec.name,
    semantic: spec.semantic,
    pre: spec.pre ?? null,
    rule: spec.rule ?? null,
    validation: spec.validation ?? null,
    output: spec.output ?? null,
    dependency: spec.dependency ?? null,
    priority: spec.priority ?? null,
    sourceType: spec.sourceType ?? "历史PRD原子拆解",
    sourceDoc: spec.sourceDoc ?? mainDoc,
    sourceVersion: spec.sourceVersion ?? mainVersion,
    sourcePosition: spec.sourcePosition,
    sourceLink: spec.sourceLink ?? sourceLink(functionListAnchor),
    status: spec.status ?? "明确对应",
    candidates: spec.candidates ?? [],
    mapNote: spec.mapNote ?? null,
    suggestion: spec.suggestion ?? null,
    sourceBaselineRow: spec.sourceBaselineRow ?? null,
    splitTag: spec.splitTag ?? null,
  };
  atoms.push(atom);
  return atom;
}

for (let row = 1640; row <= 1744; row += 1) {
  const values = baselineByRow.get(row);
  if (!values) throw new Error("Missing baseline source row " + row);
  const level3 = compact(values[2]);
  const level4 = compact(values[3]);
  const description = compact(values[9]).replace(/execl/ig, "Excel");
  const splits = splitSpecs.get(row);
  const sourcePosition = "需求列表及验证方法 > " + level3 + " > " + level4 + " > " + description;
  if (splits) {
    for (const split of splits) {
      addAtom({
        level2: level3,
        level3: level4,
        object: objectFor(level3),
        family: level4,
        name: split.name,
        semantic: split.semantic,
        pre: split.pre,
        rule: split.rule,
        validation: split.validation,
        output: split.output,
        priority: iterationFor(row),
        sourcePosition,
        status: split.status ?? "部分对应",
        candidates: [detailId(row)],
        mapNote: split.status === "待确认"
          ? "PRD修订记录将该行为标记为延期，需先确认是否仍属于当前需求管理范围。"
          : "功能基线第" + row + "行将多个行为合并为一条，本原子仅覆盖其中一个可独立验证的行为。",
        sourceBaselineRow: row,
        splitTag: split.tag,
      });
    }
  } else {
    addAtom({
      level2: level3,
      level3: level4,
      object: objectFor(level3),
      family: level4,
      name: description,
      semantic: description,
      rule: description,
      priority: iterationFor(row),
      sourcePosition,
      status: "明确对应",
      candidates: [detailId(row)],
      mapNote: "PRD功能清单与功能基线第" + row + "行语义一致；来源状态不作为现状实现证据。",
      sourceBaselineRow: row,
    });
  }
}

const detailedExtras = [
  { level2: "需求配置", level3: "产品需求结构", object: "产品需求结构", family: "结构配置", name: "查看产品需求结构配置列表", semantic: "查看已定义的产品需求结构及其启停状态。", candidates: [detailId(1740)], sourcePosition: "功能性需求设计 > 迭代1 > 产品需求结构配置 > 列表", sourceLink: sourceLink(anchors.productStructure) },
  { level2: "需求配置", level3: "产品需求结构", object: "产品需求结构", family: "结构配置", name: "查询产品需求结构配置", semantic: "按名称等条件查询产品需求结构。", candidates: [detailId(1740)], sourcePosition: "功能性需求设计 > 迭代1 > 产品需求结构配置 > 查询", sourceLink: sourceLink(anchors.productStructure) },
  { level2: "需求配置", level3: "产品需求结构", object: "产品需求结构", family: "结构配置", name: "新建产品需求结构配置", semantic: "以产品需求子类型定义允许的上下级类型关系。", rule: "名称不超过200字且全局唯一；下级类型不能为空；结构不得形成循环。", candidates: [detailId(1740)], sourcePosition: "功能性需求设计 > 迭代1 > 产品需求结构配置 > 新建", sourceLink: sourceLink(anchors.productStructure) },
  { level2: "需求配置", level3: "产品需求结构", object: "产品需求结构", family: "结构配置", name: "查看产品需求结构配置详情", semantic: "查看产品需求结构的类型层级和状态。", candidates: [detailId(1740)], sourcePosition: "功能性需求设计 > 迭代1 > 产品需求结构配置 > 查看", sourceLink: sourceLink(anchors.productStructure) },
  { level2: "需求配置", level3: "产品需求结构", object: "产品需求结构", family: "结构配置", name: "编辑产品需求结构配置", semantic: "修改既有产品需求结构的可维护配置。", rule: "配置变更只影响后续新建的上下级关系，不追溯改写既有关系。", candidates: [detailId(1740)], sourcePosition: "功能性需求设计 > 迭代1 > 产品需求结构配置 > 编辑", sourceLink: sourceLink(anchors.productStructure) },
  { level2: "需求配置", level3: "产品需求结构", object: "产品需求结构", family: "结构配置", name: "删除产品需求结构配置", semantic: "删除未被需求分组引用的产品需求结构。", validation: "已被需求分组引用的结构不得删除。", candidates: [detailId(1740)], sourcePosition: "功能性需求设计 > 迭代1 > 产品需求结构配置 > 删除", sourceLink: sourceLink(anchors.productStructure) },
  { level2: "需求配置", level3: "产品需求结构", object: "产品需求结构", family: "状态管理", name: "启用产品需求结构配置", semantic: "启用产品需求结构供新建需求分组选择。", rule: "启用状态影响后续新建需求分组。", candidates: [detailId(1740)], sourcePosition: "功能性需求设计 > 迭代1 > 产品需求结构配置 > 启用", sourceLink: sourceLink(anchors.productStructure) },
  { level2: "需求配置", level3: "产品需求结构", object: "产品需求结构", family: "状态管理", name: "停用产品需求结构配置", semantic: "停止产品需求结构继续被新建需求分组选择。", rule: "停用不追溯修改已经绑定该结构的需求分组。", candidates: [detailId(1740)], sourcePosition: "功能性需求设计 > 迭代1 > 产品需求结构配置 > 停用", sourceLink: sourceLink(anchors.productStructure) },

  { level2: "产品需求", level3: "需求基线", object: "产品需求基线", family: "基线管理", name: "保存产品需求基线", semantic: "把当前产品需求及其结构化内容保存为可追溯基线。", rule: "基线保留需求结构、属性、描述、文档和附件等快照。", candidates: [detailId(1691)], sourcePosition: "功能性需求设计 > 迭代3 > 需求基线 > 保存", sourceLink: sourceLink(anchors.baseline) },
  { level2: "产品需求", level3: "需求基线", object: "产品需求基线", family: "基线管理", name: "查看当前产品需求基线", semantic: "查看产品需求当前生效的基线。", candidates: [detailId(1701)], sourcePosition: "功能性需求设计 > 迭代3 > 需求基线 > 当前基线", sourceLink: sourceLink(anchors.baseline) },
  { level2: "产品需求", level3: "需求基线", object: "产品需求基线", family: "基线管理", name: "查看产品需求全部基线", semantic: "查看产品需求形成的全部历史基线。", candidates: [detailId(1701)], sourcePosition: "功能性需求设计 > 迭代3 > 需求基线 > 全部基线", sourceLink: sourceLink(anchors.baseline) },
  { level2: "产品需求", level3: "需求基线", object: "产品需求基线", family: "基线管理", name: "编辑产品需求基线信息", semantic: "编辑允许维护的产品需求基线信息。", candidates: [detailId(1701)], sourcePosition: "功能性需求设计 > 迭代3 > 需求基线 > 编辑", sourceLink: sourceLink(anchors.baseline) },
  { level2: "产品需求", level3: "需求基线", object: "产品需求基线", family: "基线管理", name: "删除产品需求基线", semantic: "删除满足条件的产品需求基线及其基线副本。", candidates: [detailId(1701)], sourcePosition: "功能性需求设计 > 迭代3 > 需求基线 > 删除", sourceLink: sourceLink(anchors.baseline) },
  { level2: "产品需求", level3: "需求基线", object: "产品需求基线", family: "基线查看", name: "打开产品需求基线结构", semantic: "按基线快照打开产品需求层级结构。", candidates: [detailId(1691)], sourcePosition: "功能性需求设计 > 迭代3 > 需求基线 > 查看基线结构", sourceLink: sourceLink(anchors.baseline) },
  { level2: "产品需求", level3: "需求基线", object: "产品需求基线", family: "流程插件", name: "产品需求发布后自动保存基线", semantic: "产品需求发布流程完成后由插件自动保存需求基线。", candidates: [detailId(1679)], sourcePosition: "功能性需求设计 > 迭代1 > 产品需求发布流程插件 > 基线保存", sourceLink: sourceLink("C5VTd3SzGov6mMx3kG2cXoSonPh") },

  { level2: "产品需求", level3: "需求计划", object: "产品需求", family: "计划排程", name: "排定产品需求计划", semantic: "为产品需求维护计划安排并用于需求排程。", status: "无对应", sourcePosition: "功能性需求设计 > 迭代4 > 需求排程", sourceLink: sourceLink(anchors.scheduling) },
  { level2: "产品需求", level3: "问题转需求", object: "问题", family: "对象转换", name: "将问题转为产品需求", semantic: "从问题对象生成产品需求并保留来源关联。", status: "无对应", sourcePosition: "功能性需求设计 > 迭代4 > 问题转需求", sourceLink: sourceLink(anchors.issue) },
  { level2: "产品需求", level3: "需求统计", object: "产品需求", family: "统计分析", name: "统计产品需求数据", semantic: "按PRD定义的维度统计产品需求数据。", status: "无对应", sourcePosition: "功能性需求设计 > 迭代4 > 需求统计", sourceLink: sourceLink(anchors.statistics) },
  { level2: "需求工作台", level3: "我的需求", object: "需求对象", family: "个人工作区", name: "在独立页面查看我的需求", semantic: "在个人工作区独立页面汇总当前用户相关的原始需求和产品需求。", candidates: [detailId(1660), detailId(1704)], sourcePosition: "功能性需求设计 > 迭代4 > 我的需求", sourceLink: sourceLink(anchors.myDemand) },

  { level2: "原始需求", level3: "消息通知", object: "原始需求", family: "流程通知", name: "提交原始需求时通知评审人", semantic: "原始需求提交评审后向评审人发送待办通知。", status: "无对应", sourcePosition: "功能性需求设计 > 迭代2 > 原始需求评审 > 提交通知", sourceLink: sourceLink(anchors.originalReview) },
  { level2: "原始需求", level3: "消息通知", object: "原始需求", family: "流程通知", name: "撤回原始需求时通知评审人", semantic: "原始需求撤回后向相关评审人发送撤回通知。", status: "无对应", sourcePosition: "功能性需求设计 > 迭代2 > 原始需求评审 > 撤回通知", sourceLink: sourceLink(anchors.originalReview) },
  { level2: "原始需求", level3: "消息通知", object: "原始需求", family: "流程通知", name: "接受原始需求时通知提交人", semantic: "原始需求评审接受后向提交人发送结果通知。", status: "无对应", sourcePosition: "功能性需求设计 > 迭代2 > 原始需求评审 > 接受通知", sourceLink: sourceLink(anchors.originalReview) },
  { level2: "原始需求", level3: "消息通知", object: "原始需求", family: "流程通知", name: "拒绝原始需求时通知提交人", semantic: "原始需求评审拒绝后向提交人发送结果通知。", status: "无对应", sourcePosition: "功能性需求设计 > 迭代2 > 原始需求评审 > 拒绝通知", sourceLink: sourceLink(anchors.originalReview) },

  { level2: "产品需求", level3: "任务关联", object: "产品需求", family: "任务协同", name: "查看产品需求关联任务", semantic: "在产品需求任务页签查看关联任务。", candidates: [detailId(1636)], sourcePosition: "功能性需求设计 > 小迭代 > 产品需求对象查看器任务页签 > 查看", sourceLink: sourceLink(anchors.taskTab) },
  { level2: "产品需求", level3: "任务关联", object: "产品需求", family: "任务协同", name: "新建任务并关联产品需求", semantic: "从产品需求任务页签新建任务并建立关联。", candidates: [detailId(1636)], sourcePosition: "功能性需求设计 > 小迭代 > 产品需求与任务关联 > 新建并关联", sourceLink: sourceLink(anchors.taskAssociation) },
  { level2: "产品需求", level3: "任务关联", object: "产品需求", family: "任务协同", name: "解除产品需求与任务关联", semantic: "解除产品需求与任务之间的关联而不删除任务。", candidates: [detailId(1636)], sourcePosition: "功能性需求设计 > 小迭代 > 产品需求与任务关联 > 解除关联", sourceLink: sourceLink(anchors.taskAssociation) },
  { level2: "产品需求", level3: "任务关联", object: "产品需求", family: "任务协同", name: "筛选产品需求关联任务", semantic: "在产品需求任务页签筛选当前需求的关联任务。", candidates: [detailId(1636)], sourcePosition: "功能性需求设计 > 小迭代 > 产品需求对象查看器任务页签 > 筛选", sourceLink: sourceLink(anchors.taskTab) },
  { level2: "产品需求", level3: "交付物", object: "产品需求", family: "任务协同", name: "查看任务带回的产品需求交付物", semantic: "在产品需求中只读查看由关联任务带回的交付物。", status: "无对应", sourcePosition: "功能性需求设计 > 小迭代 > 产品需求交付物", sourceLink: sourceLink(anchors.deliverables) },
  { level2: "产品需求", level3: "任务关联", object: "任务", family: "反向追溯", name: "在任务查看器反向查看关联需求", semantic: "在任务对象查看器中反向查看与任务关联的需求。", status: "无对应", sourcePosition: "功能性需求设计 > 小迭代 > 任务对象查看器反向需求页签", sourceLink: sourceLink(anchors.reverseDemand) },

  { level2: "产品需求", level3: "产品需求对象查看器", object: "产品需求", family: "权限查看", name: "查看产品需求权限", semantic: "在产品需求对象查看器查看当前需求的权限信息。", candidates: [detailId(1638)], status: "明确对应", sourcePosition: "功能性需求设计 > 迭代1 > 产品需求对象查看器 > 权限", sourceLink: sourceLink(anchors.productViewer) },
  { level2: "产品需求", level3: "产品需求对象查看器", object: "产品需求", family: "日志查看", name: "查看产品需求操作日志", semantic: "在产品需求对象查看器查看当前需求的操作日志。", candidates: [detailId(1639)], status: "明确对应", sourcePosition: "功能性需求设计 > 迭代1 > 产品需求对象查看器 > 日志", sourceLink: sourceLink(anchors.productViewer) },
];

for (const spec of detailedExtras) {
  const status = spec.status ?? "部分对应";
  addAtom({
    ...spec,
    priority: spec.priority ?? (spec.sourcePosition.includes("迭代4") ? "迭代4" : spec.sourcePosition.includes("小迭代") ? "小迭代" : spec.sourcePosition.includes("迭代3") ? "迭代3" : "迭代1"),
    status,
    mapNote: spec.mapNote ?? (status === "无对应"
      ? "在完整需求管理功能基线及当前菜单中未发现能覆盖该独立行为的细分功能。"
      : status === "明确对应"
        ? "PRD行为与现有需求管理功能基线语义一致；现状仍未验证。"
        : "现有功能基线仅覆盖上位能力或相邻页签，未独立表达本PRD行为。"),
  });
}

const baselineIndexRows = [];
for (let row = 1611; row <= 1744; row += 1) {
  const values = baselineByRow.get(row);
  if (!values) throw new Error("Missing baseline row for index " + row);
  baselineIndexRows.push([
    detailId(row), "MOD-REQ", "功能基线", "PDM",
    compact(values[1]), compact(values[2]), compact(values[3]), compact(values[4]), compact(values[9]), compact(values[10]) || null,
    baselineSourcePath, "PLM功能基线", row, null,
    "需求管理完整基线范围；保留来源状态，本轮未作现状验收。",
  ]);
}

const navIndexRows = [
  [navId(9), "MOD-REQ", "菜单导航", "平台", "个人工作区", "我的原始需求", null, null, "当前菜单入口", null, navPath, "3DP功能导航", 9, null, "当前菜单载体；不证明详细功能已实现。"],
  [navId(10), "MOD-REQ", "菜单导航", "平台", "个人工作区", "我的产品需求", null, null, "当前菜单入口", null, navPath, "3DP功能导航", 10, null, "当前菜单载体；不证明详细功能已实现。"],
  [navId(25), "MOD-REQ", "菜单导航", "PDM", "产品数据管理", "原始需求库", null, null, "当前菜单入口", null, navPath, "3DP功能导航", 25, null, "当前菜单载体；不证明详细功能已实现。"],
  [navId(26), "MOD-REQ", "菜单导航", "PDM", "产品数据管理", "产品需求库", null, null, "当前菜单入口", null, navPath, "3DP功能导航", 26, null, "当前菜单载体；不证明详细功能已实现。"],
];
const menuWorkbook = await SpreadsheetFile.importXlsx(await FileBlob.load(menuInputPath));
const menuFunctionSheet = menuWorkbook.worksheets.getItem("菜单功能");
if (!menuFunctionSheet) throw new Error("Missing 菜单功能 in latest saved menu snapshot");
const menuFunctionValues = menuFunctionSheet.getUsedRange().values ?? [];
const menuFunctionRows = [];
for (const row of [...Array(123).keys()].map((offset) => 668 + offset)) {
  const values = menuFunctionValues[row - 1] ?? [];
  const operation = compact(values[6]);
  if (!operation) continue;
  let module2;
  let level3;
  let level4;
  if (row >= 668 && row <= 689) {
    module2 = "个人工作区";
    level3 = "我的原始需求";
    level4 = compact(values[5]) || compact(values[4]) || null;
  } else if (row >= 690 && row <= 772) {
    module2 = "个人工作区";
    level3 = "我的产品需求";
    level4 = compact(values[5]) || compact(values[4]) || null;
  } else if (row <= 780) {
    module2 = "产品数据管理";
    level3 = "原始需求库";
    level4 = compact(values[5]) || null;
  } else {
    module2 = "产品数据管理";
    level3 = "产品需求库";
    level4 = compact(values[5]) || null;
  }
  const description = [module2, level3, level4, operation].filter(Boolean).join(" > ");
  menuFunctionRows.push([
    navId(row), "MOD-REQ", "菜单功能", compact(values[1]) || "PDM", module2, level3, level4, operation,
    description, null, menuSourcePath, "菜单功能", row, null,
    "当前菜单功能载体；不证明对应PRD规则和异常处理已实现。",
  ]);
}
const indexRows = [...baselineIndexRows, ...navIndexRows, ...menuFunctionRows];
const indexNameById = new Map(indexRows.map((row) => [row[0], [row[4], row[5], row[6], row[7]].filter(Boolean).join(" > ")]));

function suggestionFor(atom) {
  if (atom.suggestion) return atom.suggestion;
  if (atom.status === "无对应") return "由张航确认是否新增功能基线；本轮不自动新增。";
  if (atom.status === "待确认") return "先确认该PRD行为是否仍在当前范围，再决定映射或延期。";
  return "由张航确认现有细分功能是否足以承载本原子；不足时再决定是否新增基线。";
}

function atomRow(atom) {
  const needsConfirmation = ["部分对应", "待确认", "无对应"].includes(atom.status) ? "是" : "否";
  return [
    atomicId(atom.n), "MOD-REQ", atom.domain, "需求管理", atom.level2, atom.level3, atom.object, atom.family,
    atom.name, atom.semantic, atom.pre, atom.rule, atom.validation, atom.output, atom.dependency, atom.priority,
    atom.sourceType, atom.sourceDoc, atom.sourceVersion, atom.sourcePosition, atom.sourceLink,
    "MOD-REQ", "需求管理", atom.status, needsConfirmation, needsConfirmation === "是" ? suggestionFor(atom) : "直接建立映射",
    atom.mapNote, null, null, null, null, "未验证", "待评估",
  ];
}

const queueRows = atoms.filter((atom) => ["部分对应", "待确认", "无对应"].includes(atom.status)).map((atom) => {
  const ids = atom.candidates.join("、");
  const names = atom.candidates.map((id) => indexNameById.get(id) ?? id).join("；");
  return [
    atomicId(atom.n), "MOD-REQ", atom.domain, "需求管理", atom.level2, atom.object, atom.name, atom.semantic,
    ids || null, names || null, atom.status, atom.mapNote, suggestionFor(atom), "未处理", null, null, null, atom.sourcePosition,
  ];
});

const mappingRows = [];
const mappingKeys = new Set();
function addMapping(atom, candidate, status, note, sourceLabel) {
  const id = "MAP-" + atomicId(atom.n) + "-" + candidate;
  if (mappingKeys.has(id)) return;
  mappingKeys.add(id);
  const baselineRow = candidate.startsWith("DF-BL-") ? baselineByRow.get(Number(candidate.slice(-6))) : null;
  const sourceState = baselineRow ? compact(baselineRow[10]) : null;
  mappingRows.push([
    id, atomicId(atom.n), candidate, "MOD-REQ", "MOD-REQ", status,
    status === "明确对应" ? "高" : status === "待确认" ? "低" : "中",
    note,
    sourceState ? "来源基线标记" + sourceState + "；本轮未验证" : "未验证",
    sourceLabel, buildDateSerial,
  ]);
}

for (const atom of atoms) {
  for (const candidate of atom.candidates) addMapping(atom, candidate, atom.status, atom.mapNote, "PRD-功能基线初始映射");
}

const atomBySource = (row, tag = null) => atoms.find((atom) => atom.sourceBaselineRow === row && (tag === null || atom.splitTag === tag));
const currentMappings = [
  [atomBySource(1640, "all"), detailId(1620), "部分对应", "原始需求库可作为全部原始需求的当前载体，但未验证筛选与权限规则。"],
  [atomBySource(1640, "created"), detailId(1611), "明确对应", "当前基线明确提供我创建的原始需求列表。"],
  [atomBySource(1640, "responsible"), detailId(1616), "明确对应", "当前基线明确提供我接收/负责的原始需求列表。"],
  [atomBySource(1642), detailId(1612), "明确对应", "当前基线明确提供新建原始需求。"],
  [atomBySource(1644), detailId(1613), "明确对应", "当前基线明确提供编辑原始需求。"],
  [atomBySource(1645), detailId(1615), "部分对应", "当前基线只允许新建状态删除；主PRD扩展到新建或已拒绝，需确认口径。"],
  [atomBySource(1647, "submit"), detailId(1614), "部分对应", "当前基线提交规则与主PRD状态名称及拒绝后重提口径存在差异。"],
  [atomBySource(1647, "review"), detailId(1617), "部分对应", "当前基线受理操作可覆盖评审接受分支。"],
  [atomBySource(1647, "review"), detailId(1618), "部分对应", "当前基线拒绝操作可覆盖评审拒绝分支。"],
  [atomBySource(1652), detailId(1621), "明确对应", "当前基线明确提供原始需求详情。"],
  [atomBySource(1655), detailId(1622), "明确对应", "当前基线明确提供原始需求关联需求页签。"],
  [atomBySource(1656), detailId(1623), "部分对应", "当前基线只明确项目关联，主PRD为通用关联对象。"],
  [atomBySource(1654), detailId(1624), "明确对应", "当前基线明确提供原始需求附件。"],
  [atomBySource(1671), detailId(1626), "明确对应", "当前基线明确提供新建产品需求。"],
  [atomBySource(1676), detailId(1627), "明确对应", "当前基线明确提供编辑产品需求。"],
  [atomBySource(1689), detailId(1628), "部分对应", "当前基线存在删除操作，主PRD另有删除需求及关系的规则。"],
  [atomBySource(1679), detailId(1629), "明确对应", "当前基线明确提供发起产品需求流程。"],
  [atomBySource(1690), detailId(1632), "明确对应", "当前基线明确提供产品需求详情。"],
  [atomBySource(1697), detailId(1633), "明确对应", "当前基线明确提供产品需求关联需求。"],
  [atomBySource(1695), detailId(1634), "明确对应", "当前基线明确提供产品需求文档。"],
  [atomBySource(1696), detailId(1635), "明确对应", "当前基线明确提供产品需求附件。"],
  [atomBySource(1703), detailId(1637), "明确对应", "当前基线明确提供产品需求流程页签。"],
].filter((row) => row[0]);
for (const [atom, candidate, status, note] of currentMappings) addMapping(atom, candidate, status, note, "当前/目标基线交叉映射");

const permissionAtom = atoms.find((atom) => atom.name === "查看产品需求权限");
const logAtom = atoms.find((atom) => atom.name === "查看产品需求操作日志");
const taskAtoms = atoms.filter((atom) => atom.candidates.includes(detailId(1636)));
if (!permissionAtom || !logAtom) throw new Error("Missing product viewer supplemental atoms");

const navMappings = [
  [atomBySource(1640, "created"), navId(9), "跨模块对应", "个人工作区中的“我的原始需求”是当前菜单载体；不证明详细列表规则已实现。"],
  [atomBySource(1640, "responsible"), navId(9), "跨模块对应", "个人工作区中的“我的原始需求”是当前菜单载体；不证明负责范围规则已实现。"],
  [atomBySource(1640, "all"), navId(25), "跨模块对应", "产品数据管理中的“原始需求库”是当前菜单载体；不证明全部范围与权限规则已实现。"],
  [atomBySource(1668), navId(26), "跨模块对应", "产品数据管理中的“产品需求库”是产品需求结构的当前菜单载体。"],
  [atoms.find((atom) => atom.name === "在独立页面查看我的需求"), navId(9), "部分对应", "我的原始需求入口只覆盖我的需求页面的一部分。"],
  [atoms.find((atom) => atom.name === "在独立页面查看我的需求"), navId(10), "部分对应", "我的产品需求入口只覆盖我的需求页面的一部分。"],
].filter((row) => row[0]);
for (const [atom, candidate, status, note] of navMappings) addMapping(atom, candidate, status, note, "PRD-当前菜单载体映射");

const menuFunctionMappings = [
  [atomBySource(1661), 668, "部分对应", "当前菜单存在我的原始需求查询控件，但未证明查询添加弹窗及完整规则。"],
  [atomBySource(1642), 673, "明确对应", "当前菜单明确存在新建原始需求操作；详细规则仍未验证。"],
  [atomBySource(1644), 674, "明确对应", "当前菜单明确存在编辑原始需求操作；详细规则仍未验证。"],
  [atomBySource(1645), 675, "明确对应", "当前菜单明确存在删除原始需求操作；状态限制仍未验证。"],
  [atomBySource(1647, "submit"), 676, "明确对应", "当前菜单明确存在提交原始需求操作；状态流转仍未验证。"],
  [atomBySource(1647, "review"), 677, "部分对应", "当前菜单“接收”可作为评审接受分支载体，术语和状态口径需确认。"],
  [atomBySource(1647, "review"), 678, "部分对应", "当前菜单“拒绝”可作为评审拒绝分支载体，术语和状态口径需确认。"],
  [atomBySource(1652), 679, "明确对应", "当前菜单明确存在原始需求属性页签。"],
  [atomBySource(1655), 680, "明确对应", "当前菜单明确存在原始需求对象查看器的产品需求页签。"],
  [atomBySource(1654), 681, "明确对应", "当前菜单明确存在原始需求附件页签。"],
  [atomBySource(1705), 690, "部分对应", "当前菜单存在我的产品需求查询控件，但未证明查询添加弹窗及完整规则。"],
  [atomBySource(1671), 695, "明确对应", "当前菜单明确存在新建产品需求操作；详细规则仍未验证。"],
  [atomBySource(1676), 696, "明确对应", "当前菜单明确存在编辑产品需求操作；详细规则仍未验证。"],
  [atomBySource(1689), 697, "明确对应", "当前菜单明确存在删除产品需求操作；删除关系规则仍未验证。"],
  [atomBySource(1679), 698, "明确对应", "当前菜单明确存在发起产品需求流程操作。"],
  [atomBySource(1676), 700, "明确对应", "产品需求对象查看器明确存在编辑操作。"],
  [atomBySource(1679), 701, "明确对应", "产品需求对象查看器明确存在发起流程操作。"],
  [atomBySource(1690), 702, "明确对应", "产品需求对象查看器明确存在属性页签。"],
  [atomBySource(1697), 703, "明确对应", "产品需求对象查看器明确存在原始需求页签。"],
  [atomBySource(1695), 704, "部分对应", "当前菜单“需求规格书”是文档类载体，是否等同PRD文档页签需确认。"],
  [atomBySource(1698), 705, "明确对应", "产品需求对象查看器明确存在相关项目页签。"],
  [atomBySource(1698), 706, "部分对应", "当前菜单“产品任务书”属于关联对象载体，需确认对象口径。"],
  [taskAtoms.find((atom) => atom.name === "查看产品需求关联任务"), 707, "明确对应", "产品需求对象查看器明确存在任务页签。"],
  [atoms.find((atom) => atom.name === "查看任务带回的产品需求交付物"), 708, "明确对应", "产品需求对象查看器明确存在交付物页签；只证明菜单载体。"],
  [atomBySource(1696), 709, "明确对应", "产品需求对象查看器明确存在附件页签。"],
  [atomBySource(1703), 710, "明确对应", "产品需求对象查看器明确存在流程页签。"],
  [permissionAtom, 711, "明确对应", "产品需求对象查看器明确存在权限页签。"],
  [logAtom, 712, "明确对应", "产品需求对象查看器明确存在日志页签。"],
  [atomBySource(1697), 717, "部分对应", "产品需求原始需求页签存在添加操作，关联约束仍未验证。"],
  [atomBySource(1697), 718, "部分对应", "产品需求原始需求页签存在移除操作，解除关联规则仍未验证。"],
  [atomBySource(1695), 723, "部分对应", "需求规格书页签存在新建操作，是否完全属于PRD文档能力需确认。"],
  [atomBySource(1695), 724, "部分对应", "需求规格书页签存在添加操作，是否完全属于PRD文档能力需确认。"],
  [atomBySource(1695), 725, "部分对应", "需求规格书页签存在编辑操作，是否完全属于PRD文档能力需确认。"],
  [atomBySource(1695), 726, "部分对应", "需求规格书页签存在移除操作，是否完全属于PRD文档能力需确认。"],
  [atomBySource(1698), 731, "部分对应", "相关项目页签存在新建操作，PRD未独立拆出该项目行为。"],
  [atomBySource(1698), 732, "部分对应", "相关项目页签存在添加操作，PRD未独立拆出该项目行为。"],
  [atomBySource(1698), 733, "部分对应", "相关项目页签存在移除操作，PRD未独立拆出该项目行为。"],
  [atomBySource(1698), 738, "部分对应", "产品任务书页签存在新建操作，PRD未独立拆出该对象行为。"],
  [atomBySource(1698), 739, "部分对应", "产品任务书页签存在添加操作，PRD未独立拆出该对象行为。"],
  [atomBySource(1698), 740, "部分对应", "产品任务书页签存在编辑操作，PRD未独立拆出该对象行为。"],
  [atomBySource(1698), 741, "部分对应", "产品任务书页签存在移除操作，PRD未独立拆出该对象行为。"],
  [taskAtoms.find((atom) => atom.name === "新建任务并关联产品需求"), 747, "明确对应", "产品需求任务页签明确存在新建任务操作。"],
  [taskAtoms.find((atom) => atom.name === "解除产品需求与任务关联"), 752, "明确对应", "产品需求任务页签明确存在移除关联操作。"],
  [atomBySource(1661), 773, "部分对应", "原始需求库存在查询控件，但未证明查询添加弹窗及完整规则。"],
  [atomBySource(1641), 774, "明确对应", "原始需求库明确存在筛选控件；具体状态筛选规则仍未验证。"],
  [atomBySource(1642), 779, "明确对应", "原始需求库明确存在新建操作。"],
  [atomBySource(1646, "export"), 780, "明确对应", "原始需求库明确存在导出操作。"],
  [atomBySource(1705), 781, "部分对应", "产品需求库存在查询控件，但未证明查询添加弹窗及完整规则。"],
  [atomBySource(1668), 782, "部分对应", "产品需求库存在筛选控件，但PRD快速筛选组合规则仍未验证。"],
  [atomBySource(1671), 787, "明确对应", "产品需求库明确存在新建操作。"],
  [atomBySource(1676), 788, "明确对应", "产品需求库明确存在编辑操作。"],
  [atomBySource(1689), 789, "明确对应", "产品需求库明确存在删除操作；删除关系规则仍未验证。"],
  [atomBySource(1679), 790, "明确对应", "产品需求库明确存在发起流程操作。"],
].filter((row) => row[0]);
for (const [atom, row, status, note] of menuFunctionMappings) addMapping(atom, navId(row), status, note, "PRD-当前菜单功能映射");

const nfrRows = [
  ["NFR-REQ-000001", "系统集成", "SysML工具异步接口", "需求管理通过异步REST接口与SysML工具交换需求数据。", "异步；REST；JSON", "使用契约测试验证请求、回调、异常和幂等处理", "外部工具字段和状态口径需联调确认"],
  ["NFR-REQ-000002", "系统集成", "仿真系统异步接口", "需求管理通过异步REST接口与仿真系统交换需求数据。", "异步；REST；JSON", "使用契约测试验证请求、回调、异常和幂等处理", "仿真对象与需求对象映射需联调确认"],
  ["NFR-REQ-000003", "性能", "需求列表查询性能", "需求列表在规定数据量和访问压力下返回查询结果。", "<1000条时≤1秒；10万条、50用户/分钟时≤3秒", "构造两档数据量并进行并发性能测试", "筛选复杂度和权限裁剪可能影响阈值"],
  ["NFR-REQ-000004", "性能", "结构化需求导入性能", "在规定文件规模内完成结构化需求导入，超限时转异步。", "5000条、5层级、文件≤10MB时≤5秒；超限异步", "使用边界文件测试同步响应和异步任务", "错误行回滚策略需与导入功能口径一致"],
  ["NFR-REQ-000005", "性能", "需求追溯矩阵性能", "在规定需求及关联对象规模内加载追溯矩阵。", "200条需求、500个关联对象时≤3秒", "构造完整关联矩阵并测量端到端响应", "关联对象类型和权限裁剪会影响结果规模"],
  ["NFR-REQ-000006", "性能", "需求导出响应性能", "大批量需求导出在规定并发下及时返回下载或异步任务。", "10万条、10用户并发时下载响应≤5秒；超限异步", "并发触发导出并验证文件完整性与异步回执", "文件生成耗时与下载响应需分别统计"],
  ["NFR-REQ-000007", "性能", "富文本需求并发提交性能", "富文本需求在规定内容和附件规模、并发下完成提交且数据一致。", "50并发；富文本≤5000字；附件≤5MB；提交≤1.5秒；无丢失或重复", "执行并发提交并核对版本、正文和附件一致性", "并发版本冲突和重复提交需重点验证"],
  ["NFR-REQ-000008", "性能", "需求版本对比性能", "在规定版本数和内容规模内完成需求版本对比。", "20个版本；每版≤3000字；对比≤2秒", "构造20版需求并测量差异计算及展示耗时", "富文本结构差异算法会影响性能"],
].map(([id, area, name, semantic, metric, acceptance, risk]) => [
  id, "MOD-REQ", "PDM", "需求管理", area, name, semantic, metric, acceptance, risk,
  "待评估", "未验证", mainDoc, mainVersion, "非功能性需求 > " + area + " > " + name,
  sourceLink(nfrAnchor), "主PRD中的通用平台约束不重复造数，仅新增需求管理专属接口与量化性能要求。",
  area === "系统集成" ? "需求管理/集成平台联合" : "需求管理", "否", "作为非功能要求单独统计",
]);

const workbook = await SpreadsheetFile.importXlsx(await FileBlob.load(sourcePath));
const getSheet = (name) => {
  const sheet = workbook.worksheets.getItem(name);
  if (!sheet) throw new Error("Missing sheet: " + name);
  return sheet;
};
const moduleSheet = getSheet("模块清单");
const atomicSheet = getSheet("原子功能");
const queueSheet = getSheet("映射待确认");
const indexSheet = getSheet("细分功能索引");
const mappingSheet = getSheet("原子细分映射");
const nfrSheet = getSheet("非功能要求");
const readmeSheet = getSheet("README");

function assertNoExistingIds(sheet, colIndex, ids, label) {
  const values = sheet.getUsedRange().values ?? [];
  const existing = new Set(values.slice(1).map((row) => row?.[colIndex]).filter(Boolean));
  const duplicatesInNew = ids.filter((id, index) => ids.indexOf(id) !== index);
  const collisions = ids.filter((id) => existing.has(id));
  if (duplicatesInNew.length) throw new Error(label + " duplicate new IDs: " + [...new Set(duplicatesInNew)].join(", "));
  if (collisions.length) throw new Error(label + " ID collision: " + collisions.join(", "));
}

assertNoExistingIds(moduleSheet, 0, ["MOD-REQ"], "module");
assertNoExistingIds(atomicSheet, 0, atoms.map((atom) => atomicId(atom.n)), "atomic");
assertNoExistingIds(queueSheet, 0, queueRows.map((row) => row[0]), "queue");
assertNoExistingIds(indexSheet, 0, indexRows.map((row) => row[0]), "index");
assertNoExistingIds(mappingSheet, 0, mappingRows.map((row) => row[0]), "mapping");
assertNoExistingIds(nfrSheet, 0, nfrRows.map((row) => row[0]), "nfr");

moduleSheet.tables.items[0].appendRows([[
  "MOD-REQ", "PDM", "需求管理", "主模块", "已整理首轮", null, null, null,
  mainDoc + "；" + scenarioDoc + "（补充）",
  mainVersion + "；" + scenarioVersion,
  "需求管理；结构化需求",
  buildDateSerial,
  "主依据：" + mainDoc + "；" + scenarioDoc + "仅补充两级需求模型、角色与业务边界。已核对当前菜单功能第668-790行；初始映射不自动新增功能基线。",
]]);
atomicSheet.tables.items[0].appendRows(atoms.map(atomRow));
queueSheet.tables.items[0].appendRows(queueRows);
indexSheet.tables.items[0].appendRows(indexRows);
mappingSheet.tables.items[0].appendRows(mappingRows);
nfrSheet.tables.items[0].appendRows(nfrRows);

const atomicLastRow = atomicSheet.getUsedRange().values.length;
const queueLastRow = queueSheet.getUsedRange().values.length;
const indexLastRow = indexSheet.getUsedRange().values.length;
const mappingLastRow = mappingSheet.getUsedRange().values.length;
const nfrLastRow = nfrSheet.getUsedRange().values.length;
const moduleLastRow = moduleSheet.getUsedRange().values.length;

const atomicFormulaRows = [];
for (let row = 2; row <= atomicLastRow; row += 1) {
  atomicFormulaRows.push([
    "=IF(Y" + row + "=\"否\",\"无需确认\",IFERROR(VLOOKUP(A" + row + ",'映射待确认'!$A$2:$R$" + queueLastRow + ",14,FALSE),\"未处理\"))",
    "=IF(Y" + row + "=\"否\",\"\",IFERROR(VLOOKUP(A" + row + ",'映射待确认'!$A$2:$R$" + queueLastRow + ",15,FALSE),\"\"))",
    "=IF(Y" + row + "=\"否\",\"\",IFERROR(VLOOKUP(A" + row + ",'映射待确认'!$A$2:$R$" + queueLastRow + ",16,FALSE),\"\"))",
    "=IF(Y" + row + "=\"否\",\"\",IFERROR(VLOOKUP(A" + row + ",'映射待确认'!$A$2:$R$" + queueLastRow + ",17,FALSE),\"\"))",
  ]);
}
atomicSheet.getRange("AB2:AE" + atomicLastRow).formulas = atomicFormulaRows;

const indexFormulaRows = [];
for (let row = 2; row <= indexLastRow; row += 1) indexFormulaRows.push(["=COUNTIF('原子细分映射'!$C$2:$C$" + mappingLastRow + ",A" + row + ")"]);
indexSheet.getRange("N2:N" + indexLastRow).formulas = indexFormulaRows;

for (let row = 2; row <= moduleLastRow; row += 1) {
  moduleSheet.getRange("F" + row).formulas = [["=COUNTIF('原子功能'!$B$2:$B$" + atomicLastRow + ",A" + row + ")"]];
  moduleSheet.getRange("G" + row).formulas = [["=COUNTIF('非功能要求'!$B$2:$B$" + nfrLastRow + ",A" + row + ")"]];
  moduleSheet.getRange("H" + row).formulas = [["=COUNTIFS('映射待确认'!$B$2:$B$" + queueLastRow + ",A" + row + ",'映射待确认'!$N$2:$N$" + queueLastRow + ",\"未处理\")"]];
}

const oldQueueValues = queueSheet.getRange("A2:R" + (queueLastRow - queueRows.length)).values ?? [];
const priorUnresolved = oldQueueValues.filter((row) => row[13] === "未处理").length;
readmeSheet.getRange("G6:G10").values = [
  [atomicLastRow - 1],
  [(priorUnresolved + queueRows.length) + "未处理 / " + (queueLastRow - 1) + "总记录"],
  [indexLastRow - 1],
  [mappingLastRow - 1],
  [nfrLastRow - 1],
];

const atomicStart = atomicLastRow - atoms.length + 1;
const queueStart = queueLastRow - queueRows.length + 1;
const indexStart = indexLastRow - indexRows.length + 1;
const mappingStart = mappingLastRow - mappingRows.length + 1;
const nfrStart = nfrLastRow - nfrRows.length + 1;

atomicSheet.getRange("AF" + atomicStart + ":AG" + atomicLastRow).format.fill = "#FFF2CC";
queueSheet.getRange("N" + queueStart + ":Q" + queueLastRow).format.fill = "#FFF2CC";
for (const [sheet, range] of [
  [atomicSheet, "A" + atomicStart + ":AG" + atomicLastRow],
  [queueSheet, "A" + queueStart + ":R" + queueLastRow],
  [indexSheet, "A" + indexStart + ":O" + indexLastRow],
  [mappingSheet, "A" + mappingStart + ":K" + mappingLastRow],
  [nfrSheet, "A" + nfrStart + ":T" + nfrLastRow],
]) sheet.getRange(range).format.wrapText = true;

mappingSheet.getRange("K" + mappingStart + ":K" + mappingLastRow).setNumberFormat("yyyy-mm-dd");
moduleSheet.getRange("L" + moduleLastRow).setNumberFormat("yyyy-mm-dd");
moduleSheet.getRange("A" + moduleLastRow + ":M" + moduleLastRow).format.wrapText = true;
moduleSheet.getRange("A" + moduleLastRow + ":M" + moduleLastRow).format.rowHeight = 54;

await fs.mkdir(outputDir, { recursive: true });
const exported = await SpreadsheetFile.exportXlsx(workbook);
await exported.save(outputPath);

const statusCounts = Object.fromEntries(["明确对应", "跨模块对应", "部分对应", "待确认", "无对应"].map((status) => [status, atoms.filter((atom) => atom.status === status).length]));
const summary = {
  outputPath,
  sourceScope: {
    main: { name: mainDoc, version: mainVersion, url: mainUrl },
    supplementary: { name: scenarioDoc, version: scenarioVersion, url: scenarioUrl },
    baselineRows: "1611-1744",
    menuRows: "导航9、10、25、26；菜单功能668-790",
  },
  newRecords: {
    atoms: atoms.length,
    statusCounts,
    queue: queueRows.length,
    index: indexRows.length,
    mappings: mappingRows.length,
    nfr: nfrRows.length,
    baselineRowsAdded: 0,
  },
  totals: {
    atoms: atomicLastRow - 1,
    queue: queueLastRow - 1,
    unresolved: priorUnresolved + queueRows.length,
    index: indexLastRow - 1,
    mappings: mappingLastRow - 1,
    nfr: nfrLastRow - 1,
  },
  ranges: { atomicStart, atomicLastRow, queueStart, queueLastRow, indexStart, indexLastRow, mappingStart, mappingLastRow, nfrStart, nfrLastRow, moduleLastRow },
};
await fs.writeFile(summaryPath, JSON.stringify(summary, null, 2), "utf8");
console.log(JSON.stringify(summary, null, 2));
