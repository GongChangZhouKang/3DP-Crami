<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import {
  DownOutlined,
  FilterOutlined,
  FolderFilled,
  MoreOutlined,
  ReloadOutlined,
  SaveOutlined,
  SearchOutlined,
  SettingOutlined,
  TagFilled,
} from '@ant-design/icons-vue';
import { showSuccessNotice } from '../notifications';
import type { FoundationObjectRef } from '../types';

defineProps<{ tabId: string; area: 'business' | 'admin' }>();
const emit = defineEmits<{
  openPage: [page: 'editor-dialog'];
  openObject: [object: FoundationObjectRef];
}>();

type TreeNode = { id: string; label: string; depth: number; kind: 'root' | 'folder' | 'tag'; expanded?: boolean };
type ProductRow = { id: string; type: string; name: string; version: string; checkout: string; flow: string; owner: string; objectType: 'folder' | 'object' };
const treeNodes: TreeNode[] = [
  { id: 'workspace', label: '产品工作区', depth: 0, kind: 'root', expanded: true },
  { id: 'aaaaa', label: 'AAAA', depth: 1, kind: 'tag' },
  { id: 'verify', label: '容易功能验证1', depth: 1, kind: 'tag', expanded: true },
  { id: 'folder-3', label: '文件夹3', depth: 2, kind: 'folder' },
  { id: 'folder-2', label: '文件夹2', depth: 2, kind: 'folder' },
  { id: 'folder-1', label: '文件夹1', depth: 2, kind: 'folder', expanded: true },
  { id: 'folder-1-1', label: '文件夹1-1', depth: 3, kind: 'folder' },
  { id: 'container', label: '容器功能验证', depth: 1, kind: 'tag' },
  { id: 'process', label: '工艺过程件', depth: 1, kind: 'tag' },
  { id: 'haha', label: '嘻嘻嘻', depth: 1, kind: 'tag' },
  { id: 'lh', label: 'LH 测试01', depth: 1, kind: 'tag' },
  { id: 'component', label: '元器件', depth: 1, kind: 'tag' },
  { id: 'test1', label: 'test1', depth: 1, kind: 'tag' },
  { id: 'tooling', label: '工装申请任务交付物', depth: 1, kind: 'tag' },
  { id: 'cc', label: 'cc', depth: 1, kind: 'tag' },
  { id: 'one', label: '1', depth: 1, kind: 'tag' },
];
const productRows: ProductRow[] = [
  { id: 'FOLDER-003', type: '文件夹', name: '文件夹3', version: '—', checkout: '—', flow: '—', owner: '—', objectType: 'folder' },
  { id: 'FOLDER-002', type: '文件夹', name: '文件夹2', version: '—', checkout: '—', flow: '—', owner: '—', objectType: 'folder' },
  { id: 'FOLDER-001', type: '文件夹', name: '文件夹1', version: '—', checkout: '—', flow: '—', owner: '—', objectType: 'folder' },
  { id: 'PRT-240018', type: '普通文档', name: '产品', version: 'A', checkout: '检入', flow: '新建', owner: 'admin', objectType: 'object' },
];
const rowCommands = ['编辑', '编辑文件', '删除', '检出', '检入', '撤销检出', '下载', '下载轻量化文件', '对象授权', '发起流程', '修订', '另存为', '归类', '制造目标工艺流程图', '收藏'];

const activeNode = ref('folder-1');
const selectedRows = ref<string[]>(['DOC-240031']);
const query = ref('');
const rowMenuId = ref<string>();
const contextMenu = ref<{ nodeId: string; x: number; y: number }>();
let lastTrigger: HTMLElement | null = null;

const visibleRows = computed(() => {
  const value = query.value.trim().toLowerCase();
  return value ? productRows.filter((row) => `${row.id} ${row.name} ${row.type}`.toLowerCase().includes(value)) : productRows;
});
const allSelected = computed(() => visibleRows.value.length > 0 && visibleRows.value.every((row) => selectedRows.value.includes(row.id)));

function toggleRow(id: string) { selectedRows.value = selectedRows.value.includes(id) ? selectedRows.value.filter((item) => item !== id) : [...selectedRows.value, id]; }
function toggleAll() { selectedRows.value = allSelected.value ? [] : visibleRows.value.map((row) => row.id); }
function openObject(row: ProductRow) {
  if (row.objectType === 'folder') return;
  emit('openObject', { id: row.id, name: row.name, version: row.version.replace('(Design)', '') });
}
function openRowMenu(id: string, event: MouseEvent) {
  lastTrigger = event.currentTarget as HTMLElement;
  contextMenu.value = undefined;
  rowMenuId.value = rowMenuId.value === id ? undefined : id;
}
function openTreeMenu(node: TreeNode, event: MouseEvent) {
  event.preventDefault();
  lastTrigger = event.currentTarget as HTMLElement;
  rowMenuId.value = undefined;
  contextMenu.value = { nodeId: node.id, x: Math.min(event.clientX, window.innerWidth - 172), y: Math.min(event.clientY, window.innerHeight - 148) };
  activeNode.value = node.id;
}
function closeMenus(restoreFocus = false) {
  const wasOpen = Boolean(rowMenuId.value || contextMenu.value);
  rowMenuId.value = undefined;
  contextMenu.value = undefined;
  if (restoreFocus && wasOpen) lastTrigger?.focus();
}
function showNotice(message: string) {
  showSuccessNotice(message);
  closeMenus();
}
function handleKeydown(event: KeyboardEvent) { if (event.key === 'Escape') closeMenus(true); }
function handlePointer(event: PointerEvent) {
  if (!(event.target as HTMLElement).closest('.fd-popup-menu,.fd-context-menu,.fd-row-actions,.fd-tree-node')) closeMenus();
}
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
  <article class="fd-page fd-tree-table-page" data-annotation-page="tree-table" data-annotation-id="foundation-tree-table-page">
    <aside class="fd-product-tree" aria-label="产品工作区树">
      <h1>产品工作区</h1>
      <label class="fd-search-control fd-tree-search"><input type="search" placeholder="搜索树节点"><SearchOutlined /></label>
      <div class="fd-tree-nodes">
        <button v-for="node in treeNodes" :key="node.id" type="button" class="fd-tree-node" :class="{ active: activeNode === node.id }" :style="{ paddingLeft: `${12 + node.depth * 20}px` }" @click="activeNode = node.id" @contextmenu="openTreeMenu(node, $event)">
          <DownOutlined v-if="node.expanded" class="fd-tree-chevron" /><span v-else class="fd-tree-chevron">›</span>
          <FolderFilled v-if="node.kind === 'folder'" class="fd-folder-icon" /><TagFilled v-else class="fd-tag-icon" />
          <span>{{ node.label }}</span>
        </button>
      </div>
    </aside>

    <section class="fd-tree-workspace">
      <header class="fd-page-toolbar fd-tree-toolbar" data-annotation-id="foundation-tree-toolbar">
        <div class="fd-page-breadcrumb"><strong>产品工作区</strong><span>/</span><span>容易功能验证1</span></div>
        <div class="fd-toolbar-actions">
          <label class="fd-search-control fd-toolbar-search"><input v-model="query" type="search" placeholder="请输入名称、编号"><SearchOutlined /></label>
          <button type="button" class="fd-icon-button" aria-label="筛选" @click="showNotice('筛选条件已应用')"><FilterOutlined /></button>
          <button type="button" class="fd-primary-button" @click="emit('openPage', 'editor-dialog')">新建 <DownOutlined /></button>
          <button type="button" class="fd-secondary-button">更多 <DownOutlined /></button>
          <button type="button" class="fd-icon-button" aria-label="刷新" @click="showNotice('工作区已刷新')"><ReloadOutlined /></button>
          <button type="button" class="fd-icon-button" aria-label="列设置" @click="showNotice('列设置为本地演示')"><SettingOutlined /></button>
          <button type="button" class="fd-icon-button" aria-label="保存视图" @click="showNotice('视图已保存到本地')"><SaveOutlined /></button>
        </div>
      </header>
      <div class="fd-table-viewport">
        <table class="fd-data-table fd-product-table" data-annotation-id="foundation-product-table">
          <colgroup><col class="fd-col-check"><col class="fd-col-index"><col style="width:180px"><col style="width:100px"><col style="width:180px"><col style="width:265px"><col style="width:126px"><col style="width:116px"><col style="width:124px"><col style="width:132px"><col style="width:120px"><col style="width:62px"></colgroup>
          <thead><tr><th><input type="checkbox" :checked="allSelected" aria-label="选择全部" @change="toggleAll"></th><th>序号</th><th>对象类型</th><th>缩略图</th><th>编号</th><th>名称</th><th>图文档</th><th>版本</th><th>检出状态</th><th>流程状态</th><th>检出人</th><th>操作</th></tr></thead>
          <tbody>
            <tr v-for="(row, index) in visibleRows" :key="row.id" :class="{ selected: selectedRows.includes(row.id) }">
              <td><input type="checkbox" :checked="selectedRows.includes(row.id)" :aria-label="`选择${row.name}`" @change="toggleRow(row.id)"></td><td>{{ index + 1 }}</td>
              <td><span :class="row.objectType === 'folder' ? 'fd-folder-type' : 'fd-object-type'">{{ row.objectType === 'folder' ? '▰' : '▧' }} {{ row.type }}</span></td><td class="fd-thumb-cell">{{ row.objectType === 'folder' ? '—' : '▧' }}</td><td>{{ row.id }}</td>
              <td><button type="button" class="fd-link" :disabled="row.objectType === 'folder'" @click="openObject(row)">{{ row.name }}</button></td><td>{{ row.objectType === 'folder' ? '—' : '普通文档' }}</td><td>{{ row.version }}</td><td>{{ row.checkout }}</td><td>{{ row.flow }}</td><td>{{ row.owner }}</td>
              <td class="fd-row-actions"><button type="button" class="fd-icon-button" aria-label="对象操作" aria-haspopup="menu" :aria-expanded="rowMenuId === row.id" @click.stop="openRowMenu(row.id, $event)"><MoreOutlined /></button><div v-if="rowMenuId === row.id" class="fd-popup-menu fd-long-menu" role="menu"><button v-for="command in rowCommands" :key="command" type="button" role="menuitem" :class="{ danger: command === '删除' }" @click="showNotice(`${command}为本地演示，不执行真实操作`)">{{ command }}</button></div></td>
            </tr>
          </tbody>
        </table>
      </div>
      <footer class="fd-pagination"><span>第 1~{{ visibleRows.length }} 条 / 共 {{ visibleRows.length }} 条</span><button type="button" disabled>‹</button><button type="button" class="active">1</button><button type="button" disabled>›</button><select aria-label="每页条数"><option>20 条/页</option></select></footer>
    </section>

    <div v-if="contextMenu" class="fd-context-menu" :style="{ left: `${contextMenu.x}px`, top: `${contextMenu.y}px` }" role="menu"><strong>{{ treeNodes.find((node) => node.id === contextMenu?.nodeId)?.label }}</strong><button type="button" role="menuitem" @click="showNotice('节点已展开或收起')">展开/收起</button><button type="button" role="menuitem" @click="showNotice('节点已刷新')">刷新节点</button><button type="button" role="menuitem" @click="showNotice('节点名称已复制')">复制节点名称</button></div>
  </article>
</template>
