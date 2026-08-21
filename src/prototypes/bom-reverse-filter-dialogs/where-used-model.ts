export type BomViewType = 'Design' | 'Process';
export type ReferenceScope = 'direct' | 'all' | 'upto';

export type BomIdentity = {
  code: string;
  name: string;
  version: string;
  viewType: BomViewType;
};

export type BomUsageRow = {
  usageId: string;
  parent: BomIdentity;
  child: BomIdentity;
  depth: number;
  quantity: number;
  position: string;
  findNumber: string;
  lifecycle: string;
  checkout: string;
  effectiveRange: string;
  pathId: string;
  pathLabel: string;
  direct: boolean;
  mappingStatus: 'mapped' | 'pending';
};

export type UpstreamPath = {
  pathId: string;
  directUsageId: string;
  nodes: BomIdentity[];
  topProduct: BomIdentity;
};

export type ViewMapping = {
  sourceView: BomViewType;
  targetView: BomViewType;
  label: string;
  status: 'confirmed' | 'pending';
};

export type WorkbenchViewTab = BomViewType | 'all';

export const WORKBENCH_ANCHOR: BomIdentity = {
  code: '0001X',
  name: '伺服电机总成',
  version: 'Rev.03',
  viewType: 'Design',
};

const DESIGN_PATH: UpstreamPath = {
  pathId: 'path-drive-design',
  directUsageId: 'usage-drive-design',
  nodes: [
    { code: '0002A', name: '驱动模块', version: 'A.001', viewType: 'Design' },
    { code: '0004C', name: '伺服系统', version: 'A.002', viewType: 'Design' },
    { code: '0005D', name: '整机', version: 'A.001', viewType: 'Design' },
  ],
  topProduct: { code: '0005D', name: '整机', version: 'A.001', viewType: 'Design' },
};

const PROCESS_PATH: UpstreamPath = {
  pathId: 'path-drive-process',
  directUsageId: 'usage-drive-process',
  nodes: [
    { code: '0002A', name: '驱动模块', version: 'P.001', viewType: 'Process' },
    { code: '0007M', name: '电机制造单元', version: 'P.003', viewType: 'Process' },
    { code: '0005D', name: '整机', version: 'A.001', viewType: 'Design' },
  ],
  topProduct: { code: '0005D', name: '整机', version: 'A.001', viewType: 'Design' },
};

const AXIS_PATH: UpstreamPath = {
  pathId: 'path-axis-design',
  directUsageId: 'usage-axis-design',
  nodes: [
    { code: '0003B', name: '轴系总成', version: 'A.001', viewType: 'Design' },
    { code: '0005D', name: '整机', version: 'A.001', viewType: 'Design' },
  ],
  topProduct: { code: '0005D', name: '整机', version: 'A.001', viewType: 'Design' },
};

const PROCESS_LINE_PATH: UpstreamPath = {
  pathId: 'path-process-line',
  directUsageId: 'usage-process-line',
  nodes: [
    { code: '0006P', name: '电机装配工艺', version: 'B.001', viewType: 'Process' },
    { code: '0008P', name: '总装工艺路线', version: 'B.001', viewType: 'Process' },
  ],
  topProduct: { code: '0008P', name: '总装工艺路线', version: 'B.001', viewType: 'Process' },
};

export const WORKBENCH_PATHS: UpstreamPath[] = [DESIGN_PATH, PROCESS_PATH, AXIS_PATH, PROCESS_LINE_PATH];

const usage = (
  usageId: string,
  parent: BomIdentity,
  depth: number,
  position: string,
  findNumber: string,
  path: UpstreamPath,
  mappingStatus: 'mapped' | 'pending' = 'mapped',
): BomUsageRow => ({
  usageId,
  parent,
  child: WORKBENCH_ANCHOR,
  depth,
  quantity: 1,
  position,
  findNumber,
  lifecycle: depth === 1 && parent.viewType === 'Process' ? '检出' : '已发布',
  checkout: depth === 1 ? '检出（草稿）' : '已检入',
  effectiveRange: '2026-01-01 — 至今',
  pathId: path.pathId,
  pathLabel: path.nodes.map((node) => node.name).join(' → '),
  direct: depth === 1,
  mappingStatus,
});

export const WORKBENCH_USAGE_ROWS: BomUsageRow[] = [
  usage('usage-drive-design', DESIGN_PATH.nodes[0], 1, '10', 'A-01', DESIGN_PATH),
  usage('usage-drive-process', PROCESS_PATH.nodes[0], 1, '12', 'P-01', PROCESS_PATH, 'pending'),
  usage('usage-axis-design', AXIS_PATH.nodes[0], 1, '20', 'A-02', AXIS_PATH),
  usage('usage-process-line', PROCESS_LINE_PATH.nodes[0], 1, '30', 'P-03', PROCESS_LINE_PATH),
  usage('usage-drive-design-up-1', DESIGN_PATH.nodes[1], 2, '—', '—', DESIGN_PATH),
  usage('usage-drive-design-up-2', DESIGN_PATH.nodes[2], 3, '—', '—', DESIGN_PATH),
  usage('usage-drive-process-up-1', PROCESS_PATH.nodes[1], 2, '—', '—', PROCESS_PATH, 'pending'),
  usage('usage-drive-process-up-2', PROCESS_PATH.nodes[2], 3, '—', '—', PROCESS_PATH, 'pending'),
  usage('usage-axis-design-up-1', AXIS_PATH.nodes[1], 2, '—', '—', AXIS_PATH),
  usage('usage-process-line-up-1', PROCESS_LINE_PATH.nodes[1], 2, '—', '—', PROCESS_LINE_PATH),
];

export const WORKBENCH_VIEW_MAPPINGS: ViewMapping[] = [
  { sourceView: 'Design', targetView: 'Process', label: 'Design → Process', status: 'pending' },
  { sourceView: 'Process', targetView: 'Design', label: 'Process → Design', status: 'confirmed' },
];

export function flattenWorkbenchRows(
  scope: ReferenceScope,
  specifiedDepth: number | null,
  viewTab: WorkbenchViewTab,
): BomUsageRow[] {
  return WORKBENCH_USAGE_ROWS.filter((row) => {
    if (scope === 'direct' && !row.direct) return false;
    if (scope === 'upto' && (specifiedDepth === null || row.depth > specifiedDepth)) return false;
    if (viewTab !== 'all' && row.parent.viewType !== viewTab) return false;
    return true;
  });
}

export function workbenchScopeLabel(scope: ReferenceScope, specifiedDepth: number | null): string {
  if (scope === 'direct') return '直接引用';
  if (scope === 'all') return '全部上游';
  return `向上 ${specifiedDepth ?? 'N'} 层`;
}

export function identityLabel(identity: BomIdentity): string {
  return `${identity.code} · ${identity.name} · ${identity.version} · ${identity.viewType}`;
}
