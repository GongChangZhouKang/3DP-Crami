import raw from './sources/baseline-r11628.json';
import type {
  BaselineFeature,
  CurrentWorkSnapshot,
  FeatureStatusCounts,
  FunctionModuleSnapshot,
  ModuleCategory,
  TriState,
} from './schema';

type RawSnapshot = {
  revision: number;
  capturedAt: string;
  spreadsheetToken: string;
  packageSheet: { name: string; sheetId: string; range: string };
  featureSheet: { name: string; sheetId: string; usedRange: string };
  disclaimer: string;
  packageMetrics: {
    categoryCount: number;
    moduleCount: number;
    in830: number;
    out830: number;
    scopeUnknown: number;
    reqYes: number;
    reqNo: number;
    reqUnknown: number;
  };
  categories: ModuleCategory[];
  modules: Array<{
    id: string;
    categoryId: number;
    category: string;
    moduleId: number;
    name: string;
    description: string;
    in830Scope: TriState;
    hasRequirementDoc: TriState;
    owner: string;
    sourceRow: number;
  }>;
  featureStatusCounts: Record<string, number>;
  features: BaselineFeature[];
};

const data = raw as RawSnapshot;

function count(key: string): number {
  return Number(data.featureStatusCounts[key] || 0);
}

export const baselineSource = {
  title: '功能基线',
  url: `https://hoteamsoft.feishu.cn/sheets/${data.spreadsheetToken}`,
  spreadsheetToken: data.spreadsheetToken,
  revision: data.revision,
  capturedAt: data.capturedAt,
  packageSheet: data.packageSheet,
  featureSheet: data.featureSheet,
  disclaimer: data.disclaimer,
};

export const functionModules: FunctionModuleSnapshot[] = data.modules.map((item) => ({
  id: item.id,
  categoryId: item.categoryId,
  category: item.category,
  moduleId: item.moduleId,
  name: item.name,
  description: item.description,
  in830Scope: item.in830Scope,
  hasRequirementDoc: item.hasRequirementDoc,
  owner: item.owner || '待确认',
  sourceRow: item.sourceRow,
}));

export const categories: ModuleCategory[] = data.categories;

export const packageMetrics = {
  categoryCount: data.packageMetrics.categoryCount,
  moduleCount: data.packageMetrics.moduleCount,
  in830: data.packageMetrics.in830,
  out830: data.packageMetrics.out830,
  scopeUnknown: data.packageMetrics.scopeUnknown,
  reqYes: data.packageMetrics.reqYes,
  reqNo: data.packageMetrics.reqNo,
  reqUnknown: data.packageMetrics.reqUnknown,
};

export const featureStatusCounts: FeatureStatusCounts = {
  已实现: count('已实现'),
  未实现: count('未实现'),
  部分实现: count('部分实现'),
  未规划: count('未规划'),
  不涉及: count('不涉及'),
  空: count('空'),
  total: count('total'),
};

export const baselineFeatures: BaselineFeature[] = data.features;

export const currentWork: CurrentWorkSnapshot = {
  doing: functionModules.filter((item) => item.in830Scope === 'yes' && item.hasRequirementDoc === 'yes'),
  pendingConfirm: functionModules.filter((item) => item.in830Scope === 'yes' && item.hasRequirementDoc === 'unknown'),
  blockedNote: '阻塞项无独立证据，保持待确认。',
  leadershipRisks: functionModules.filter((item) => item.in830Scope === 'yes' && item.hasRequirementDoc === 'unknown'),
};
