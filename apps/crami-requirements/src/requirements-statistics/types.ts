export type PortalPage = 'home' | 'statistics';
export type RequirementDataState = 'data' | 'empty';

export interface RequirementsPortalState {
  page: PortalPage;
  sidebarCollapsed: boolean;
  rawRequirementsDataState: RequirementDataState;
  productRequirementsDataState: RequirementDataState;
}

export interface RequirementsPortalMountOptions {
  initialState?: Partial<RequirementsPortalState>;
  mode: 'standalone' | 'axhub';
  onNavigate?: (state: RequirementsPortalState) => void;
}

export interface RequirementsPortalHandle {
  navigate(patch: Partial<RequirementsPortalState>): void;
  unmount(): void;
}

export type RequirementObjectType = '原始需求' | '产品需求';
export type RawRequirementPerspective = 'created' | 'received';
export type ProductFlowState = 'new' | 'processing' | 'published';
export type RequirementActionKey = 'view' | 'edit' | 'submit' | 'accept' | 'reject' | 'start-flow';

export interface LifecycleStateDefinition {
  id: string;
  label: string;
  color: string;
  order: number;
  enabled: boolean;
}

export interface LifecycleConfiguration {
  objectType: RequirementObjectType;
  version: string;
  states: LifecycleStateDefinition[];
}

export interface RequirementTypeDefinition {
  id: string;
  objectType: RequirementObjectType;
  label: string;
  color: string;
  value: number;
}

export interface RequirementAction {
  key: RequirementActionKey;
  label: string;
  target: '我的原始需求' | '我的产品需求';
}

export interface RequirementTask {
  id: string;
  code: string;
  name: string;
  objectType: RequirementObjectType;
  role: '创建人' | '需求接收人';
  requirementTypeId: string;
  lifecycleStateId: string;
  processState?: ProductFlowState;
  actions: RequirementAction[];
  createdByMe: boolean;
  receivedByMe: boolean;
  updatedAt: string;
}

export interface RequirementStatisticsRecord {
  id: string;
  code: string;
  name: string;
  objectType: RequirementObjectType;
  requirementTypeId: string;
  lifecycleStateId: string;
  processState?: ProductFlowState;
  proposer: string;
  creator: string;
  department: 'product' | 'research' | 'marketing' | 'service';
  priority: 'high' | 'medium' | 'low';
  createdAt: string;
  linkedProductRequirement?: boolean;
}

export interface WorkflowItem {
  id: string;
  relatedRequirementId?: string;
  title: string;
  time: string;
  node: string;
  type: string;
  status: '待办' | '已完成';
}

export interface ChartSegment {
  key: string;
  label: string;
  value: number;
  color: string;
}

export type HomeCardId = 'recent' | 'favorite' | 'progress' | 'rawRequirements' | 'productRequirements' | 'parts' | 'workflow';

export interface HomeCardDefinition {
  id: HomeCardId;
  label: string;
}
