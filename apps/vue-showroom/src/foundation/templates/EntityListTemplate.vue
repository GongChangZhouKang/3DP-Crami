<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { DpButton, DpCheckbox, DpPagination, DpSearch, DpSelect, DpTag, dpMessage } from '../../components/DpUi';

defineProps<{ title: string }>();
const query = ref('');
const status = ref('全部状态');
const currentPage = ref(1);
const pageSize = 3;
const selected = ref<string[]>([]);
const menuRow = ref<string | null>(null);
const menuButton = ref<HTMLElement | null>(null);
const rows = [
  { id: 'TASK-240018', name: '动力模块结构评审', type: '任务', owner: '用户 A', status: '进行中', updated: '2026-08-11 09:30' },
  { id: 'TASK-240019', name: '材料定额模板核对', type: '任务', owner: '用户 B', status: '待处理', updated: '2026-08-11 08:42' },
  { id: 'TASK-240020', name: '通用工装目录整理', type: '任务', owner: '用户 C', status: '已完成', updated: '2026-08-10 17:18' },
  { id: 'TASK-240021', name: 'BOM 差异分析', type: '任务', owner: '用户 A', status: '已暂停', updated: '2026-08-10 15:06' },
  { id: 'TASK-240022', name: '工艺路线发布检查', type: '任务', owner: '用户 D', status: '进行中', updated: '2026-08-10 13:25' },
];
const filtered = computed(() => rows.filter(row => {
  const matchText = !query.value || (row.id + row.name + row.owner).includes(query.value);
  return matchText && (status.value === '全部状态' || row.status === status.value);
}));
const paged = computed(() => filtered.value.slice((currentPage.value - 1) * pageSize, currentPage.value * pageSize));
const pageStart = computed(() => filtered.value.length ? (currentPage.value - 1) * pageSize + 1 : 0);
const pageEnd = computed(() => Math.min(currentPage.value * pageSize, filtered.value.length));
watch([query, status], () => { currentPage.value = 1; });
function toggle(id: string, checked: boolean) {
  selected.value = checked ? [...new Set([...selected.value, id])] : selected.value.filter(value => value !== id);
}
function openMenu(event: MouseEvent, id: string) {
  menuButton.value = event.currentTarget as HTMLElement;
  menuRow.value = menuRow.value === id ? null : id;
}
function closeMenu() {
  if (!menuRow.value) return;
  menuRow.value = null;
  void nextTick(() => menuButton.value?.focus());
}
function onDocumentKey(event: KeyboardEvent) {
  if (event.key === 'Escape') closeMenu();
}
onMounted(() => document.addEventListener('keydown', onDocumentKey));
onBeforeUnmount(() => document.removeEventListener('keydown', onDocumentKey));
</script>

<template>
  <section class="fd-template" aria-label="通用列表">
    <header class="fd-template-header">
      <div><h1>{{ title }}</h1><p>共 {{ filtered.length }} 条记录<span v-if="selected.length">，已选 {{ selected.length }} 条</span></p></div>
      <div class="fd-actions"><DpButton type="primary" @click="dpMessage.success('已新建一条合成记录')">新建</DpButton><DpButton>更多</DpButton></div>
    </header>
    <div class="fd-filterbar">
      <DpSearch v-model="query" placeholder="请输入名称、编号或负责人" allow-clear />
      <DpSelect v-model="status" :options="['全部状态','待处理','进行中','已完成','已暂停'].map(value => ({label:value,value}))" />
      <DpButton @click="query = ''; status = '全部状态'">重置</DpButton>
    </div>
    <div class="fd-table-scroll">
      <table class="fd-data-table">
        <thead><tr><th class="fd-check-col"></th><th>编号</th><th>名称</th><th>对象类型</th><th>负责人</th><th>状态</th><th>更新时间</th><th class="fd-action-col">操作</th></tr></thead>
        <tbody>
          <tr v-for="row in paged" :key="row.id" :class="{selected:selected.includes(row.id)}">
            <td><DpCheckbox :checked="selected.includes(row.id)" :aria-label="'选择 ' + row.name" @change="toggle(row.id, $event.target.checked)" /></td>
            <td class="fd-mono">{{ row.id }}</td><td><button class="fd-link">{{ row.name }}</button></td><td>{{ row.type }}</td><td>{{ row.owner }}</td>
            <td><DpTag :color="row.status === '已完成' ? 'green' : row.status === '已暂停' ? 'default' : row.status === '待处理' ? 'gold' : 'blue'">{{ row.status }}</DpTag></td>
            <td>{{ row.updated }}</td>
            <td class="fd-row-actions">
              <button class="fd-icon-action" aria-haspopup="menu" :aria-expanded="menuRow === row.id" @click="openMenu($event,row.id)">···</button>
              <div v-if="menuRow === row.id" class="fd-popup-menu" role="menu">
                <button role="menuitem" @click="closeMenu">编辑</button><button role="menuitem" @click="closeMenu">查看详情</button>
                <button role="menuitem" @click="closeMenu">发起流程</button><button role="menuitem" @click="closeMenu">收藏</button>
                <button role="menuitem" class="danger" @click="closeMenu">删除（仅演示）</button>
              </div>
            </td>
          </tr>
          <tr v-if="!filtered.length"><td colspan="8" class="fd-empty-cell">没有匹配记录，请调整筛选条件。</td></tr>
        </tbody>
      </table>
    </div>
    <footer class="fd-pagination"><span>第 {{ pageStart }}–{{ pageEnd }} 条 / 共 {{ filtered.length }} 条</span><DpPagination v-model:current="currentPage" :total="filtered.length" :page-size="pageSize" :show-size-changer="false" /></footer>
  </section>
</template>
