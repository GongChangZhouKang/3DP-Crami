<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import {
  CompressOutlined,
  DownOutlined,
  ExpandOutlined,
  MoreOutlined,
  ReloadOutlined,
  SaveOutlined,
  SearchOutlined,
} from '@ant-design/icons-vue';
import { showSuccessNotice } from '../notifications';
import type { FoundationObjectRef } from '../types';

const props = defineProps<{ tabId: string; area: 'business' | 'admin' }>();
const emit = defineEmits<{ openObject: [object: FoundationObjectRef] }>();

const object = computed(() => {
  if (props.tabId.startsWith('object-viewer~')) {
    const [, id, name, version] = props.tabId.split('~');
    return { id, name, version };
  }
  return { id: 'PRT-240018', name: '动力模块总成', version: 'A.001' };
});
const domains = ['详情', '结构', '文档', '相关对象', '可视化', '基线', '历史', '引用', '问题', '流程', '工艺路线', '工艺过程', '材料定额', '工艺特征', '产品选配', '权限', '日志', '变更'];
const activeDomain = ref('结构');
const fullscreen = ref(false);
const moreOpen = ref(false);
const query = ref('');
const moreTrigger = ref<HTMLButtonElement>();
const bomRows = [
  { id: 'PRT-240018', name: '动力模块总成', checkout: '检出', pos: '—', qty: '1', flow: '新建', lifecycle: '试制', source: '—', depth: 0 },
  { id: 'PRT-240031', name: '支架组件', checkout: '检入', pos: '10', qty: '1', flow: '已发布', lifecycle: '试制', source: '自制件', depth: 1 },
  { id: 'PRT-240032', name: '连接板', checkout: '检入', pos: '20', qty: '2', flow: '新建', lifecycle: '试制', source: '自制件', depth: 1 },
  { id: 'PRT-240033', name: '紧固件组合', checkout: '检入', pos: '30', qty: '6', flow: '已发布', lifecycle: '量产', source: '标准件', depth: 1 },
];
const visibleRows = computed(() => {
  const value = query.value.trim().toLowerCase();
  return value ? bomRows.filter((row) => `${row.id} ${row.name}`.toLowerCase().includes(value)) : bomRows;
});
const details = computed(() => [
  ['名称', object.value.name], ['编号', object.value.id], ['图档类型', '零组件'], ['版本', object.value.version],
  ['版次', '1'], ['流程状态', '新建'], ['检出状态', '检入'], ['生命周期', '试制'],
  ['创建人', '演示用户'], ['创建时间', '2026-08-11 09:30:00'], ['修改人', '演示用户'], ['修改时间', '2026-08-11 10:10:00'],
  ['所属组织', '演示组织'], ['位置', '产品工作区 / 设计验证区'], ['描述', '用于原型评审的合成对象数据'],
]);

function showNotice(message: string) {
  moreOpen.value = false;
  showSuccessNotice(message);
}
function openChild(row: typeof bomRows[number]) {
  emit('openObject', { id: row.id, name: row.name, version: object.value.version });
}
function handleKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape') return;
  if (moreOpen.value) {
    moreOpen.value = false;
    moreTrigger.value?.focus();
  } else if (fullscreen.value) fullscreen.value = false;
}
function handlePointer(event: PointerEvent) { if (!(event.target as HTMLElement).closest('.fd-object-more')) moreOpen.value = false; }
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
  <article class="fd-page fd-object-page" :class="{ 'is-fullscreen': fullscreen }">
    <header class="fd-object-identity">
      <div class="fd-object-title"><span class="fd-object-glyph">⚙</span><strong>[{{ object.id }}] {{ object.name }}-{{ object.version }}.1(Design)</strong><span class="fd-checkin-tag">检入（草稿）</span></div>
      <div class="fd-object-actions">
        <button type="button" class="fd-primary-button" @click="showNotice('编辑为本地演示，不写入真实数据')">编 辑</button>
        <button type="button" class="fd-secondary-button" @click="showNotice('消耗式构建为本地演示')">消耗式构建</button>
        <button type="button" class="fd-secondary-button" @click="showNotice('对象已刷新')"><ReloadOutlined /> 刷 新</button>
        <div class="fd-object-more"><button ref="moreTrigger" type="button" class="fd-secondary-button" aria-haspopup="menu" :aria-expanded="moreOpen" @click="moreOpen = !moreOpen">更多 <DownOutlined /></button><div v-if="moreOpen" class="fd-popup-menu" role="menu"><button type="button" role="menuitem" @click="showNotice('新窗口为本地演示，不创建真实会话')">新窗口打开</button><button type="button" role="menuitem" @click="fullscreen = true; moreOpen = false">全屏查看</button><button type="button" role="menuitem" @click="showNotice('对象链接已复制到本地状态')">复制对象链接</button></div></div>
        <button v-if="fullscreen" type="button" class="fd-icon-button" aria-label="退出全屏" @click="fullscreen = false"><CompressOutlined /></button>
        <button v-else type="button" class="fd-icon-button" aria-label="进入全屏" @click="fullscreen = true"><ExpandOutlined /></button>
      </div>
    </header>

    <nav class="fd-domain-tabs" aria-label="对象领域">
      <button v-for="domain in domains" :key="domain" type="button" :class="{ active: activeDomain === domain }" @click="activeDomain = domain">{{ domain }}</button>
    </nav>

    <section v-if="activeDomain === '结构'" class="fd-object-domain">
      <div class="fd-object-commandbar">
        <div class="fd-object-command-list"><button type="button">制造目标工艺流程</button><button type="button">工艺合并应用</button><button type="button">替换件管理</button><button type="button">替换件汇总</button><button type="button">变量配置</button><button type="button">产品结构系数统计</button><button type="button">保存基线</button><button type="button">完整性检查</button><button type="button">综合BOM汇总</button><button type="button">来源BOM汇总</button><button type="button">元件BOM汇总</button><button type="button">差异BOM比较</button></div>
      </div>
      <div class="fd-section-heading"><strong><i></i>BOM结构</strong><div class="fd-toolbar-actions"><label class="fd-search-control"><input v-model="query" type="search" placeholder="请输入编号、名称"><SearchOutlined /></label><button type="button" class="fd-secondary-button">BOM行操作 <DownOutlined /></button><button type="button" class="fd-primary-button" @click="showNotice('编辑模式为本地演示')">进入编辑模式 <DownOutlined /></button><button type="button" class="fd-icon-button" aria-label="设置"><MoreOutlined /></button><button type="button" class="fd-icon-button" aria-label="保存"><SaveOutlined /></button></div></div>
      <div class="fd-table-viewport fd-object-table-viewport">
        <table class="fd-data-table fd-bom-table"><colgroup><col class="fd-col-check"><col style="width:460px"><col style="width:110px"><col style="width:90px"><col style="width:90px"><col style="width:110px"><col style="width:90px"><col style="width:130px"><col style="width:110px"><col style="width:110px"><col style="width:120px"><col style="width:120px"><col style="width:160px"></colgroup><thead><tr><th><input type="checkbox" aria-label="选择全部BOM行"></th><th>BOM行</th><th>检出状态</th><th>图文档</th><th>位号</th><th>位置号</th><th>数量</th><th>流程状态</th><th>生命周期</th><th>使用状态</th><th>来源</th><th>创建人</th><th>创建时间</th></tr></thead><tbody><tr v-for="row in visibleRows" :key="row.id"><td><input type="checkbox" :aria-label="`选择${row.name}`"></td><td><button type="button" class="fd-link fd-bom-name" :style="{ paddingLeft: `${row.depth * 28}px` }" @click="openChild(row)">{{ row.depth ? '↳' : '⊟' }} ⚙ {{ row.name }}/{{ row.id }}/{{ object.version }}(Design)</button></td><td>{{ row.checkout }}</td><td>▧</td><td>—</td><td>{{ row.pos }}</td><td>{{ row.qty }}</td><td>{{ row.flow }}</td><td>{{ row.lifecycle }}</td><td>启用</td><td>{{ row.source }}</td><td>演示用户</td><td>2026-08-11 09:30</td></tr></tbody></table>
      </div>
    </section>

    <section v-else-if="activeDomain === '详情'" class="fd-detail-domain">
      <div class="fd-detail-switch"><button type="button" class="active">基本属性</button><button type="button">主文件属性</button><button type="button">扩展属性</button><button type="button">分类属性</button></div>
      <div class="fd-section-heading"><strong><i></i>基本属性</strong></div>
      <dl class="fd-object-details"><div v-for="item in details" :key="item[0]" :class="{ wide: item[0] === '名称' || item[0] === '描述' }"><dt>{{ item[0] }}</dt><dd>{{ item[1] }}</dd></div></dl>
    </section>

    <section v-else class="fd-domain-placeholder"><strong>{{ activeDomain }}</strong><p>该领域只保留页签切换状态；本期不补造未观察到的业务内容。</p></section>
  </article>
</template>
