import React, { useEffect, useRef } from 'react';

type FoundationArea = 'business' | 'admin';
type FoundationPageId =
  | 'home'
  | 'list'
  | 'tree-table'
  | 'configurable-layout'
  | 'object-viewer'
  | 'editor-dialog'
  | 'design-color'
  | 'design-typography'
  | 'design-layout'
  | 'components-form'
  | 'components-data'
  | 'components-feedback'
  | 'components-composite'
  | 'component-mapping'
  | 'design-sources';
type FoundationState = {
  area: FoundationArea;
  page: FoundationPageId;
  activeMenuId: string;
  openTabs: string[];
  activeTabId: string;
  sidebarCollapsed: boolean;
};
type FoundationHandle = {
  navigate(statePatch: Partial<FoundationState>): void;
  unmount(): void;
};
type FoundationModule = {
  mountFoundation(
    target: HTMLElement,
    options: {
      initialState?: Partial<FoundationState>;
      mode: 'axhub';
      onNavigate(state: FoundationState): void;
    },
  ): FoundationHandle;
};

const FOUNDATION_PAGES = [
  { id: 'home', title: '首页', group: '使用说明' },
  { id: 'list', title: '通用列表', group: '页面示例' },
  { id: 'tree-table', title: '树表工作区', group: '页面示例' },
  { id: 'configurable-layout', title: '通用布局组合', group: '页面示例' },
  { id: 'object-viewer', title: '对象查看器', group: '页面示例' },
  { id: 'editor-dialog', title: '新建/编辑弹窗', group: '页面示例' },
  { id: 'design-color', title: '色彩与主题', group: '设计基础' },
  { id: 'design-typography', title: '字体与数字', group: '设计基础' },
  { id: 'design-layout', title: '布局与密度', group: '设计基础' },
  { id: 'components-form', title: '操作与表单', group: '组件规范' },
  { id: 'components-data', title: '导航与数据', group: '组件规范' },
  { id: 'components-feedback', title: '状态与反馈', group: '组件规范' },
  { id: 'components-composite', title: '复合与 PLM 组件', group: '组件规范' },
  { id: 'component-mapping', title: '组件映射', group: '规范治理' },
  { id: 'design-sources', title: '来源与使用边界', group: '规范治理' },
] as const;
const FOUNDATION_PAGE_IDS = new Set<string>(FOUNDATION_PAGES.map((page) => page.id));
const DEFAULT_FOUNDATION_PAGE: FoundationPageId = 'home';

function isFoundationPageId(value: string | null): value is FoundationPageId {
  return Boolean(value && FOUNDATION_PAGE_IDS.has(value));
}

function notifyHostPrototypePageChange(pageId: FoundationPageId) {
  if (window.parent === window) return;
  window.parent.postMessage({
    type: 'AXHUB_PROTOTYPE_PAGE_CHANGE',
    pageId,
  }, '*');
}

function notifyHostPrototypeRouteInfo(activePageId: FoundationPageId, defaultPageId: FoundationPageId) {
  if (window.parent === window) return;
  window.parent.postMessage({
    type: 'AXHUB_PROTOTYPE_ROUTE_INFO',
    pages: FOUNDATION_PAGES,
    defaultPageId,
    activePageId,
  }, '*');
}

function readState(defaultPage: FoundationPageId = DEFAULT_FOUNDATION_PAGE): Partial<FoundationState> {
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const query = new URLSearchParams(window.location.search);
  const area = params.get('area');
  const tabs = params.get('tabs')?.split(',').filter(Boolean);
  const hashPage = params.get('page');
  const queryPage = query.get('page');
  const validPage = isFoundationPageId(hashPage)
    ? hashPage
    : isFoundationPageId(queryPage)
      ? queryPage
      : defaultPage;
  const activeMenuId = params.get('menu') ?? (area === 'admin' ? 'admin-038' : validPage);
  return {
    area: area === 'admin' ? 'admin' : 'business',
    page: validPage,
    activeMenuId,
    activeTabId: params.get('active') ?? undefined,
    openTabs: tabs?.length ? tabs : undefined,
    sidebarCollapsed: params.get('collapsed') === '1' || query.get('sidebar') === 'collapsed',
  };
}

function writeState(state: FoundationState) {
  const params = new URLSearchParams();
  params.set('area', state.area);
  params.set('page', state.page);
  params.set('menu', state.activeMenuId);
  params.set('active', state.activeTabId);
  params.set('tabs', state.openTabs.join(','));
  if (state.sidebarCollapsed) params.set('collapsed', '1');
  const nextHash = params.toString();
  if (window.location.hash.replace(/^#/, '') === nextHash) return;
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#${nextHash}`);
}

export interface VueFoundationBridgeProps {
  assetUrl: string;
  className?: string;
  defaultPage?: FoundationPageId;
}

export default function VueFoundationBridge({ assetUrl, className, defaultPage = DEFAULT_FOUNDATION_PAGE }: VueFoundationBridgeProps) {
  const targetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return undefined;
    let disposed = false;
    let handle: FoundationHandle | undefined;
    const initialState = readState(defaultPage);
    let reportedPage = initialState.page ?? defaultPage;
    const onLocationChange = () => handle?.navigate(readState(defaultPage));

    notifyHostPrototypeRouteInfo(reportedPage, defaultPage);

    void import(/* @vite-ignore */ assetUrl)
      .then((foundation: FoundationModule) => {
        if (disposed) return;
        handle = foundation.mountFoundation(target, {
          initialState,
          mode: 'axhub',
          onNavigate(state) {
            writeState(state);
            if (state.page !== reportedPage) {
              reportedPage = state.page;
              notifyHostPrototypePageChange(state.page);
            }
          },
        });
        notifyHostPrototypeRouteInfo(reportedPage, defaultPage);
        window.addEventListener('hashchange', onLocationChange);
        window.addEventListener('popstate', onLocationChange);
      })
      .catch((error: unknown) => {
        target.dataset.mountError = error instanceof Error ? error.message : String(error);
        console.error('Unable to mount the Vue foundation.', error);
      });

    return () => {
      disposed = true;
      window.removeEventListener('hashchange', onLocationChange);
      window.removeEventListener('popstate', onLocationChange);
      handle?.unmount();
    };
  }, [assetUrl, defaultPage]);

  return React.createElement('div', {
    ref: targetRef,
    className: className ?? 'vue-foundation-mount',
    'data-component': 'VueFoundationMount',
    'data-annotation-host': 'vue-foundation',
    'data-annotation-runtime': 'vue',
  });
}
