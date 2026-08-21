import type {
  ChartSegment,
  HomeCardDefinition,
  LifecycleConfiguration,
  RequirementStatisticsRecord,
  RequirementTask,
  WorkflowItem,
} from './types';

export const rawRequirementLifecycle: LifecycleConfiguration = {
  objectType: '原始需求',
  version: '830-preset',
  states: [
    { id: 'raw-new', label: '新建', color: '#2f7fe5', order: 10, enabled: true },
    { id: 'raw-submitted', label: '已提交', color: '#d99000', order: 20, enabled: true },
    { id: 'raw-accepted', label: '已受理', color: '#22a06b', order: 30, enabled: true },
    { id: 'raw-rejected', label: '已拒绝', color: '#e63039', order: 40, enabled: true },
  ],
};

export const productRequirementLifecycle: LifecycleConfiguration = {
  objectType: '产品需求',
  version: '1030-preset',
  states: [
    { id: 'product-new', label: '新建', color: '#2f7fe5', order: 10, enabled: true },
    { id: 'product-accepted', label: '已受理', color: '#d99000', order: 20, enabled: true },
    { id: 'product-implemented', label: '已实现', color: '#22a06b', order: 30, enabled: true },
  ],
};

export const rawRequirementTypes = [
  { id: 'raw-customer', objectType: '原始需求', label: '客户诉求', value: 62, color: '#3979f9' },
  { id: 'raw-market', objectType: '原始需求', label: '市场反馈', value: 38, color: '#31d19a' },
  { id: 'raw-internal', objectType: '原始需求', label: '内部改进', value: 48, color: '#9474d0' },
] as const;

export const productRequirementTypes = [
  { id: 'product-feature', objectType: '产品需求', label: '功能开发', value: 35, color: '#0e7490' },
  { id: 'product-optimization', objectType: '产品需求', label: '性能优化', value: 31, color: '#6d5bd0' },
  { id: 'product-compliance', objectType: '产品需求', label: '合规适配', value: 22, color: '#b7791f' },
] as const;

export const requirementTasks: RequirementTask[] = [
  {
    id: 'rq-001', code: 'CX-PCD-YSXQ-2608001', name: '整车下电后娱乐系统待机功耗过高', objectType: '原始需求',
    role: '需求接收人', requirementTypeId: 'raw-customer', lifecycleStateId: 'raw-submitted',
    actions: [
      { key: 'accept', label: '接收', target: '我的原始需求' },
      { key: 'reject', label: '拒绝', target: '我的原始需求' },
    ],
    createdByMe: false, receivedByMe: true, updatedAt: '2026-08-11 10:32:18',
  },
  {
    id: 'rq-002', code: 'CX-PCD-YSXQ-2608002', name: '新能源车型热管理策略需要补充低温场景', objectType: '原始需求',
    role: '需求接收人', requirementTypeId: 'raw-market', lifecycleStateId: 'raw-submitted',
    actions: [
      { key: 'accept', label: '接收', target: '我的原始需求' },
      { key: 'reject', label: '拒绝', target: '我的原始需求' },
    ],
    createdByMe: false, receivedByMe: true, updatedAt: '2026-08-11 09:26:40',
  },
  {
    id: 'rq-003', code: 'CX-PCD-YSXQ-2608003', name: '海外车型仪表单位支持用户配置', objectType: '原始需求',
    role: '创建人', requirementTypeId: 'raw-internal', lifecycleStateId: 'raw-new',
    actions: [
      { key: 'edit', label: '编辑', target: '我的原始需求' },
      { key: 'submit', label: '提交', target: '我的原始需求' },
    ],
    createdByMe: true, receivedByMe: false, updatedAt: '2026-08-10 18:20:11',
  },
  {
    id: 'rq-004', code: 'CX-PCD-YSXQ-2608004', name: '车辆远程诊断结果增加故障树定位建议', objectType: '原始需求',
    role: '创建人', requirementTypeId: 'raw-customer', lifecycleStateId: 'raw-new',
    actions: [
      { key: 'edit', label: '编辑', target: '我的原始需求' },
      { key: 'submit', label: '提交', target: '我的原始需求' },
    ],
    createdByMe: true, receivedByMe: false, updatedAt: '2026-08-10 16:08:55',
  },
  {
    id: 'rq-005', code: 'CX-PCD-YSXQ-2607001', name: '座舱域控制器新增诊断日志导出能力', objectType: '原始需求',
    role: '创建人', requirementTypeId: 'raw-internal', lifecycleStateId: 'raw-accepted',
    actions: [{ key: 'view', label: '查看', target: '我的原始需求' }],
    createdByMe: true, receivedByMe: true, updatedAt: '2026-08-10 14:42:06',
  },
  {
    id: 'rq-006', code: 'CX-PCD-YSXQ-2607002', name: '整车能耗分析增加工况对比能力', objectType: '原始需求',
    role: '需求接收人', requirementTypeId: 'raw-market', lifecycleStateId: 'raw-rejected',
    actions: [{ key: 'view', label: '查看', target: '我的原始需求' }],
    createdByMe: false, receivedByMe: true, updatedAt: '2026-08-09 13:22:30',
  },
  {
    id: 'rq-007', code: 'CX-PCD-CPXQ-2608001', name: '泊车过程中动态障碍物紧急制动优化', objectType: '产品需求',
    role: '创建人', requirementTypeId: 'product-feature', lifecycleStateId: 'product-new', processState: 'new',
    actions: [
      { key: 'edit', label: '编辑', target: '我的产品需求' },
      { key: 'start-flow', label: '发起流程', target: '我的产品需求' },
    ],
    createdByMe: true, receivedByMe: false, updatedAt: '2026-08-09 10:12:44',
  },
  {
    id: 'rq-008', code: 'CX-PCD-CPXQ-2608002', name: '语音助手支持多音区连续对话', objectType: '产品需求',
    role: '创建人', requirementTypeId: 'product-optimization', lifecycleStateId: 'product-new', processState: 'new',
    actions: [
      { key: 'edit', label: '编辑', target: '我的产品需求' },
      { key: 'start-flow', label: '发起流程', target: '我的产品需求' },
    ],
    createdByMe: true, receivedByMe: false, updatedAt: '2026-08-08 17:18:09',
  },
  {
    id: 'rq-009', code: 'CX-PCD-CPXQ-2608003', name: '低温充电功率分配策略优化', objectType: '产品需求',
    role: '创建人', requirementTypeId: 'product-compliance', lifecycleStateId: 'product-new', processState: 'processing',
    actions: [{ key: 'view', label: '查看', target: '我的产品需求' }],
    createdByMe: true, receivedByMe: false, updatedAt: '2026-08-08 15:42:16',
  },
  {
    id: 'rq-010', code: 'CX-PCD-CPXQ-2608004', name: '车机账号支持跨车型权益同步', objectType: '产品需求',
    role: '创建人', requirementTypeId: 'product-feature', lifecycleStateId: 'product-accepted', processState: 'published',
    actions: [{ key: 'view', label: '查看', target: '我的产品需求' }],
    createdByMe: true, receivedByMe: false, updatedAt: '2026-08-07 11:08:32',
  },
  {
    id: 'rq-011', code: 'CX-PCD-CPXQ-2608005', name: '车身控制器休眠唤醒策略统一', objectType: '产品需求',
    role: '创建人', requirementTypeId: 'product-optimization', lifecycleStateId: 'product-implemented', processState: 'published',
    actions: [{ key: 'view', label: '查看', target: '我的产品需求' }],
    createdByMe: true, receivedByMe: false, updatedAt: '2026-08-06 16:34:20',
  },
];

export const homeCards: HomeCardDefinition[] = [
  { id: 'recent', label: '最近访问的对象' },
  { id: 'favorite', label: '我收藏的对象' },
  { id: 'progress', label: '项目进度总览-我负责的' },
  { id: 'rawRequirements', label: '我的原始需求' },
  { id: 'productRequirements', label: '我的产品需求' },
  { id: 'parts', label: '待发布的零组件' },
  { id: 'workflow', label: '流程评审' },
];

export const recentObjects = [
  { type: '零组件', name: 'RQ-Drive-2026-081', time: '2026-08-11 10:32:18' },
  { type: '产品', name: '智能座舱控制器/A.001', time: '2026-08-11 09:48:03' },
  { type: '原始需求', name: 'CX-PCD-YSXQ-2608001', time: '2026-08-10 18:26:55' },
];

export const favoriteObjects = [
  { type: '文件夹', name: '关键需求基线', time: '2026-08-09 16:21:39' },
  { type: '产品需求', name: 'CX-PCD-CPXQ-2608001', time: '2026-08-08 11:03:44' },
  { type: '产品', name: '新能源平台/B.002', time: '2026-08-06 14:47:54' },
];

export const pendingParts = [
  { type: '新增件', name: '座舱域控制器/A.001.001', time: '2026-08-11 10:17:59' },
  { type: '产品', name: 'GDT0010000022/A.001.001', time: '2026-08-11 09:41:17' },
  { type: '工艺过程件', name: 'r1mc/r1/A.001', time: '2026-08-10 16:58:40' },
  { type: '部品', name: '部件0001/A.001.001', time: '2026-08-10 10:14:16' },
];

export const workflowItems: WorkflowItem[] = [
  { id: 'wf-001', title: 'admin发布的项目计划发布审批流程', time: '2026-08-11 09:39:39', node: '项目经理审批', type: '正常', status: '待办' },
  { id: 'wf-002', title: '刘国栋发起的需求对象发布流程', time: '2026-08-10 14:54:50', node: '需求负责人确认', type: '代理', status: '待办' },
  { id: 'wf-003', relatedRequirementId: 'rq-009', title: '张帆发起的产品需求发布审批流程', time: '2026-08-10 13:22:16', node: '产品经理评审', type: '正常', status: '待办' },
  { id: 'wf-004', relatedRequirementId: 'rq-009', title: '低温充电策略会签流程', time: '2026-08-09 16:18:31', node: '动力域负责人会签', type: '正常', status: '待办' },
  { id: 'wf-005', relatedRequirementId: 'rq-010', title: '车机账号权益同步发布审批流程', time: '2026-08-07 15:32:08', node: '审批完成', type: '正常', status: '已完成' },
  { id: 'wf-006', relatedRequirementId: 'rq-010', title: '车机账号权益同步实现流程', time: '2026-08-12 16:20:08', node: '产品负责人确认', type: '正常', status: '待办' },
];

export const statisticObjectCards = [
  { key: 'project', label: '全部项目', value: '62' },
  { key: 'part', label: '全部零组件', value: '25,606' },
  { key: 'change', label: '全部变更', value: '56' },
  { key: 'document', label: '全部图文档', value: '893' },
  { key: 'task', label: '全部任务', value: '519' },
  { key: 'issue', label: '全部问题', value: '41' },
  { key: 'risk', label: '全部风险', value: '47' },
  { key: 'requirement', label: '全部需求', value: '236' },
] as const;

export const rawLifecycleCounts: Record<string, number> = {
  'raw-new': 26,
  'raw-submitted': 31,
  'raw-accepted': 78,
  'raw-rejected': 13,
};

export const productFlow: ChartSegment[] = [
  { key: 'new', label: '新建', value: 24, color: '#2f7fe5' },
  { key: 'processing', label: '流程中', value: 18, color: '#7a5af8' },
  { key: 'published', label: '已发布', value: 46, color: '#22a06b' },
];

export const productLifecycleCounts: Record<string, number> = {
  'product-new': 24,
  'product-accepted': 36,
  'product-implemented': 28,
};

export const rawRequirementRelation: ChartSegment[] = [
  { key: 'linked', label: '已关联产品需求', value: 96, color: '#135ae8' },
  { key: 'unlinked', label: '未关联产品需求', value: 52, color: '#d99000' },
];

export const trendMonths = ['2月', '3月', '4月', '5月', '6月', '7月', '8月'];
export const rawTrend = [12, 18, 16, 25, 22, 30, 25];
export const productTrend = [8, 10, 12, 11, 15, 14, 18];

type CountEntry<T extends string> = readonly [T, number];

function sequenceFromCounts<T extends string>(entries: readonly CountEntry<T>[]): T[] {
  return entries.flatMap(([value, count]) => Array.from({ length: count }, () => value));
}

function monthSequence(counts: readonly number[]): string[] {
  return counts.flatMap((count, index) => Array.from({ length: count }, (_, offset) => {
    const month = String(index + 2).padStart(2, '0');
    const day = String((offset % 26) + 1).padStart(2, '0');
    return `2026-${month}-${day}`;
  }));
}

const statisticDepartments = sequenceFromCounts([
  ['product', 78],
  ['research', 64],
  ['marketing', 52],
  ['service', 42],
] as const);
const statisticPriorities = sequenceFromCounts([
  ['high', 92],
  ['medium', 101],
  ['low', 43],
] as const);
const statisticProposers = ['李敏', '王晨', '陈曦', '赵磊'];
const statisticCreators = ['张帆', '刘国栋', '周宁', '林浩'];

function buildStatisticRecords(): RequirementStatisticsRecord[] {
  const rawTypes = sequenceFromCounts([
    ['raw-customer', 62],
    ['raw-market', 38],
    ['raw-internal', 48],
  ] as const);
  const productTypes = sequenceFromCounts([
    ['product-feature', 35],
    ['product-optimization', 31],
    ['product-compliance', 22],
  ] as const);
  const rawStates = sequenceFromCounts([
    ['raw-new', 26],
    ['raw-submitted', 31],
    ['raw-accepted', 78],
    ['raw-rejected', 13],
  ] as const);
  const productStates = sequenceFromCounts([
    ['product-new', 24],
    ['product-accepted', 36],
    ['product-implemented', 28],
  ] as const);
  const productProcesses = sequenceFromCounts([
    ['new', 24],
    ['processing', 18],
    ['published', 46],
  ] as const);
  const rawLinked = sequenceFromCounts([
    ['linked', 96],
    ['unlinked', 52],
  ] as const).map((value) => value === 'linked');
  const rawDates = monthSequence([12, 18, 16, 25, 22, 30, 25]);
  const productDates = monthSequence([8, 10, 12, 11, 15, 14, 18]);
  const records: RequirementStatisticsRecord[] = [];
  let rawIndex = 0;
  let productIndex = 0;

  for (let index = 0; index < 236; index += 1) {
    const isRaw = index < 148;
    const localIndex = isRaw ? rawIndex : productIndex;
    const objectType = isRaw ? '原始需求' : '产品需求';
    const objectCode = isRaw ? 'YSXQ' : 'CPXQ';
    const requirementTypeId = isRaw ? rawTypes[rawIndex] : productTypes[productIndex];
    const lifecycleStateId = isRaw ? rawStates[rawIndex] : productStates[productIndex];
    const createdAt = isRaw ? rawDates[rawIndex] : productDates[productIndex];
    records.push({
      id: `stat-rq-${String(index + 1).padStart(4, '0')}`,
      code: `CX-PCD-${objectCode}-${createdAt.slice(2, 7).replace('-', '')}${String((localIndex % 999) + 1).padStart(3, '0')}`,
      name: `${objectType}示例 ${String(localIndex + 1).padStart(3, '0')}`,
      objectType,
      requirementTypeId,
      lifecycleStateId,
      processState: isRaw ? undefined : productProcesses[productIndex],
      proposer: statisticProposers[index % statisticProposers.length],
      creator: statisticCreators[(index + 1) % statisticCreators.length],
      department: statisticDepartments[index],
      priority: statisticPriorities[index],
      createdAt,
      linkedProductRequirement: isRaw ? rawLinked[rawIndex] : undefined,
    });
    if (isRaw) rawIndex += 1;
    else productIndex += 1;
  }
  return records;
}

// 仅用于原型演示和筛选联动验证，不代表测试或生产数据。
export const requirementStatisticsRecords = buildStatisticRecords();

// 分析维度夹具：仅用于原型演示，数量会随当前对象/类型筛选按比例缩放。
// 基础总量均为 236，与全部需求总量保持一致。
export const requirementDepartmentDistribution: ChartSegment[] = [
  { key: 'department-product', label: '产品部', value: 78, color: '#3979f9' },
  { key: 'department-research', label: '研发部', value: 64, color: '#31d19a' },
  { key: 'department-marketing', label: '市场部', value: 52, color: '#9474d0' },
  { key: 'department-service', label: '客户服务部', value: 42, color: '#f4bd43' },
];

export const requirementPriorityDistribution: ChartSegment[] = [
  { key: 'priority-high', label: '高优先级', value: 92, color: '#e63039' },
  { key: 'priority-medium', label: '中优先级', value: 101, color: '#d99000' },
  { key: 'priority-low', label: '低优先级', value: 43, color: '#2f7fe5' },
];

export const requirementSourceDistribution: ChartSegment[] = [
  { key: 'source-customer', label: '客户反馈', value: 72, color: '#135ae8' },
  { key: 'source-market', label: '市场洞察', value: 64, color: '#0e7490' },
  { key: 'source-internal', label: '内部改进', value: 58, color: '#6d5bd0' },
  { key: 'source-compliance', label: '合规 / 法规', value: 42, color: '#b7791f' },
];

export const requirementClosureTrend = [
  { period: '2月', onTimeClosed: 4, delayedClosed: 2, open: 4, closeRate: 40, onTimeRate: 25 },
  { period: '3月', onTimeClosed: 8, delayedClosed: 3, open: 4, closeRate: 52.7, onTimeRate: 40 },
  { period: '4月', onTimeClosed: 10, delayedClosed: 4, open: 4, closeRate: 55.6, onTimeRate: 38.9 },
  { period: '5月', onTimeClosed: 13, delayedClosed: 4, open: 4, closeRate: 61.9, onTimeRate: 47.6 },
  { period: '6月', onTimeClosed: 17, delayedClosed: 5, open: 4, closeRate: 65.4, onTimeRate: 50 },
  { period: '7月', onTimeClosed: 22, delayedClosed: 6, open: 12, closeRate: 70, onTimeRate: 55 },
  { period: '8月', onTimeClosed: 11, delayedClosed: 3, open: 4, closeRate: 77.8, onTimeRate: 61.1 },
];
