import { assets as sourceAssets, baselineSource, chainNodes } from '../war-room';
import contextDownloadUrl from '../../CONTEXT.md?url';
import designDownloadUrl from '../../../themes/3dplaza-plm/DESIGN.md?url';
import knowledgeDownloadUrl from '../../knowledge-base/README.md?url';
import agentsDownloadUrl from '../../../../AGENTS.md?url';
import minimumPracticeDownloadUrl from './minimum-practice.md?url';
import demandIntakeSkillDownloadUrl from './skills/minimum-practice-demand-intake.md?url';
import productContractSkillDownloadUrl from './skills/minimum-practice-product-contract.md?url';
import developmentDeliverySkillDownloadUrl from './skills/minimum-practice-development-delivery.md?url';
import qaVerifySkillDownloadUrl from './skills/minimum-practice-qa-verify.md?url';

export type StageId = 'intake' | 'planning' | 'build' | 'verify';
export type ThemeId = 'cyber' | 'cloud' | 'mono' | 'kami' | 'claude' | 'trae';
export type AudienceLens = 'leader' | 'operator' | 'reuse';
export type MaturityLevel = 0 | 1 | 2 | 3 | 4;
export type PracticeStatus = 'doing' | 'next' | 'blocked' | 'pending';
export type AssetStatus = 'ready' | 'building' | 'pending-evidence' | 'empty';

export interface OperationObjective {
  title: string;
  outcome: string;
  sampleScenario: string;
  objectChain: string[];
  doneWhen: string[];
  guardrails: string[];
}

export interface MinimumPracticeStep {
  id: StageId;
  number: string;
  title: string;
  ownerRole: string;
  zentaoObjects: string[];
  entryCriteria: string[];
  humanActions: string[];
  aiActions: string[];
  outputs: string[];
  humanGate: string;
  handoff: string;
  evidence: string[];
  skillId: string;
}

export interface SkillPlaybook {
  id: string;
  stageId: StageId;
  name: string;
  summary: string;
  trigger: string;
  inputs: string[];
  steps: string[];
  outputs: string[];
  humanGate: string;
  boundary: string;
  zentaoObjects: string[];
  copyText: string;
  viewUrl: string;
  downloadUrl: string;
}

export interface StageRecord {
  id: StageId;
  number: string;
  title: string;
  summary: string;
  buildStatus: '建设中' | '待建设' | '待确认';
  progress?: number;
  maturity: MaturityLevel;
  maturityLabel: string;
  ownerRole: string;
  aiPartner: string;
  aiFocus: string;
  gap: string;
  nextAction: string;
  inputs: string[];
  aiActions: string[];
  outputs: string[];
  gates: string[];
  returnAssets: string[];
}

export interface PracticeItem {
  id: string;
  stageId: StageId;
  title: string;
  progress?: number;
  maturity: MaturityLevel;
  maturityLabel: string;
  maturityNote: string;
  ownerRole: string;
  status: PracticeStatus;
  nextAction: string;
  dependency: string;
  assetIds: string[];
  evidenceIds: string[];
  source: 'user-provided' | 'repository' | 'estimate' | 'pending';
}

export interface RoleSop {
  roleId: string;
  title: string;
  short: string;
  trigger: string;
  stageIds: StageId[];
  owns: string[];
  inputs: string[];
  steps: Array<{
    humanAction: string;
    aiAction: string;
    output: string;
    gate: string;
  }>;
  handoff: string;
  completionEvidence: string[];
}

export interface ToolAsset {
  id: string;
  stageId?: StageId;
  name: string;
  type: 'tool' | 'skill' | 'github' | 'document' | 'prototype' | 'evidence';
  status: AssetStatus;
  viewUrl?: string;
  githubUrl?: string;
  downloadPath?: string;
  downloadUrl?: string;
  copyText?: string;
  note: string;
}

export interface EvidenceRef {
  id: string;
  label: string;
  source: string;
  verified: boolean;
  asOf?: string;
  note: string;
}

export type LeaderStageId = 'demand-planning' | 'product-design' | 'development-handoff' | 'development-build' | 'test-verify' | 'version-feedback';

export interface LeaderStageView {
  id: LeaderStageId;
  number: string;
  title: string;
  status: '已规划' | '当前重点' | '初版验证完成' | '待深入验证' | '待实践' | '待建设';
  statusNote?: string;
  summary: string;
  detail?: string;
  backingStageId: StageId;
  campaignFocus?: boolean;
}

export interface LeaderBuildLineView {
  id: string;
  title: string;
  status: '进行中';
  summary: string;
  currentFocus?: string;
  linkedStages: string[];
}

export interface LeaderDependencyView {
  id: string;
  title: string;
  status: '等待更新 / 推进中' | '文档已更新 / 方案验证中' | '存在工具依赖';
  issue: string;
  impacts: string[];
}

export interface LeaderHomeView {
  title: string;
  target: string;
  prelude: { label: string; note: string };
  stages: LeaderStageView[];
  buildLines: LeaderBuildLineView[];
  campaign: {
    title: string;
    productDesign: {
      status: string;
      completed: string[];
      inProgress: string[];
      validates: string[];
    };
    developmentHandoff: {
      status: string;
      completed: string[];
      feedbackBy: string;
      finding: string;
      gap: string;
      currentAction: string;
      nextChain: string[];
    };
  };
  dependencies: LeaderDependencyView[];
  nextActions: string[];
  assetCategories: string[];
}

export const maturityScale: Array<{ level: MaturityLevel; label: string; note: string }> = [
  { level: 0, label: '未启动', note: '没有可复核的实践证据。' },
  { level: 1, label: '有资产', note: '已有资产或可演示片段，但复用范围有限。' },
  { level: 2, label: '单案例闭环', note: '至少一个真实或最小实践跑通输入、产出和人工门禁。' },
  { level: 3, label: '可复用', note: 'SOP、Skill 和证据包可以被另一位同事复用。' },
  { level: 4, label: '规模化闭环', note: '多场景持续使用，并形成验证与知识回流。' },
];

export const operationObjective: OperationObjective = {
  title: '用 1 条低风险真实需求，跑通禅道对象与证据链',
  outcome: '任何角色只凭对象编号、冻结版本和完成证据即可接棒，不依赖聊天上下文，也不把 AI 输出直接当作业务结论。',
  sampleScenario: '最小实践演示：从“列表新增字段显示开关”开始；仅用于验证链路，不代表当前产品需求。',
  objectChain: ['用户需求', '研发需求', '开发任务', '测试用例 / 测试单 / 缺陷', '版本 / 发布证据', '知识回流'],
  doneWhen: [
    '用户需求保留来源、目标用户、问题与价值判断',
    '研发需求关联用户需求，并冻结原型、Spec 与验收标准',
    '开发任务关联研发需求，并交出代码差异、自测与偏差说明',
    '测试用例关联研发需求，失败进入缺陷—修复—复测闭环',
    '发布与业务验收证据可追溯，知识变化回流下一轮',
  ],
  guardrails: [
    '阶段真相以禅道对象和可回读状态为准，不以聊天结论代替',
    '所有写入动作先预检、再人工确认、执行后按编号回读',
    '跨角色只传编号、关系、冻结版本与证据，不共享隐式上下文',
    '首版页面只读，不执行真实禅道写入、发布或安装动作',
  ],
};

export const minimumPracticeSteps: MinimumPracticeStep[] = [
  {
    id: 'intake', number: '01', title: '诉求入池', ownerRole: '产品负责人',
    zentaoObjects: ['需求池 · 用户需求'],
    entryCriteria: ['聊天、会议、售前或实施反馈', '来源与提交人可追溯'],
    humanActions: ['判断是否是同一个问题', '确认价值、优先级和是否受理'],
    aiActions: ['拆分多条诉求并去重', '提炼用户、场景、问题、价值与待确认项', '生成用户需求草稿，不直接写入'],
    outputs: ['结构化用户需求草稿', '来源与事实 / 假设清单'],
    humanGate: '待确认项已消解，产品负责人明确受理后才进入规划。',
    handoff: '用户需求编号 + 来源证据 + 成功标准',
    evidence: ['用户需求页面或导出快照', '来源材料索引', '受理决策记录'],
    skillId: 'minimum-demand-intake',
  },
  {
    id: 'planning', number: '02', title: '契约冻结', ownerRole: '产品设计',
    zentaoObjects: ['产品 · 研发需求', '关联：用户需求 → 研发需求'],
    entryCriteria: ['已受理用户需求', '产品基线、历史决策和影响对象可检索'],
    humanActions: ['裁决范围、业务规则和不做项', '确认原型、正逆向与验收口径'],
    aiActions: ['检索现状和冲突证据', '生成影响地图、原型、Spec 与验收项', '检查用户需求与研发需求的一致性'],
    outputs: ['关联用户需求的研发需求', '冻结的 Prototype + Spec + Acceptance'],
    humanGate: '范围、规则、异常、权限与验收标准完成评审，版本被冻结。',
    handoff: '研发需求编号 + 冻结版本 + 原型 / Spec + 验收标准',
    evidence: ['研发需求关联关系', '规格版本或内容哈希', '产品评审记录'],
    skillId: 'minimum-product-contract',
  },
  {
    id: 'build', number: '03', title: '实现交付', ownerRole: '开发',
    zentaoObjects: ['项目 / 执行 · 开发任务', '关联：开发任务 → 研发需求'],
    entryCriteria: ['研发需求已冻结', '代码仓、环境与授权范围明确'],
    humanActions: ['确认技术影响面和高风险项', '审查实现差异与临时偏差'],
    aiActions: ['按编号读取需求与代码事实', '生成技术计划并辅助实现、自测', '整理 Diff、版本和测试建议'],
    outputs: ['开发任务与技术计划', '代码差异、自测证据和开发交接包'],
    humanGate: '代码评审、测试前移和临时变更确认通过，达到提测条件。',
    handoff: '开发任务编号 + Build / Commit / MR + 自测证据 + 测试建议',
    evidence: ['开发任务关联关系', '代码差异和自测结果', '确切待测版本'],
    skillId: 'minimum-development-delivery',
  },
  {
    id: 'verify', number: '04', title: '证据验收', ownerRole: '测试',
    zentaoObjects: ['测试 · 测试用例 / 测试单', '缺陷', '版本 / 发布'],
    entryCriteria: ['冻结验收标准', '确切待测版本与可用环境'],
    humanActions: ['确认风险覆盖和探索重点', '判断缺陷严重度、风险接受与发布建议'],
    aiActions: ['从验收项生成可追踪用例', '采集执行证据并组织缺陷回流', '按原用例复测并生成证据清单'],
    outputs: ['验收项—测试用例追踪矩阵', '测试报告、缺陷闭环和发布建议'],
    humanGate: '本需求用例全绿，或未解决风险获得明确批准；业务验收仍由产品负责。',
    handoff: '研发需求编号 + 测试单 / 用例 / 缺陷 + 版本 + 证据清单',
    evidence: ['用例执行记录', '逐缺陷复测证据', '发布与业务验收记录'],
    skillId: 'minimum-qa-verify',
  },
];

export const skillPlaybooks: SkillPlaybook[] = [
  {
    id: 'minimum-demand-intake', stageId: 'intake', name: '需求清洗与入池 Skill',
    summary: '把碎片反馈清洗成可受理的禅道用户需求草稿，保留来源并强制暴露待确认项。',
    trigger: '收到聊天、会议纪要、口述、售前或实施反馈时。',
    inputs: ['原始材料', '提交人 / 部门 / 日期', '已有相似需求编号（如有）'],
    steps: ['拆分独立诉求并去重', '提炼用户、场景、问题、价值和约束', '标记事实、假设与待确认', '输出用户需求草稿和建议元数据'],
    outputs: ['用户需求草稿', '来源索引', '待确认清单'],
    humanGate: '产品负责人确认是否受理、优先级和最终文字；Skill 不直接写禅道。',
    boundary: '不创建研发需求，不改变状态，不臆造业务结论。',
    zentaoObjects: ['用户需求'],
    copyText: '请按“需求清洗与入池”最小实践处理以下材料：拆分独立诉求，保留来源，输出用户、场景、问题、价值、约束、事实/假设和待确认项，并形成禅道用户需求草稿。不要直接写入禅道，不要替我确认待确认项。',
    viewUrl: 'http://localhost:53817/?projectId=3dplaza&doc=execution/ai-product-rd-command-center/skills/minimum-practice-demand-intake.md',
    downloadUrl: demandIntakeSkillDownloadUrl,
  },
  {
    id: 'minimum-product-contract', stageId: 'planning', name: '研发需求契约 Skill',
    summary: '把已受理用户需求转换为可实现、可测试、可评审的研发需求契约。',
    trigger: '用户需求已受理，准备进行产品分析、设计和交开发时。',
    inputs: ['用户需求编号与来源', '产品基线和历史决策', '设计规范与组件资产'],
    steps: ['核验当前事实和冲突', '明确目标、范围、不做项和影响对象', '展开正逆向、权限、异常与状态', '同步原型、Spec 和验收标准'],
    outputs: ['关联用户需求的研发需求', 'Prototype + Spec + Acceptance', '风险与未决项'],
    humanGate: '产品负责人冻结范围和业务规则，产品设计确认体验完整性。',
    boundary: '不把历史方案当当前事实，不替开发承诺实现，不自动推进状态。',
    zentaoObjects: ['用户需求', '研发需求'],
    copyText: '请按“研发需求契约”最小实践工作：从指定用户需求编号出发，核验产品事实，输出目标、范围、不做项、影响对象、正逆向、权限、异常、原型、Spec 与验收标准，并标记证据和待确认。只生成评审草稿，不直接写入禅道或冻结需求。',
    viewUrl: 'http://localhost:53817/?projectId=3dplaza&doc=execution/ai-product-rd-command-center/skills/minimum-practice-product-contract.md',
    downloadUrl: productContractSkillDownloadUrl,
  },
  {
    id: 'minimum-development-delivery', stageId: 'build', name: '开发交付 Skill',
    summary: '只接收已冻结研发需求，按编号建立实现计划、代码证据和可复核提测包。',
    trigger: '研发需求、原型、Spec 与验收标准冻结，并明确授权范围后。',
    inputs: ['研发需求编号', '冻结版本', '代码仓与环境', '验收标准'],
    steps: ['按编号核验需求和关联关系', '读取代码并形成技术实施计划', '实现并运行比例适当的验证', '整理 Diff、版本、测试建议和临时偏差'],
    outputs: ['开发任务与技术计划', '代码差异和自测证据', '开发交接包'],
    humanGate: '高风险方案、代码评审和临时需求变化必须人工确认。',
    boundary: '不改变产品意图，不代测试判绿，不执行生产发布。',
    zentaoObjects: ['研发需求', '开发任务'],
    copyText: '请按“开发交付”最小实践执行：只接收指定研发需求编号和冻结版本，先核验需求、代码与授权范围，再输出技术计划；实施后列出真实代码差异、自测证据、确切版本、测试建议和临时偏差。不要代测试判定通过，不执行生产发布。',
    viewUrl: 'http://localhost:53817/?projectId=3dplaza&doc=execution/ai-product-rd-command-center/skills/minimum-practice-development-delivery.md',
    downloadUrl: developmentDeliverySkillDownloadUrl,
  },
  {
    id: 'minimum-qa-verify', stageId: 'verify', name: '测试验收 Skill',
    summary: '把验收标准转换为禅道测试用例和可追溯证据，组织缺陷、修复与复测闭环。',
    trigger: '研发需求已冻结，开发交付包、待测版本和测试环境同时具备。',
    inputs: ['研发需求编号与验收标准', '开发任务和待测版本', '测试环境与历史缺陷'],
    steps: ['建立验收项—用例追踪矩阵', '执行或辅助执行用例并记录证据', '失败时创建缺陷并回流开发', '按原用例复测并汇总发布建议'],
    outputs: ['测试用例 / 测试单', '测试报告与证据清单', '缺陷复测与发布建议'],
    humanGate: '测试人员判断严重度和测试结论；产品负责人承担业务验收与风险接受。',
    boundary: '不替开发关闭缺陷，不把流水线成功当业务验收，不伪造测试结果。',
    zentaoObjects: ['研发需求', '测试用例', '测试单', '缺陷', '版本 / 发布'],
    copyText: '请按“测试验收”最小实践工作：从指定研发需求和验收标准生成用例追踪矩阵，绑定确切待测版本执行并采集证据；失败进入缺陷—修复—原用例复测闭环。输出测试报告、风险和发布建议，不伪造结果，不替产品做业务验收。',
    viewUrl: 'http://localhost:53817/?projectId=3dplaza&doc=execution/ai-product-rd-command-center/skills/minimum-practice-qa-verify.md',
    downloadUrl: qaVerifySkillDownloadUrl,
  },
];

export const stages: StageRecord[] = [
  {
    id: 'intake', number: '01', title: '需求汇入',
    summary: '把市场、售前、实施、聊天、会议纪要和口述汇成可追溯的禅道用户需求。',
    buildStatus: '待建设', maturity: 1, maturityLabel: 'L1 · 有资产', ownerRole: '产品负责人',
    aiPartner: '需求汇入助手', aiFocus: '清洗、去重、聚类并保留来源。',
    gap: '输入源、清洗规则与禅道用户需求字段之间尚未形成可复用入口。',
    nextAction: '用一条低风险真实反馈完成“来源—清洗—受理—用户需求编号”闭环。',
    inputs: ['市场 / 售前 / 实施反馈', '原始需求文档、聊天记录、会议纪要', '规划假设与问题清单'],
    aiActions: ['抽取需求事实、人物、问题和约束', '合并重复表达并标出冲突', '按来源和置信度生成用户需求草案'],
    outputs: ['来源可追溯的禅道用户需求草稿', '事实 / 假设 / 待确认清单', '受理决策记录'],
    gates: ['是否是同一个问题', '来源是否足够可信', '是否进入需求规划'],
    returnAssets: ['source-register', 'zentao-user-requirement', 'minimum-demand-intake'],
  },
  {
    id: 'planning', number: '02', title: '需求规划 / 产品设计',
    summary: '从已受理用户需求出发，形成关联清晰、可实现、可测试的禅道研发需求契约。',
    buildStatus: '建设中', maturity: 2, maturityLabel: 'L2 · 单案例闭环', ownerRole: '产品设计',
    aiPartner: '设计规划助手', aiFocus: '检索上下文、展开方案并检查产物一致性。',
    gap: '设计规范和原型组件库已有进度，但复杂模块实践仍未形成闭环。',
    nextAction: '用一个复杂模块补齐用户需求关联、现状、边界、原型、Spec 和验收证据。',
    inputs: ['已受理用户需求编号和成功标准', '产品基线、对象模型和历史决策', '设计规范、组件库和系统事实'],
    aiActions: ['检索受影响模块与现状证据', '生成主流程、逆向、权限和状态方案', '同步原型、Spec、验收标准和风险清单'],
    outputs: ['关联用户需求的禅道研发需求', '现状 / 目标 / 影响地图', '原型、Spec、验收标准和未决项'],
    gates: ['业务规则与范围是否冻结', 'AI 是否臆造产品事实', '契约是否可实现、可测试'],
    returnAssets: ['zentao-rd-requirement', 'design-system', 'prototype-kit', 'prd-spec', 'minimum-product-contract'],
  },
  {
    id: 'build', number: '03', title: '产品开发',
    summary: '从冻结的禅道研发需求和代码事实出发完成实现、自测与编号化开发交接。',
    buildStatus: '建设中', maturity: 2, maturityLabel: 'L2 · 单案例闭环', ownerRole: '开发',
    aiPartner: '实现交付助手', aiFocus: '理解代码、分析影响、辅助实现并输出 Diff 证据。',
    gap: '原型到代码的映射和辅助编码还没有形成稳定可复用的标准包。',
    nextAction: '选一个组件或页面完成“计划—编码—自测—Diff—交接”闭环。',
    inputs: ['研发需求编号 + Prototype + Spec + Acceptance', '代码仓、架构规范和环境约束', '授权范围与高风险点'],
    aiActions: ['读取代码和测试建立影响模型', '生成实现计划并等待高风险门禁', '编码、补测、解释失败并整理变更'],
    outputs: ['关联研发需求的禅道开发任务', '实现计划和代码 Diff', '自测结果、确切版本与开发交接包'],
    gates: ['架构和范围变化', '代码评审与合并', '生产权限和不可逆操作'],
    returnAssets: ['zentao-dev-task', 'context-read', 'git-workflow', 'dev-handoff', 'minimum-development-delivery'],
  },
  {
    id: 'verify', number: '04', title: '测试验证',
    summary: '将研发需求验收标准转成禅道测试用例与测试证据，完成缺陷—修复—复测闭环。',
    buildStatus: '待建设', maturity: 0, maturityLabel: 'L0 · 未启动', ownerRole: '测试',
    aiPartner: '测试验收助手', aiFocus: '生成覆盖、执行可自动化部分并整理证据。',
    gap: '测试用例和 evidence 目录尚未形成与版本、Build、Spec 绑定的证据链。',
    nextAction: '从最小实践建立研发需求—用例—缺陷—复测—发布证据模板。',
    inputs: ['研发需求编号 + 冻结 Spec / Acceptance', '确切 Build、测试环境和数据', '历史缺陷和质量风险'],
    aiActions: ['展开正向、逆向、边界、权限和回归场景', '执行可自动化用例并采集日志 / 截图', '按确切版本生成缺陷和复测记录'],
    outputs: ['关联研发需求的禅道测试用例 / 测试单', '测试报告和证据包', '缺陷、复测和发布建议'],
    gates: ['质量策略与探索重点', '缺陷严重度和风险接受', '测试通过与发布建议'],
    returnAssets: ['zentao-test-assets', 'test-cases', 'test-evidence', 'knowledge-delta', 'minimum-qa-verify'],
  },
];

export const practices: PracticeItem[] = [
  {
    id: 'design-system', stageId: 'planning', title: '设计规范', progress: 80, maturity: 2,
    maturityLabel: 'L2 · 单案例闭环', maturityNote: '用户提供的演示估计；已有规范基础，仍需更多页面实践验证。',
    ownerRole: '产品设计', status: 'doing', nextAction: '把规范中的组件状态绑定到两个真实页面样例。', dependency: '需要组件库和页面验收样例。',
    assetIds: ['design-system'], evidenceIds: ['e-design-system'], source: 'user-provided',
  },
  {
    id: 'prototype-kit', stageId: 'planning', title: '原型组件库', progress: 30, maturity: 1,
    maturityLabel: 'L1 · 有资产', maturityNote: '用户提供的演示估计；资产已存在，但复用覆盖仍有限。',
    ownerRole: '产品设计', status: 'doing', nextAction: '优先补齐高频表单、状态反馈和阶段详情组件。', dependency: '需要设计规范中的稳定 token。',
    assetIds: ['prototype-kit'], evidenceIds: ['e-prototype-kit'], source: 'user-provided',
  },
  {
    id: 'simple-mvp', stageId: 'planning', title: '简单需求最小实践', progress: 100, maturity: 2,
    maturityLabel: 'L2 · 单案例闭环', maturityNote: '用户提供的演示估计；已完成一个最小实践样例，待沉淀复用包。',
    ownerRole: '产品负责人', status: 'next', nextAction: '补齐复盘、证据索引和可复制 SOP。', dependency: '需要测试证据和知识回流。',
    assetIds: ['prd-spec', 'war-room-spec'], evidenceIds: ['e-simple-mvp'], source: 'user-provided',
  },
  {
    id: 'complex-module', stageId: 'planning', title: '复杂模块需求', progress: 5, maturity: 0,
    maturityLabel: 'L0/L1 · 刚开始，证据不足', maturityNote: '用户提供的演示估计；刚开始，尚无可复核闭环证据。',
    ownerRole: '产品负责人', status: 'next', nextAction: '先完成现状、对象边界和影响地图，再进入方案展开。', dependency: '需要产品事实、历史 PRD 和研发确认。',
    assetIds: ['knowledge-base', 'prd-spec'], evidenceIds: [], source: 'user-provided',
  },
];

export const roleSops: RoleSop[] = [
  {
    roleId: 'pm', title: '产品负责人', short: '负责目标、价值、范围和最终业务裁决。', stageIds: ['intake', 'planning', 'build', 'verify'],
    trigger: '新需求进入受理、范围发生变化，或版本需要业务裁决时。',
    owns: ['用户需求受理', '目标、范围和优先级', '研发需求业务契约', '业务验收与风险接受'],
    inputs: ['禅道用户需求与来源', '业务目标', '产品基线', '风险和资源约束'],
    steps: [
      { humanAction: '受理用户需求，确认目标、范围和不做什么', aiAction: '整理来源、问题和影响范围', output: '用户需求受理记录', gate: '价值和优先级确认' },
      { humanAction: '裁决研发需求中的规则与假设', aiAction: '生成方案、边界、依赖和验收草案', output: '研发需求 + Prototype + Spec', gate: '规则、范围和事实冻结' },
      { humanAction: '处理偏差并完成业务验收', aiAction: '按编号汇总开发、测试与发布证据', output: '验收结论与知识回流项', gate: '业务风险是否接受' },
    ],
    handoff: '将用户需求 / 研发需求编号、冻结版本和决策日志交给开发与测试。',
    completionEvidence: ['用户需求受理证据', '冻结的研发需求 + Prototype + Spec + Acceptance', '业务验收或风险接受记录'],
  },
  {
    roleId: 'design', title: '产品设计', short: '负责信息架构、交互、视觉规范和状态覆盖。', stageIds: ['planning', 'build'],
    trigger: '需求目标与系统事实具备，准备展开产品方案或进入设计验收时。',
    owns: ['用户路径', '业务状态和异常', '原型与设计规范', '体验验收标准'],
    inputs: ['用户需求与研发需求编号', '目标和成功标准', '系统事实', '组件库和历史决策'],
    steps: [
      { humanAction: '确认用户路径和信息层级', aiAction: '检索受影响对象和既有模式', output: '现状 / 目标地图', gate: '当前事实可追溯' },
      { humanAction: '裁决方案和例外状态', aiAction: '展开研发需求、原型、Spec 和验收项', output: '可交互原型与研发需求契约', gate: '主流程、逆向和权限齐全' },
      { humanAction: '检查实现与设计一致性', aiAction: '按状态矩阵生成差异清单', output: '设计验收回执', gate: '体验差异是否接受' },
    ],
    handoff: '把研发需求编号、原型、规范和状态矩阵交给开发，并保留冻结版本。',
    completionEvidence: ['可运行原型', '状态 / 权限 / 逆向覆盖矩阵', '设计验收差异回执'],
  },
  {
    roleId: 'dev', title: '开发', short: '负责可实现性、代码质量、测试前移和技术风险。', stageIds: ['build'],
    trigger: '研发需求、Prototype、Spec 与验收标准已冻结，工作项进入开发。',
    owns: ['实现计划', '代码和测试', '架构风险', '开发交接'],
    inputs: ['研发需求编号 + Prototype + Spec', '代码仓', '技术约束', '环境和权限'],
    steps: [
      { humanAction: '确认影响面和高风险点', aiAction: '读取代码并生成实现计划', output: '技术实现计划', gate: '高风险方案人工确认' },
      { humanAction: '审查代码 Diff 和失败解释', aiAction: '编码、补测和调试', output: 'Commit / MR + 自测证据', gate: '不改变需求意图' },
      { humanAction: '完成交接和偏差说明', aiAction: '整理开发任务、变更、已知问题和测试建议', output: '开发交接包', gate: '达到提测条件' },
    ],
    handoff: '把研发需求 / 开发任务编号、确切版本、变更清单和自测证据交给测试。',
    completionEvidence: ['实现计划与代码 Diff', '自测 / 单测结果', '确切版本和开发交接包'],
  },
  {
    roleId: 'qa', title: '测试', short: '负责覆盖、证据、缺陷闭环和质量结论。', stageIds: ['verify'],
    trigger: '冻结的验收契约、确切 Build 和可用测试环境同时具备。',
    owns: ['测试策略', '用例覆盖', '执行证据', '发布质量建议'],
    inputs: ['研发需求编号 + Spec / Acceptance', '开发任务与确切 Build', '测试环境', '历史缺陷'],
    steps: [
      { humanAction: '确认高风险探索重点', aiAction: '从研发需求验收项展开禅道测试用例', output: '验收项—用例追踪矩阵', gate: '主路径和逆向覆盖' },
      { humanAction: '判断失败层级和严重度', aiAction: '绑定测试单执行并采集证据', output: '测试报告 / 禅道缺陷', gate: 'Build、环境、结果绑定' },
      { humanAction: '按原用例复测并给出质量结论', aiAction: '更新逐缺陷复测与证据清单', output: '复测记录与发布建议', gate: '全绿或明确风险接受' },
    ],
    handoff: '把研发需求、测试单、用例、缺陷和证据清单交给发布与产品负责人。',
    completionEvidence: ['验收项—用例追踪矩阵', '绑定 Build 的测试证据包', '缺陷复测与 Go / No-Go 建议'],
  },
  {
    roleId: 'release', title: '交付 / 发布', short: '负责版本范围、发布窗口、预检和回滚门禁。', stageIds: ['build', 'verify'],
    trigger: '候选版本通过约定质量门槛，准备进入发布窗口。',
    owns: ['Release Candidate', '发布清单', '部署预检', '回滚条件'],
    inputs: ['版本清单', '测试报告', '发布窗口', '回滚策略'],
    steps: [
      { humanAction: '确认候选版本和窗口', aiAction: '组装发布清单和依赖', output: 'Release Manifest', gate: '范围和制品一致' },
      { humanAction: '执行 Go / No-Go 判断', aiAction: '辅助预检、冒烟和监控', output: '发布证据', gate: '生产操作需授权' },
      { humanAction: '确认回滚或继续观察', aiAction: '生成版本差异和后续项', output: '发布记录', gate: '业务验收完成' },
    ],
    handoff: '把发布事实和生产差异交给知识治理。',
    completionEvidence: ['Release Manifest', '发布预检 / 冒烟记录', '发布结果、回滚或观察记录'],
  },
  {
    roleId: 'knowledge', title: '知识治理', short: '负责事实口径、知识补丁和下一轮上下文复用。', stageIds: ['intake', 'planning', 'build', 'verify'],
    trigger: '需求、实现、测试或发布产生新的已确认事实与可复用经验。',
    owns: ['事实层级', 'Knowledge Patch', '冲突与 Unknown', 'Skill / SOP 沉淀'],
    inputs: ['验收结果', '版本和生产行为', '需求契约', '知识库结构'],
    steps: [
      { humanAction: '判断来源层级和冲突', aiAction: '抽取旧事实到新事实的 Delta', output: '事实变化清单', gate: '正式事实需人工裁决' },
      { humanAction: '决定合入、废弃或保留 Unknown', aiAction: '生成知识补丁和证据索引', output: 'Knowledge Patch', gate: '不直接覆盖正式知识' },
      { humanAction: '复核可检索性和复用价值', aiAction: '模拟后续 Agent 检索并给出 Skill 建议', output: '回流资产', gate: '验证入口和来源存在' },
    ],
    handoff: '把确认后的补丁、证据和 Skill 改进建议回流到下一轮。',
    completionEvidence: ['事实变化 Delta', '经过人工裁决的 Knowledge Patch', '可检索的证据索引与 Skill 改进记录'],
  },
];

export const evidence: EvidenceRef[] = [
  { id: 'e-design-system', label: '设计系统主题与规范', source: 'src/themes/3dplaza-plm/DESIGN.md', verified: true, asOf: '2026-08-18', note: '仓库可读，证明规范资产存在，不证明全量页面已覆盖。' },
  { id: 'e-prototype-kit', label: '原型基座入口', source: 'src/prototypes/3dplaza-prototype-foundation', verified: true, asOf: '2026-08-18', note: '仓库存在可运行原型基座，不证明组件已在所有场景复用。' },
  { id: 'e-simple-mvp', label: '最小实践样例', source: '用户提供的当前进度快照', verified: false, asOf: '2026-08-18', note: '演示估计，待补可复核实践证据。' },
  { id: 'e-method-abstraction', label: '外部开源研发方法抽象', source: '用户指定的公开方法仓库只读快照', verified: true, asOf: '2026-08-18', note: '仅吸收对象主轴、编号交棒、人机门禁、回读与证据闭环；页面不继承其专有名词或系统状态。' },
];

export const toolAssets: ToolAsset[] = [
  { id: 'axhub-make', stageId: 'planning', name: 'Axhub Make 工作台', type: 'tool', status: 'ready', viewUrl: 'http://localhost:53817/?projectId=3dplaza', copyText: '打开 Axhub Make 工作台：http://localhost:53817/?projectId=3dplaza', note: '可打开工作台；安装和组织内复制命令尚未登记。' },
  { id: 'feishu-cli', stageId: 'intake', name: '飞书 CLI', type: 'tool', status: 'pending-evidence', note: '工具名已登记，安装命令和 GitHub 来源待补。' },
  { id: 'zentao-cli', name: '禅道 CLI / API', type: 'tool', status: 'pending-evidence', note: '现有禅道版本不支持 CLI，需要升级；因此 AI 自动操作、上下游对象接力和状态采集仍属于工具依赖。' },
  { id: 'zentao-user-requirement', stageId: 'intake', name: '禅道需求池 · 用户需求', type: 'tool', status: 'pending-evidence', note: '规划为原始诉求与价值判断的承载对象；真实字段和状态需在目标实例验证。' },
  { id: 'zentao-rd-requirement', stageId: 'planning', name: '禅道产品 · 研发需求', type: 'tool', status: 'pending-evidence', note: '规划为可实现、可测试的产品契约，并关联来源用户需求；真实关系能力待验证。' },
  { id: 'zentao-dev-task', stageId: 'build', name: '禅道项目 / 执行 · 开发任务', type: 'tool', status: 'pending-evidence', note: '规划为研发需求的实现拆解与开发证据入口；真实工作流待验证。' },
  { id: 'zentao-test-assets', stageId: 'verify', name: '禅道测试 · 用例 / 测试单 / 缺陷', type: 'tool', status: 'pending-evidence', note: '规划为验收覆盖、执行结果和缺陷复测证据链；真实字段与关系待验证。' },
  { id: 'design-system', stageId: 'planning', name: 'Design Token / 设计规范', type: 'document', status: 'ready', viewUrl: 'http://localhost:53817/?projectId=3dplaza&theme=3dplaza-plm', downloadPath: 'src/themes/3dplaza-plm/DESIGN.md', downloadUrl: designDownloadUrl, note: '可查看本地设计规范；页面覆盖仍按实践数据评估。' },
  { id: 'prototype-kit', stageId: 'planning', name: '原型组件库', type: 'prototype', status: 'ready', viewUrl: 'http://localhost:53817/?projectId=3dplaza&p=3dplaza-prototype-foundation', note: '可打开原型基座。' },
  { id: 'crami-docs', stageId: 'planning', name: 'Crami 组件文档 / 上下文', type: 'document', status: 'building', note: '真实研发使用 Crami；现有文档长期未更新，更新已安排。待形成可靠组件上下文后重构原型并再次验证开发交棒。' },
  { id: 'knowledge-base', stageId: 'planning', name: '云PLM 知识库', type: 'document', status: 'ready', viewUrl: 'http://localhost:53817/?projectId=3dplaza&doc=knowledge-base/README.md', downloadPath: 'src/resources/knowledge-base/README.md', downloadUrl: knowledgeDownloadUrl, note: '正式知识读取入口；写入必须经过确认。' },
  { id: 'context-read', stageId: 'build', name: '知识库读写 / 上下文 Skill', type: 'skill', status: 'building', viewUrl: 'http://localhost:53817/?projectId=3dplaza&doc=CONTEXT.md', downloadPath: 'src/resources/CONTEXT.md', downloadUrl: contextDownloadUrl, copyText: '先读 src/resources/CONTEXT.md，区分应该怎样与当前已实现；正式知识回写必须确认。', note: '上下文约定可读，业务 Skill 正文仍待沉淀。' },
  { id: 'war-room-spec', stageId: 'planning', name: '作战室数据与规格', type: 'document', status: 'building', viewUrl: 'http://localhost:53817/?projectId=3dplaza&p=ai-product-rd-command-center&spec=1', copyText: 'node scripts/check-app-ready.mjs /prototypes/ai-product-rd-command-center', note: '当前原型规格与验收入口。' },
  { id: 'minimum-practice', name: '全链路最小实践手册', type: 'document', status: 'ready', viewUrl: 'http://localhost:53817/?projectId=3dplaza&doc=execution/ai-product-rd-command-center/minimum-practice.md', downloadPath: 'src/resources/execution/ai-product-rd-command-center/minimum-practice.md', downloadUrl: minimumPracticeDownloadUrl, copyText: '以一条低风险真实需求验证：用户需求 → 研发需求 → 开发任务 → 测试用例/测试单/缺陷 → 版本与发布证据 → 知识回流。每次交棒只传编号、冻结版本和证据。', note: '已形成禅道对象映射、四段 SOP、交棒契约与完成定义。' },
  { id: 'agents-md', name: 'AGENTS.md', type: 'document', status: 'ready', downloadPath: 'AGENTS.md', downloadUrl: agentsDownloadUrl, note: '项目执行约束，作为协作上下文读取。' },
  { id: 'github-repo', stageId: 'build', name: 'Git / GitHub 仓库', type: 'github', status: 'pending-evidence', note: '仓库和 Git 流程存在，但本页面不虚构 GitHub URL。' },
  { id: 'test-cases', stageId: 'verify', name: '测试用例', type: 'evidence', status: 'empty', downloadPath: 'src/resources/execution/cases/', note: '目录预留，暂无正式用例正文。' },
  { id: 'test-evidence', stageId: 'verify', name: '测试证据', type: 'evidence', status: 'empty', downloadPath: 'src/resources/execution/evidence/', note: '目录预留，不能用功能基线已实现替代。' },
  { id: 'prd-spec', stageId: 'planning', name: 'PRD / Prototype Spec', type: 'document', status: 'building', note: '本原型输出契约；业务模块 Spec 需逐项建立。' },
  { id: 'design-sop', stageId: 'planning', name: '产品设计 SOP', type: 'skill', status: 'building', copyText: '读取目标、查证现状、展开方案、冻结规则、生成原型与验收、回写证据。', note: '本页面提供可复制的最小 SOP。' },
  { id: 'source-register', stageId: 'intake', name: '需求来源登记', type: 'document', status: 'pending-evidence', note: '来源登记模板待补。' },
  { id: 'minimum-demand-intake', stageId: 'intake', name: '需求清洗与入池 Skill', type: 'skill', status: 'ready', viewUrl: skillPlaybooks[0].viewUrl, downloadPath: 'src/resources/execution/ai-product-rd-command-center/skills/minimum-practice-demand-intake.md', downloadUrl: demandIntakeSkillDownloadUrl, copyText: skillPlaybooks[0].copyText, note: '最小实践 Skill 草案；只生成用户需求草稿，不执行真实写入。' },
  { id: 'minimum-product-contract', stageId: 'planning', name: '研发需求契约 Skill', type: 'skill', status: 'ready', viewUrl: skillPlaybooks[1].viewUrl, downloadPath: 'src/resources/execution/ai-product-rd-command-center/skills/minimum-practice-product-contract.md', downloadUrl: productContractSkillDownloadUrl, copyText: skillPlaybooks[1].copyText, note: '最小实践 Skill 草案；输出研发需求、原型、Spec 与验收契约。' },
  { id: 'minimum-development-delivery', stageId: 'build', name: '开发交付 Skill', type: 'skill', status: 'ready', viewUrl: skillPlaybooks[2].viewUrl, downloadPath: 'src/resources/execution/ai-product-rd-command-center/skills/minimum-practice-development-delivery.md', downloadUrl: developmentDeliverySkillDownloadUrl, copyText: skillPlaybooks[2].copyText, note: '最小实践 Skill 草案；按编号形成实现、自测与开发交接包。' },
  { id: 'minimum-qa-verify', stageId: 'verify', name: '测试验收 Skill', type: 'skill', status: 'ready', viewUrl: skillPlaybooks[3].viewUrl, downloadPath: 'src/resources/execution/ai-product-rd-command-center/skills/minimum-practice-qa-verify.md', downloadUrl: qaVerifySkillDownloadUrl, copyText: skillPlaybooks[3].copyText, note: '最小实践 Skill 草案；组织测试用例、缺陷复测和证据闭环。' },
  { id: 'git-workflow', stageId: 'build', name: 'Git 协作流程', type: 'github', status: 'building', copyText: '先检查 git status、确认改动范围，再按项目规则决定是否提交或推送。', note: '本地协作约定可复制，远程仓库链接待确认。' },
  { id: 'dev-handoff', stageId: 'build', name: '开发交接包', type: 'document', status: 'building', note: '初版上下文包对接和开发侧交棒验证已完成；待基于 Crami 重新生成开发可读交付包并二次评估。' },
  { id: 'knowledge-delta', stageId: 'verify', name: '知识回流 Delta', type: 'document', status: 'pending-evidence', note: '回流结构已规划，正式写入需确认。' },
];

export function buildLeaderHomeView(): LeaderHomeView {
  const stageRecord = (stageId: StageId) => stages.find((stage) => stage.id === stageId) ?? stages[1];

  return {
    title: 'AI 驱动产品研发全链路作战室',
    target: '跑通 AI 驱动产品设计 → 开发交棒实践闭环',
    prelude: {
      label: '需求汇入',
      note: '市场、售前、实施、文档、聊天与会议纪要作为需求规划的前置输入。',
    },
    stages: [
      {
        id: 'demand-planning', number: '01', title: '需求规划', status: '已规划', statusNote: '待深化实践', backingStageId: 'intake',
        summary: '承接可追溯的需求输入，形成可受理、可评审的规划起点。',
      },
      {
        id: 'product-design', number: '02', title: '产品设计', status: '当前重点', statusNote: '实践中', backingStageId: 'planning', campaignFocus: true,
        summary: '正在用真实产品需求持续验证产品设计方法、AI 辅助原型、Spec、产品上下文和设计资产复用。',
        detail: '需求统计看板已完成 · 型谱管理进行中',
      },
      {
        id: 'development-handoff', number: '03', title: '开发交棒', status: '初版验证完成', statusNote: '待迭代', backingStageId: 'planning', campaignFocus: true,
        summary: '产品侧已完成初版上下文包对接与开发交棒验证，真实反馈暴露出 Crami 组件体系适配 Gap。',
        detail: '初版上下文包已交棒 · 研发映射方案验证中',
      },
      {
        id: 'development-build', number: '04', title: '开发实现', status: '待深入验证', backingStageId: 'build',
        summary: '等待基于 Crami 的新开发可读交付包，继续验证真实研发实现。',
        detail: '主要等待新的开发可读交付包',
      },
      {
        id: 'test-verify', number: '05', title: '测试验证', status: '待实践', backingStageId: 'verify',
        summary: stageRecord('verify').summary,
      },
      {
        id: 'version-feedback', number: '06', title: '版本反馈', status: '待建设', backingStageId: 'verify',
        summary: '发布与业务验收产生的新事实回流知识库，成为下一轮研发上下文。',
      },
    ],
    buildLines: [
      {
        id: 'knowledge-governance', title: '知识库治理', status: '进行中',
        summary: '为各节点和角色 Skills 提供可信、可检索、可持续更新的上下文。',
        linkedStages: ['全链路上下文', '版本反馈回流'],
      },
      {
        id: 'skills-building', title: 'Skills 建设', status: '进行中',
        summary: 'Skills 与研发节点绑定建设，并随真实实践持续迭代。',
        currentFocus: '产品角色基础 Skills',
        linkedStages: ['产品 Skills', '开发 Skills', '测试 Skills'],
      },
    ],
    campaign: {
      title: '产品设计 → 开发交棒',
      productDesign: {
        status: '当前重点 · 实践中',
        completed: ['需求统计看板'],
        inProgress: ['型谱管理'],
        validates: ['产品设计方法', 'AI 辅助原型', 'Spec', '产品上下文', '设计资产复用'],
      },
      developmentHandoff: {
        status: '初版验证完成 · 方案验证中',
        completed: ['产品侧初版上下文包对接', '开发侧交棒验证'],
        feedbackBy: '开发侧戈路',
        finding: '当前原型前端使用 Vue / Ant Design，但真实研发组件体系是 Crami；初版已经能够交棒，但还不是最终期望的开发可读内容。',
        gap: 'Crami 文档已经更新，但原型基座应贴近当前技术栈还是保持技术中立，仍需通过映射层 PoC 裁决。',
        currentAction: 'Crami 文档已更新，原型可复用基座与研发映射层进入方案验证。',
        nextChain: ['Crami 文档已更新', '评估 A / B 路线', '需求看板 / 需求统计 PoC', '决定是否全面重构', '开发侧再次评估'],
      },
    },
    dependencies: [
      {
        id: 'crami-docs', title: 'Crami 文档与研发映射验证', status: '文档已更新 / 方案验证中',
        issue: '文档已具备重新验证条件，但原型基座与 Crami 的耦合程度尚未形成架构结论。',
        impacts: ['原型可复用基座', '研发映射层', '产品 → 开发交付包二次验证'],
      },
      {
        id: 'zentao-upgrade', title: '禅道版本升级', status: '存在工具依赖',
        issue: '现有禅道版本不支持 CLI，需要升级后才能继续建设上下游 AI 驱动链路。',
        impacts: ['AI 自动操作禅道', '上下游对象自动接力', '链路状态自动采集', 'Skills 与研发流程工具联动'],
      },
    ],
    nextActions: [
      '完成型谱管理产品设计实践',
      '推进产品角色基础 Skills 建设',
      '使用需求看板 / 需求统计开展原型研发交棒 PoC',
      '验证产品语义、Crami 映射与开发 AI 代码理解质量',
      '推进禅道升级，为上下游 AI 链路驱动准备条件',
    ],
    assetCategories: ['Skills', 'SOP', '知识库', '组件', '案例', '证据'],
  };
}

export const leaderHomeView = buildLeaderHomeView();

export const sourceContext = {
  capturedAt: '2026-08-18',
  label: '结构化演示数据 · 不代表实时系统状态',
  baselineRevision: baselineSource.revision,
  sourceNote: '链路基于仓库数据与外部开源方法的通用抽象；禅道对象映射属于规划，实践百分比来自用户快照。',
  sourceAssetsCount: sourceAssets.length,
  chainNodesCount: chainNodes.length,
};

export function stageById(stageId: StageId): StageRecord {
  return stages.find((stage) => stage.id === stageId) ?? stages[1];
}

export function assetsForStage(stageId: StageId): ToolAsset[] {
  return toolAssets.filter((asset) => asset.stageId === stageId || asset.stageId === undefined);
}

export function practicesForStage(stageId: StageId): PracticeItem[] {
  return practices.filter((item) => item.stageId === stageId);
}

export {
  campaignMilestones,
  productMethodStatus,
  warRoomPracticeAssets,
  currentPracticeFlow,
  sharedToolchainGap,
  prototypeHandoffDecision,
  warRoomUpdates,
} from './updates';
export type {
  CampaignMilestone,
  CapabilityStatus,
  CurrentPracticeFlow,
  ProductMethodRole,
  ProductMethodStatus,
  SharedToolchainGap,
  PrototypeHandoffDecision,
  PrototypeHandoffOption,
  WarRoomPracticeAsset,
  WarRoomUpdateRecord,
  WarRoomUpdateStatus,
} from './updates';
