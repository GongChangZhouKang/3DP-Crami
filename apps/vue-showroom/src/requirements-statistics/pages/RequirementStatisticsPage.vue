<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { CompressOutlined, DownOutlined, ExpandOutlined, RightOutlined } from '@ant-design/icons-vue';
import { message } from 'ant-design-vue';
import PortalCard from '../components/PortalCard.vue';
import RequirementDonut from '../components/RequirementDonut.vue';
import RequirementTrendChart from '../components/RequirementTrendChart.vue';
import RequirementTypeChart from '../components/RequirementTypeChart.vue';
import {
  productFlow,
  productRequirementLifecycle,
  productRequirementTypes,
  rawRequirementLifecycle,
  rawRequirementRelation,
  rawRequirementTypes,
  requirementStatisticsRecords,
  statisticObjectCards,
  trendMonths,
} from '../fixtures';
import type { ChartSegment, LifecycleConfiguration, RequirementStatisticsRecord, RequirementTypeDefinition } from '../types';

type RequirementObjectFilter = 'all' | 'raw' | 'product';
type ChartCardKey =
  | 'raw-lifecycle'
  | 'raw-relation'
  | 'product-flow'
  | 'product-lifecycle'
  | 'requirement-type-raw'
  | 'requirement-type-product'
  | 'trend';
type StatisticsFilterState = {
  object: RequirementObjectFilter;
  requirementType: string;
  keyword: string;
  proposer: string;
  creator: string;
  department: string;
  priority: string;
  dateRange: any[];
};

const draftObject = ref<RequirementObjectFilter>('all');
const draftRequirementType = ref<string>('all');
const draftDateRange = ref<any[] | null>([]);
const draftKeyword = ref('');
const draftProposer = ref('');
const draftCreator = ref('');
const draftDepartment = ref('all');
const draftPriority = ref('all');
const expandedFilters = ref(false);
const maximizedCard = ref<string | null>(null);
const filterModalOpen = ref(false);
const filterModalMaximized = ref(false);
const activeFilterCardKey = ref<ChartCardKey | null>(null);
const activeFilterCardTitle = ref('');
const activeFilterLockedObject = ref<RequirementObjectFilter>('all');
const cardDraftObject = ref<RequirementObjectFilter>('all');
const cardDraftRequirementType = ref('all');
const cardDraftDateRange = ref<any[]>([]);
const cardDraftKeyword = ref('');
const cardDraftProposer = ref('');
const cardDraftCreator = ref('');
const cardDraftDepartment = ref('all');
const cardDraftPriority = ref('all');
const cardFilters = reactive<Partial<Record<ChartCardKey, StatisticsFilterState>>>({});
const drawerOpen = ref(false);
const drilldown = reactive({ title: '', target: '', condition: '' });
const applied = reactive({
  object: 'all' as RequirementObjectFilter,
  requirementType: 'all',
  keyword: '',
  proposer: '',
  creator: '',
  department: 'all',
  priority: 'all',
  dateRange: [] as string[],
});

const availableDraftRequirementTypes = computed<RequirementTypeDefinition[]>(() => {
  if (draftObject.value === 'raw') return [...rawRequirementTypes];
  if (draftObject.value === 'product') return [...productRequirementTypes];
  return [];
});
const availableCardRequirementTypes = computed<RequirementTypeDefinition[]>(() => {
  if (cardDraftObject.value === 'raw') return [...rawRequirementTypes];
  if (cardDraftObject.value === 'product') return [...productRequirementTypes];
  return [];
});
const appliedRequirementType = computed<RequirementTypeDefinition | undefined>(() => {
  if (applied.requirementType === 'all') return undefined;
  return [...rawRequirementTypes, ...productRequirementTypes].find((item) => item.id === applied.requirementType);
});

watch(draftObject, () => { draftRequirementType.value = 'all'; });

function matchesText(value: string, query: string) {
  return !query || value.toLocaleLowerCase().includes(query.toLocaleLowerCase());
}

function normalizeDateValue(value: any) {
  return typeof value?.format === 'function' ? value.format('YYYY-MM-DD') : String(value ?? '');
}

function isInDateRange(record: RequirementStatisticsRecord, dateRange: any[]) {
  const [start, end] = dateRange.map(normalizeDateValue);
  return (!start || record.createdAt >= start) && (!end || record.createdAt <= end);
}

function recordMatchesFilter(record: RequirementStatisticsRecord, filter: StatisticsFilterState) {
  if (filter.object !== 'all' && record.objectType !== (filter.object === 'raw' ? '原始需求' : '产品需求')) return false;
  if (filter.requirementType !== 'all' && record.requirementTypeId !== filter.requirementType) return false;
  if (!matchesText(`${record.code} ${record.name}`, filter.keyword)) return false;
  if (!matchesText(record.proposer, filter.proposer)) return false;
  if (!matchesText(record.creator, filter.creator)) return false;
  if (filter.department !== 'all' && record.department !== filter.department) return false;
  if (filter.priority !== 'all' && record.priority !== filter.priority) return false;
  return isInDateRange(record, filter.dateRange);
}

const filteredRecords = computed(() => requirementStatisticsRecords.filter((record) => recordMatchesFilter(record, applied)));

function cardFilteredRecords(key: ChartCardKey) {
  const filter = cardFilters[key];
  return filter ? filteredRecords.value.filter((record) => recordMatchesFilter(record, filter)) : filteredRecords.value;
}

const rawRecords = computed(() => filteredRecords.value.filter((record) => record.objectType === '原始需求'));
const productRecords = computed(() => filteredRecords.value.filter((record) => record.objectType === '产品需求'));
const rawCount = computed(() => rawRecords.value.length);
const productCount = computed(() => productRecords.value.length);
const totalCount = computed(() => rawCount.value + productCount.value);
const rawLifecycleRecords = computed(() => cardFilteredRecords('raw-lifecycle').filter((record) => record.objectType === '原始需求'));
const rawRelationRecords = computed(() => cardFilteredRecords('raw-relation').filter((record) => record.objectType === '原始需求'));
const productFlowRecords = computed(() => cardFilteredRecords('product-flow').filter((record) => record.objectType === '产品需求'));
const productLifecycleRecords = computed(() => cardFilteredRecords('product-lifecycle').filter((record) => record.objectType === '产品需求'));
const rawTypeRecords = computed(() => cardFilteredRecords('requirement-type-raw').filter((record) => record.objectType === '原始需求'));
const productTypeRecords = computed(() => cardFilteredRecords('requirement-type-product').filter((record) => record.objectType === '产品需求'));
const trendRecords = computed(() => cardFilteredRecords('trend'));

function countRecords(records: RequirementStatisticsRecord[], predicate: (record: RequirementStatisticsRecord) => boolean) {
  return records.reduce((count, record) => count + (predicate(record) ? 1 : 0), 0);
}

const publishedCount = computed(() => countRecords(productRecords.value, (record) => record.processState === 'published'));
const implementedCount = computed(() => countRecords(productRecords.value, (record) => record.lifecycleStateId === 'product-implemented'));
const rawSubmittedCount = computed(() => countRecords(rawRecords.value, (record) => record.lifecycleStateId === 'raw-submitted'));
const rawAcceptedCount = computed(() => countRecords(rawRecords.value, (record) => record.lifecycleStateId === 'raw-accepted'));
const rawRejectedCount = computed(() => countRecords(rawRecords.value, (record) => record.lifecycleStateId === 'raw-rejected'));
const rawNewCount = computed(() => countRecords(rawRecords.value, (record) => record.lifecycleStateId === 'raw-new'));
const processingCount = computed(() => countRecords(productRecords.value, (record) => record.processState === 'processing'));
const acceptedCount = computed(() => countRecords(productRecords.value, (record) => record.lifecycleStateId === 'product-accepted'));

function lifecycleSegments(config: LifecycleConfiguration, counts: Record<string, number>): ChartSegment[] {
  return [...config.states]
    .filter((state) => state.enabled)
    .sort((left, right) => left.order - right.order)
    .map((state) => ({
      key: state.id,
      label: state.label,
      color: state.color,
      value: counts[state.id] ?? 0,
    }));
}

function countByKey(records: RequirementStatisticsRecord[], key: keyof RequirementStatisticsRecord, value: string | boolean) {
  return countRecords(records, (record) => record[key] === value);
}

const rawLifecycleSegments = computed(() => lifecycleSegments(
  rawRequirementLifecycle,
  Object.fromEntries(rawRequirementLifecycle.states.map((state) => [state.id, countByKey(rawLifecycleRecords.value, 'lifecycleStateId', state.id)])),
));
const productFlowSegments = computed(() => productFlow.map((segment) => ({
  ...segment,
  value: countByKey(productFlowRecords.value, 'processState', segment.key),
})));
const productLifecycleSegments = computed(() => lifecycleSegments(
  productRequirementLifecycle,
  Object.fromEntries(productRequirementLifecycle.states.map((state) => [state.id, countByKey(productLifecycleRecords.value, 'lifecycleStateId', state.id)])),
));
const rawRelationSegments = computed(() => rawRequirementRelation.map((segment) => ({
  ...segment,
  value: countByKey(rawRelationRecords.value, 'linkedProductRequirement', segment.key === 'linked'),
})));

function buildRequirementTypeGroup(
  key: 'raw' | 'product',
  records: RequirementStatisticsRecord[],
  definitions: readonly RequirementTypeDefinition[],
) {
  const items = definitions.map((item) => ({ ...item, value: countByKey(records, 'requirementTypeId', item.id) }));
  const total = items.reduce((sum, item) => sum + item.value, 0);
  return {
    key,
    label: key === 'raw' ? '原始需求类型' : '产品需求类型',
    description: key === 'raw' ? '提报阶段的诉求归类' : '产品化阶段的建设归类',
    total,
    items: items.map((item) => ({ ...item, percentage: total ? item.value / total * 100 : 0 })),
  };
}

const rawRequirementTypeGroups = computed(() => applied.object === 'product'
  ? []
  : [buildRequirementTypeGroup('raw', rawTypeRecords.value, rawRequirementTypes)]);
const productRequirementTypeGroups = computed(() => applied.object === 'raw'
  ? []
  : [buildRequirementTypeGroup('product', productTypeRecords.value, productRequirementTypes)]);
const rawTrendValues = computed(() => trendMonths.map((_, index) => {
  const month = String(index + 2).padStart(2, '0');
  return countRecords(trendRecords.value, (record) => record.objectType === '原始需求' && record.createdAt.slice(5, 7) === month);
}));
const productTrendValues = computed(() => trendMonths.map((_, index) => {
  const month = String(index + 2).padStart(2, '0');
  return countRecords(trendRecords.value, (record) => record.objectType === '产品需求' && record.createdAt.slice(5, 7) === month);
}));

const periodTrendRows = computed(() => trendMonths.map((period, index) => {
  const raw = rawTrendValues.value[index] ?? 0;
  const product = productTrendValues.value[index] ?? 0;
  return {
    key: period,
    period,
    raw,
    product,
  };
}));

function applyQuery() {
  applied.object = draftObject.value;
  applied.requirementType = draftObject.value === 'all' ? 'all' : draftRequirementType.value;
  applied.keyword = draftKeyword.value.trim();
  applied.proposer = draftProposer.value.trim();
  applied.creator = draftCreator.value.trim();
  applied.department = draftDepartment.value;
  applied.priority = draftPriority.value;
  applied.dateRange = Array.isArray(draftDateRange.value)
    ? draftDateRange.value.map((value: any) => typeof value?.format === 'function' ? value.format('YYYY-MM-DD') : String(value))
    : [];
  message.success(`已按当前条件更新需求统计，共 ${totalCount.value} 条`);
}

function resetQuery() {
  draftObject.value = 'all';
  draftRequirementType.value = 'all';
  draftDateRange.value = [];
  draftKeyword.value = '';
  draftProposer.value = '';
  draftCreator.value = '';
  draftDepartment.value = 'all';
  draftPriority.value = 'all';
  applied.object = 'all';
  applied.requirementType = 'all';
  applied.keyword = '';
  applied.proposer = '';
  applied.creator = '';
  applied.department = 'all';
  applied.priority = 'all';
  applied.dateRange = [];
  message.success('筛选条件已重置');
}

function emptyFilter(object: RequirementObjectFilter = 'all'): StatisticsFilterState {
  return {
    object,
    requirementType: 'all',
    keyword: '',
    proposer: '',
    creator: '',
    department: 'all',
    priority: 'all',
    dateRange: [],
  };
}

function assignCardDraft(filter: StatisticsFilterState) {
  cardDraftObject.value = filter.object;
  cardDraftRequirementType.value = filter.requirementType;
  cardDraftKeyword.value = filter.keyword;
  cardDraftProposer.value = filter.proposer;
  cardDraftCreator.value = filter.creator;
  cardDraftDepartment.value = filter.department;
  cardDraftPriority.value = filter.priority;
  cardDraftDateRange.value = [...filter.dateRange];
}

function readCardDraft(): StatisticsFilterState {
  return {
    object: activeFilterLockedObject.value === 'all' ? cardDraftObject.value : activeFilterLockedObject.value,
    requirementType: cardDraftObject.value === 'all' ? 'all' : cardDraftRequirementType.value,
    keyword: cardDraftKeyword.value.trim(),
    proposer: cardDraftProposer.value.trim(),
    creator: cardDraftCreator.value.trim(),
    department: cardDraftDepartment.value,
    priority: cardDraftPriority.value,
    dateRange: [...cardDraftDateRange.value],
  };
}

function hasMeaningfulCardFilter(filter: StatisticsFilterState, lockedObject: RequirementObjectFilter) {
  return (lockedObject === 'all' && filter.object !== 'all')
    || filter.requirementType !== 'all'
    || Boolean(filter.keyword || filter.proposer || filter.creator)
    || filter.department !== 'all'
    || filter.priority !== 'all'
    || filter.dateRange.length > 0;
}

function isCardFilterActive(key: ChartCardKey) {
  return Boolean(cardFilters[key]);
}

function openCardFilter(key: ChartCardKey, title: string, object: RequirementObjectFilter = 'all') {
  activeFilterCardKey.value = key;
  activeFilterCardTitle.value = title;
  activeFilterLockedObject.value = object;
  assignCardDraft(cardFilters[key] ?? emptyFilter(object));
  filterModalOpen.value = true;
}

function applyCardFilter() {
  const key = activeFilterCardKey.value;
  if (!key) return;
  const filter = readCardDraft();
  if (hasMeaningfulCardFilter(filter, activeFilterLockedObject.value)) cardFilters[key] = filter;
  else delete cardFilters[key];
  message.success(`已更新“${activeFilterCardTitle.value}”，其他图表保持不变`);
  filterModalOpen.value = false;
  filterModalMaximized.value = false;
}

function resetCardFilter() {
  const key = activeFilterCardKey.value;
  if (!key) return;
  delete cardFilters[key];
  assignCardDraft(emptyFilter(activeFilterLockedObject.value));
  message.success(`已重置“${activeFilterCardTitle.value}”筛选`);
}

function selectObjectCard(key: string, label: string) {
  if (key === 'requirement') return;
  message.info(`${label}沿用现有统计门户，本原型聚焦“全部需求”看板`);
}

function toggleMaximize(card: string) {
  maximizedCard.value = maximizedCard.value === card ? null : card;
}

function refreshCard(title: string) {
  message.success(`${title}已刷新`);
}

function currentAppliedConditions(kind?: 'raw' | 'product') {
  const conditions: string[] = [];
  if (applied.requirementType !== 'all' && appliedRequirementType.value) {
    const expectedObject = kind === 'raw' ? '原始需求' : kind === 'product' ? '产品需求' : undefined;
    if (!expectedObject || appliedRequirementType.value.objectType === expectedObject) conditions.push(`需求类型=${appliedRequirementType.value.label}`);
  }
  if (applied.dateRange.length === 2) conditions.push(`创建时间=${applied.dateRange[0]} 至 ${applied.dateRange[1]}`);
  if (applied.keyword) conditions.push(`关键词=${applied.keyword}`);
  if (applied.proposer) conditions.push(`提出人=${applied.proposer}`);
  if (applied.creator) conditions.push(`创建人=${applied.creator}`);
  if (applied.department !== 'all') conditions.push(`所属部门=${applied.department}`);
  if (applied.priority !== 'all') conditions.push(`优先级=${applied.priority}`);
  return conditions;
}

function currentCardConditions(cardKey: ChartCardKey | undefined, kind?: 'raw' | 'product') {
  if (!cardKey) return [];
  const filter = cardFilters[cardKey];
  if (!filter) return [];
  const conditions: string[] = [];
  if (filter.requirementType !== 'all') {
    const definition = [...rawRequirementTypes, ...productRequirementTypes].find((item) => item.id === filter.requirementType);
    const expectedObject = kind === 'raw' ? '原始需求' : kind === 'product' ? '产品需求' : undefined;
    if (definition && (!expectedObject || definition.objectType === expectedObject)) conditions.push(`需求类型=${definition.label}`);
  }
  const normalizedRange = filter.dateRange.map(normalizeDateValue);
  if (normalizedRange.length === 2) conditions.push(`创建时间=${normalizedRange[0]} 至 ${normalizedRange[1]}`);
  if (filter.keyword) conditions.push(`关键词=${filter.keyword}`);
  if (filter.proposer) conditions.push(`提出人=${filter.proposer}`);
  if (filter.creator) conditions.push(`创建人=${filter.creator}`);
  if (filter.department !== 'all') conditions.push(`所属部门=${filter.department}`);
  if (filter.priority !== 'all') conditions.push(`优先级=${filter.priority}`);
  return conditions.length ? [`当前图表筛选：${conditions.join('，')}`] : [];
}

function openDrilldown(kind: 'raw' | 'product', condition: string, cardKey?: ChartCardKey) {
  drilldown.title = kind === 'raw' ? '原始需求明细' : '产品需求明细';
  drilldown.target = kind === 'raw' ? '产品数据管理 / 原始需求库' : '产品数据管理 / 产品需求库';
  drilldown.condition = [condition, ...currentAppliedConditions(kind), ...currentCardConditions(cardKey, kind)].join('；');
  drawerOpen.value = true;
}

function openMetricDrilldown(kind: 'raw' | 'product', title: string, metricCondition?: string) {
  drilldown.title = `${title}明细`;
  drilldown.target = kind === 'raw' ? '产品数据管理 / 原始需求库' : '产品数据管理 / 产品需求库';
  drilldown.condition = [
    `需求对象=${kind === 'raw' ? '原始需求' : '产品需求'}`,
    metricCondition,
    ...currentAppliedConditions(kind),
  ].filter(Boolean).join('；');
  drawerOpen.value = true;
}

function selectRequirementType(object: 'raw' | 'product', key: string, label: string, cardKey: ChartCardKey) {
  openDrilldown(object, `需求类型=${label}`, cardKey);
}

function openAllRequirementsDrilldown() {
  const objectLabel = applied.object === 'raw' ? '原始需求' : applied.object === 'product' ? '产品需求' : '全部需求';
  const conditions = [`需求对象=${objectLabel}`];
  conditions.push(...currentAppliedConditions());
  drilldown.title = '全部需求明细';
  drilldown.target = applied.object === 'raw'
    ? '产品数据管理 / 原始需求库'
    : applied.object === 'product'
      ? '产品数据管理 / 产品需求库'
      : '产品数据管理 / 原始需求库 + 产品需求库';
  drilldown.condition = conditions.join('；');
  drawerOpen.value = true;
}
</script>

<template>
  <main class="rq-page rq-statistics-page" data-page="statistics" data-annotation-id="requirements-statistics-page">
    <section class="rq-object-cards" aria-label="统计对象">
      <button
        v-for="card in statisticObjectCards"
        :key="card.key"
        type="button"
        class="rq-object-card"
        :class="{ active: card.key === 'requirement' }"
        :aria-pressed="card.key === 'requirement'"
        @click="selectObjectCard(card.key, card.label)"
      ><span>{{ card.label }}</span><strong>{{ card.value }}</strong></button>
    </section>

    <section class="rq-filter-panel" aria-label="需求统计筛选">
      <div v-if="expandedFilters" class="rq-filter-row is-advanced">
        <label><span>需求编码/名称</span><a-input v-model:value="draftKeyword" allow-clear placeholder="请输入编码或名称" aria-label="需求编码或名称" /></label>
        <label><span>创建人</span><a-input v-model:value="draftCreator" allow-clear placeholder="请输入创建人" aria-label="创建人" /></label>
        <label><span>所属部门</span><a-select v-model:value="draftDepartment" aria-label="所属部门"><a-select-option value="all">全部部门</a-select-option><a-select-option value="product">产品部</a-select-option><a-select-option value="research">研发部</a-select-option><a-select-option value="marketing">市场部</a-select-option><a-select-option value="service">客户服务部</a-select-option></a-select></label>
      </div>
      <div class="rq-filter-row">
        <label><span>需求对象</span><a-select v-model:value="draftObject" aria-label="需求对象"><a-select-option value="all">全部需求</a-select-option><a-select-option value="raw">原始需求</a-select-option><a-select-option value="product">产品需求</a-select-option></a-select></label>
        <label data-annotation-id="statistics-requirement-type-scope-note"><span>需求类型</span><a-select v-model:value="draftRequirementType" :disabled="draftObject === 'all'" aria-label="需求类型"><a-select-option value="all">全部需求类型</a-select-option><a-select-option v-for="option in availableDraftRequirementTypes" :key="option.id" :value="option.id">{{ option.label }}</a-select-option></a-select></label>
        <label><span>创建时间</span><a-range-picker v-model:value="draftDateRange" :placeholder="['2026-01-01', '2026-08-11']" aria-label="创建时间" /></label>
        <div class="rq-filter-actions"><a-button type="primary" @click="applyQuery">查询</a-button><a-button @click="resetQuery">重置</a-button><a-button type="link" @click="expandedFilters = !expandedFilters">{{ expandedFilters ? '收起' : '展开' }}<DownOutlined :style="{ transform: expandedFilters ? 'rotate(180deg)' : 'none' }" /></a-button></div>
      </div>
    </section>

    <section class="rq-stat-kpis" aria-label="需求核心指标">
      <button type="button" class="rq-stat-kpi-link rq-stat-kpi-all" aria-label="查看全部需求明细及带入条件" @click="openAllRequirementsDrilldown"><span>全部需求</span><strong>{{ totalCount }}</strong></button>
      <button type="button" class="is-primary rq-stat-kpi-link rq-stat-kpi-raw" aria-label="查看原始需求明细及带入条件" @click="openMetricDrilldown('raw', '原始需求')"><span>原始需求</span><strong>{{ rawCount }}</strong></button>
      <button type="button" class="is-success rq-stat-kpi-link rq-stat-kpi-raw" aria-label="查看新建原始需求明细及带入条件" @click="openMetricDrilldown('raw', '新建原始需求', '生命周期=新建')"><span>新建原始需求</span><strong>{{ rawNewCount }}</strong></button>
      <button type="button" class="is-warning rq-stat-kpi-link rq-stat-kpi-raw" aria-label="查看已提交原始需求明细及带入条件" @click="openMetricDrilldown('raw', '已提交原始需求', '生命周期=已提交')"><span>已提交原始需求</span><strong>{{ rawSubmittedCount }}</strong></button>
      <button type="button" class="is-success rq-stat-kpi-link rq-stat-kpi-raw" aria-label="查看已受理原始需求明细及带入条件" @click="openMetricDrilldown('raw', '已受理原始需求', '生命周期=已受理')"><span>已受理原始需求</span><strong>{{ rawAcceptedCount }}</strong></button>
      <button type="button" class="is-error rq-stat-kpi-link rq-stat-kpi-raw" aria-label="查看已拒绝原始需求明细及带入条件" @click="openMetricDrilldown('raw', '已拒绝原始需求', '生命周期=已拒绝')"><span>已拒绝原始需求</span><strong>{{ rawRejectedCount }}</strong></button>
      <button type="button" class="is-primary rq-stat-kpi-link rq-stat-kpi-product" aria-label="查看产品需求明细及带入条件" @click="openMetricDrilldown('product', '产品需求')"><span>产品需求</span><strong>{{ productCount }}</strong></button>
      <button type="button" class="is-processing rq-stat-kpi-link rq-stat-kpi-product" aria-label="查看流程中产品需求明细及带入条件" @click="openMetricDrilldown('product', '流程中产品需求', '流程状态=流程中')"><span>流程中产品需求</span><strong>{{ processingCount }}</strong></button>
      <button type="button" class="is-warning rq-stat-kpi-link rq-stat-kpi-product" aria-label="查看已发布产品需求明细及带入条件" @click="openMetricDrilldown('product', '已发布产品需求', '流程状态=已发布')"><span>已发布产品需求</span><strong>{{ publishedCount }}</strong></button>
      <button type="button" class="is-warning rq-stat-kpi-link rq-stat-kpi-product" aria-label="查看已受理产品需求明细及带入条件" @click="openMetricDrilldown('product', '已受理产品需求', '生命周期=已受理')"><span>已受理产品需求</span><strong>{{ acceptedCount }}</strong></button>
      <button type="button" class="is-processing rq-stat-kpi-link rq-stat-kpi-product" aria-label="查看已实现产品需求明细及带入条件" @click="openMetricDrilldown('product', '已实现产品需求', '生命周期=已实现')"><span>已实现产品需求</span><strong>{{ implementedCount }}</strong></button>
    </section>

    <section class="rq-chart-grid">
      <PortalCard data-annotation-id="statistics-configuration-sync-note" title="原始需求状态分布" filterable :filter-active="isCardFilterActive('raw-lifecycle')" :maximized="maximizedCard === 'raw-lifecycle'" @refresh="refreshCard('原始需求状态分布')" @filter="openCardFilter('raw-lifecycle', '原始需求状态分布', 'raw')" @toggle-maximize="toggleMaximize('raw-lifecycle')">
        <RequirementDonut :segments="rawLifecycleSegments" center-label="原始需求" reference-layout @segment-click="openDrilldown('raw', `生命周期=${$event.label}`, 'raw-lifecycle')" />
      </PortalCard>
      <PortalCard title="原始需求关联产品需求情况" filterable :filter-active="isCardFilterActive('raw-relation')" :maximized="maximizedCard === 'raw-relation'" @refresh="refreshCard('原始需求关联产品需求情况')" @filter="openCardFilter('raw-relation', '原始需求关联产品需求情况', 'raw')" @toggle-maximize="toggleMaximize('raw-relation')">
        <RequirementDonut :segments="rawRelationSegments" center-label="原始需求" reference-layout @segment-click="openDrilldown('raw', `关联情况=${$event.label}`, 'raw-relation')" />
      </PortalCard>
      <PortalCard title="产品需求流程状态分布" filterable :filter-active="isCardFilterActive('product-flow')" :maximized="maximizedCard === 'product-flow'" @refresh="refreshCard('产品需求流程状态分布')" @filter="openCardFilter('product-flow', '产品需求流程状态分布', 'product')" @toggle-maximize="toggleMaximize('product-flow')">
        <RequirementDonut :segments="productFlowSegments" center-label="产品需求" reference-layout @segment-click="openDrilldown('product', `流程状态=${$event.label}`, 'product-flow')" />
      </PortalCard>
      <PortalCard title="产品需求生命周期分布" filterable :filter-active="isCardFilterActive('product-lifecycle')" :maximized="maximizedCard === 'product-lifecycle'" @refresh="refreshCard('产品需求生命周期分布')" @filter="openCardFilter('product-lifecycle', '产品需求生命周期分布', 'product')" @toggle-maximize="toggleMaximize('product-lifecycle')">
        <template #title-extra><span class="rq-config-badge">随配置同步</span></template>
        <RequirementDonut :segments="productLifecycleSegments" center-label="产品需求" reference-layout @segment-click="openDrilldown('product', `生命周期=${$event.label}`, 'product-lifecycle')" />
      </PortalCard>
    </section>

    <section class="rq-stat-analysis" aria-label="需求类型与新增趋势分析">
      <PortalCard v-if="rawRequirementTypeGroups.length" title="原始需求类型分布" filterable :filter-active="isCardFilterActive('requirement-type-raw')" :maximized="maximizedCard === 'requirement-type-raw'" @refresh="refreshCard('原始需求类型分布')" @filter="openCardFilter('requirement-type-raw', '原始需求类型分布', 'raw')" @toggle-maximize="toggleMaximize('requirement-type-raw')">
        <template #title-extra><span class="rq-config-badge">对象内独立占比</span></template>
        <RequirementTypeChart :groups="rawRequirementTypeGroups" @item-click="selectRequirementType($event.object, $event.key, $event.label, 'requirement-type-raw')" />
      </PortalCard>

      <PortalCard v-if="productRequirementTypeGroups.length" title="产品需求类型分布" filterable :filter-active="isCardFilterActive('requirement-type-product')" :maximized="maximizedCard === 'requirement-type-product'" @refresh="refreshCard('产品需求类型分布')" @filter="openCardFilter('requirement-type-product', '产品需求类型分布', 'product')" @toggle-maximize="toggleMaximize('requirement-type-product')">
        <template #title-extra><span class="rq-config-badge">对象内独立占比</span></template>
        <RequirementTypeChart :groups="productRequirementTypeGroups" @item-click="selectRequirementType($event.object, $event.key, $event.label, 'requirement-type-product')" />
      </PortalCard>

      <PortalCard title="需求新增趋势" filterable :filter-active="isCardFilterActive('trend')" :maximized="maximizedCard === 'trend'" @refresh="refreshCard('需求新增趋势')" @filter="openCardFilter('trend', '需求新增趋势')" @toggle-maximize="toggleMaximize('trend')">
        <template #title-extra><span class="rq-config-badge">按创建月份</span></template>
        <div class="rq-trend-simple">
          <RequirementTrendChart :rows="periodTrendRows" />
        </div>
      </PortalCard>
    </section>

    <a-modal
      v-model:open="filterModalOpen"
      class="rq-card-filter-modal"
      wrap-class-name="rq-card-filter-modal-wrap"
      :width="filterModalMaximized ? 'calc(100vw - 32px)' : 768"
      :style="{ top: filterModalMaximized ? '16px' : '24px' }"
      :mask-closable="false"
      @cancel="filterModalMaximized = false"
    >
      <template #title>
        <div class="rq-card-filter-title">
          <span>设置</span>
          <button type="button" :aria-label="filterModalMaximized ? '退出全屏' : '全屏'" @click.stop="filterModalMaximized = !filterModalMaximized">
            <CompressOutlined v-if="filterModalMaximized" />
            <ExpandOutlined v-else />
          </button>
        </div>
      </template>
      <div class="rq-card-filter-context">
        <strong>{{ activeFilterCardTitle }}</strong>
        <span>当前设置只影响这张图表；页面上方查询条件仍作用于全部指标和图表。</span>
      </div>
      <div class="rq-card-filter-form">
        <label><span>需求对象</span><a-select v-model:value="cardDraftObject" :disabled="activeFilterLockedObject !== 'all'" aria-label="弹窗需求对象" @change="cardDraftRequirementType = 'all'"><a-select-option value="all">全部需求</a-select-option><a-select-option value="raw">原始需求</a-select-option><a-select-option value="product">产品需求</a-select-option></a-select></label>
        <label><span>需求类型</span><a-select v-model:value="cardDraftRequirementType" :disabled="cardDraftObject === 'all'" aria-label="弹窗需求类型"><a-select-option value="all">全部需求类型</a-select-option><a-select-option v-for="option in availableCardRequirementTypes" :key="option.id" :value="option.id">{{ option.label }}</a-select-option></a-select></label>
        <label><span>需求编码/名称</span><a-input v-model:value="cardDraftKeyword" allow-clear placeholder="请输入编码或名称" aria-label="弹窗需求编码或名称" /></label>
        <label><span>提出人</span><a-input v-model:value="cardDraftProposer" allow-clear placeholder="请输入提出人" aria-label="弹窗提出人" /></label>
        <label><span>创建人</span><a-input v-model:value="cardDraftCreator" allow-clear placeholder="请输入创建人" aria-label="弹窗创建人" /></label>
        <label><span>所属部门</span><a-select v-model:value="cardDraftDepartment" aria-label="弹窗所属部门"><a-select-option value="all">全部部门</a-select-option><a-select-option value="product">产品部</a-select-option><a-select-option value="research">研发部</a-select-option><a-select-option value="marketing">市场部</a-select-option><a-select-option value="service">客户服务部</a-select-option></a-select></label>
        <label><span>创建时间</span><a-range-picker v-model:value="cardDraftDateRange" :placeholder="['开始日期', '结束日期']" aria-label="弹窗创建时间" /></label>
        <label><span>优先级</span><a-select v-model:value="cardDraftPriority" aria-label="弹窗优先级"><a-select-option value="all">全部优先级</a-select-option><a-select-option value="high">高</a-select-option><a-select-option value="medium">中</a-select-option><a-select-option value="low">低</a-select-option></a-select></label>
      </div>
      <template #footer><div class="rq-card-filter-footer"><a-button type="primary" @click="applyCardFilter">查询</a-button><a-button @click="resetCardFilter">重置</a-button></div></template>
    </a-modal>

    <a-drawer v-model:open="drawerOpen" :title="drilldown.title" width="480" placement="right">
      <div class="rq-drilldown">
        <div class="rq-drilldown-target"><span>目标页面</span><strong>{{ drilldown.target }}</strong></div>
        <dl><div><dt>携带条件</dt><dd>{{ drilldown.condition }}</dd></div><div><dt>需求类型</dt><dd>{{ applied.requirementType === 'all' ? '按对象分别统计' : appliedRequirementType?.label }}</dd></div></dl>
        <a-alert type="info" show-icon message="原型钻取说明" description="本期不重复实现需求库页面；确认筛选口径后，正式系统将跳转到既有库页面。" />
        <a-button type="primary" block @click="message.success(`将前往：${drilldown.target}`)">前往目标页面 <RightOutlined /></a-button>
      </div>
    </a-drawer>
  </main>
</template>
