import source from './navigation.json';
import type { FoundationArea, FoundationNavigationItem, FoundationTemplateKey } from './types';

const templateKeys = new Set<FoundationTemplateKey>([
  'dashboard',
  'entity-list',
  'tree-table',
  'object-workbench',
  'edit-form',
  'project-wbs',
  'admin-tree-detail',
  'settings-monitor',
]);

function normalize(item: (typeof source.items)[number]): FoundationNavigationItem {
  if (!templateKeys.has(item.template as FoundationTemplateKey)) {
    throw new Error(`Unknown foundation template: ${item.template}`);
  }
  return {
    ...item,
    area: item.area as FoundationArea,
    template: item.template as FoundationTemplateKey,
  };
}

export const foundationNavigation: ReadonlyArray<FoundationNavigationItem> = source.items.map(normalize);

export const foundationDefaults: Record<FoundationArea, string> = {
  business: 'business-014',
  admin: 'admin-038',
};

export function getNavigationItem(id: string | undefined): FoundationNavigationItem | undefined {
  return id ? foundationNavigation.find((item) => item.id === id) : undefined;
}

export function navigationForArea(area: FoundationArea): ReadonlyArray<FoundationNavigationItem> {
  return foundationNavigation.filter((item) => item.area === area);
}
