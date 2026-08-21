<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { FilterOutlined, MoreOutlined, ReloadOutlined, SaveOutlined, SearchOutlined, SettingOutlined } from '@ant-design/icons-vue';
import DpEmptyState from '../../components/DpEmptyState.vue';
import { showSuccessNotice } from '../notifications';

defineProps<{ tabId: string; area: 'business' | 'admin' }>();

type TaskRow = {
  id: string;
  name: string;
  type: string;
  project: string;
  state: '新建' | '执行中';
  plan: number;
  actual: number;
  start: string;
  end: string;
};

const emit = defineEmits<{ openPage: [page: 'editor-dialog'] }>();
const queueItems = [
  ['待办任务', 22], ['待下发', 7], ['待分解', 0], ['待启动', 0], ['待提报', 14], ['审核中', 1],
  ['待审核任务', 0], ['下发的任务', 6], ['管理的任务', 1], ['关注的任务', 52], ['已结束的任务', 18],
] as const;
const names = ['需求梳理任务', '结构评审任务', '材料定额核对', '工艺协同任务', '设计验证任务', '变更影响分析', '装配校核任务', '版本归档任务'];
const types = ['需求任务', '项目任务', '材料定额任务', '协作任务', '临时任务'];
const projects = ['产品规划项目', '动力系统升级', '制造协同项目', '平台能力建设'];
const rows: TaskRow[] = Array.from({ length: 22 }, (_, index) => {
  const plan = [10, 40, 100, 78, 62, 90, 50, 12, 100, 86][index % 10];
  const actual = [0, 0, 0, 32, 24, 70, 23, 36, 100, 58][index % 10];
  return {
    id: `TSK-${String(240101 + index).padStart(6, '0')}`,
    name: `${names[index % names.length]}${index > 7 ? ` ${index + 1}` : ''}`,
    type: types[index % types.length],
    project: projects[index % projects.length],
    state: index < 3 || index % 7 === 0 ? '新建' : '执行中',
    plan,
    actual,
    start: `2026-08-${String(Math.max(1, 11 - (index % 10))).padStart(2, '0')}`,
    end: `2026-08-${String(Math.min(28, 14 + (index % 12))).padStart(2, '0')}`,
  };
});

const activeQueue = ref('待办任务');
const query = ref('');
const selected = ref<string[]>([]);
const page = ref(1);
const pageSize = 20;
const rowMenuId = ref<string>();
let lastTrigger: HTMLElement | null = null;

const filteredRows = computed(() => {
  const queue = queueItems.find((item) => item[0] === activeQueue.value);
  if (queue?.[1] === 0) return [];
  const value = query.value.trim().toLowerCase();
  if (!value) return rows;
  return rows.filter((row) => `${row.id} ${row.name} ${row.type} ${row.project}`.toLowerCase().includes(value));
});
const pageRows = computed(() => filteredRows.value.slice((page.value - 1) * pageSize, page.value * pageSize));
const pageCount = computed(() => Math.max(1, Math.ceil(filteredRows.value.length / pageSize)));
const allVisibleSelected = computed(() => pageRows.value.length > 0 && pageRows.value.every((row) => selected.value.includes(row.id)));

function toggleRow(id: string) {
  selected.value = selected.value.includes(id) ? selected.value.filter((item) => item !== id) : [...selected.value, id];
}
function toggleVisible() {
  const ids = pageRows.value.map((row) => row.id);
  if (allVisibleSelected.value) selected.value = selected.value.filter((id) => !ids.includes(id));
  else selected.value = [...new Set([...selected.value, ...ids])];
}
function openRowMenu(id: string, event: MouseEvent) {
  lastTrigger = event.currentTarget as HTMLElement;
  rowMenuId.value = rowMenuId.value === id ? undefined : id;
}
function closeRowMenu(restoreFocus = false) {
  const wasOpen = Boolean(rowMenuId.value);
  rowMenuId.value = undefined;
  if (restoreFocus && wasOpen) lastTrigger?.focus();
}
function showNotice(message: string) {
  showSuccessNotice(message);
  closeRowMenu();
}
function handleKeydown(event: KeyboardEvent) { if (event.key === 'Escape') closeRowMenu(true); }
function handlePointer(event: PointerEvent) { if (!(event.target as HTMLElement).closest('.fd-row-actions')) closeRowMenu(); }
onMounted(() => {
  document.addEventListener('keydown', handleKeydown);
  document.addEventListener('pointerdown', handlePointer);
});
onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeydown);
  document.removeEventListener('pointerdown', handlePointer);
});
</script>

<template>
  <article class="fd-page fd-list-page" data-annotation-page="list" data-annotation-id="foundation-list-page">
    <aside class="fd-local-nav" aria-label="任务状态">
      <h1>我的任务</h1>
      <div class="fd-local-nav-list">
        <button v-for="item in queueItems" :key="item[0]" type="button" :class="{ active: activeQueue === item[0] }" @click="activeQueue = item[0]">
          <span>{{ item[0] }}</span><small>({{ item[1] }})</small>
        </button>
      </div>
    </aside>

    <section class="fd-list-workspace">
      <header class="fd-page-toolbar" data-annotation-id="foundation-list-toolbar">
        <div class="fd-toolbar-context">
          <strong>{{ activeQueue }}</strong>
          <span v-if="selected.length">已选 {{ selected.length }} 项</span>
        </div>
        <div class="fd-toolbar-actions">
          <select aria-label="任务类型"><option>全部类型</option><option>项目任务</option><option>协作任务</option></select>
          <label class="fd-search-control"><input v-model="query" type="search" placeholder="请输入任务名称、任务编号"><SearchOutlined /></label>
          <button type="button" class="fd-icon-button" aria-label="筛选" @click="showNotice('筛选条件已在本地应用')"><FilterOutlined /></button>
          <button type="button" class="fd-primary-button" @click="emit('openPage', 'editor-dialog')">新 建</button>
          <button type="button" class="fd-icon-button" aria-label="刷新" @click="showNotice('任务列表已刷新')"><ReloadOutlined /></button>
          <button type="button" class="fd-icon-button" aria-label="列设置" @click="showNotice('列设置为本地演示')"><SettingOutlined /></button>
          <button type="button" class="fd-icon-button" aria-label="保存视图" @click="showNotice('当前视图已保存到本地状态')"><SaveOutlined /></button>
        </div>
      </header>

      <div class="fd-table-viewport">
        <table class="fd-data-table fd-task-table" data-annotation-id="foundation-task-table">
          <colgroup><col class="fd-col-check"><col class="fd-col-index"><col style="width:82px"><col style="width:190px"><col style="width:130px"><col style="width:175px"><col style="width:100px"><col style="width:128px"><col style="width:128px"><col style="width:150px"><col style="width:150px"><col style="width:90px"><col style="width:62px"></colgroup>
          <thead><tr><th><input type="checkbox" :checked="allVisibleSelected" aria-label="选择当前页" @change="toggleVisible"></th><th>序号</th><th>进展状态</th><th>任务名称</th><th>任务类型</th><th>所属项目</th><th>任务状态</th><th>计划开始日期</th><th>计划结束日期</th><th>计划进度（%）</th><th>实际进度（%）</th><th>计划偏差</th><th>操作</th></tr></thead>
          <tbody>
            <tr v-for="(row, index) in pageRows" :key="row.id" :class="{ selected: selected.includes(row.id) }">
              <td><input type="checkbox" :checked="selected.includes(row.id)" :aria-label="`选择${row.name}`" @change="toggleRow(row.id)"></td>
              <td>{{ (page - 1) * pageSize + index + 1 }}</td>
              <td><span class="fd-delay-tag">延期</span></td>
              <td><button type="button" class="fd-link" @click="showNotice(`已打开 ${row.id} 的本地详情演示`)">{{ row.name }}</button></td>
              <td>{{ row.type }}</td><td><span class="fd-link-text">{{ row.project }}</span></td>
              <td><span class="fd-state-tag">{{ row.state }}</span></td><td>{{ row.start }}</td><td>{{ row.end }}</td>
              <td><div class="fd-progress-cell"><span><i :style="{ width: `${row.plan}%` }"></i></span><b>{{ row.plan }}%</b></div></td>
              <td><div class="fd-progress-cell actual"><span><i :style="{ width: `${row.actual}%` }"></i></span><b>{{ row.actual }}%</b></div></td>
              <td>{{ Math.max(0, row.plan - row.actual) }}%</td>
              <td class="fd-row-actions"><button type="button" class="fd-icon-button" :aria-expanded="rowMenuId === row.id" aria-haspopup="menu" aria-label="任务操作" @click.stop="openRowMenu(row.id, $event)"><MoreOutlined /></button><div v-if="rowMenuId === row.id" class="fd-popup-menu" role="menu"><button type="button" role="menuitem" @click="showNotice(`查看 ${row.id}`)">查看详情</button><button type="button" role="menuitem" @click="showNotice(`已关注 ${row.id}`)">关注任务</button><button type="button" role="menuitem" @click="showNotice(`已复制 ${row.id}`)">复制编号</button></div></td>
            </tr>
          </tbody>
        </table>
        <DpEmptyState v-if="!pageRows.length" variant="table" description="暂无数据" />
      </div>
      <footer class="fd-pagination">
        <span>第 {{ filteredRows.length ? (page - 1) * pageSize + 1 : 0 }}~{{ filteredRows.length ? Math.min(page * pageSize, filteredRows.length) : 0 }} 条 / 共 {{ filteredRows.length }} 条</span>
        <button type="button" :disabled="page === 1 || !filteredRows.length" @click="page--">‹</button>
        <button v-for="value in pageCount" :key="value" type="button" :class="{ active: page === value }" @click="page = value">{{ value }}</button>
        <button type="button" :disabled="page === pageCount || !filteredRows.length" @click="page++">›</button>
        <select aria-label="每页条数"><option>20 条/页</option></select>
      </footer>
    </section>
  </article>
</template>
