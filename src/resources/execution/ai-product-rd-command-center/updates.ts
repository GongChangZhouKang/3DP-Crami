export type WarRoomUpdateStatus = '完成' | '进行中' | '规划中' | '待启动' | '受阻' | '准备建设' | '已打通' | '方案验证中';

export interface WarRoomUpdateRecord {
  id: string;
  date: string;
  domain: string;
  title: string;
  status: WarRoomUpdateStatus;
  statusNote?: string;
  summary: string;
  conclusions: string[];
  impact: string;
  nextStep: string;
}

export interface ProductMethodRole {
  id: string;
  name: string;
  responsibility: string;
}

export interface ProductMethodStatus {
  title: string;
  status: WarRoomUpdateStatus;
  statusNote: string;
  summary: string;
  acceptanceEvidence: string[];
  excludedFromP0: string[];
  roles: ProductMethodRole[];
}

export interface CampaignMilestone {
  id: string;
  title: string;
  status: WarRoomUpdateStatus;
  statusNote: string;
  goal: string;
  scope: string;
  prerequisite: string;
  agent: string;
  mode: string;
  reverseChain?: string[];
}

export type CapabilityStatus = '已完成' | '已形成 / 可复用' | '准备建设 / P0 起步阶段' | '基础能力已打通 / 可用';

export interface WarRoomPracticeAsset {
  id: string;
  layer: '产品方法资产' | '产品 Skill 实践' | '测试方法资产' | '测试 Skill' | '工程底座';
  title: string;
  status: CapabilityStatus;
  summary: string;
  source?: string;
  validation?: string;
  currentScope?: string;
  nextStep?: string;
  boundary?: string;
}

export interface CurrentPracticeFlow {
  nodes: Array<{ id: string; label: string; status?: string }>;
  publishBranch: { label: string; status: string; nodes: string[] };
  manualGap: string;
}

export interface SharedToolchainGap {
  title: string;
  currentStatus: string;
  targetStatus: string;
  summary: string;
  consumers: string[];
  boundary: string;
}

export interface PrototypeHandoffOption {
  id: 'route-a' | 'route-b';
  title: string;
  status: '待验证';
  summary: string;
  advantages: string[];
  risks: string[];
}

export interface PrototypeHandoffDecision {
  title: string;
  status: '方案验证中';
  statusNote: string;
  currentEvent: string;
  coreQuestion: string;
  riskLevel: '中 / 架构决策风险';
  options: PrototypeHandoffOption[];
  currentTendency: string;
  targetStructure: string[];
  principle: string;
  nextValidation: string;
  pocSamples: string[];
  validationQuestions: string[];
}

export const productMethodStatus: ProductMethodStatus = {
  title: 'plm-prd P0',
  status: '完成',
  statusNote: '验收通过',
  summary: 'PLM / 3DP 产品需求方法层已与事实裁决层、工程执行层完成职责拆分并正式收口。',
  acceptanceEvidence: [
    '本地 write-prd 仿制入口已删除',
    'plm-prd 已成为独立的 PLM / 3DP 产品方法层',
    '$write-prd 已回归 Axhub Make 工程执行层',
    'zhanghang-twin 仅增加薄路由，不吸收 PRD 方法',
    'plm-fayan 事实裁决职责与既有 handoff contract 未被污染',
    '3 个 Skill validator 通过',
    '2 个路由 Case 通过',
    'git diff --check 通过',
    'OneOS 未被修改',
  ],
  excludedFromP0: [
    '自动版本号',
    '定稿 baseline',
    'annotation 同步',
    'PRD 固定文件路径',
    '自动 KB 写入',
    '发布',
    '开发交棒',
  ],
  roles: [
    { id: 'zhanghang-twin', name: 'zhanghang-twin', responsibility: '任务理解 / 编排' },
    { id: 'plm-fayan', name: 'plm-fayan', responsibility: '事实与规则裁决' },
    { id: 'plm-prd', name: 'plm-prd', responsibility: '产品需求表达方法' },
    { id: 'axhub-make', name: 'Axhub Make', responsibility: '工程执行' },
  ],
};

export const campaignMilestones: CampaignMilestone[] = [
  {
    id: 'plm-prd-p0',
    title: 'P0 · plm-prd',
    status: '完成',
    statusNote: '验收通过',
    goal: '完成 PLM / 3DP PRD 方法层拆分。',
    scope: 'P0 已收口，不继续扩展产品方法层。',
    prerequisite: '—',
    agent: '—',
    mode: '—',
  },
  {
    id: 'plm-prd-p1',
    title: 'P1 · 需求定稿 Gate + KB Writeback Gate',
    status: '规划中',
    statusNote: '待启动',
    goal: '建立知识回流 Gate。',
    scope: '只设计契约和 Gate，不自动写 KB。',
    prerequisite: 'plm-prd P0 已完成',
    agent: 'Codex',
    mode: 'Plan',
    reverseChain: [
      'PRD / 原型 / 评审',
      '新的确认结论',
      '需求定稿 Gate',
      '知识库候选',
      'plm-fayan approved',
      'KB Writeback Gate',
      '知识库',
    ],
  },
];

export const warRoomPracticeAssets: WarRoomPracticeAsset[] = [
  {
    id: 'autoprd-template',
    layer: '产品方法资产',
    title: '华天 PRD 模板（AutoPRD）',
    status: '已形成 / 可复用',
    summary: '由现有需求规格说明书模板与高质量 PRD 样例梳理形成的产品需求方法资产。',
    source: 'PBI 功能需求规格说明书及现有高质量 PRD 样例',
    validation: '已完成模板与样例梳理',
    boundary: 'AutoPRD 是 PRD 模板 / 方法资产，不等同于 plm-prd Skill。',
  },
  {
    id: 'plm-prd-real-demand',
    layer: '产品 Skill 实践',
    title: 'plm-prd P0 真实需求验证',
    status: '已完成',
    summary: '保持完成 / 验收通过，并已在真实“需求看板和统计”场景生成对应 PRD。',
    source: '需求看板和统计',
    validation: '需求看板和统计 PRD 已生成',
    currentScope: '需求 → plm-prd → PRD → 人工推动进入后续研发流程',
    nextStep: '继续保持人工驱动，等待禅道 CLI 贯通后再规划自动建立研发需求。',
    boundary: '禅道 CLI 尚未贯通，不降低 plm-prd P0 验收状态。',
  },
  {
    id: 'test-case-template',
    layer: '测试方法资产',
    title: '测试用例模板',
    status: '已形成 / 可复用',
    summary: '基于真实测试材料整理形成的测试设计方法资产。',
    source: '3DP 工艺管理 → 工艺设计真实测试用例',
    validation: '已基于需求看板和统计生成测试用例',
    boundary: '模板用于测试设计与归档，不代表自动执行或自动判定。',
  },
  {
    id: 'aototest',
    layer: '测试 Skill',
    title: 'AotoTest',
    status: '准备建设 / P0 起步阶段',
    summary: '测试侧能力建设的起步项，先验证从需求和原型上下文生成测试用例。',
    currentScope: '用例生成 / 原型联动 / 文档归档',
    nextStep: '测试用例评审机制 / 禅道 CLI / 自动录入',
    boundary: '暂不自动执行测试、自动回归、自动缺陷判定、自动发布或自动修改需求。',
  },
  {
    id: 'prototype-object-storage',
    layer: '工程底座',
    title: '原型上下文托管 / 对象存储',
    status: '基础能力已打通 / 可用',
    summary: '基于本地主机搭建对象存储，用于原型及相关上下文的托管、访问和复用。',
    validation: '作战室、需求看板原型、需求统计原型已实际发布',
    currentScope: '基础托管和发布链路已跑通，不描述为完整生产级发布平台。',
    nextStep: '继续作为研发、测试和评审的共享上下文入口。',
  },
];

export const currentPracticeFlow: CurrentPracticeFlow = {
  nodes: [
    { id: 'autoprd', label: 'PRD 方法资产 · AutoPRD', status: '已形成 / 可复用' },
    { id: 'plm-prd', label: 'plm-prd', status: '完成 / 验收通过' },
    { id: 'demand-prd', label: '需求看板和统计 PRD', status: '已生成' },
    { id: 'demand-prototype', label: '需求看板和统计原型', status: '已验证' },
    { id: 'test-template', label: '测试用例模板', status: '已形成 / 可复用' },
    { id: 'aototest-generation', label: 'AotoTest / 用例生成', status: '准备建设 / P0 起步' },
    { id: 'test-case', label: '测试用例', status: '已生成' },
  ],
  publishBranch: {
    label: '对象存储发布',
    status: '基础能力已打通 / 可用',
    nodes: ['Axhub Make / 本地工程', '原型与上下文', '对象存储', '可访问发布地址', '研发 / 测试 / 评审复用'],
  },
  manualGap: '研发需求 → 禅道、测试用例 → 禅道当前人工驱动 / CLI 待贯通。',
};

export const sharedToolchainGap: SharedToolchainGap = {
  title: '禅道 CLI 贯通',
  currentStatus: '人工驱动',
  targetStatus: 'CLI 自动化',
  summary: '这是产品与测试共同依赖的工程执行能力，不属于 plm-prd 或 AotoTest 的方法层实现。',
  consumers: ['plm-prd → 研发需求', 'AotoTest → 测试用例'],
  boundary: '本轮只展示共同缺口和目标状态，不实施 CLI 贯通或自动录入。',
};

export const prototypeHandoffDecision: PrototypeHandoffDecision = {
  title: '原型 → 研发交棒基座',
  status: '方案验证中',
  statusNote: '中 / 架构决策风险',
  currentEvent: 'Crami 文档更新，开始评估原型可复用基座重构。',
  coreQuestion: '原型应多大程度绑定当前研发组件及前端技术栈？',
  riskLevel: '中 / 架构决策风险',
  options: [
    {
      id: 'route-a',
      title: 'A · Crami 对齐型基座',
      status: '待验证',
      summary: '根据最新 Crami 文档重构原型基础组件和页面基座，使 Axhub Make / 原型生成结果更接近当前研发体系。',
      advantages: ['研发落地成本较低', '开发更容易理解和复用', 'AI 下游实现准确性可能更高'],
      risks: ['原型层与 Crami / 前端技术体系强绑定', 'Crami 升级持续影响原型基座', '未来技术栈变化时迁移成本增加', '产品设计资产可能演变成研发实现资产'],
    },
    {
      id: 'route-b',
      title: 'B · 技术中立 + 映射驱动',
      status: '待验证',
      summary: '原型侧保持产品语义，通过独立组件 / 模式映射关系，让下游开发 AI 理解 Crami、Vue 或其他实现。',
      advantages: ['产品原型与具体前端技术栈解耦', '技术栈变化时主要调整映射层', '产品设计资产生命周期更长'],
      risks: ['需要建设和维护映射层', 'AI 转换存在语义损失风险', '原型与研发代码可能产生漂移', '映射规则质量直接影响交棒质量'],
    },
  ],
  currentTendency: '语义基座 + Crami 映射的“受控耦合”路线。',
  targetStructure: ['产品语义 / Design System', '原型可复用基座', '标准组件 / 交互模式', '组件映射层', '当前：Crami', '未来：其他前端实现', '开发 AI'],
  principle: '原型可以主动适配当前研发体系，但不要让 Crami 成为产品设计语义的唯一事实模型。',
  nextValidation: '原型研发交棒 PoC：先用真实原型做小范围验证，再决定是否开展原型基座全面重构。',
  pocSamples: ['需求看板', '需求统计'],
  validationQuestions: ['原型是否更符合研发阅读习惯？', 'Crami 组件是否能够稳定映射？', '开发 AI 是否能生成符合研发习惯的代码？', '产品语义是否因技术栈绑定而损失？', '未来替换映射关系的成本如何？'],
};

const warRoomUpdateRecords: WarRoomUpdateRecord[] = [
  {
    id: '2026-08-20-plm-prd-p0',
    date: '2026-08-20',
    domain: 'Skills / 产品方法层',
    title: 'plm-prd P0 验收通过',
    status: '完成',
    summary: '完成 PLM/3DP PRD 方法层与事实裁决层、工程执行层的职责拆分。',
    conclusions: [
      'plm-fayan 负责事实与规则裁决；',
      'plm-prd 负责产品需求表达方法；',
      'Axhub Make 负责工程执行；',
      'zhanghang-twin 维持任务理解与薄路由。',
    ],
    impact: '产品侧基础 Skills 架构边界首次稳定，可开始建设从 PRD / 原型 / 评审结果回流知识库的反向链路。',
    nextStep: 'P1：设计需求定稿 Gate 与 KB Writeback Gate。',
  },
  {
    id: '2026-08-20-autoprd-formed',
    date: '2026-08-20',
    domain: '产品方法资产',
    title: '华天 PRD 模板形成',
    status: '完成',
    summary: '完成现有需求规格说明书模板及高质量 PRD 样例梳理，形成可复用的“华天 PRD 模板（AutoPRD）”。',
    conclusions: ['AutoPRD 定位为 PRD 模板 / 方法资产。', 'AutoPRD 与 plm-prd Skill 保持分层，不合并成同一层能力。'],
    impact: '为 plm-prd 提供稳定的 PRD 方法资产基础。',
    nextStep: '继续在真实产品需求中复用模板并保留人工评审。',
  },
  {
    id: '2026-08-20-plm-prd-real-demand',
    date: '2026-08-20',
    domain: 'Skills / 产品链路',
    title: 'plm-prd 完成真实需求验证',
    status: '完成',
    summary: '基于“需求看板和统计”生成实际 PRD，验证 plm-prd P0 在真实需求场景中的使用。',
    conclusions: ['plm-prd P0 继续保持完成 / 验收通过。', '真实链路已跑通：需求 → plm-prd → PRD。', '研发交棒当前由人工推动。'],
    impact: '产品需求方法能力已从 Skill 建设进入真实场景验证。',
    nextStep: '等待禅道 CLI 贯通后，再规划自动建立禅道研发需求。',
  },
  {
    id: '2026-08-20-test-template-formed',
    date: '2026-08-20',
    domain: '测试方法资产',
    title: '测试用例模板形成',
    status: '完成',
    summary: '基于 3DP 工艺管理-工艺设计真实测试用例整理形成测试用例模板，并基于“需求看板和统计”完成测试用例生成验证。',
    conclusions: ['测试用例模板已形成 / 可复用。', '需求看板和统计测试用例已生成。'],
    impact: '产品需求向测试设计的最小链路已经开始跑通。',
    nextStep: '在 AotoTest P0 起步阶段继续验证需求与原型联动生成。',
  },
  {
    id: '2026-08-20-aototest-start',
    date: '2026-08-20',
    domain: 'Skills / 测试能力',
    title: 'AotoTest 启动规划',
    status: '准备建设',
    summary: '新增测试侧能力建设项 AotoTest，当前进入 P0 起步阶段。',
    conclusions: ['当前范围：测试用例生成、原型上下文联动、测试用例文档归档。', '不包含自动测试执行、自动回归、自动缺陷判定、自动发布或自动修改需求。'],
    impact: '测试侧开始形成独立的用例生成方法能力，与产品 Skill 和禅道执行能力保持分层。',
    nextStep: '测试用例评审机制 / 禅道 CLI / 自动录入。',
  },
  {
    id: '2026-08-20-prototype-object-storage',
    date: '2026-08-20',
    domain: '工程底座 / 发布',
    title: '原型对象存储发布链路打通',
    status: '已打通',
    summary: '完成基于本地主机的对象存储搭建，用于原型上下文托管。',
    conclusions: ['基础托管和发布链路已跑通。', '当前已发布：AI 驱动产品研发作战室、需求看板原型、需求统计原型。'],
    impact: '原型可以脱离本地开发环境形成共享访问入口，为研发、测试和评审复用上下文。',
    nextStep: '继续维护基础发布入口，不将其描述为完整生产级发布平台。',
  },
  {
    id: '2026-08-20-crami-handoff-base-evaluation',
    date: '2026-08-20',
    domain: '原型 / 研发交棒',
    title: 'Crami 文档更新，原型研发交棒基座进入方案验证',
    status: '方案验证中',
    statusNote: '中 / 架构决策风险',
    summary: '开发侧反馈 Crami 文档更新，计划重新评估现有原型可复用基座，使原型生成结果更符合研发习惯和代码可读性。',
    conclusions: [
      '路线 A：进一步贴近当前 Crami / 前端技术体系。',
      '路线 B：保持技术中立，通过组件语义映射驱动下游开发 AI。',
      '当前倾向：语义基座 + Crami 映射的受控耦合路线，A / B 均未形成最终架构结论。',
    ],
    impact: '原型 → 开发之间需要明确产品语义、标准组件与研发实现之间的映射层，避免把“原型 = Crami”提前写成事实。',
    nextStep: '使用需求看板、需求统计开展原型研发交棒 PoC，再决定是否开展原型基座全面重构。',
  },
];

export const warRoomUpdates = [...warRoomUpdateRecords].sort((a, b) => b.date.localeCompare(a.date));
