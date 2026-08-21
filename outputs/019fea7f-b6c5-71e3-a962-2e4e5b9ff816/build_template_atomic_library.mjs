import fs from "node:fs/promises";
import path from "node:path";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const sourcePath = "E:/需求规划/20260830/云PLM原子功能.xlsx";
const baselinePath = "E:/需求规划/20260830/云PLM功能基线.xlsx";
const navPath = "E:/需求规划/20260830/云PLM3DP菜单导航.xlsx";
const menuPath = "E:/需求规划/20260830/云PLM菜单功能-张航.xlsx";
const outputDir = "E:/Axhub_Projects/3dplaza/outputs/019fea7f-b6c5-71e3-a962-2e4e5b9ff816";
const outputPath = `${outputDir}/云PLM原子功能-模板管理临时成品.xlsx`;

const deliveryDoc = "【PLM自研项目一期】产品需求规格说明书_交付物管理（TCL审核版本）V1.3";
const deliveryVersion = "V1.3 / revision 37（相关用例版本0.2）";
const deliveryFile = "E:/Axhub_Projects/3dplaza/src/resources/云PLM历史文档/10产品需求/PM需求规格/交付物管理/【PLM自研项目一期】产品需求规格说明书_交付物管理（TCL审核版本）V1.3.docx";
const docPrd = "【PLM自研项目一期】产品需求规格说明书_图文档管理V1.4";
const docVersion = "V1.4 / revision 28";
const docUrl = "https://www.feishu.cn/docx/doxcnGoLrJwZZucMETQ88FzHWab";
const buildDateSerial = 46244;

const pad = (n) => String(n).padStart(6, "0");
const atomicId = (n) => `AF-TPL-${pad(n)}`;
const projectPos = (detail) => `功能性需求 > 功能详述 > 相关后台管理 > 项目文件夹模板配置（结合模板管理） > ${detail}`;
const createPos = (detail) => `功能性需求 > 功能详述 > 项目对象查看器-文件夹 > 项目文件夹结构树操作-根据模板新建 > ${detail}`;
const docTypePos = (detail) => `功能性需求 > 功能详述 > 相关后台管理 > 图文档类型模型 > ${detail}`;
const docCreatePos = (detail) => `功能性需求 > 功能详述 > 图文档管理-通用操作 > 新建图文档 > ${detail}`;

const targetNames = {
  "DF-NAV-000066": "通用配置 > 模板管理",
  "DF-BL-001390": "我的项目 > 项目对象查看器 > 文件夹 > 项目文件夹模板",
  "DF-BL-001419": "项目模板 > 项目文件 > 项目文件夹模板 > 项目文件夹模板",
  "DF-BL-001420": "项目模板 > 项目模板分类 > 项目模板分类 > 项目模板分类",
  "DF-BL-001746": "图文档模板 > 图文档模板 > 图文档模板 > 图文档模板",
  "DF-BL-001749": "图文档管理 > 图文档上传 > 图文档上传 > 根据模板创建图文档",
};

const atoms = [
  {
    n: 1, domain: "PM", l2: "项目文件夹模板", l3: "模板维护", object: "项目文件夹模板", family: "列表展示",
    name: "查看项目文件夹模板列表", semantic: "在模板管理中查看项目文件夹模板列表。",
    pre: "进入模板管理的项目文件夹模板配置", rule: "列表承载项目文件夹模板及其管理操作", output: "展示可管理的项目文件夹模板",
    sourcePos: projectPos("表7 项目文件夹模板配置-列表"), candidate: "DF-NAV-000066", status: "部分对应",
    mapNote: "当前菜单只证明存在模板管理入口，未展开项目文件夹模板列表。",
  },
  {
    n: 2, domain: "PM", l2: "项目文件夹模板", l3: "模板维护", object: "项目文件夹模板", family: "导入导出",
    name: "导入项目文件夹模板", semantic: "从外部导入项目文件夹模板。",
    pre: "进入项目文件夹模板列表", rule: "导入对象为项目文件夹模板", validation: "PRD未说明文件格式、重复项和失败处理", output: "生成可管理的项目文件夹模板",
    sourcePos: projectPos("表7 操作-导入"), candidate: "DF-NAV-000066", status: "部分对应",
    mapNote: "当前菜单只覆盖模板管理入口，未覆盖导入行为。",
  },
  {
    n: 3, domain: "PM", l2: "项目文件夹模板", l3: "模板维护", object: "项目文件夹模板", family: "导入导出",
    name: "导出项目文件夹模板", semantic: "将项目文件夹模板导出到外部。",
    pre: "存在可导出的项目文件夹模板", rule: "导出对象为项目文件夹模板", validation: "PRD未说明导出范围、格式和失败处理", output: "输出项目文件夹模板文件",
    sourcePos: projectPos("表7 操作-导出"), candidate: "DF-NAV-000066", status: "部分对应",
    mapNote: "当前菜单只覆盖模板管理入口，未覆盖导出行为。",
  },
  {
    n: 4, domain: "PM", l2: "项目文件夹模板", l3: "模板维护", object: "项目文件夹模板", family: "重命名",
    name: "重命名项目文件夹模板", semantic: "修改既有项目文件夹模板的名称。",
    pre: "已选择一个项目文件夹模板", rule: "重命名作用于所选模板", validation: "PRD未说明重名校验和命名规则", output: "模板以新名称展示",
    sourcePos: projectPos("表7 操作-重命名"), candidate: "DF-NAV-000066", status: "部分对应",
    mapNote: "当前菜单只覆盖模板管理入口，未覆盖项目文件夹模板重命名。",
  },
  {
    n: 5, domain: "PM", l2: "项目文件夹模板", l3: "模板维护", object: "项目文件夹模板", family: "状态管理",
    name: "启用项目文件夹模板", semantic: "将项目文件夹模板切换为启用状态。",
    pre: "模板当前可被启用", rule: "启用后模板可用于项目文件夹结构创建", validation: "PRD未说明权限、状态流转和在用模板影响", output: "模板状态为启用",
    sourcePos: projectPos("表7 操作-启用"), candidate: "DF-NAV-000066", status: "部分对应",
    mapNote: "当前菜单只覆盖模板管理入口，未覆盖项目文件夹模板启用。",
  },
  {
    n: 6, domain: "PM", l2: "项目文件夹模板", l3: "模板维护", object: "项目文件夹模板", family: "状态管理",
    name: "停用项目文件夹模板", semantic: "将项目文件夹模板切换为停用状态。",
    pre: "模板当前可被停用", rule: "停用后不得继续作为可选项目文件夹模板", validation: "PRD未说明在用模板和既有实例的处理", output: "模板状态为停用",
    sourcePos: projectPos("表7 操作-停用"), candidate: "DF-NAV-000066", status: "部分对应",
    mapNote: "当前菜单只覆盖模板管理入口，未覆盖项目文件夹模板停用。",
  },
  {
    n: 7, domain: "PM", l2: "项目文件夹模板", l3: "模板维护", object: "项目文件夹模板", family: "另存模板",
    name: "将项目文件夹结构另存为模板", semantic: "把既有项目文件夹结构保存为新的项目文件夹模板。",
    pre: "存在可作为来源的项目文件夹结构", rule: "保存结果为独立项目文件夹模板", validation: "PRD未说明来源范围、名称校验和覆盖策略", output: "新增项目文件夹模板",
    sourcePos: projectPos("表7 操作-另存为"), candidate: "DF-NAV-000066", status: "部分对应",
    mapNote: "当前菜单只覆盖模板管理入口，未覆盖项目文件夹结构另存模板。",
  },
  {
    n: 8, domain: "PM", l2: "项目文件夹模板", l3: "模板结构", object: "项目文件夹模板", family: "默认结构",
    name: "创建项目文件夹模板默认节点", semantic: "新建项目文件夹模板时，依据业务模型预置输入、交付物、参考资料三类默认文件夹节点。",
    pre: "业务模型已定义对应默认节点", rule: "默认节点包括输入、交付物、参考资料", validation: "缺少业务模型或默认节点时的处理未说明", output: "模板包含三类默认节点",
    sourcePos: projectPos("表7 创建默认结构"), candidate: "DF-BL-001419", status: "部分对应",
    mapNote: "基线覆盖自定义多层级项目文件夹模板，但未明确三类默认节点。",
  },
  {
    n: 9, domain: "PM", l2: "项目文件夹模板", l3: "模板结构", object: "默认文件夹节点", family: "结构约束",
    name: "禁止修改项目文件夹模板默认节点", semantic: "项目文件夹模板中的输入、交付物、参考资料三类默认节点不可修改。",
    pre: "模板包含系统默认节点", rule: "默认节点不可修改", validation: "允许修改的属性范围和错误提示未说明", output: "默认节点结构保持不变", dependency: atomicId(8),
    sourcePos: projectPos("表7 默认节点限制"), candidate: "DF-BL-001419", status: "部分对应",
    mapNote: "基线覆盖模板结构，但未包含默认节点不可修改规则。",
  },
  {
    n: 10, domain: "PM", l2: "项目文件夹模板", l3: "根据模板新建", object: "项目文件夹", family: "入口控制",
    name: "仅在项目根文件夹提供根据模板新建", semantic: "“根据模板新建”仅在项目根文件夹层级提供。",
    pre: "进入项目对象查看器的文件夹区域", rule: "非项目根文件夹不提供该入口", validation: "项目根节点识别方式未说明", output: "根文件夹显示根据模板新建入口",
    sourcePos: createPos("表13 前置条件"), candidate: "DF-BL-001390", status: "部分对应",
    mapNote: "基线有项目文件夹模板能力，但未限定入口仅在根文件夹。",
  },
  {
    n: 11, domain: "PM", l2: "项目文件夹模板", l3: "根据模板新建", object: "项目文件夹模板", family: "模板匹配",
    name: "按项目已选模板或项目类型展示文件夹模板", semantic: "根据当前项目已选择的模板，或项目类型对应关系，展示可用的项目文件夹模板。",
    pre: "项目已选择模板或已配置项目类型", rule: "优先使用项目已选模板，否则按项目类型匹配", validation: "多模板、无匹配和优先级冲突的处理未说明", output: "展示与当前项目匹配的模板",
    sourcePos: createPos("表13 模板展示范围"), candidate: "DF-BL-001420", status: "部分对应",
    mapNote: "基线覆盖项目类型自动获取，但未明确模板展示的优先顺序和回退规则。",
  },
  {
    n: 12, domain: "PM", l2: "项目文件夹模板", l3: "根据模板新建", object: "模板文件夹节点", family: "多选",
    name: "选择一个或多个模板文件夹", semantic: "在项目文件夹模板中选择一个或多个文件夹用于创建项目文件夹结构。",
    pre: "已展示可用项目文件夹模板", rule: "支持单选或多选模板文件夹", validation: "选择上限和跨模板选择规则未说明", output: "形成待实例化的模板文件夹集合", dependency: atomicId(11),
    sourcePos: createPos("表13 文件夹选择"), candidate: "DF-BL-001419", status: "部分对应",
    mapNote: "基线覆盖多层级模板结构，但未展开选择行为。",
  },
  {
    n: 13, domain: "PM", l2: "项目文件夹模板", l3: "根据模板新建", object: "模板文件夹节点", family: "层级联选",
    name: "选择父文件夹时自动包含全部子文件夹", semantic: "选择模板父文件夹时，自动把其全部子文件夹纳入选择。",
    pre: "模板文件夹存在子层级", rule: "父节点选择向下包含全部后代节点", output: "选择集合包含所选父节点及全部后代", dependency: atomicId(12),
    sourcePos: createPos("表13 父节点联选规则"), candidate: "DF-BL-001419", status: "部分对应",
    mapNote: "基线覆盖多层级结构，但未覆盖父节点向下联选规则。",
  },
  {
    n: 14, domain: "PM", l2: "项目文件夹模板", l3: "根据模板新建", object: "模板文件夹节点", family: "层级联选",
    name: "选择子文件夹时自动包含全部上级文件夹", semantic: "选择模板子文件夹时，自动把其全部上级文件夹纳入选择。",
    pre: "所选模板文件夹存在上级层级", rule: "子节点选择向上包含全部祖先节点", output: "选择集合包含所选子节点及全部祖先", dependency: atomicId(12),
    sourcePos: createPos("表13 子节点联选规则"), candidate: "DF-BL-001419", status: "部分对应",
    mapNote: "基线覆盖多层级结构，但未覆盖子节点向上联选规则。",
  },
  {
    n: 15, domain: "PM", l2: "项目文件夹模板", l3: "根据模板新建", object: "项目文件夹", family: "模板实例化",
    name: "在选定项目节点下实例化模板文件夹层级", semantic: "把选中的模板文件夹及其层级关系创建到当前选定的项目文件夹节点下。",
    pre: "已形成待实例化的模板文件夹集合", rule: "保持模板中的父子层级关系", validation: "创建失败时的回滚和部分成功处理未说明", output: "当前项目节点下新增对应文件夹层级", dependency: atomicId(12),
    sourcePos: createPos("表13 模板实例化"), candidate: "DF-BL-001390", status: "部分对应",
    mapNote: "基线说明支持项目文件夹模板，但未展开在指定节点下实例化的规则。",
  },
  {
    n: 16, domain: "PM", l2: "项目文件夹模板", l3: "根据模板新建", object: "项目文件夹", family: "重名合并",
    name: "合并模板实例化产生的同名文件夹内容", semantic: "实例化模板时，若目标位置已有同名文件夹，则合并其子级内容而非重复创建同名文件夹。",
    pre: "目标位置存在同名文件夹", rule: "同名文件夹节点合并，继续处理其子级内容", validation: "同名判断是否区分大小写及冲突事务边界未说明", output: "保留单一同名文件夹并合并子级", dependency: atomicId(15),
    sourcePos: createPos("表13 同名文件夹处理"), status: "无对应",
    mapNote: "完整模板管理基线和当前菜单未发现同名文件夹合并规则。",
  },
  {
    n: 17, domain: "PM", l2: "项目文件夹模板", l3: "根据模板新建", object: "输入/参考资料模板", family: "重名去重",
    name: "不重复创建同名输入或参考资料模板", semantic: "实例化模板时，目标位置已有同名输入或参考资料模板则不重复创建。",
    pre: "目标位置存在同名输入或参考资料模板", rule: "同名输入或参考资料模板去重", validation: "同名判定范围和提示方式未说明", output: "既有同名输入或参考资料模板保持一份", dependency: atomicId(15),
    sourcePos: createPos("表13 输入/参考资料模板重名处理"), status: "无对应",
    mapNote: "完整模板管理基线和当前菜单未发现输入/参考资料模板去重规则。",
  },
  {
    n: 18, domain: "PM", l2: "项目文件夹模板", l3: "根据模板新建", object: "交付物模板", family: "重名副本",
    name: "为重复交付物模板名称追加副本序号", semantic: "实例化模板时，若交付物模板名称重复，则按（1）（2）（3）递增追加副本序号。",
    pre: "目标位置存在同名交付物模板", rule: "重复名称使用递增数字后缀区分", validation: "序号复用、最大值和并发冲突处理未说明", output: "创建带递增副本序号的交付物模板", dependency: atomicId(15),
    sourcePos: createPos("表13 交付物模板重名处理"), status: "无对应",
    mapNote: "完整模板管理基线和当前菜单未发现交付物模板副本命名规则。",
  },
  {
    n: 19, domain: "PM", l2: "项目文件夹模板", l3: "根据模板新建", object: "模板实例化文档", family: "路径继承",
    name: "将模板实例化文档存储到对应项目文件夹", semantic: "根据模板创建的文档，其存储位置使用实例化后对应的项目文件夹。",
    pre: "模板实例化过程创建了文档对象", rule: "文档存储路径等于对应项目文件夹", validation: "路径创建失败和权限不足时的处理未说明", output: "文档关联到对应项目文件夹", dependency: atomicId(15),
    sourcePos: createPos("表13 文档存储位置"), status: "无对应",
    mapNote: "完整模板管理基线和当前菜单未发现实例化文档路径继承规则。",
  },
  {
    n: 20, domain: "PDM", l2: "图文档模板", l3: "类型模型配置", object: "图文档类型模型", family: "模板开关",
    name: "配置图文档类型模型支持模板创建", semantic: "在图文档类型模型中配置该类型是否支持使用模板创建图文档。",
    pre: "维护图文档类型模型", rule: "类型模型决定是否开放模板创建方式", validation: "默认值和配置变更对既有数据的影响未说明", output: "图文档类型获得或取消模板创建能力",
    sourcePos: docTypePos("表-支持模板创建"), sourceAnchor: "doxcnngRL86Dvvwq2diWjpYAkwc", candidate: "DF-BL-001746", status: "部分对应",
    mapNote: "基线覆盖图文档模板及快速创建能力，但未明确类型模型中的开关配置。",
  },
  {
    n: 21, domain: "PDM", l2: "图文档模板", l3: "根据模板创建图文档", object: "图文档", family: "创建方式",
    name: "选择通过模板创建图文档", semantic: "新建图文档时，在本地上传和模板两种创建方式中选择模板。",
    pre: "当前图文档类型支持模板创建", rule: "创建方式可在本地上传与模板之间选择", output: "进入模板创建流程", dependency: atomicId(20),
    sourcePos: docCreatePos("表-创建方式"), sourceAnchor: "doxcnBii4c6eUMosl0OAjvuVSUf", candidate: "DF-BL-001749", status: "部分对应",
    mapNote: "基线覆盖根据模板创建，但未展开与本地上传并列的创建方式选择。",
  },
  {
    n: 22, domain: "PDM", l2: "图文档模板", l3: "根据模板创建图文档", object: "图文档模板", family: "模板选择",
    name: "打开图文档模板选择器", semantic: "选择模板创建方式后，打开模板选择器以选择图文档模板。",
    pre: "已选择模板创建方式", rule: "模板创建流程必须先选择一个模板", validation: "未选择模板时不得继续创建", output: "返回选定图文档模板", dependency: atomicId(21),
    sourcePos: docCreatePos("表-选择模板"), sourceAnchor: "doxcnBii4c6eUMosl0OAjvuVSUf", candidate: "DF-BL-001749", status: "跨模块对应",
    mapNote: "图文档管理基线明确支持从模板中选择模板创建图文档。",
  },
  {
    n: 23, domain: "PDM", l2: "图文档模板", l3: "根据模板创建图文档", object: "图文档模板分类", family: "类型筛选",
    name: "按当前图文档类型筛选模板分类", semantic: "模板选择器根据当前图文档类型过滤可用模板分类。",
    pre: "已打开图文档模板选择器", rule: "只展示与当前图文档类型匹配的模板分类", validation: "无匹配模板时的提示和回退未说明", output: "展示当前类型可用模板",
    sourcePos: docCreatePos("表-模板分类过滤"), sourceAnchor: "doxcnBii4c6eUMosl0OAjvuVSUf", candidate: "DF-BL-001746", status: "部分对应",
    mapNote: "基线覆盖图文档模板分类，但未明确按当前图文档类型过滤。",
  },
  {
    n: 24, domain: "PDM", l2: "图文档模板", l3: "根据模板创建图文档", object: "图文档主文件", family: "字段回填",
    name: "从所选模板回填主文件名称", semantic: "选择图文档模板后，把模板主文件名称（含扩展名）回填到主文件字段。",
    pre: "已选择图文档模板", rule: "主文件名称包含扩展名且回填后不可编辑", validation: "模板无主文件或扩展名异常时的处理未说明", output: "主文件字段显示模板主文件名称", dependency: atomicId(22),
    sourcePos: docCreatePos("表-主文件字段"), sourceAnchor: "doxcnBii4c6eUMosl0OAjvuVSUf", status: "无对应",
    mapNote: "完整模板管理基线和当前菜单未发现主文件名称回填及只读规则。",
  },
  {
    n: 25, domain: "PDM", l2: "图文档模板", l3: "根据模板创建图文档", object: "图文档", family: "名称派生",
    name: "从主文件名称派生图文档名称", semantic: "以主文件名称去除扩展名后的文本作为图文档名称初始值，并允许编辑。",
    pre: "主文件名称已从模板回填", rule: "名称初始值不含扩展名；允许编辑；遵循Windows文件命名规则", validation: "名称不得违反Windows文件命名规则", output: "生成可编辑的图文档名称初始值", dependency: atomicId(24),
    sourcePos: docCreatePos("表-图文档名称字段"), sourceAnchor: "doxcnBii4c6eUMosl0OAjvuVSUf", status: "无对应",
    mapNote: "完整模板管理基线和当前菜单未发现名称派生及Windows命名校验规则。",
  },
  {
    n: 26, domain: "PDM", l2: "图文档模板", l3: "根据模板创建图文档", object: "图文档", family: "模板实例化",
    name: "根据所选模板创建图文档", semantic: "保存新建图文档表单时，根据所选模板创建图文档对象。",
    pre: "已选择有效模板并完成必填信息", rule: "创建结果继承模板定义的内容；基线另记载属性和关联流程模板继承", validation: "模板失效或创建失败时的处理未说明", output: "新增基于模板的图文档对象", dependency: `${atomicId(22)}；${atomicId(24)}；${atomicId(25)}`,
    sourcePos: docCreatePos("表-保存"), sourceAnchor: "doxcnBii4c6eUMosl0OAjvuVSUf", candidate: "DF-BL-001749", status: "跨模块对应",
    mapNote: "图文档管理基线明确覆盖从模板选择并创建图文档对象。",
  },
];

function atomRow(a) {
  const isDelivery = a.n <= 19;
  const sourceDoc = isDelivery ? deliveryDoc : docPrd;
  const sourceVersion = isDelivery ? deliveryVersion : docVersion;
  const sourceLink = isDelivery ? deliveryFile : `${docUrl}#${a.sourceAnchor}`;
  const needsHuman = ["部分对应", "待确认", "无对应"].includes(a.status) ? "是" : "否";
  const suggestion = a.status === "无对应"
    ? "本尊确认是否新增细分功能或不纳入基线"
    : a.status === "部分对应"
      ? "本尊确认候选上位细分功能是否足以承载；否则新增细分功能"
      : "保留当前跨模块映射";
  return [
    atomicId(a.n), "MOD-TPL", a.domain, "模板管理", a.l2, a.l3, a.object, a.family,
    a.name, a.semantic, a.pre ?? null, a.rule ?? null, a.validation ?? null, a.output ?? null,
    a.dependency ?? null, null, "历史PRD原子拆解", sourceDoc, sourceVersion, a.sourcePos, sourceLink,
    "MOD-TPL", "模板管理", a.status, needsHuman, suggestion, a.mapNote,
    null, null, null, null, "未验证", "待评估",
  ];
}

const queueRows = atoms
  .filter((a) => ["部分对应", "待确认", "无对应"].includes(a.status))
  .map((a) => {
    const candidateName = a.candidate ? targetNames[a.candidate] : null;
    const reason = a.mapNote;
    const suggestion = a.status === "无对应"
      ? "确认是否新增功能基线细分功能、建立DF-MAN，或不纳入基线"
      : "确认候选上位细分功能是否足以承载；不足时再新增细分功能";
    return [
      atomicId(a.n), "MOD-TPL", a.domain, "模板管理", a.l2, a.object, a.name, a.semantic,
      a.candidate ?? null, candidateName, a.status, reason, suggestion, "未处理", null, null, null, a.sourcePos,
    ];
  });

const baselineIndexSpecs = [
  [1390, "PM", "我的项目", "项目对象查看器", "文件夹", "项目文件夹模板", "支持自定义多层级的项目文件夹模板", "已实现"],
  [1419, "PM", "项目模板", "项目文件", "项目文件夹模板", "项目文件夹模板", "支持自定义多层级的项目文件夹模板", "已实现"],
  [1420, "PM", "项目模板", "项目模板分类", "项目模板分类", "项目模板分类", "自动获取在业务建模-业务类型配置的项目类型", "已实现"],
  [1746, "PDM", "图文档模板", "图文档模板", "图文档模板", "图文档模板", "支持图文档模板的分类定义。根据图文档模板可快速创建图文档。", "已实现"],
  [1749, "PDM", "图文档管理", "图文档上传", "图文档上传", "根据模板创建图文档", "支持从模板中选择对应的图文档创建图文档对象，并自动继承图文档模板维护的属性信息和关联的流程模板。", "已实现"],
  [2096, "PDM", "模板管理", "模板管理", "模板对象维护", "模板对象维护", "新建模板对象", "已实现"],
  [2097, "PDM", "模板管理", "模板管理", "模板对象维护", "模板对象维护", "编辑模板对象", "已实现"],
  [2098, "PDM", "模板管理", "模板管理", "模板对象维护", "模板对象维护", "删除模板对象", "已实现"],
  [2099, "PDM", "模板管理", "模板管理", "模板对象维护", "模板对象维护", "对数据列表进行关键字查询", "已实现"],
  [2100, "PDM", "模板管理", "模板管理", "图文档模板对象查看器-详情", "图文档模板对象查看器-详情", "查看当前模板对象的属性信息", "已实现"],
  [2101, "PDM", "模板管理", "模板管理", "图文档模板对象查看器-详情", "图文档模板对象查看器-详情", "编辑当前模板对象的属性信息", "已实现"],
  [2102, "PDM", "模板管理", "模板管理", "图文档模板对象查看器-相关日志", "图文档模板对象查看器-相关日志", "查看当前模板对象关联的操作日志。", "已实现"],
];

const indexRows = baselineIndexSpecs.map(([row, domain, l2, l3, l4, l5, description, status]) => [
  `DF-BL-${pad(row)}`, "MOD-TPL", "功能基线", domain, l2, l3, l4, l5, description, status,
  baselinePath, "PLM功能基线", row, null,
  row >= 2096 ? "补齐模板管理完整基线范围；保留来源状态，本轮未作现状验收。" : "跨模块候选；保留来源状态，本轮未作现状验收。",
]);

indexRows.push(
  ["DF-NAV-000066", "MOD-TPL", "菜单导航", "平台", "通用配置", "模板管理", null, null, "菜单入口", null, navPath, "3DP功能导航", 66, null, "当前菜单载体；不证明详细功能已实现。"],
  ["DF-NAV-000168", "MOD-TPL", "菜单功能", "PDM", "产品数据管理", "产品工作区", "产品工作区对象查看器", "另存为模板", "产品工作区对象查看器提供另存为模板操作", null, menuPath, "菜单功能", 168, null, "当前菜单操作载体；不证明完整业务规则已实现。"],
  ["DF-NAV-000278", "MOD-TPL", "菜单功能", "PDM", "产品数据管理", "知识库", "知识库对象查看器", "另存为模板", "知识库对象查看器提供另存为模板操作", null, menuPath, "菜单功能", 278, null, "当前菜单操作载体；不证明完整业务规则已实现。"],
);

const mappingRows = [];
for (const a of atoms) {
  if (!a.candidate) continue;
  const mappingStatus = a.status;
  const confidence = mappingStatus === "跨模块对应" ? "高" : "中";
  mappingRows.push([
    `MAP-${atomicId(a.n)}-${a.candidate}`, atomicId(a.n), a.candidate, "MOD-TPL", "MOD-TPL",
    mappingStatus, confidence, a.mapNote,
    a.candidate.startsWith("DF-BL-") ? "来源基线标记已实现；本轮未验证" : "未验证",
    "PRD-功能基线/菜单初始映射", buildDateSerial,
  ]);
}

mappingRows.push(
  ["MAP-CF-082-DF-NAV-000168", "CF-082", "DF-NAV-000168", "MOD-CM", "MOD-TPL", "明确对应", "高", "当前菜单功能明确存在产品工作区对象查看器“另存为模板”操作。", "未验证", "当前菜单补充映射", buildDateSerial],
  ["MAP-CF-096-DF-NAV-000278", "CF-096", "DF-NAV-000278", "MOD-CM", "MOD-TPL", "明确对应", "高", "当前菜单功能明确存在知识库对象查看器“另存为模板”操作。", "未验证", "当前菜单补充映射", buildDateSerial],
  ["MAP-CF-083-DF-NAV-000066", "CF-083", "DF-NAV-000066", "MOD-CM", "MOD-TPL", "跨模块对应", "中", "当前菜单导航存在通用配置下的模板管理入口；只证明菜单载体，不证明统一管理规则已完整实现。", "未验证", "当前菜单补充映射", buildDateSerial],
  ["MAP-CF-097-DF-NAV-000066", "CF-097", "DF-NAV-000066", "MOD-CM", "MOD-TPL", "跨模块对应", "中", "当前菜单导航存在通用配置下的模板管理入口；只证明菜单载体，不证明统一管理规则已完整实现。", "未验证", "当前菜单补充映射", buildDateSerial],
);

const workbook = await SpreadsheetFile.importXlsx(await FileBlob.load(sourcePath));
const getSheet = (name) => {
  const sheet = workbook.worksheets.getItem(name);
  if (!sheet) throw new Error(`Missing sheet: ${name}`);
  return sheet;
};

const atomicSheet = getSheet("原子功能");
const queueSheet = getSheet("映射待确认");
const indexSheet = getSheet("细分功能索引");
const mappingSheet = getSheet("原子细分映射");
const moduleSheet = getSheet("模块清单");
const readmeSheet = getSheet("README");

function assertNoExistingIds(sheet, colIndex, ids, label) {
  const values = sheet.getUsedRange().values ?? [];
  const existing = new Set(values.slice(1).map((row) => row?.[colIndex]).filter(Boolean));
  const collisions = ids.filter((id) => existing.has(id));
  if (collisions.length) throw new Error(`${label} ID collision: ${collisions.join(", ")}`);
}

assertNoExistingIds(atomicSheet, 0, atoms.map((a) => atomicId(a.n)), "atomic");
assertNoExistingIds(indexSheet, 0, indexRows.map((row) => row[0]), "index");
assertNoExistingIds(mappingSheet, 0, mappingRows.map((row) => row[0]), "mapping");

atomicSheet.tables.items[0].appendRows(atoms.map(atomRow));
queueSheet.tables.items[0].appendRows(queueRows);
indexSheet.tables.items[0].appendRows(indexRows);
mappingSheet.tables.items[0].appendRows(mappingRows);

const atomicLastRow = atomicSheet.getUsedRange().values.length;
const queueLastRow = queueSheet.getUsedRange().values.length;
const indexLastRow = indexSheet.getUsedRange().values.length;
const mappingLastRow = mappingSheet.getUsedRange().values.length;
const nfrLastRow = getSheet("非功能要求").getUsedRange().values.length;
mappingSheet.getRange(`K${mappingLastRow - mappingRows.length + 1}:K${mappingLastRow}`).setNumberFormat("yyyy-mm-dd");

const atomicFormulaRows = [];
for (let row = 2; row <= atomicLastRow; row += 1) {
  atomicFormulaRows.push([
    `=IF(Y${row}="否","无需确认",IFERROR(VLOOKUP(A${row},'映射待确认'!$A$2:$R$${queueLastRow},14,FALSE),"未处理"))`,
    `=IF(Y${row}="否","",IFERROR(VLOOKUP(A${row},'映射待确认'!$A$2:$R$${queueLastRow},15,FALSE),""))`,
    `=IF(Y${row}="否","",IFERROR(VLOOKUP(A${row},'映射待确认'!$A$2:$R$${queueLastRow},16,FALSE),""))`,
    `=IF(Y${row}="否","",IFERROR(VLOOKUP(A${row},'映射待确认'!$A$2:$R$${queueLastRow},17,FALSE),""))`,
  ]);
}
atomicSheet.getRange(`AB2:AE${atomicLastRow}`).formulas = atomicFormulaRows;

const indexFormulas = [];
for (let row = 2; row <= indexLastRow; row += 1) {
  indexFormulas.push([`=COUNTIF('原子细分映射'!$C$2:$C$${mappingLastRow},A${row})`]);
}
indexSheet.getRange(`N2:N${indexLastRow}`).formulas = indexFormulas;

for (let row = 2; row <= 5; row += 1) {
  moduleSheet.getRange(`F${row}`).formulas = [[`=COUNTIF('原子功能'!$B$2:$B$${atomicLastRow},A${row})`]];
  moduleSheet.getRange(`G${row}`).formulas = [[`=COUNTIF('非功能要求'!$B$2:$B$${nfrLastRow},A${row})`]];
  moduleSheet.getRange(`H${row}`).formulas = [[`=COUNTIFS('映射待确认'!$B$2:$B$${queueLastRow},A${row},'映射待确认'!$N$2:$N$${queueLastRow},"未处理")`]];
}

moduleSheet.getRange("E3:M3").values = [[
  "已整理首轮", null, null, null,
  "业务容器管理V0.7；交付物管理V1.3；图文档管理V1.4",
  "V0.7/revision 8；V1.3/revision 37（相关用例0.2）；V1.4/revision 28",
  "模板管理；项目模板；图文档模板；图文档管理",
  buildDateSerial,
  "本轮新增AF-TPL 26条；复用CF-081～CF-108共28条，不重复造数；未检出独立模板管理PRD。",
]];
moduleSheet.getRange("F3").formulas = [[`=COUNTIF('原子功能'!$B$2:$B$${atomicLastRow},A3)`]];
moduleSheet.getRange("G3").formulas = [[`=COUNTIF('非功能要求'!$B$2:$B$${nfrLastRow},A3)`]];
moduleSheet.getRange("H3").formulas = [[`=COUNTIFS('映射待确认'!$B$2:$B$${queueLastRow},A3,'映射待确认'!$N$2:$N$${queueLastRow},"未处理")`]];

readmeSheet.getRange("G6:G10").values = [[atomicLastRow - 1], [`${queueRows.length + 18}未处理 / ${queueLastRow - 1}总记录`], [indexLastRow - 1], [mappingLastRow - 1], [nfrLastRow - 1]];

// Make appended review rows readable without changing existing user formatting.
queueSheet.getRange(`N${queueLastRow - queueRows.length + 1}:Q${queueLastRow}`).format.fill = "#FFF2CC";
atomicSheet.getRange(`AF${atomicLastRow - atoms.length + 1}:AG${atomicLastRow}`).format.fill = "#FFF2CC";

await fs.mkdir(outputDir, { recursive: true });
const exported = await SpreadsheetFile.exportXlsx(workbook);
await exported.save(outputPath);

console.log(JSON.stringify({
  outputPath,
  counts: {
    atomicTotal: atomicLastRow - 1,
    newTemplateAtoms: atoms.length,
    newQueueRows: queueRows.length,
    queueTotal: queueLastRow - 1,
    indexTotal: indexLastRow - 1,
    mappingTotal: mappingLastRow - 1,
    nfrTotal: nfrLastRow - 1,
    newIndexRows: indexRows.length,
    newMappingRows: mappingRows.length,
  },
  tableAddresses: {
    atomic: atomicSheet.tables.items[0].address,
    queue: queueSheet.tables.items[0].address,
    index: indexSheet.tables.items[0].address,
    mapping: mappingSheet.tables.items[0].address,
  },
}, null, 2));
