<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { SettingOutlined } from '@ant-design/icons-vue';
import { message } from '@crami/ui';
import DpEmptyState from '../../components/DpEmptyState.vue';
import PortalCard from '../components/PortalCard.vue';
import {
  favoriteObjects,
  homeCards,
  pendingParts,
  productRequirementTypes,
  productRequirementLifecycle,
  rawRequirementLifecycle,
  rawRequirementTypes,
  recentObjects,
  requirementTasks,
  workflowItems,
} from '../fixtures';
import type {
  HomeCardId,
  LifecycleStateDefinition,
  ProductFlowState,
  RequirementAction,
  RequirementDataState,
  RequirementTask,
  RequirementTypeDefinition,
  RawRequirementPerspective,
} from '../types';

const props = withDefaults(defineProps<{
  rawRequirementsDataState?: RequirementDataState;
  productRequirementsDataState?: RequirementDataState;
}>(), {
  rawRequirementsDataState: 'data',
  productRequirementsDataState: 'data',
});

const settingsStorageKey = '3dplaza:1030:home-card-settings:v8';
const settingsCookieKey = 'dp_1030_home_cards_v8';
const defaultVisibility: Record<HomeCardId, boolean> = {
  recent: true,
  favorite: true,
  progress: true,
  rawRequirements: true,
  productRequirements: true,
  parts: true,
  workflow: true,
};

interface PersistedSettings {
  visibility?: Partial<Record<HomeCardId, boolean>>;
}

function readPersistedSettings(): PersistedSettings {
  try {
    const cookieValue = document.cookie
      .split('; ')
      .find((item) => item.startsWith(`${settingsCookieKey}=`))
      ?.slice(settingsCookieKey.length + 1);
    if (cookieValue) return JSON.parse(decodeURIComponent(cookieValue)) as PersistedSettings;
    return JSON.parse(window.localStorage.getItem(settingsStorageKey) || '{}') as PersistedSettings;
  } catch {
    return {};
  }
}

function persistSettings(settings: PersistedSettings) {
  const serialized = JSON.stringify(settings);
  window.localStorage.setItem(settingsStorageKey, serialized);
  document.cookie = `${settingsCookieKey}=${encodeURIComponent(serialized)}; Max-Age=31536000; Path=/; SameSite=Lax`;
}

const persistedSettings = readPersistedSettings();
const savedVisibility = reactive<Record<HomeCardId, boolean>>({ ...defaultVisibility, ...persistedSettings.visibility });
const draftVisibility = reactive<Record<HomeCardId, boolean>>({ ...savedVisibility });

const settingsMode = ref(false);
const settingsKeyword = ref('');
const maximizedCard = ref<string | null>(null);
const rawRequirementPerspective = ref<RawRequirementPerspective>('created');
type ProductLifecycleTab = 'pending' | 'accepted';

const productLifecycleTabFilter = ref<ProductLifecycleTab>('pending');
const rawRequirementTypeFilter = ref('all');
const rawLifecycleFilter = ref('all');
const rawRequirementKeyword = ref('');
const rawSearchVisible = ref(false);
const productRequirementTypeFilter = ref('all');
const productLifecycleFilter = ref('all');
const productRequirementKeyword = ref('');
const productSearchVisible = ref(false);
const workflowTab = ref('todo');
const selectedRequirementId = ref<string | null>(null);

const lifecycleStateMap = new Map<string, LifecycleStateDefinition>([
  ...rawRequirementLifecycle.states,
  ...productRequirementLifecycle.states,
].map((state) => [state.id, state]));

const productFlowLabels: Record<ProductFlowState, string> = {
  new: '新建',
  processing: '流程中',
  published: '已发布',
};

const rawPerspectiveItems: Array<{ key: RawRequirementPerspective; label: string }> = [
  { key: 'created', label: '我创建的' },
  { key: 'received', label: '我接收的' },
];

const requirementTypes = new Map<string, RequirementTypeDefinition>([
  ...rawRequirementTypes,
  ...productRequirementTypes,
].map((item) => [item.id, item]));

const rawRequirementTypeOptions = [
  { value: 'all', label: '全部类型' },
  ...rawRequirementTypes.map((item) => ({ value: item.id, label: item.label })),
];
const productRequirementTypeOptions = [
  { value: 'all', label: '全部类型' },
  ...productRequirementTypes.map((item) => ({ value: item.id, label: item.label })),
];

const rawLifecycleStates = computed(() => rawRequirementLifecycle.states.filter((state) => state.enabled).sort((left, right) => left.order - right.order));
const productLifecycleStates = computed(() => productRequirementLifecycle.states.filter((state) => state.enabled).sort((left, right) => left.order - right.order));
const rawLifecycleOptions = computed(() => [
  { value: 'all', label: '全部状态' },
  ...rawLifecycleStates.value.map((item) => ({ value: item.id, label: item.label })),
]);
const productLifecycleOptions = computed(() => [
  { value: 'all', label: '全部状态' },
  ...productLifecycleStates.value.map((item) => ({ value: item.id, label: item.label })),
]);
const productLifecycleGroups = computed(() => [
  { key: 'pending' as const, label: '待受理', stateIds: ['product-new'] },
  { key: 'accepted' as const, label: '已受理', stateIds: ['product-accepted', 'product-implemented'] },
]);
const productLifecycleItems = computed(() => productLifecycleGroups.value.map(({ key, label }) => ({ key, label })));

const filteredCardDefinitions = computed(() => {
  const query = settingsKeyword.value.trim().toLowerCase();
  return homeCards.filter((card) => !query || card.label.toLowerCase().includes(query));
});

function stateForTask(task: RequirementTask): LifecycleStateDefinition {
  return lifecycleStateMap.get(task.lifecycleStateId) ?? {
    id: task.lifecycleStateId,
    label: '未配置',
    color: '#999999',
    order: 999,
    enabled: true,
  };
}

function typeForTask(task: RequirementTask): RequirementTypeDefinition | undefined {
  return requirementTypes.get(task.requirementTypeId);
}

const rawFilteredTasks = computed(() => requirementTasks.filter((task) => {
  if (task.objectType !== '原始需求') return false;
  if (rawRequirementPerspective.value === 'created' && !task.createdByMe) return false;
  if (rawRequirementPerspective.value === 'received' && !task.receivedByMe) return false;
  if (rawRequirementTypeFilter.value !== 'all' && task.requirementTypeId !== rawRequirementTypeFilter.value) return false;
  if (rawLifecycleFilter.value !== 'all' && task.lifecycleStateId !== rawLifecycleFilter.value) return false;
  const query = rawRequirementKeyword.value.trim().toLowerCase();
  const lifecycleLabel = stateForTask(task).label;
  const typeLabel = typeForTask(task)?.label ?? '';
  return !query || `${task.code} ${task.name} ${typeLabel} ${lifecycleLabel}`.toLowerCase().includes(query);
}).sort((left, right) => right.updatedAt.localeCompare(left.updatedAt)));

const productFilteredTasks = computed(() => requirementTasks.filter((task) => {
  const activeGroup = productLifecycleGroups.value.find((group) => group.key === productLifecycleTabFilter.value);
  if (task.objectType !== '产品需求' || !task.createdByMe || !activeGroup?.stateIds.includes(task.lifecycleStateId)) return false;
  if (productRequirementTypeFilter.value !== 'all' && task.requirementTypeId !== productRequirementTypeFilter.value) return false;
  if (productLifecycleFilter.value !== 'all' && task.lifecycleStateId !== productLifecycleFilter.value) return false;
  const query = productRequirementKeyword.value.trim().toLowerCase();
  const lifecycleLabel = stateForTask(task).label;
  const flowLabel = task.processState ? productFlowLabels[task.processState] : '';
  const typeLabel = typeForTask(task)?.label ?? '';
  return !query || `${task.code} ${task.name} ${typeLabel} ${lifecycleLabel} ${flowLabel}`.toLowerCase().includes(query);
}).sort((left, right) => right.updatedAt.localeCompare(left.updatedAt)));

const visibleRawTasks = computed(() => props.rawRequirementsDataState === 'empty' ? [] : rawFilteredTasks.value);
const visibleProductTasks = computed(() => props.productRequirementsDataState === 'empty' ? [] : productFilteredTasks.value);

function relationCount(perspective: RawRequirementPerspective) {
  if (props.rawRequirementsDataState === 'empty') return 0;
  return requirementTasks.filter((task) => task.objectType === '原始需求' && (perspective === 'created' ? task.createdByMe : task.receivedByMe)).length;
}

function productLifecycleCount(tabKey: ProductLifecycleTab) {
  if (props.productRequirementsDataState === 'empty') return 0;
  const stateIds = productLifecycleGroups.value.find((group) => group.key === tabKey)?.stateIds ?? [];
  return requirementTasks.filter((task) => task.objectType === '产品需求' && task.createdByMe && stateIds.includes(task.lifecycleStateId)).length;
}

const selectedRequirement = computed(() => requirementTasks.find((task) => task.id === selectedRequirementId.value) ?? null);

const defaultWorkflowItems = computed(() => {
  if (workflowTab.value === 'todo') return workflowItems.filter((item) => item.status === '待办');
  if (workflowTab.value === 'reviewed') return workflowItems.filter((item) => item.status === '已完成');
  if (workflowTab.value === 'started') return workflowItems;
  return [];
});

const visibleWorkflowItems = defaultWorkflowItems;
const workflowEmptyDescription = '当前分类暂无流程';

function cardVisible(cardId: HomeCardId) {
  return settingsMode.value ? draftVisibility[cardId] : savedVisibility[cardId];
}

function copySavedSettingsToDraft() {
  homeCards.forEach((card) => { draftVisibility[card.id] = savedVisibility[card.id]; });
}

function startSettings() {
  copySavedSettingsToDraft();
  settingsMode.value = true;
}

function cancelSettings() {
  copySavedSettingsToDraft();
  settingsMode.value = false;
  message.info('已取消本次工作台设置');
}

function saveSettings() {
  homeCards.forEach((card) => { savedVisibility[card.id] = draftVisibility[card.id]; });
  persistSettings({
    visibility: { ...savedVisibility },
  });
  const selected = selectedRequirement.value;
  if ((selected?.objectType === '原始需求' && !savedVisibility.rawRequirements)
    || (selected?.objectType === '产品需求' && !savedVisibility.productRequirements)) selectedRequirementId.value = null;
  settingsMode.value = false;
  message.success('自定义工作台设置已保存');
}

function toggleMaximize(card: string) {
  maximizedCard.value = maximizedCard.value === card ? null : card;
}

function refreshCard(title: string) {
  message.success(`${title}已刷新`);
}

function handleObjectAction(action: string, name: string) {
  message.info(`${action}：${name}`);
}

function handleTaskAction(task: RequirementTask, action: RequirementAction) {
  message.info(`${action.label}：将前往“${action.target}”，并定位 ${task.code}`);
}

function openProductRequirement(task: RequirementTask) {
  selectedRequirementId.value = task.id;
  message.info(`将跳转到“我的产品需求”详情，并定位 ${task.code}`);
}

function openRequirement(task: RequirementTask) {
  selectedRequirementId.value = task.id;
  message.info(`将跳转到“我的原始需求”详情，并定位 ${task.code}`);
}

</script>

<template>
  <main class="rq-page rq-home-page" :class="{ 'is-customizing': settingsMode }" data-page="home" data-annotation-id="requirements-home-page">
    <section class="rq-home-command-bar" aria-label="首页工作台设置">
      <template v-if="settingsMode">
        <div><strong>自定义工作台</strong><span>调整卡片显隐</span></div>
        <div class="rq-home-command-actions"><h-button @click="cancelSettings">取消</h-button><h-button class="rq-save-settings" type="primary" @click="saveSettings">保存</h-button></div>
      </template>
      <template v-else>
        <div><strong>首页</strong><span>个人工作台</span></div>
        <h-button class="rq-settings-entry" @click="startSettings"><SettingOutlined />设置工作台</h-button>
      </template>
    </section>

    <div class="rq-home-settings-layout">
      <aside v-if="settingsMode" class="rq-card-selector" aria-label="卡片选择器">
        <h-input-search v-model:value="settingsKeyword" allow-clear placeholder="搜索卡片" aria-label="搜索卡片" />
        <div class="rq-card-selector-list">
          <div v-for="card in filteredCardDefinitions" :key="card.id" class="rq-card-selector-row">
            <span>{{ card.label }}</span>
            <h-switch v-model:checked="draftVisibility[card.id]" size="small" :aria-label="`${card.label}显隐`" />
          </div>
        </div>
        <h-alert type="info" show-icon message="设置暂存中" description="保存后生效；取消将恢复进入设置前的显隐配置。" />
      </aside>

      <div class="rq-home-grid">
        <PortalCard
          v-if="cardVisible('recent')"
          class="rq-home-recent"
          title="最近访问的对象"
          searchable
          :maximized="maximizedCard === 'recent'"
          @search="message.info('可按对象编号或名称搜索最近访问记录')"
          @refresh="refreshCard('最近访问')"
          @toggle-maximize="toggleMaximize('recent')"
        >
          <div class="rq-object-list">
            <article v-for="item in recentObjects" :key="item.name" class="rq-object-row">
              <div><p><h-tag color="blue">{{ item.type }}</h-tag><button type="button" class="rq-link-button" @click="handleObjectAction('打开', item.name)">{{ item.name }}</button></p><small>访问时间：{{ item.time }}</small></div>
              <button type="button" class="rq-text-action" @click="handleObjectAction('删除记录', item.name)">删除记录</button>
            </article>
          </div>
        </PortalCard>

        <PortalCard
          v-if="cardVisible('favorite')"
          class="rq-home-favorite"
          title="我收藏的对象"
          searchable
          :maximized="maximizedCard === 'favorite'"
          @search="message.info('可按对象编号或名称搜索收藏')"
          @refresh="refreshCard('收藏对象')"
          @toggle-maximize="toggleMaximize('favorite')"
        >
          <div class="rq-object-list">
            <article v-for="item in favoriteObjects" :key="item.name" class="rq-object-row">
              <div><p><h-tag color="blue">{{ item.type }}</h-tag><button type="button" class="rq-link-button" @click="handleObjectAction('打开', item.name)">{{ item.name }}</button></p><small>收藏时间：{{ item.time }}</small></div>
              <button type="button" class="rq-text-action" @click="handleObjectAction('取消收藏', item.name)">取消收藏</button>
            </article>
          </div>
        </PortalCard>

        <PortalCard
          v-if="cardVisible('progress')"
          class="rq-home-progress"
          title="项目进度总览-我负责的"
          :maximized="maximizedCard === 'progress'"
          @refresh="refreshCard('项目进度总览')"
          @toggle-maximize="toggleMaximize('progress')"
        >
          <div class="rq-progress-grid">
            <button type="button" class="rq-progress-tile is-error" @click="message.info('查看严重延期项目')"><span>严重延期项目 50%</span><strong>2<small>项</small></strong></button>
            <button type="button" class="rq-progress-tile is-success" @click="message.info('查看正常项目')"><span>正常项目 25%</span><strong>1<small>项</small></strong></button>
            <button type="button" class="rq-progress-tile is-warning" @click="message.info('查看预警项目')"><span>预警项目 25%</span><strong>1<small>项</small></strong></button>
            <button type="button" class="rq-progress-tile is-primary" @click="message.info('查看提前项目')"><span>提前项目 0%</span><strong>0<small>项</small></strong></button>
          </div>
        </PortalCard>

        <PortalCard
          v-if="cardVisible('rawRequirements')"
          class="rq-home-raw-requirements"
          title="我的原始需求"
          data-annotation-id="home-raw-requirements-card"
          searchable
          :maximized="maximizedCard === 'rawRequirements'"
          @search="rawSearchVisible = !rawSearchVisible"
          @refresh="refreshCard('我的原始需求')"
          @toggle-maximize="toggleMaximize('rawRequirements')"
        >
          <template #title-extra><span class="rq-config-badge">需求状态随配置同步</span></template>
          <div v-if="rawSearchVisible" class="rq-inline-search"><h-input-search v-model:value="rawRequirementKeyword" allow-clear placeholder="输入编码、名称、需求类型或状态" aria-label="搜索我的原始需求" /></div>
          <div class="rq-requirement-scope-row">
            <nav class="rq-card-tabs" aria-label="原始需求本人关系">
              <button v-for="item in rawPerspectiveItems" :key="item.key" type="button" :class="{ active: rawRequirementPerspective === item.key }" @click="rawRequirementPerspective = item.key">{{ item.label }}({{ relationCount(item.key) }})</button>
            </nav>
            <div class="rq-requirement-filters">
              <h-select v-model:value="rawRequirementTypeFilter" :options="rawRequirementTypeOptions" aria-label="原始需求类型筛选" />
              <h-select v-model:value="rawLifecycleFilter" :options="rawLifecycleOptions" aria-label="原始需求状态筛选" />
            </div>
          </div>
          <div class="rq-requirement-table" role="table" aria-label="我的原始需求列表">
            <div v-for="task in visibleRawTasks" :key="task.id" class="rq-requirement-row is-raw-card" :class="{ 'is-selected': selectedRequirementId === task.id }" role="row" :aria-selected="selectedRequirementId === task.id">
              <span class="rq-requirement-code">{{ task.code }}</span>
              <div class="rq-requirement-name"><button type="button" class="rq-requirement-name-link" @click="openRequirement(task)">{{ task.name }}</button><small>{{ task.role }} · 更新于 {{ task.updatedAt }}</small></div>
              <span class="rq-requirement-type"><i :style="{ background: typeForTask(task)?.color }" />{{ typeForTask(task)?.label || '未配置' }}</span>
              <div class="rq-lifecycle-state"><h-tag :style="{ color: stateForTask(task).color, borderColor: `${stateForTask(task).color}55`, background: `${stateForTask(task).color}12` }">{{ stateForTask(task).label }}</h-tag></div>
              <div class="rq-row-actions"><button v-for="action in task.actions" :key="action.key" type="button" class="rq-text-action" @click.stop="handleTaskAction(task, action)">{{ action.label }}</button></div>
            </div>
            <DpEmptyState v-if="!visibleRawTasks.length" variant="card" description="暂无数据" />
          </div>
        </PortalCard>

        <PortalCard
          v-if="cardVisible('productRequirements')"
          class="rq-home-product-requirements"
          title="我的产品需求"
          data-annotation-id="product-requirement-lifecycle-flow-note"
          searchable
          :maximized="maximizedCard === 'productRequirements'"
          @search="productSearchVisible = !productSearchVisible"
          @refresh="refreshCard('我的产品需求')"
          @toggle-maximize="toggleMaximize('productRequirements')"
        >
          <template #title-extra><span class="rq-config-badge">流程状态与需求状态独立</span></template>
          <div v-if="productSearchVisible" class="rq-inline-search"><h-input-search v-model:value="productRequirementKeyword" allow-clear placeholder="输入编码、名称、需求类型或状态" aria-label="搜索我的产品需求" /></div>
          <div class="rq-requirement-scope-row">
            <nav class="rq-card-tabs" aria-label="产品需求受理状态"><button v-for="item in productLifecycleItems" :key="item.key" type="button" :class="{ active: productLifecycleTabFilter === item.key }" @click="productLifecycleTabFilter = item.key">{{ item.label }}({{ productLifecycleCount(item.key) }})</button></nav>
            <div class="rq-requirement-filters">
              <h-select v-model:value="productRequirementTypeFilter" :options="productRequirementTypeOptions" aria-label="产品需求类型筛选" />
              <h-select v-model:value="productLifecycleFilter" :options="productLifecycleOptions" aria-label="产品需求状态筛选" />
            </div>
          </div>
          <div class="rq-requirement-table" role="table" aria-label="我的产品需求列表">
            <div v-for="task in visibleProductTasks" :key="task.id" class="rq-requirement-row is-product-card" :class="{ 'is-selected': selectedRequirementId === task.id }" role="row" :aria-selected="selectedRequirementId === task.id">
              <span class="rq-requirement-code">{{ task.code }}</span>
              <div class="rq-requirement-name"><button type="button" class="rq-requirement-name-link" @click="openProductRequirement(task)">{{ task.name }}</button><small>{{ task.role }} · 更新于 {{ task.updatedAt }}</small></div>
              <span class="rq-requirement-type"><i :style="{ background: typeForTask(task)?.color }" />{{ typeForTask(task)?.label || '未配置' }}</span>
              <div class="rq-lifecycle-state"><h-tag :style="{ color: stateForTask(task).color, borderColor: `${stateForTask(task).color}55`, background: `${stateForTask(task).color}12` }">{{ stateForTask(task).label }}</h-tag></div>
              <div class="rq-row-actions"><button v-for="action in task.actions" :key="action.key" type="button" class="rq-text-action" @click.stop="handleTaskAction(task, action)">{{ action.label }}</button></div>
            </div>
            <DpEmptyState v-if="!visibleProductTasks.length" variant="card" description="暂无数据" />
          </div>
        </PortalCard>

        <PortalCard
          v-if="cardVisible('parts')"
          class="rq-home-parts"
          title="待发布的零组件"
          searchable
          :maximized="maximizedCard === 'parts'"
          @search="message.info('可按零组件编号或名称搜索')"
          @refresh="refreshCard('待发布的零组件')"
          @toggle-maximize="toggleMaximize('parts')"
        >
          <div class="rq-object-list is-dense">
            <article v-for="item in pendingParts" :key="item.name" class="rq-object-row">
              <div><p><h-tag color="blue">{{ item.type }}</h-tag><button type="button" class="rq-link-button" @click="handleObjectAction('打开', item.name)">{{ item.name }}</button></p><small>修改时间：{{ item.time }}</small></div>
              <span class="rq-row-state">新建</span>
            </article>
          </div>
        </PortalCard>

        <PortalCard
          v-if="cardVisible('workflow')"
          class="rq-home-workflow"
          title="流程评审"
          searchable
          :maximized="maximizedCard === 'workflow'"
          @search="message.info('可按流程名称搜索')"
          @refresh="refreshCard('流程评审')"
          @toggle-maximize="toggleMaximize('workflow')"
        >
          <nav class="rq-card-tabs rq-workflow-tabs" aria-label="流程评审分类">
            <button :class="{ active: workflowTab === 'todo' }" type="button" @click="workflowTab = 'todo'">待办流程</button>
            <button :class="{ active: workflowTab === 'cc' }" type="button" @click="workflowTab = 'cc'">抄送我的流程</button>
            <button :class="{ active: workflowTab === 'started' }" type="button" @click="workflowTab = 'started'">我发起的流程</button>
            <button :class="{ active: workflowTab === 'transfer' }" type="button" @click="workflowTab = 'transfer'">我转交的流程</button>
            <button :class="{ active: workflowTab === 'reviewed' }" type="button" @click="workflowTab = 'reviewed'">已评审的流程</button>
          </nav>
          <div class="rq-workflow-list">
            <article v-for="item in visibleWorkflowItems" :key="item.id" class="rq-workflow-row">
              <div><strong>{{ item.title }}</strong><small>到达节点时间：{{ item.time }}　当前节点：{{ item.node }}</small></div>
              <span>类型　{{ item.type }}</span>
              <button type="button" class="rq-text-action" @click="message.info(`${item.status === '待办' ? '办理' : '查看'}：${item.title}`)">{{ item.status === '待办' ? '办理' : '查看' }}</button>
            </article>
            <DpEmptyState v-if="!visibleWorkflowItems.length" variant="card" :description="workflowEmptyDescription" />
          </div>
        </PortalCard>
      </div>
    </div>
  </main>
</template>
