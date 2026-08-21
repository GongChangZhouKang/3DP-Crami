<script setup lang="ts">
import { computed, reactive, ref, watch, type ComponentPublicInstance } from 'vue';
import {
  CustomerServiceOutlined,
  DatabaseFilled,
  HomeFilled,
} from '@ant-design/icons-vue';
import { message } from '@crami/ui';
import FoundationNavigation from '../foundation/components/FoundationNavigation.vue';
import FoundationShell from '../foundation/components/FoundationShell.vue';
import FoundationWorkbenchTabs from '../foundation/components/FoundationWorkbenchTabs.vue';
import type {
  FoundationShellArea,
  FoundationShellNavigationGroup,
  FoundationShellTab,
} from '../foundation/components/shellTypes';
import { navigationForArea } from '../foundation/navigation';
import RequirementHomePage from './pages/RequirementHomePage.vue';
import RequirementStatisticsPage from './pages/RequirementStatisticsPage.vue';
import type { PortalPage, RequirementDataState, RequirementsPortalState } from './types';

const props = defineProps<{
  initialState?: Partial<RequirementsPortalState>;
  mode: 'standalone' | 'axhub';
  onNavigate?: (state: RequirementsPortalState) => void;
}>();

const validPages = new Set<PortalPage>(['home', 'statistics']);
function normalizeDataState(value: unknown): RequirementDataState {
  return value === 'empty' ? 'empty' : 'data';
}
const state = reactive<RequirementsPortalState>({
  page: validPages.has(props.initialState?.page as PortalPage) ? props.initialState!.page as PortalPage : 'home',
  sidebarCollapsed: Boolean(props.initialState?.sidebarCollapsed),
  rawRequirementsDataState: normalizeDataState(props.initialState?.rawRequirementsDataState),
  productRequirementsDataState: normalizeDataState(props.initialState?.productRequirementsDataState),
});
const shellArea = ref<FoundationShellArea>('business');
const statisticsNavigation = navigationForArea('business').find((item) => item.label === '统计门户');
const statisticsNavigationId = statisticsNavigation?.id ?? 'requirements-statistics';
const navigationGroups = computed<FoundationShellNavigationGroup[]>(() => [{
  id: '个人工作区',
  label: '个人工作区',
  icon: HomeFilled,
  items: [{
    id: statisticsNavigationId,
    label: '统计门户',
    keywords: Array.isArray(statisticsNavigation?.keywords)
      ? statisticsNavigation.keywords.join(' ')
      : statisticsNavigation?.keywords ?? '统计 需求',
    icon: DatabaseFilled,
    favoriteEnabled: false,
    favorite: false,
  }],
}]);
const activeNavigationItemId = computed(() => state.page === 'statistics' ? statisticsNavigationId : '');
const workbenchTabs = computed<FoundationShellTab[]>(() => [
  { id: 'home', label: '首页' },
  ...(state.page === 'statistics' ? [{ id: 'statistics', label: '统计门户', closable: true }] : []),
]);

watch(state, () => props.onNavigate?.({
  page: state.page,
  sidebarCollapsed: state.sidebarCollapsed,
  rawRequirementsDataState: state.rawRequirementsDataState,
  productRequirementsDataState: state.productRequirementsDataState,
}), { deep: true, immediate: true });

function switchPage(page: PortalPage) {
  state.page = page;
  window.requestAnimationFrame(() => document.querySelector<HTMLElement>('.fd-page-host')?.focus());
}
function selectNavigationItem(itemId: string) {
  if (itemId === statisticsNavigationId) switchPage('statistics');
}
function activateTab(tabId: string) {
  if (validPages.has(tabId as PortalPage)) switchPage(tabId as PortalPage);
}
function closeTab(tabId: string) {
  if (tabId === 'statistics') switchPage('home');
}
function switchArea(area: FoundationShellArea) {
  shellArea.value = area;
}
function navigate(patch: Partial<RequirementsPortalState>) {
  if (patch.page && validPages.has(patch.page)) switchPage(patch.page);
  if (typeof patch.sidebarCollapsed === 'boolean') state.sidebarCollapsed = patch.sidebarCollapsed;
  if (patch.rawRequirementsDataState) state.rawRequirementsDataState = normalizeDataState(patch.rawRequirementsDataState);
  if (patch.productRequirementsDataState) state.productRequirementsDataState = normalizeDataState(patch.productRequirementsDataState);
}

defineExpose({ navigate } satisfies Partial<ComponentPublicInstance & { navigate: typeof navigate }>);
</script>

<template>
  <h-config-provider>
  <FoundationShell
    :sidebar-collapsed="state.sidebarCollapsed"
    annotation-root="requirements-statistics-prototype"
    :annotation-page="state.page"
    :area="shellArea"
    annotation-prefix="requirements"
    root-class="rq-app"
    page-host-class="rq-page-host"
    @brand-click="switchPage('home')"
    @switch-area="switchArea"
  >
    <template #navigation>
      <FoundationNavigation
        :groups="navigationGroups"
        :active-item-id="activeNavigationItemId"
        :sidebar-collapsed="state.sidebarCollapsed"
        :default-open-group-ids="['个人工作区']"
        @select="selectNavigationItem"
        @toggle-sidebar="state.sidebarCollapsed = !state.sidebarCollapsed"
      />
    </template>
    <template #tabs>
      <FoundationWorkbenchTabs
        :tabs="workbenchTabs"
        :active-tab-id="state.page"
        @activate="activateTab"
        @close="closeTab"
        @refresh="message.success('当前页签已刷新')"
        @fullscreen="message.info('工作台全屏')"
      />
    </template>
    <RequirementHomePage
      v-if="state.page === 'home'"
      :raw-requirements-data-state="state.rawRequirementsDataState"
      :product-requirements-data-state="state.productRequirementsDataState"
      tabindex="-1"
    />
    <RequirementStatisticsPage v-else tabindex="-1" />
    <div class="rq-floating-help"><CustomerServiceOutlined /></div>
  </FoundationShell>
  </h-config-provider>
</template>
