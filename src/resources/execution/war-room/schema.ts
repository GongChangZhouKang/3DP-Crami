export type TriState = 'yes' | 'no' | 'unknown';
export type ScenarioKind = '业务场景' | '配置场景';
export type ChainNodeKind = 'input' | 'ai-skill' | 'work-item' | 'rail' | 'context' | 'maturity';
export type MaturityLevel = 0 | 1 | 2 | 3 | 4;
export type BuildStatus = '建设中' | '待建设' | '待确认';
export type AssetType = '知识' | 'Prompt' | 'Skill' | 'Agent' | 'SOP' | '原型' | '规格' | '案例' | '测试证据' | '来源';

export interface ModuleCategory {
  id: number;
  name: string;
}

export interface FunctionModuleSnapshot {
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
}

export interface BaselineFeature {
  id: string;
  moduleName: string;
  name: string;
  status: string;
  sourceRow: number;
}

export interface FeatureStatusCounts {
  已实现: number;
  未实现: number;
  部分实现: number;
  未规划: number;
  不涉及: number;
  空: number;
  total: number;
}

export interface ChainNode {
  id: string;
  label: string;
  kind: ChainNodeKind;
  note?: string;
  maturity?: MaturityLevel;
  maturityNote: string;
  copyable?: boolean;
  assetIds?: string[];
}

export interface ChainStage {
  id: string;
  title: string;
  summary: string;
  nodeIds: string[];
  buildStatus: BuildStatus;
  maturity?: MaturityLevel;
  coveredScenarioCount?: number;
  reusableAssetCount: number;
  currentGap: string;
}

export interface ScenarioOutlineItem {
  title: string;
  text: string;
}

export interface BusinessScenarioRecord {
  id: string;
  code: string;
  name: string;
  kind: ScenarioKind;
  sourceTitle: string;
  sourceUrl: string;
  sourceDocToken: string;
  coveredModuleIds: string[];
  coverageNote: string;
  maturityNote: string;
  outline?: ScenarioOutlineItem[];
  chainStageIds?: string[];
  pageId?: string;
}

export interface Asset {
  id: string;
  type: AssetType;
  name: string;
  path?: string;
  url?: string;
  copyText?: string;
  available: boolean;
  note: string;
}

export interface MaturityRecord {
  id: string;
  label: string;
  level?: MaturityLevel;
  note: string;
}

export interface Evidence {
  id: string;
  statement: string;
  source: string;
  confirmed: boolean;
}

export interface CurrentWorkSnapshot {
  doing: FunctionModuleSnapshot[];
  pendingConfirm: FunctionModuleSnapshot[];
  blockedNote: string;
  leadershipRisks: FunctionModuleSnapshot[];
}
