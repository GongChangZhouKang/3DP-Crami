/**
 * @name 1030 需求看板和需求统计
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnnotationViewer,
  setProtoDevState,
  type AnnotationDirectoryRouteNode,
  type AnnotationSourceDocument,
  type AnnotationViewerOptions,
  useProtoDevState,
} from '@axhub/annotation';
import annotationSourceDocument from './annotation-source.json';
import currentMainSpecHtml from './.spec/spec.html?raw';
import prdBusinessConceptRelationshipUrl from './assets/prd-business-concept-relationship.svg';
import prdFunctionArchitectureUrl from './assets/prd-function-architecture.svg';
import prdHomeRequirementDashboardUrl from './assets/prd-home-requirement-dashboard.png';
import prdOverallFlowUrl from './assets/prd-overall-flow.svg';
import prdRequirementStatisticsUrl from './assets/prd-requirement-statistics.png';
import requirementPrdMarkdown from './docs/【3DPlaza】需求看板和统计需求规格说明书.md?raw';
import requirementTestCasesXlsxUrl from './docs/【3DPlaza】需求看板和统计测试用例.xlsx?url';
import requirementsOverviewMarkdown from './docs/requirements-overview.md?raw';
import verificationOpenItemsMarkdown from './docs/verification-and-open-items.md?raw';
import './style.css';
import './assets/requirements-portal.css';

type PortalPage = 'home' | 'statistics';
type RequirementDataState = 'data' | 'empty';
type PortalState = {
  page: PortalPage;
  sidebarCollapsed: boolean;
  rawRequirementsDataState: RequirementDataState;
  productRequirementsDataState: RequirementDataState;
};
type PortalHandle = { navigate(patch: Partial<PortalState>): void; unmount(): void };
type AnnotationProtoState = {
  prototype_page?: PortalPage;
  prototype_sidebar_collapsed?: boolean;
  prototype_raw_requirements_data_state?: RequirementDataState;
  prototype_product_requirements_data_state?: RequirementDataState;
};
type DirectoryNodeWithMarkdownPath = {
  type?: string;
  href?: string;
  markdown?: string;
  markdownPath?: string;
  children?: DirectoryNodeWithMarkdownPath[];
};
type PortalModule = {
  mountRequirementsPortal(
    target: HTMLElement,
    options: {
      initialState?: Partial<PortalState>;
      mode: 'axhub';
      onNavigate(state: PortalState): void;
    },
  ): PortalHandle;
};

const portalAssetUrl = new URL('./assets/requirements-portal.js', import.meta.url).href;
const NAVIGABLE_PORTAL_PAGES = [
  { id: 'home', title: '首页' },
  { id: 'statistics', title: '统计门户' },
] as const;
const DEFAULT_PORTAL_PAGE: PortalPage = 'home';
const REQUIREMENT_TEST_CASES_FILE_NAME = '【3DPlaza】需求看板和统计测试用例.xlsx';

const currentMainSpecUrl = URL.createObjectURL(new Blob(
  [currentMainSpecHtml],
  { type: 'text/html;charset=utf-8' },
));

function resolvePublishedSourceAssetUrl(relativePath: string, fallbackUrl: string): string {
  const sourceReference = (window as typeof window & {
    __AXHUB_ANNOTATION_SOURCE_REFERENCE__?: { root?: string };
  }).__AXHUB_ANNOTATION_SOURCE_REFERENCE__;
  const sourceRoot = sourceReference?.root?.replace(/^\.\//, '').replace(/\/$/, '');

  if (!sourceRoot) return fallbackUrl;
  return new URL(`${sourceRoot}/${relativePath}`, document.baseURI).href;
}

const requirementTestCasesDownloadUrl = resolvePublishedSourceAssetUrl(
  `docs/${REQUIREMENT_TEST_CASES_FILE_NAME}`,
  requirementTestCasesXlsxUrl,
);
const directoryMarkdownByPath: Record<string, string> = {
  'docs/【3DPlaza】需求看板和统计需求规格说明书.md': requirementPrdMarkdown,
  'docs/requirements-overview.md': requirementsOverviewMarkdown,
  'docs/verification-and-open-items.md': verificationOpenItemsMarkdown,
};
const directoryMarkdownAssetTokens: Record<string, string> = {
  '{{CURRENT_MAIN_SPEC_URL}}': currentMainSpecUrl,
  '{{PRD_FUNCTION_ARCHITECTURE_URL}}': prdFunctionArchitectureUrl,
  '{{PRD_BUSINESS_CONCEPT_RELATIONSHIP_URL}}': prdBusinessConceptRelationshipUrl,
  '{{PRD_OVERALL_FLOW_URL}}': prdOverallFlowUrl,
  '{{PRD_HOME_REQUIREMENT_DASHBOARD_URL}}': prdHomeRequirementDashboardUrl,
  '{{PRD_REQUIREMENT_STATISTICS_URL}}': prdRequirementStatisticsUrl,
};
const directoryFileAssetTokens: Record<string, string> = {
  '{{REQUIREMENT_TEST_CASES_XLSX_URL}}': requirementTestCasesDownloadUrl,
};

function resolveDirectoryMarkdownAssets(markdown: string): string {
  return Object.entries(directoryMarkdownAssetTokens).reduce(
    (resolvedMarkdown, [token, url]) => resolvedMarkdown.split(token).join(url),
    markdown,
  );
}

function inlineDirectoryMarkdown(source: typeof annotationSourceDocument): AnnotationSourceDocument {
  const clonedSource = JSON.parse(JSON.stringify(source)) as AnnotationSourceDocument & {
    directory?: { nodes?: DirectoryNodeWithMarkdownPath[] };
  };

  const visit = (nodes?: DirectoryNodeWithMarkdownPath[]) => {
    nodes?.forEach((node) => {
      if (node.type === 'markdown' && node.markdownPath) {
        node.markdown = resolveDirectoryMarkdownAssets(directoryMarkdownByPath[node.markdownPath] ?? '');
      }
      if (node.type === 'link' && node.href) {
        node.href = directoryFileAssetTokens[node.href] ?? node.href;
      }
      visit(node.children);
    });
  };

  visit(clonedSource.directory?.nodes);
  return clonedSource;
}

function normalizePortalPage(value: string | null): PortalPage | undefined {
  if (value === 'home') return 'home';
  if (value === 'statistics' || value === 'statistic') return 'statistics';
  return undefined;
}

function normalizeRequirementDataState(value: string | null): RequirementDataState | undefined {
  if (value === 'data' || value === 'empty') return value;
  return undefined;
}

function notifyHostPrototypePageChange(pageId: PortalPage) {
  if (window.parent === window) return;
  window.parent.postMessage({ type: 'AXHUB_PROTOTYPE_PAGE_CHANGE', pageId }, '*');
}

function notifyHostPrototypeRouteInfo(activePageId: PortalPage) {
  if (window.parent === window) return;
  window.parent.postMessage({
    type: 'AXHUB_PROTOTYPE_ROUTE_INFO',
    pages: NAVIGABLE_PORTAL_PAGES,
    defaultPageId: DEFAULT_PORTAL_PAGE,
    activePageId,
  }, '*');
}

function ensureBrowserProcessEnv() {
  const runtime = globalThis as typeof globalThis & {
    process?: { env?: Record<string, string | undefined> };
  };
  if (!runtime.process) {
    runtime.process = { env: { NODE_ENV: 'production' } };
    return;
  }
  runtime.process.env ??= {};
  runtime.process.env.NODE_ENV ??= 'production';
}

function applyPrdReaderLayout() {
  const body = document.querySelector<HTMLElement>('.axhub-annotation-directory-reader__body');
  const surface = document.querySelector<HTMLElement>('.axhub-annotation-directory-reader__surface');
  const article = document.querySelector<HTMLElement>('.axhub-annotation-directory-reader__article');
  const toc = document.querySelector<HTMLElement>('.axhub-annotation-directory-reader__toc');

  body?.style.setProperty('padding-inline', 'clamp(24px, 3vw, 48px)', 'important');
  surface?.style.setProperty('max-width', '1280px', 'important');

  if (article) {
    article.style.setProperty('width', '980px', 'important');
    article.style.setProperty('max-width', 'calc(100% - 250px)', 'important');
    article.style.setProperty('flex', '1 1 980px', 'important');
  }

  if (toc) {
    toc.style.setProperty('width', '250px', 'important');
    toc.style.setProperty('flex', '0 0 250px', 'important');
  }

  document.querySelectorAll<HTMLElement>('.axhub-annotation-directory-reader .axhub-annotation-markdown table')
    .forEach((table) => {
      table.style.setProperty('display', 'table', 'important');
      table.style.setProperty('table-layout', 'auto', 'important');
      table.style.setProperty('min-width', '100%', 'important');
    });

  document.querySelectorAll<HTMLElement>(
    '.axhub-annotation-directory-reader .axhub-annotation-markdown th:first-child, '
    + '.axhub-annotation-directory-reader .axhub-annotation-markdown td:first-child',
  ).forEach((cell) => {
    cell.style.setProperty('min-width', '132px', 'important');
    cell.style.setProperty('white-space', 'nowrap', 'important');
  });
}

function readState(): Partial<PortalState> {
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const query = new URLSearchParams(window.location.search);
  const hashPage = normalizePortalPage(hash.get('page'));
  const queryPage = normalizePortalPage(query.get('page'));
  return {
    page: hashPage ?? queryPage ?? DEFAULT_PORTAL_PAGE,
    sidebarCollapsed: hash.get('collapsed') === '1' || query.get('sidebar') === 'collapsed',
    rawRequirementsDataState: normalizeRequirementDataState(hash.get('rawData')) ?? 'data',
    productRequirementsDataState: normalizeRequirementDataState(hash.get('productData')) ?? 'data',
  };
}

function writeState(state: PortalState) {
  const hash = new URLSearchParams();
  hash.set('page', state.page);
  if (state.sidebarCollapsed) hash.set('collapsed', '1');
  if (state.rawRequirementsDataState === 'empty') hash.set('rawData', 'empty');
  if (state.productRequirementsDataState === 'empty') hash.set('productData', 'empty');
  const next = hash.toString();
  if (window.location.hash.replace(/^#/, '') === next) return;
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#${next}`);
}

export default function RequirementStatisticsPrototype() {
  const targetRef = useRef<HTMLDivElement>(null);
  const portalHandleRef = useRef<PortalHandle>();
  const portalStateRef = useRef<PortalState>({
    page: readState().page ?? DEFAULT_PORTAL_PAGE,
    sidebarCollapsed: readState().sidebarCollapsed ?? false,
    rawRequirementsDataState: readState().rawRequirementsDataState ?? 'data',
    productRequirementsDataState: readState().productRequirementsDataState ?? 'data',
  });
  const [activePage, setActivePage] = useState<PortalPage>(() => readState().page ?? DEFAULT_PORTAL_PAGE);
  const [portalReady, setPortalReady] = useState(false);
  const protoState = useProtoDevState<AnnotationProtoState>();
  const annotationSource = useMemo(() => inlineDirectoryMarkdown(annotationSourceDocument), []);
  const annotationOptions = useMemo<AnnotationViewerOptions>(() => ({
    currentPageId: activePage,
    toolbarEdge: 'right',
    showToolbar: true,
    showThemeToggle: true,
    showColorFilter: true,
    emptyWhenNoData: false,
    onDirectoryRoute: (node: AnnotationDirectoryRouteNode) => {
      const page = normalizePortalPage(typeof node.route === 'string' ? node.route : null);
      if (!page) return;
      portalHandleRef.current?.navigate({ page });
    },
  }), [activePage]);

  useEffect(() => {
    if (!portalReady) return;
    const current = portalStateRef.current;
    const requestedPage = normalizePortalPage(
      typeof protoState.prototype_page === 'string' ? protoState.prototype_page : null,
    );
    const requestedSidebar = typeof protoState.prototype_sidebar_collapsed === 'boolean'
      ? protoState.prototype_sidebar_collapsed
      : undefined;
    const requestedRawDataState = normalizeRequirementDataState(
      typeof protoState.prototype_raw_requirements_data_state === 'string'
        ? protoState.prototype_raw_requirements_data_state
        : null,
    );
    const requestedProductDataState = normalizeRequirementDataState(
      typeof protoState.prototype_product_requirements_data_state === 'string'
        ? protoState.prototype_product_requirements_data_state
        : null,
    );
    const patch: Partial<PortalState> = {};
    if (requestedPage && requestedPage !== current.page) patch.page = requestedPage;
    if (requestedSidebar !== undefined && requestedSidebar !== current.sidebarCollapsed) {
      patch.sidebarCollapsed = requestedSidebar;
    }
    if (requestedRawDataState && requestedRawDataState !== current.rawRequirementsDataState) {
      patch.rawRequirementsDataState = requestedRawDataState;
    }
    if (requestedProductDataState && requestedProductDataState !== current.productRequirementsDataState) {
      patch.productRequirementsDataState = requestedProductDataState;
    }
    if (Object.keys(patch).length > 0) portalHandleRef.current?.navigate(patch);
  }, [
    portalReady,
    protoState.prototype_page,
    protoState.prototype_sidebar_collapsed,
    protoState.prototype_raw_requirements_data_state,
    protoState.prototype_product_requirements_data_state,
  ]);

  useEffect(() => {
    if (!portalReady) return undefined;
    applyPrdReaderLayout();
    const observer = new MutationObserver(applyPrdReaderLayout);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [portalReady]);

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return undefined;
    let disposed = false;
    let handle: PortalHandle | undefined;
    const initialState = readState();
    let reportedPage = initialState.page ?? DEFAULT_PORTAL_PAGE;
    const onLocationChange = () => {
      const nextState = readState();
      if (nextState.page) setActivePage(nextState.page);
      handle?.navigate(nextState);
    };

    notifyHostPrototypeRouteInfo(reportedPage);
    ensureBrowserProcessEnv();

    void import(/* @vite-ignore */ portalAssetUrl)
      .then((portal: PortalModule) => {
        if (disposed) return;
        handle = portal.mountRequirementsPortal(target, {
          initialState,
          mode: 'axhub',
          onNavigate(state) {
            portalStateRef.current = state;
            writeState(state);
            setActivePage(state.page);
            setProtoDevState({
              prototype_page: state.page,
              prototype_sidebar_collapsed: state.sidebarCollapsed,
              prototype_raw_requirements_data_state: state.rawRequirementsDataState,
              prototype_product_requirements_data_state: state.productRequirementsDataState,
            });
            if (state.page !== reportedPage) {
              reportedPage = state.page;
              notifyHostPrototypePageChange(state.page);
            }
          },
        });
        portalHandleRef.current = handle;
        setPortalReady(true);
        notifyHostPrototypeRouteInfo(reportedPage);
        window.addEventListener('hashchange', onLocationChange);
        window.addEventListener('popstate', onLocationChange);
      })
      .catch((error: unknown) => {
        target.dataset.mountError = error instanceof Error ? error.message : String(error);
        console.error('Unable to mount the requirements portal.', error);
      });

    return () => {
      disposed = true;
      window.removeEventListener('hashchange', onLocationChange);
      window.removeEventListener('popstate', onLocationChange);
      handle?.unmount();
      portalHandleRef.current = undefined;
    };
  }, []);

  return (
    <>
      <div
        ref={targetRef}
        className="requirements-portal-mount"
        data-component="RequirementsPortalMount"
        data-annotation-host="requirements-statistics"
        data-annotation-runtime="vue"
      />
      {portalReady ? (
        <AnnotationViewer
          source={annotationSource}
          defaultVisible
          options={annotationOptions}
        />
      ) : null}
    </>
  );
}
