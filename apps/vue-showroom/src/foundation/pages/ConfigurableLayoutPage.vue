<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import {
  CloseOutlined,
  DownOutlined,
  DownloadOutlined,
  FilterOutlined,
  FolderFilled,
  FullscreenExitOutlined,
  FullscreenOutlined,
  ReloadOutlined,
  SearchOutlined,
  SettingOutlined,
  TagFilled,
} from '@ant-design/icons-vue';
import { showSuccessNotice } from '../notifications';

defineProps<{ tabId: string; area: 'business' | 'admin' }>();

type LayoutConfig = {
  pageTabs: boolean;
  nodePanel: boolean;
  nodeSearch: boolean;
  nodeSearchPersistent: boolean;
  contentTabs: boolean;
  queryPanel: boolean;
  listTitle: boolean;
  breadcrumb: boolean;
  toolbarQuery: boolean;
  toolbarFilter: boolean;
  toolbarRefresh: boolean;
  toolbarExport: boolean;
  toolbarSettings: boolean;
  toolbarFullscreen: boolean;
};
type NodeItem = { id: string; label: string; path: string; depth: number; kind: 'root' | 'folder' | 'tag' };
type ExampleRow = { id: string; name: string; scope: string; longName: string; type: string; state: string; owner: string; updatedAt: string };

const defaultConfig: LayoutConfig = {
  pageTabs: true,
  nodePanel: true,
  nodeSearch: true,
  nodeSearchPersistent: true,
  contentTabs: true,
  queryPanel: true,
  listTitle: true,
  breadcrumb: true,
  toolbarQuery: true,
  toolbarFilter: true,
  toolbarRefresh: true,
  toolbarExport: true,
  toolbarSettings: true,
  toolbarFullscreen: true,
};
const config = reactive<LayoutConfig>({ ...defaultConfig });
const drawerOpen = ref(true);
const queryExpanded = ref(true);
const nodeSearchOpen = ref(false);
const fullscreen = ref(false);
const nodeTitle = ref('对象导航');
const listTitle = ref('对象列表');
const nodeQuery = ref('');
const quickQuery = ref('');
const activePageTab = ref('标签一');
const activeContentTab = ref('视图一');
const activeNodeId = ref('all');
const advancedQuery = reactive({
  objectType: '',
  source: '',
  priority: '',
  creator: '',
  updatedAt: '',
  state: '',
  keyword: '',
  code: '',
  scope: '',
  createdAt: '',
});

const pageTabs = ['标签一', '标签二', '标签三', '标签四'];
const contentTabs = ['视图一', '视图二', '视图三', '视图四'];
const nodes: NodeItem[] = [
  { id: 'all', label: '全部对象', path: '全部对象', depth: 0, kind: 'root' },
  { id: 'group-a', label: '示例分组 A', path: '全部对象 / 示例分组 A', depth: 1, kind: 'folder' },
  { id: 'group-b', label: '示例分组 B', path: '全部对象 / 示例分组 B', depth: 1, kind: 'folder' },
  { id: 'group-c', label: '示例分组 C', path: '全部对象 / 示例分组 C', depth: 1, kind: 'tag' },
  { id: 'group-d', label: '示例分组 D', path: '全部对象 / 示例分组 D', depth: 1, kind: 'tag' },
];
const rows: ExampleRow[] = [
  { id: 'OBJ-001', name: '示例对象 A', scope: '全部对象', longName: '全部对象 / 示例对象 A', type: '类型一', state: '正常', owner: '用户甲', updatedAt: '2026-08-12 09:20' },
  { id: 'OBJ-002', name: '示例对象 B', scope: '全部对象', longName: '全部对象 / 示例对象 B', type: '类型一', state: '正常', owner: '用户乙', updatedAt: '2026-08-12 09:05' },
  { id: 'OBJ-003', name: '示例对象 C', scope: '示例分组 A', longName: '全部对象 / 示例分组 A / 示例对象 C', type: '类型二', state: '正常', owner: '用户甲', updatedAt: '2026-08-11 18:40' },
  { id: 'OBJ-004', name: '示例对象 D', scope: '示例分组 B', longName: '全部对象 / 示例分组 B / 示例对象 D', type: '类型二', state: '正常', owner: '用户丙', updatedAt: '2026-08-11 17:30' },
  { id: 'OBJ-005', name: '示例对象 E', scope: '示例分组 C', longName: '全部对象 / 示例分组 C / 示例对象 E', type: '类型三', state: '正常', owner: '用户乙', updatedAt: '2026-08-11 15:20' },
  { id: 'OBJ-006', name: '示例对象 F', scope: '示例分组 D', longName: '全部对象 / 示例分组 D / 示例对象 F', type: '类型三', state: '正常', owner: '用户丁', updatedAt: '2026-08-11 14:10' },
];

const activeNode = computed(() => nodes.find((item) => item.id === activeNodeId.value) ?? nodes[0]);
const nodeSearchVisible = computed(() => config.nodeSearch && (config.nodeSearchPersistent || nodeSearchOpen.value));
const visibleNodes = computed(() => {
  const value = nodeQuery.value.trim().toLowerCase();
  return value ? nodes.filter((item) => item.label.toLowerCase().includes(value)) : nodes;
});
const visibleRows = computed(() => {
  const selectedScope = activeNode.value.id === 'all' ? '' : activeNode.value.label;
  const value = quickQuery.value.trim().toLowerCase();
  return rows.filter((row) => {
    const matchesScope = !selectedScope || row.scope === selectedScope;
    const matchesQuery = !value || `${row.id} ${row.name} ${row.scope} ${row.type} ${row.owner}`.toLowerCase().includes(value);
    return matchesScope && matchesQuery;
  });
});

function showNotice(message: string) { showSuccessNotice(message); }
function toggleNodeSearch() {
  if (config.nodeSearchPersistent) return;
  nodeSearchOpen.value = !nodeSearchOpen.value;
  if (!nodeSearchOpen.value) nodeQuery.value = '';
}
function handleNodeSearchChange() {
  if (!config.nodeSearch) {
    nodeSearchOpen.value = false;
    nodeQuery.value = '';
  }
}
function handleNodeSearchModeChange() {
  nodeSearchOpen.value = config.nodeSearchPersistent;
}
function toggleQueryPanel() {
  if (!config.queryPanel) {
    config.queryPanel = true;
    queryExpanded.value = true;
    return;
  }
  queryExpanded.value = !queryExpanded.value;
}
function applyAdvancedQuery() { showNotice('查询条件已应用到布局示例'); }
function resetAdvancedQuery() {
  Object.keys(advancedQuery).forEach((key) => { advancedQuery[key as keyof typeof advancedQuery] = ''; });
  showNotice('查询条件已重置');
}
function resetComplexMode() {
  Object.assign(config, defaultConfig);
  nodeTitle.value = '对象导航';
  listTitle.value = '对象列表';
  queryExpanded.value = true;
  nodeSearchOpen.value = true;
  fullscreen.value = false;
  showNotice('已恢复最复杂布局');
}
function completeLayoutConfig() {
  drawerOpen.value = false;
  showNotice('布局配置已应用，可从页面右侧浮动入口再次打开');
}
function toggleFullscreen() { fullscreen.value = !fullscreen.value; }
function handleKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape') return;
  if (drawerOpen.value) drawerOpen.value = false;
  else if (fullscreen.value) fullscreen.value = false;
}

onMounted(() => document.addEventListener('keydown', handleKeydown));
onBeforeUnmount(() => document.removeEventListener('keydown', handleKeydown));
</script>

<template>
  <article
    class="fd-page fd-configurable-layout-page"
    :class="{ 'is-fullscreen': fullscreen }"
    data-annotation-page="configurable-layout"
    data-annotation-id="foundation-configurable-layout-page"
  >
    <header class="fd-config-page-bar" data-annotation-id="foundation-config-page-bar">
      <nav v-if="config.pageTabs" class="fd-config-page-tabs" aria-label="页面级标签栏" data-annotation-id="foundation-config-page-tabs">
        <button v-for="tab in pageTabs" :key="tab" type="button" :class="{ active: activePageTab === tab }" @click="activePageTab = tab">{{ tab }}</button>
      </nav>
    </header>

    <div class="fd-config-layout-body" :class="{ 'without-node-panel': !config.nodePanel }">
      <aside v-if="config.nodePanel" class="fd-config-node-panel" aria-label="节点面板" data-annotation-id="foundation-config-node-panel">
        <header><h1>{{ nodeTitle || '未命名节点区' }}</h1><button v-if="config.nodeSearch" type="button" class="fd-icon-button fd-config-node-search-trigger" :class="{ active: nodeSearchVisible }" :aria-label="config.nodeSearchPersistent ? '节点查询常驻' : nodeSearchVisible ? '收起节点查询' : '展开节点查询'" @click="toggleNodeSearch"><SearchOutlined /></button></header>
        <label v-if="nodeSearchVisible" class="fd-search-control fd-config-node-search"><input v-model="nodeQuery" type="search" placeholder="请输入节点名称"><SearchOutlined /></label>
        <div class="fd-config-node-list">
          <button
            v-for="node in visibleNodes"
            :key="node.id"
            type="button"
            :class="{ active: activeNodeId === node.id }"
            :style="{ paddingLeft: `${12 + node.depth * 20}px` }"
            @click="activeNodeId = node.id"
          >
            <DownOutlined v-if="node.kind === 'root'" class="fd-tree-chevron" /><span v-else class="fd-tree-chevron">›</span>
            <FolderFilled v-if="node.kind === 'folder'" class="fd-folder-icon" /><TagFilled v-else class="fd-tag-icon" />
            <span>{{ node.label }}</span>
          </button>
        </div>
      </aside>

      <section class="fd-config-workspace">
        <nav v-if="config.contentTabs" class="fd-config-content-tabs" aria-label="内容标签栏" data-annotation-id="foundation-config-content-tabs">
          <button v-for="tab in contentTabs" :key="tab" type="button" :class="{ active: activeContentTab === tab }" @click="activeContentTab = tab">{{ tab }}</button>
        </nav>

        <section v-if="config.queryPanel" class="fd-config-query-panel" :class="{ collapsed: !queryExpanded }" data-annotation-id="foundation-config-query-panel">
          <label><span>对象类型</span><select v-model="advancedQuery.objectType"><option value="">请选择</option><option>类型一</option><option>类型二</option><option>类型三</option></select></label>
          <label><span>来源</span><select v-model="advancedQuery.source"><option value="">请选择</option><option>系统创建</option><option>外部导入</option></select></label>
          <label><span>优先级</span><select v-model="advancedQuery.priority"><option value="">请选择</option><option>高</option><option>中</option><option>低</option></select></label>
          <label><span>创建人</span><input v-model="advancedQuery.creator" type="text" placeholder="请输入"></label>
          <label><span>更新时间</span><input v-model="advancedQuery.updatedAt" type="text" placeholder="开始日期 → 结束日期"></label>
          <label><span>状态</span><select v-model="advancedQuery.state"><option value="">请选择</option><option>正常</option><option>停用</option></select></label>
          <label><span>关键字</span><input v-model="advancedQuery.keyword" type="text" placeholder="请输入"></label>
          <label><span>编号</span><input v-model="advancedQuery.code" type="text" placeholder="请输入"></label>
          <label><span>所属范围</span><input v-model="advancedQuery.scope" type="text" placeholder="请输入"></label>
          <label><span>创建时间</span><input v-model="advancedQuery.createdAt" type="text" placeholder="开始日期 → 结束日期"></label>
          <div class="fd-config-query-actions"><button type="button" class="fd-primary-button" @click="applyAdvancedQuery">查询</button><button type="button" class="fd-secondary-button" @click="resetAdvancedQuery">重置</button><button type="button" class="fd-text-button" :aria-expanded="queryExpanded" @click="queryExpanded = !queryExpanded">{{ queryExpanded ? '收起' : '展开' }} <span>{{ queryExpanded ? '⌃' : '⌄' }}</span></button></div>
        </section>

        <header class="fd-config-list-header" data-annotation-id="foundation-config-list-header">
          <div class="fd-config-list-identity">
            <strong v-if="config.listTitle">{{ listTitle || '未命名列表' }}</strong>
            <span v-if="config.breadcrumb && config.nodePanel" class="fd-config-breadcrumb">{{ activeNode.path }}</span>
          </div>
          <div class="fd-config-toolbar" aria-label="列表标题栏工具">
            <label v-if="config.toolbarQuery" class="fd-search-control fd-config-quick-query"><input v-model="quickQuery" type="search" placeholder="查询名称或编号"><SearchOutlined /></label>
            <button v-if="config.toolbarFilter" type="button" class="fd-icon-button" :class="{ active: config.queryPanel && queryExpanded }" :aria-label="queryExpanded && config.queryPanel ? '收起筛选条件' : '展开筛选条件'" @click="toggleQueryPanel"><FilterOutlined /></button>
            <button v-if="config.toolbarRefresh" type="button" class="fd-icon-button" aria-label="刷新列表" @click="showNotice('列表已刷新')"><ReloadOutlined /></button>
            <button v-if="config.toolbarExport" type="button" class="fd-icon-button" aria-label="导出列表" @click="showNotice('导出为本地原型演示，不生成文件')"><DownloadOutlined /></button>
            <button v-if="config.toolbarSettings" type="button" class="fd-icon-button" aria-label="列表设置" @click="showNotice('列表设置为本地原型演示')"><SettingOutlined /></button>
            <button v-if="config.toolbarFullscreen" type="button" class="fd-icon-button" :aria-label="fullscreen ? '退出全屏' : '全屏'" @click="toggleFullscreen"><FullscreenExitOutlined v-if="fullscreen" /><FullscreenOutlined v-else /></button>
          </div>
        </header>

        <div class="fd-table-viewport fd-config-table-viewport">
          <table class="fd-data-table fd-config-table" data-annotation-id="foundation-config-list-table">
            <colgroup><col class="fd-col-check"><col style="width:210px"><col style="width:130px"><col style="width:180px"><col style="width:330px"><col style="width:120px"><col style="width:110px"><col style="width:120px"><col style="width:170px"><col style="width:62px"></colgroup>
            <thead><tr><th><input type="checkbox" aria-label="选择全部"></th><th>名称</th><th>编号</th><th>所属范围</th><th>长名称</th><th>类型</th><th>状态</th><th>负责人</th><th>更新时间</th><th>操作</th></tr></thead>
            <tbody><tr v-for="row in visibleRows" :key="row.id"><td><input type="checkbox" :aria-label="`选择${row.name}`"></td><td><span class="fd-object-type">●</span> {{ row.name }}</td><td>{{ row.id }}</td><td>{{ row.scope }}</td><td>{{ row.longName }}</td><td>{{ row.type }}</td><td><span class="fd-config-normal-state">● {{ row.state }}</span></td><td>{{ row.owner }}</td><td>{{ row.updatedAt }}</td><td><button type="button" class="fd-icon-button" aria-label="对象操作">···</button></td></tr></tbody>
          </table>
          <div v-if="visibleRows.length === 0" class="fd-config-empty">没有符合当前范围与查询条件的示例对象</div>
        </div>
        <footer class="fd-pagination"><span>第 1~{{ visibleRows.length }} 条 / 共 {{ visibleRows.length }} 条</span><button type="button" disabled>‹</button><button type="button" class="active">1</button><button type="button" disabled>›</button><select aria-label="每页条数"><option>20 条/页</option></select></footer>
      </section>
    </div>

    <button v-if="!drawerOpen" type="button" class="fd-layout-config-float" aria-label="打开布局配置" aria-expanded="false" @click="drawerOpen = true"><SettingOutlined /><span>布局配置</span></button>
    <button v-if="drawerOpen" type="button" class="fd-config-drawer-backdrop" aria-label="关闭布局配置" @click="drawerOpen = false"></button>
    <aside class="fd-config-drawer" :class="{ open: drawerOpen }" :aria-hidden="!drawerOpen" aria-label="布局配置抽屉" data-annotation-id="foundation-layout-config-drawer">
      <header><strong>布局配置</strong><button type="button" class="fd-icon-button" aria-label="关闭布局配置" @click="drawerOpen = false"><CloseOutlined /></button></header>
      <div class="fd-config-drawer-body">
        <fieldset><legend>页面区域</legend><label class="fd-config-switch"><span>页面级标签栏</span><input v-model="config.pageTabs" type="checkbox"></label><label class="fd-config-switch"><span>节点面板</span><input v-model="config.nodePanel" type="checkbox"></label><label class="fd-config-switch" :class="{ disabled: !config.nodePanel }"><span>节点查询功能</span><input v-model="config.nodeSearch" type="checkbox" :disabled="!config.nodePanel" @change="handleNodeSearchChange"></label><label class="fd-config-switch" :class="{ disabled: !config.nodePanel || !config.nodeSearch }"><span>节点查询框常驻</span><input v-model="config.nodeSearchPersistent" type="checkbox" :disabled="!config.nodePanel || !config.nodeSearch" @change="handleNodeSearchModeChange"></label><label class="fd-config-switch"><span>内容标签栏</span><input v-model="config.contentTabs" type="checkbox"></label><label class="fd-config-switch"><span>查询条件区</span><input v-model="config.queryPanel" type="checkbox" @change="queryExpanded = config.queryPanel"></label><label class="fd-config-switch"><span>列表标题</span><input v-model="config.listTitle" type="checkbox"></label><label class="fd-config-switch" :class="{ disabled: !config.nodePanel }"><span>节点路径联动</span><input v-model="config.breadcrumb" type="checkbox" :disabled="!config.nodePanel"></label></fieldset>
        <fieldset><legend>区域名称</legend><label class="fd-config-input"><span>节点区域名称</span><input v-model="nodeTitle" type="text" aria-label="节点区域名称" :disabled="!config.nodePanel"></label><label class="fd-config-input"><span>列表标题名称</span><input v-model="listTitle" type="text" aria-label="列表标题名称"></label></fieldset>
        <fieldset><legend>列表标题栏控件</legend><label class="fd-config-switch"><span>查询</span><input v-model="config.toolbarQuery" type="checkbox"></label><label class="fd-config-switch"><span>筛选</span><input v-model="config.toolbarFilter" type="checkbox"></label><label class="fd-config-switch"><span>刷新</span><input v-model="config.toolbarRefresh" type="checkbox"></label><label class="fd-config-switch"><span>导出</span><input v-model="config.toolbarExport" type="checkbox"></label><label class="fd-config-switch"><span>设置</span><input v-model="config.toolbarSettings" type="checkbox"></label><label class="fd-config-switch"><span>全屏</span><input v-model="config.toolbarFullscreen" type="checkbox"></label></fieldset>
      </div>
      <footer><button type="button" class="fd-secondary-button" @click="resetComplexMode">恢复复杂模式</button><button type="button" class="fd-primary-button" @click="completeLayoutConfig">完成</button></footer>
    </aside>
  </article>
</template>
