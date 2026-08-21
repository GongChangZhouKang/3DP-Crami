<script setup lang="ts">
import { computed, nextTick, reactive, ref, watch, type Component } from 'vue';
import {
  AlertFilled,
  AppstoreFilled,
  BookFilled,
  ContainerFilled,
  DatabaseFilled,
  FileFilled,
  HomeFilled,
  IdcardFilled,
  ProfileFilled,
  ProjectFilled,
  ScheduleFilled,
  SettingFilled,
  ToolFilled,
} from '@ant-design/icons-vue';
import FoundationPageHost from './FoundationPageHost.vue';
import FoundationNavigation from './components/FoundationNavigation.vue';
import FoundationShell from './components/FoundationShell.vue';
import FoundationWorkbenchTabs from './components/FoundationWorkbenchTabs.vue';
import { DpConfigProvider } from '../components/DpUi';
import type { FoundationShellNavigationGroup, FoundationShellTab } from './components/shellTypes';
import { navigationForArea } from './navigation';
import { showSuccessNotice } from './notifications';
import type { FoundationArea, FoundationObjectRef, FoundationNavigationItem, FoundationPageId, FoundationState } from './types';

const props = defineProps<{
  initialState?: Partial<FoundationState>;
  mode: 'standalone' | 'axhub';
  onNavigate?: (state: FoundationState) => void;
}>();

const pageGroupOrder = ['页面示例', '设计基础', '组件规范', '规范治理'] as const;
const pages: ReadonlyArray<{ id: FoundationPageId; label: string; representative: string; group: typeof pageGroupOrder[number] }> = [
  { id: 'home', label: '首页', representative: '两个核心资产与使用说明', group: '规范治理' },
  { id: 'list', label: '通用列表', representative: '我的任务', group: '页面示例' },
  { id: 'tree-table', label: '树表工作区', representative: '产品工作区', group: '页面示例' },
  { id: 'configurable-layout', label: '通用布局组合', representative: '复杂页面布局规划', group: '页面示例' },
  { id: 'object-viewer', label: '对象查看器', representative: '对象结构/详情', group: '页面示例' },
  { id: 'editor-dialog', label: '新建/编辑弹窗', representative: '新建零组件', group: '页面示例' },
  { id: 'design-color', label: '色彩与主题', representative: '颜色 Token 与语义', group: '设计基础' },
  { id: 'design-typography', label: '字体与数字', representative: '字号、行高与数值', group: '设计基础' },
  { id: 'design-layout', label: '布局与密度', representative: '壳层、控件与表格密度', group: '设计基础' },
  { id: 'components-form', label: '操作与表单', representative: '按钮、输入和选择', group: '组件规范' },
  { id: 'components-data', label: '导航与数据', representative: '页签、树、表格与分页', group: '组件规范' },
  { id: 'components-feedback', label: '状态与反馈', representative: '空态、加载、错误与浮层', group: '组件规范' },
  { id: 'components-composite', label: '复合与 PLM 组件', representative: '工作台与对象组合', group: '组件规范' },
  { id: 'component-mapping', label: '组件映射', representative: 'Make、DESIGN 与 Vue 候选', group: '规范治理' },
  { id: 'design-sources', label: '来源与使用边界', representative: '证据优先级与截图说明', group: '规范治理' },
];
const validPages = new Set<FoundationPageId>(pages.map((item) => item.id));
type FoundationDisplayNavigationItem = FoundationNavigationItem & { pageId?: FoundationPageId };
const pageNavigationItems: ReadonlyArray<FoundationDisplayNavigationItem> = pages.filter((page) => page.id !== 'home').map((page, index) => ({
  id: page.id,
  sourceRow: -(index + 1),
  area: 'business',
  level1: page.group,
  level2: page.label,
  level3: null,
  label: page.label,
  keywords: `${page.group} ${page.label} ${page.representative}`,
  template: 'entity-list',
  variant: 'page-example',
  pageId: page.id,
}));

const groupIcons: Record<string, Component> = {
  '页面示例': AppstoreFilled,
  '设计基础': BookFilled,
  '组件规范': ToolFilled,
  '规范治理': SettingFilled,
  '个人工作区': HomeFilled,
  '产品数据管理': DatabaseFilled,
  '项目管理': ProjectFilled,
  '工艺管理': ToolFilled,
  '工艺管理配置': SettingFilled,
  '通用配置': SettingFilled,
  '系统管理': SettingFilled,
  'PDM配置': DatabaseFilled,
};
const favoriteNavigationLabels = new Set(['我的检出', '我的项目', '通用查询', '最近访问', '我的收藏']);
const favoriteNavigationIds = ref(new Set(
  navigationForArea('business').filter((item) => favoriteNavigationLabels.has(item.label)).map((item) => item.id),
));

function navigationIcon(item: FoundationDisplayNavigationItem): Component {
  if (item.pageId === 'home') return HomeFilled;
  if (item.pageId === 'list') return AppstoreFilled;
  if (item.pageId === 'tree-table') return ProjectFilled;
  if (item.pageId === 'configurable-layout') return ContainerFilled;
  if (item.pageId === 'object-viewer') return ProfileFilled;
  if (item.pageId === 'editor-dialog') return FileFilled;
  if (item.pageId === 'design-color' || item.pageId === 'design-typography') return BookFilled;
  if (item.pageId === 'design-layout' || item.pageId === 'components-composite') return ContainerFilled;
  if (item.pageId === 'components-form') return FileFilled;
  if (item.pageId === 'components-data' || item.pageId === 'component-mapping') return DatabaseFilled;
  if (item.pageId === 'components-feedback') return AlertFilled;
  if (item.pageId === 'design-sources') return ProfileFilled;
  if (/项目|WBS/u.test(item.label)) return ProjectFilled;
  if (/流程|任务|计划|日历/u.test(item.label)) return ScheduleFilled;
  if (/问题|风险|异常|告警/u.test(item.label)) return AlertFilled;
  if (/文件|文档|图纸/u.test(item.label)) return FileFilled;
  if (/查询|检索|数据|报表|统计/u.test(item.label)) return DatabaseFilled;
  if (/用户|人员|组织|角色|权限/u.test(item.label)) return IdcardFilled;
  if (/工艺|工具/u.test(item.label)) return ToolFilled;
  if (/配置|设置|管理/u.test(item.label)) return SettingFilled;
  if (/分类|目录|容器/u.test(item.label)) return ContainerFilled;
  if (/知识|手册|规范/u.test(item.label)) return BookFilled;
  if (item.level1 === '个人工作区') return HomeFilled;
  return ProfileFilled;
}

function pageFromTab(tabId: string | undefined): FoundationPageId | undefined {
  if (!tabId) return undefined;
  if (tabId.startsWith('object-viewer~')) return 'object-viewer';
  return validPages.has(tabId as FoundationPageId) ? tabId as FoundationPageId : undefined;
}

const initialArea: FoundationArea = props.initialState?.area === 'admin' ? 'admin' : 'business';
const requestedPage = props.initialState?.page ?? pageFromTab(props.initialState?.activeTabId) ?? 'home';
const initialMenuId = props.initialState?.activeMenuId ?? (initialArea === 'admin' ? 'admin-038' : requestedPage);
const initialTabs = (props.initialState?.openTabs ?? ['home', requestedPage]).filter((id) => pageFromTab(id));
if (!initialTabs.includes('home')) initialTabs.unshift('home');
const requestedActive = props.initialState?.activeTabId && initialTabs.includes(props.initialState.activeTabId)
  ? props.initialState.activeTabId
  : initialTabs.find((id) => pageFromTab(id) === requestedPage) ?? 'home';

const state = reactive<FoundationState>({
  area: initialArea,
  page: pageFromTab(requestedActive) ?? 'home',
  activeMenuId: initialMenuId,
  openTabs: [...new Set(initialTabs)],
  activeTabId: requestedActive,
  sidebarCollapsed: Boolean(props.initialState?.sidebarCollapsed),
});
const reloadKey = ref(0);

const navigationItems = computed<FoundationDisplayNavigationItem[]>(() => [
  ...pageNavigationItems,
  ...navigationForArea(state.area).filter((item) => item.id !== 'business-000'),
]);
const navigationGroups = computed<FoundationShellNavigationGroup[]>(() => {
  const groups = new Map<string, FoundationDisplayNavigationItem[]>();
  pageGroupOrder.forEach((group) => groups.set(group, pageNavigationItems.filter((item) => item.level1 === group)));
  navigationForArea(state.area).forEach((item) => {
    if (item.id === 'business-000') return;
    const items = groups.get(item.level1) ?? [];
    items.push(item);
    groups.set(item.level1, items);
  });
  return [...groups.entries()].map(([label, items]) => ({
    id: label,
    label,
    icon: groupIcons[label] ?? AppstoreFilled,
    items: items.map((item) => ({
      id: item.id,
      label: item.label,
      keywords: item.keywords,
      icon: navigationIcon(item),
      favoriteEnabled: !item.pageId,
      favorite: favoriteNavigationIds.value.has(item.id),
    })),
  }));
});
const openTabs = computed<FoundationShellTab[]>(() => state.openTabs.map((id) => ({
  id,
  label: tabTitle(id),
  closable: id !== 'home',
})));

watch(state, () => props.onNavigate?.({
  area: state.area,
  page: state.page,
  activeMenuId: state.activeMenuId,
  openTabs: [...state.openTabs],
  activeTabId: state.activeTabId,
  sidebarCollapsed: state.sidebarCollapsed,
}), { deep: true });

function tabTitle(tabId: string) {
  if (tabId.startsWith('object-viewer~')) {
    const [, id, name, version] = tabId.split('~');
    return `[${id}] ${name}-${version}`;
  }
  if (tabId === 'home') return '首页';
  if (tabId === 'tree-table') return '产品工作区';
  if (tabId === 'configurable-layout') return '通用布局组合';
  return pages.find((item) => item.id === tabId)?.label ?? '产品工作区';
}
function activateTab(tabId: string) {
  const page = pageFromTab(tabId);
  if (!page) return;
  state.activeTabId = tabId;
  state.page = page;
  state.activeMenuId = page;
}
function openPage(page: FoundationPageId) {
  const existing = state.openTabs.find((id) => id === page);
  const tabId = existing ?? page;
  if (!existing) state.openTabs.push(tabId);
  activateTab(tabId);
}
function selectNavigationItem(itemId: string) {
  const item = navigationItems.value.find((entry) => entry.id === itemId);
  if (!item) return;
  if (item.pageId) {
    openPage(item.pageId);
    return;
  }
  state.activeMenuId = item.id;
}
function toggleFavoriteNavigationItem(itemId: string) {
  const item = navigationItems.value.find((entry) => entry.id === itemId);
  if (!item) return;
  const next = new Set(favoriteNavigationIds.value);
  if (next.has(item.id)) {
    next.delete(item.id);
    showNotice(`已取消收藏菜单“${item.label}”`);
  } else {
    next.add(item.id);
    showNotice(`已收藏菜单“${item.label}”`);
  }
  favoriteNavigationIds.value = next;
}
function openObject(object: FoundationObjectRef) {
  const tabId = `object-viewer~${object.id}~${object.name}~${object.version}`;
  if (!state.openTabs.includes(tabId)) state.openTabs.push(tabId);
  activateTab(tabId);
}
function closeTab(tabId: string) {
  if (tabId === 'home') return;
  const index = state.openTabs.indexOf(tabId);
  if (index < 0) return;
  state.openTabs.splice(index, 1);
  if (state.activeTabId === tabId) activateTab(state.openTabs[Math.max(0, index - 1)] ?? 'home');
}
function closeEditor() {
  const current = state.activeTabId;
  closeTab(current);
  openPage('tree-table');
  nextTick(() => document.querySelector<HTMLElement>('.fd-nav-item.active')?.focus());
}
function refreshActive() {
  reloadKey.value += 1;
  showNotice('当前页签已刷新');
}
function switchArea(area: FoundationArea) {
  if (state.area === area) return;
  state.area = area;
}
function showNotice(message: string) {
  showSuccessNotice(message);
}
function navigate(patch: Partial<FoundationState>) {
  if (patch.area === 'admin' || patch.area === 'business') state.area = patch.area;
  if (typeof patch.sidebarCollapsed === 'boolean') state.sidebarCollapsed = patch.sidebarCollapsed;
  const nextTabs = patch.openTabs?.filter((id) => pageFromTab(id));
  if (nextTabs?.length) state.openTabs = [...new Set(nextTabs.includes('home') ? nextTabs : ['home', ...nextTabs])];
  const nextActive = patch.activeTabId && state.openTabs.includes(patch.activeTabId)
    ? patch.activeTabId
    : patch.page ?? pageFromTab(patch.activeMenuId);
  if (nextActive && typeof nextActive === 'string') {
    if (pageFromTab(nextActive)) {
      if (!state.openTabs.includes(nextActive)) state.openTabs.push(nextActive);
      activateTab(nextActive);
    } else if (validPages.has(nextActive as FoundationPageId)) openPage(nextActive as FoundationPageId);
  }
}

defineExpose({ navigate });
</script>

<template>
  <DpConfigProvider>
  <FoundationShell
    :sidebar-collapsed="state.sidebarCollapsed"
    annotation-root="vue-foundation"
    :annotation-page="state.page"
    :area="state.area"
    annotation-prefix="foundation"
    @brand-click="openPage('home')"
    @switch-area="switchArea"
  >
    <template #navigation>
      <FoundationNavigation
        :groups="navigationGroups"
        :active-item-id="state.activeMenuId"
        :sidebar-collapsed="state.sidebarCollapsed"
        :default-open-group-ids="['页面示例', '设计基础']"
        @select="selectNavigationItem"
        @toggle-favorite="toggleFavoriteNavigationItem"
        @toggle-sidebar="state.sidebarCollapsed = !state.sidebarCollapsed"
      />
    </template>
    <template #tabs>
      <FoundationWorkbenchTabs
        :tabs="openTabs"
        :active-tab-id="state.activeTabId"
        @activate="activateTab"
        @close="closeTab"
        @refresh="refreshActive"
        @fullscreen="showNotice('工作台全屏')"
      />
    </template>
    <FoundationPageHost
      :key="state.activeTabId + '-' + reloadKey"
      :page="state.page"
      :tab-id="state.activeTabId"
      :area="state.area"
      @open-page="openPage"
      @open-object="openObject"
      @close-editor="closeEditor"
    />
  </FoundationShell>
  </DpConfigProvider>
</template>
