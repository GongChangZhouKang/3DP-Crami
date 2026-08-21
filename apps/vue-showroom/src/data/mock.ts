export type Lifecycle = '设计中' | '审核中' | '已发布' | '已归档';

export interface PartRecord {
  key: string;
  code: string;
  name: string;
  version: string;
  lifecycle: Lifecycle;
  category: string;
  quantity: number;
  unit: string;
  owner: string;
  updatedAt: string;
  description: string;
}

export const partTree = [
  {
    key: 'assembly', value: 'assembly', title: '演示总成', children: [
      { key: 'drive', value: 'drive', title: '驱动模块' },
      { key: 'control', value: 'control', title: '控制模块' },
      { key: 'structure', value: 'structure', title: '结构件' },
    ],
  },
  {
    key: 'standard', value: 'standard', title: '标准件库', children: [
      { key: 'fastener', value: 'fastener', title: '紧固件' },
      { key: 'bearing', value: 'bearing', title: '轴承与导向件' },
    ],
  },
];

export const parts: PartRecord[] = [
  { key: '1', code: 'DP-ASM-1001', name: '演示驱动总成', version: 'A.3', lifecycle: '已发布', category: 'drive', quantity: 1, unit: '套', owner: '林工', updatedAt: '2026-07-28', description: '用于展示产品结构、版本与生命周期状态的脱敏模拟对象。' },
  { key: '2', code: 'DP-CTL-2042', name: '控制接口模块', version: 'B.1', lifecycle: '设计中', category: 'control', quantity: 1, unit: '件', owner: '周工', updatedAt: '2026-07-27', description: '包含接口与控制逻辑占位，不对应任何真实企业产品。' },
  { key: '3', code: 'DP-STR-3318', name: '主承载框架', version: 'A.2', lifecycle: '审核中', category: 'structure', quantity: 1, unit: '件', owner: '陈工', updatedAt: '2026-07-26', description: '用于宽表、详情 Drawer 与变更影响范围演示。' },
  { key: '4', code: 'DP-FAS-0416', name: '内六角紧固件 M8×20', version: 'S.1', lifecycle: '已发布', category: 'fastener', quantity: 12, unit: '件', owner: '标准库', updatedAt: '2026-07-24', description: '通用模拟标准件。' },
  { key: '5', code: 'DP-BRG-6205', name: '深沟球轴承 6205', version: 'S.2', lifecycle: '已发布', category: 'bearing', quantity: 2, unit: '件', owner: '标准库', updatedAt: '2026-07-23', description: '通用模拟标准件。' },
  { key: '6', code: 'DP-DRV-1180', name: '传动连接轴', version: 'C.1', lifecycle: '已归档', category: 'drive', quantity: 1, unit: '件', owner: '林工', updatedAt: '2026-07-20', description: '归档状态示例。' },
  { key: '7', code: 'DP-CTL-2099', name: '信号转换单元', version: 'A.1', lifecycle: '设计中', category: 'control', quantity: 2, unit: '件', owner: '周工', updatedAt: '2026-07-19', description: '设计中状态示例。' },
  { key: '8', code: 'DP-STR-3390-LONG-CODE', name: '侧向维护防护板（加长名称示例）', version: 'A.4', lifecycle: '审核中', category: 'structure', quantity: 2, unit: '件', owner: '陈工', updatedAt: '2026-07-18', description: '用于验证超长编号、名称省略与 Tooltip。' },
];

export const processSteps = [
  { key: '10', sequence: '10', name: '来料与图纸确认', resource: '检验工位', tooling: '通用量具', workTime: 12, status: '已完成' },
  { key: '20', sequence: '20', name: '基准面加工', resource: '加工中心 A', tooling: '定位夹具 A', workTime: 45, status: '进行中' },
  { key: '30', sequence: '30', name: '孔系精加工', resource: '加工中心 B', tooling: '钻孔夹具 B', workTime: 38, status: '待开始' },
  { key: '40', sequence: '40', name: '清洗与终检', resource: '清洗检验线', tooling: '检验工装 C', workTime: 18, status: '待开始' },
];

export const projectTree = [
  {
    key: 'p1', code: 'PJ-DEMO-01', name: '模块升级演示项目', phase: '设计验证', progress: 64, owner: '项目经理甲', milestone: '样机评审', risk: '中', due: '2026-09-18', children: [
      { key: 't11', code: 'TK-110', name: '产品结构冻结', phase: '设计', progress: 90, owner: '设计负责人', milestone: '结构冻结', risk: '低', due: '2026-08-12' },
      { key: 't12', code: 'TK-120', name: '工艺路线评审', phase: '工艺', progress: 55, owner: '工艺负责人', milestone: '工艺会签', risk: '中', due: '2026-08-26' },
    ],
  },
  {
    key: 'p2', code: 'PJ-DEMO-02', name: '控制单元验证项目', phase: '计划', progress: 28, owner: '项目经理乙', milestone: '方案确认', risk: '高', due: '2026-10-08', children: [
      { key: 't21', code: 'TK-210', name: '接口需求确认', phase: '需求', progress: 72, owner: '系统负责人', milestone: '需求基线', risk: '中', due: '2026-08-20' },
    ],
  },
];

export const changes = [
  { key: 'c1', code: 'ECN-DEMO-0008', title: '驱动总成接口尺寸优化', type: '设计变更', status: '审批中', initiator: '设计负责人', node: '工艺会签', affected: 6, updatedAt: '2026-07-29' },
  { key: 'c2', code: 'ECR-DEMO-0012', title: '控制模块替代件评估', type: '变更申请', status: '待补充', initiator: '产品负责人', node: '影响分析', affected: 3, updatedAt: '2026-07-28' },
  { key: 'c3', code: 'ECN-DEMO-0015', title: '结构件表面处理说明修订', type: '设计变更', status: '已完成', initiator: '工艺负责人', node: '结束', affected: 4, updatedAt: '2026-07-26' },
];

export const lifecycleColor: Record<string, string> = {
  设计中: 'processing', 审核中: 'warning', 已发布: 'success', 已归档: 'default',
  审批中: 'processing', 待补充: 'warning', 已完成: 'success',
  进行中: 'processing', 待开始: 'default',
};
