export type PrototypePageId = 'summary' | 'batch-edit' | 'where-used-workbench';

export const PROTOTYPE_PAGES = [
  { id: 'summary', title: '综合BOM汇总', group: '方案一 · 扁表筛选' },
  { id: 'batch-edit', title: '批量修改BOM', group: '方案一 · 扁表筛选' },
  { id: 'where-used-workbench', title: '反向BOM查询', group: '方案二 · 查询工作台' },
] as const satisfies Array<{ id: PrototypePageId; title: string; group: string }>;

export const DEFAULT_PAGE_ID: PrototypePageId = 'summary';

export function isPrototypePageId(value: string | null | undefined): value is PrototypePageId {
  return PROTOTYPE_PAGES.some((page) => page.id === value);
}

export function pageScheme(page: PrototypePageId): 'flat' | 'where-used' {
  return page.startsWith('where-used') ? 'where-used' : 'flat';
}

export function pageDialog(page: PrototypePageId): 'summary' | 'batch' {
  return page === 'batch-edit' ? 'batch' : 'summary';
}

export function pageFromScheme(scheme: 'flat' | 'where-used', dialog: 'summary' | 'batch'): PrototypePageId {
  if (scheme === 'flat') return dialog === 'summary' ? 'summary' : 'batch-edit';
  return 'where-used-workbench';
}

export function pageTitle(page: PrototypePageId): string {
  if (page === 'where-used-workbench') return '反向 BOM 查询';
  return pageDialog(page) === 'summary' ? '综合 BOM 汇总' : '批量修改 BOM';
}

export function migrateLegacyViewHash(): void {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const currentPage = params.get('page');
  if (currentPage === 'where-used-summary' || currentPage === 'where-used-batch') {
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#page=where-used-workbench`);
    return;
  }
  if (currentPage) return;
  const view = params.get('view');
  if (view === 'summary' || view === 'batch-edit') {
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#page=${view}`);
    return;
  }
}
