export type FoundationArea = 'business' | 'admin';

export type FoundationUtilityPageId = 'home';

export type FoundationExamplePageId = 'list' | 'tree-table' | 'configurable-layout' | 'object-viewer' | 'editor-dialog';

export type FoundationDesignPageId =
  | 'design-color'
  | 'design-typography'
  | 'design-layout'
  | 'components-form'
  | 'components-data'
  | 'components-feedback'
  | 'components-composite'
  | 'component-mapping'
  | 'design-sources';

export type FoundationPageId = FoundationUtilityPageId | FoundationExamplePageId | FoundationDesignPageId;

export type FoundationTemplateKey =
  | 'dashboard'
  | 'entity-list'
  | 'tree-table'
  | 'object-workbench'
  | 'edit-form'
  | 'project-wbs'
  | 'admin-tree-detail'
  | 'settings-monitor';

export interface FoundationNavigationItem {
  id: string;
  sourceRow: number;
  area: FoundationArea;
  level1: string;
  level2: string;
  level3: string | null;
  label: string;
  keywords: string;
  template: FoundationTemplateKey;
  variant: string;
}

export interface FoundationState {
  area: FoundationArea;
  page: FoundationPageId;
  activeMenuId: string;
  openTabs: string[];
  activeTabId: string;
  sidebarCollapsed: boolean;
}

export interface FoundationObjectRef {
  id: string;
  name: string;
  version: string;
}

export interface FoundationMountOptions {
  initialState?: Partial<FoundationState>;
  mode: 'standalone' | 'axhub';
  onNavigate?: (state: FoundationState) => void;
}

export interface FoundationHandle {
  navigate(statePatch: Partial<FoundationState>): void;
  unmount(): void;
}
