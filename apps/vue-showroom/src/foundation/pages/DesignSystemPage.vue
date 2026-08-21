<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  DpAlert,
  DpButton,
  DpCheckbox,
  DpDatePicker,
  DpDialog,
  DpInput,
  DpInputNumber,
  DpMessage,
  DpNotification,
  DpPagination,
  DpProgress,
  DpRadio,
  DpRadioGroup,
  DpSearch,
  DpSelect,
  DpSkeleton,
  DpSteps,
  DpSwitch,
  DpTable,
  DpTabs,
  DpTag,
  DpTextarea,
  DpTree,
  DpUpload,
  dpMessage,
} from '../../components/DpUi';
import DpEmptyState from '../../components/DpEmptyState.vue';
import tokens from '../../generated/tokens.json';
import type { FoundationPageId } from '../types';
import mappingSource from '../../../../../src/resources/3dplaza-ui-audit/10-make-design-vue-component-map.md?raw';
import permissionReference from '../../../../../src/prototypes/3dplaza-prototype-foundation/.spec/reconstruction/sources/10-permission-policy-reference.png';

const props = defineProps<{ page: FoundationPageId }>();
const emit = defineEmits<{ openPage: [page: FoundationPageId] }>();

type DesignPageId = Exclude<FoundationPageId, 'home' | 'list' | 'tree-table' | 'configurable-layout' | 'object-viewer' | 'editor-dialog'>;
type MappingRow = { id: string; make: string; design: string; vue: string; status: string; next: string };

const pageMeta: Record<DesignPageId, { group: string; title: string; description: string }> = {
  'design-color': { group: '设计基础', title: '色彩与主题', description: '所有颜色从 DESIGN 与主题 Token 派生；生产组件默认值不能覆盖这些语义。' },
  'design-typography': { group: '设计基础', title: '字体与数字', description: '保持当前系统的字体、字号、行高和高密度数值表达，不新增营销式大标题。' },
  'design-layout': { group: '设计基础', title: '布局与密度', description: '用壳层尺寸、控件密度和五个运行页面共同证明页面布局。' },
  'components-form': { group: '组件规范', title: '操作与表单', description: '展示原型中可直接复用的操作与录入状态，正式视觉仍由 DESIGN 裁决。' },
  'components-data': { group: '组件规范', title: '导航与数据', description: '覆盖页签、标签、树、表格与分页，并保持宽表内部滚动。' },
  'components-feedback': { group: '组件规范', title: '状态与反馈', description: '正常、加载、空、错误、禁用和浮层状态互斥且可恢复。' },
  'components-composite': { group: '组件规范', title: '复合与 PLM 组件', description: '复合组件通过实际页面组合证明，不建立脱离业务页面的第二套工作台。' },
  'component-mapping': { group: '规范治理', title: '组件映射', description: '统一查看 Make 原型语义、DESIGN 裁决和 Vue 生产候选；候选不等于已经接入。' },
  'design-sources': { group: '规范治理', title: '来源与使用边界', description: '明确两个核心资产、证据优先级和截图只补充哪些内容。' },
};

const meta = computed(() => pageMeta[props.page as DesignPageId] ?? pageMeta['design-sources']);
const inputValue = ref('零组件编号');
const searchValue = ref('');
const selectValue = ref('working');
const numberValue = ref(1);
const textValue = ref('用于补充对象说明，不复制真实业务数据。');
const checkboxValue = ref(true);
const radioValue = ref('current');
const switchValue = ref(true);
const activeDataTab = ref('attributes');
const currentPage = ref(1);
const dialogOpen = ref(false);
const mappingSearch = ref('');
const mappingStatus = ref('all');

const palette = [
  ['壳层渐变起点', tokens.palette.shellGradientStart, '48px 全局顶栏'],
  ['壳层渐变终点', tokens.palette.shellGradientEnd, '48px 全局顶栏'],
  ['交互主色', tokens.palette.primary, '主操作、链接与焦点'],
  ['选中背景', tokens.palette.primarySelected, '菜单、树与表格'],
  ['正文', tokens.palette.text, '菜单、表格与表单'],
  ['次文本', tokens.palette.textSecondary, '辅助信息'],
  ['页面背景', tokens.palette.page, '壳层外部背景'],
  ['连续表面', tokens.palette.surface, '业务工作区'],
  ['表头', tokens.palette.header, '40px 表头'],
  ['边框', tokens.palette.border, '控件边界'],
  ['成功', tokens.palette.success, '完成状态'],
  ['警告', tokens.palette.warning, '需注意状态'],
  ['错误/危险', tokens.palette.error, '错误、延期与危险动作'],
  ['处理中', tokens.palette.processing, '异步处理'],
] as const;

const typography = [
  { name: '对象身份 / 局部标题', sample: '动力模块总成 A.001', size: '16px', line: '24px', weight: 600 },
  { name: '正文 / 菜单 / 表格', sample: '对象编号、版本、状态与操作', size: '14px', line: '22px', weight: 400 },
  { name: '正文强调', sample: '已选择 3 个对象', size: '14px', line: '22px', weight: 500 },
  { name: '辅助信息', sample: '最近更新 2026-08-17 14:32', size: '12px', line: '20px', weight: 400 },
] as const;

const layoutMetrics = [
  ['全局顶栏', tokens.sizes.globalHeader, '固定；渐变蓝'],
  ['全局侧栏', tokens.sizes.sidebar, `用户可折叠为 ${tokens.sizes.sidebarCollapsed}`],
  ['工作台页签', tokens.sizes.workbenchTabs, '打开、去重、关闭、刷新'],
  ['普通控件', tokens.sizes.control, '工具栏与普通表单'],
  ['弹窗控件', tokens.sizes.dialogControl, '大型新建/编辑弹窗'],
  ['表头 / 数据行', `${tokens.sizes.tableHeader} / ${tokens.sizes.tableRow}`, '宽表在内容区内部滚动'],
  ['页面树', tokens.sizes.localTree, '一个页面级树或状态栏'],
  ['弹窗分类树', tokens.sizes.dialogTree, '两列表单左侧'],
] as const;

const dataTabs = [
  { key: 'attributes', label: '基本属性' },
  { key: 'structure', label: '产品结构' },
  { key: 'documents', label: '关联文档' },
];
const tableColumns = [
  { title: '编号', dataIndex: 'id', key: 'id', width: 150 },
  { title: '名称', dataIndex: 'name', key: 'name', width: 220 },
  { title: '版本', dataIndex: 'version', key: 'version', width: 90 },
  { title: '生命周期', dataIndex: 'state', key: 'state', width: 120 },
  { title: '负责人', dataIndex: 'owner', key: 'owner', width: 120 },
];
const tableRows = [
  { key: '1', id: 'PRT-000321', name: '驱动端壳体', version: 'A.03', state: '工作中', owner: '示例用户' },
  { key: '2', id: 'PRT-000418', name: '连接法兰', version: 'B.01', state: '已发布', owner: '示例用户' },
  { key: '3', id: 'PRT-000527', name: '密封组件', version: 'A.07', state: '检出中', owner: '示例用户' },
];
const treeData = [
  {
    title: '产品分类', key: '0', children: [
      { title: '动力系统', key: '0-0', children: [{ title: '驱动模块', key: '0-0-0' }] },
      { title: '结构组件', key: '0-1' },
    ],
  },
];

const compositeItems: Array<{ title: string; purpose: string; page: FoundationPageId; label: string }> = [
  { title: '应用壳与工作台页签', purpose: '48/224/40 壳层、导航搜索、页签去重与溢出。', page: 'list', label: '查看通用列表' },
  { title: '树、作用域与宽表', purpose: '页面树、选中计数、右键菜单和表格横滚共同工作。', page: 'tree-table', label: '查看树表工作区' },
  { title: '可配置页面区域', purpose: '用运行态配置页面树、查询区、页签、标题和工具栏。', page: 'configurable-layout', label: '查看布局组合' },
  { title: '对象身份与领域页签', purpose: '对象身份、版本、生命周期、领域和对象级动作同行。', page: 'object-viewer', label: '查看对象查看器' },
  { title: '大型编辑弹窗', purpose: '48px 标题栏、320px 分类树、40px 两列表单和固定底栏。', page: 'editor-dialog', label: '查看编辑弹窗' },
];

function cleanMarkdown(value: string) {
  return value
    .replace(/`/gu, '')
    .replace(/\*\*/gu, '')
    .replace(/\[([^\]]+)\]\([^\)]+\)/gu, '$1')
    .replace(/<br\s*\/?\s*>/giu, ' / ')
    .trim();
}
function parseMappingRows(source: string): MappingRow[] {
  return source.split(/\r?\n/u)
    .filter((line) => /^\| M\d{2}\s/u.test(line))
    .map((line) => line.split('|').slice(1, -1).map(cleanMarkdown))
    .filter((cells) => cells.length >= 6)
    .map(([id, make, design, vue, status, next]) => ({ id, make, design, vue, status, next }));
}
const allMappingRows = parseMappingRows(mappingSource);
const mappingStatuses = computed(() => ['all', ...new Set(allMappingRows.flatMap((row) => row.status.split('、')).map((item) => item.trim()))]);
const mappingRows = computed(() => {
  const keyword = mappingSearch.value.trim().toLowerCase();
  return allMappingRows.filter((row) => {
    const statusMatches = mappingStatus.value === 'all' || row.status.includes(mappingStatus.value);
    const keywordMatches = !keyword || Object.values(row).join(' ').toLowerCase().includes(keyword);
    return statusMatches && keywordMatches;
  });
});

function holdUpload() { return false; }
function copyToken(value: string) {
  void navigator.clipboard?.writeText(value);
  dpMessage.success(`已复制 ${value}`);
}
</script>

<template>
  <article class="fd-design-page" :data-design-page="page">
    <header class="fd-design-page-header">
      <div>
        <span>{{ meta.group }}</span>
        <h1>{{ meta.title }}</h1>
        <p>{{ meta.description }}</p>
      </div>
      <div class="fd-design-page-actions">
        <a href="http://localhost:53817/?projectId=3dplaza&theme=3dplaza-plm" target="_blank" rel="noreferrer">打开 DESIGN</a>
        <a href="http://localhost:53817/?projectId=3dplaza&p=3dplaza-prototype-foundation&spec=1" target="_blank" rel="noreferrer">查看主规格</a>
      </div>
    </header>

    <template v-if="page === 'design-color'">
      <section class="fd-design-section">
        <div class="fd-design-section-heading"><div><h2>正式语义色</h2><p>点击色块复制值。颜色只表达稳定语义，不为不同业务场景另建按钮或表格色系。</p></div></div>
        <div class="fd-token-grid">
          <button v-for="item in palette" :key="item[0]" type="button" class="fd-token-item" @click="copyToken(item[1])">
            <i :style="{ background: item[1] }" />
            <strong>{{ item[0] }}</strong><code>{{ item[1] }}</code><small>{{ item[2] }}</small>
          </button>
        </div>
      </section>
      <section class="fd-design-section fd-theme-usage">
        <div><h2>使用边界</h2><ul><li>渐变只用于全局顶栏；页面主操作使用交互主色。</li><li>生命周期、流程、进度和延期属于不同状态族，不能只靠颜色区分。</li><li>普通业务工作区保持连续白色表面，不增加营销式大色块。</li></ul></div>
        <div class="fd-theme-sample"><span>全局顶栏</span><strong>主操作</strong><em>选中行</em></div>
      </section>
    </template>

    <template v-else-if="page === 'design-typography'">
      <section class="fd-design-section">
        <div class="fd-design-section-heading"><div><h2>字体层级</h2><p>字体栈：{{ tokens.typography.fontFamily }}</p></div></div>
        <div class="fd-type-list">
          <div v-for="item in typography" :key="item.name" class="fd-type-row">
            <div><strong>{{ item.name }}</strong><small>{{ item.size }} / {{ item.line }} · {{ item.weight }}</small></div>
            <p :style="{ fontSize: item.size, lineHeight: item.line, fontWeight: item.weight }">{{ item.sample }}</p>
          </div>
        </div>
      </section>
      <section class="fd-design-section">
        <div class="fd-design-section-heading"><div><h2>编号与数值</h2><p>编号、日期、百分比使用等宽数字对齐，长值允许省略并配完整说明。</p></div></div>
        <div class="fd-numeric-grid"><span>PRT-000527</span><span>A.07</span><span>2026-08-17 14:32</span><span>72.50%</span><span>1,280.00 kg</span></div>
      </section>
    </template>

    <template v-else-if="page === 'design-layout'">
      <section class="fd-design-section">
        <div class="fd-design-section-heading"><div><h2>壳层与密度</h2><p>至少与当前系统的桌面密度保持一致，1280px 仍不自动折叠全局侧栏。</p></div></div>
        <div class="fd-metric-table">
          <div v-for="item in layoutMetrics" :key="item[0]"><strong>{{ item[0] }}</strong><b>{{ item[1] }}</b><span>{{ item[2] }}</span></div>
        </div>
      </section>
      <section class="fd-design-section">
        <div class="fd-design-section-heading"><div><h2>页面骨架落点</h2><p>布局由运行页面直接证明；规范菜单只提供索引，不复制另一套页面。</p></div></div>
        <div class="fd-page-link-grid">
          <DpButton v-for="item in compositeItems" :key="item.page" @click="emit('openPage', item.page)">{{ item.label }}</DpButton>
        </div>
      </section>
    </template>

    <template v-else-if="page === 'components-form'">
      <section class="fd-design-section">
        <div class="fd-design-section-heading"><div><h2>按钮与操作优先级</h2><p>默认高度 32px、圆角 4px；图标按钮必须有名称或 Tooltip。</p></div></div>
        <div class="fd-component-line"><DpButton type="primary">主要操作</DpButton><DpButton>次要操作</DpButton><DpButton type="text">文字操作</DpButton><DpButton danger>危险操作</DpButton><DpButton loading>处理中</DpButton><DpButton disabled>不可用</DpButton></div>
      </section>
      <section class="fd-design-section">
        <div class="fd-design-section-heading"><div><h2>录入与选择</h2><p>普通页面控件 32px；大型编辑弹窗使用 40px 变体。</p></div></div>
        <div class="fd-form-demo-grid">
          <label><span>文本输入</span><DpInput v-model="inputValue" /></label>
          <label><span>快速搜索</span><DpSearch v-model="searchValue" placeholder="搜索对象" /></label>
          <label><span>生命周期</span><DpSelect v-model="selectValue" :options="[{ value: 'working', label: '工作中' }, { value: 'released', label: '已发布' }]" /></label>
          <label><span>数量</span><DpInputNumber v-model="numberValue" :min="1" /></label>
          <label><span>日期</span><DpDatePicker style="width:100%" placeholder="选择日期" /></label>
          <label class="wide"><span>说明</span><DpTextarea v-model="textValue" :rows="3" /></label>
        </div>
        <div class="fd-component-line fd-choice-line">
          <DpCheckbox v-model:checked="checkboxValue">包含下级对象</DpCheckbox>
          <DpRadioGroup v-model:value="radioValue"><DpRadio value="current">当前版本</DpRadio><DpRadio value="all">全部版本</DpRadio></DpRadioGroup>
          <span>对象授权</span><DpSwitch v-model:checked="switchValue" />
          <DpUpload :before-upload="holdUpload" :show-upload-list="false"><DpButton>选择附件</DpButton></DpUpload>
        </div>
      </section>
    </template>

    <template v-else-if="page === 'components-data'">
      <section class="fd-design-section">
        <div class="fd-design-section-heading"><div><h2>页签与状态</h2><p>领域页签、工作台页签和状态标签分工明确。</p></div></div>
        <DpTabs v-model:activeKey="activeDataTab" :items="dataTabs" />
        <div class="fd-component-line"><DpTag color="blue">工作中</DpTag><DpTag color="green">已发布</DpTag><DpTag color="orange">检出中</DpTag><DpTag color="red">已废弃</DpTag></div>
      </section>
      <section class="fd-design-section">
        <div class="fd-design-split">
          <div><div class="fd-design-section-heading"><div><h2>树</h2><p>节点 36–40px，选中后保留层级上下文。</p></div></div><DpTree :tree-data="treeData" default-expand-all /></div>
          <div class="fd-table-sample"><div class="fd-design-section-heading"><div><h2>数据表格</h2><p>表头与数据行均为 40px，宽表在容器内部滚动。</p></div></div><DpTable :columns="tableColumns" :data-source="tableRows" :pagination="false" size="small" /><DpPagination v-model:current="currentPage" :total="57" :page-size="20" show-size-changer /></div>
        </div>
      </section>
    </template>

    <template v-else-if="page === 'components-feedback'">
      <section class="fd-design-section">
        <div class="fd-design-section-heading"><div><h2>即时反馈</h2><p>反馈提供下一步或恢复路径；禁止 loading、empty 和 error 同时出现。</p></div></div>
        <div class="fd-component-line"><DpButton @click="dpMessage.success('保存成功')">成功消息</DpButton><DpButton @click="dpMessage.warning('部分对象需要重新检查')">警告消息</DpButton><DpButton @click="dialogOpen = true">打开确认弹窗</DpButton></div>
        <div class="fd-feedback-grid"><DpMessage tone="success" text="对象已保存" /><DpMessage tone="warning" text="2 个字段需要复核" /><DpNotification title="同步完成" description="12 个对象已更新，1 个对象可重试。" /><DpAlert type="error" show-icon message="加载失败" description="检查网络后重试，当前选择保持不变。" /></div>
      </section>
      <section class="fd-design-section">
        <div class="fd-design-section-heading"><div><h2>加载、空状态与过程</h2><p>卡片与表格空态使用同一语义组件，但图形尺寸和定位不同。</p></div></div>
        <div class="fd-state-grid"><div><strong>加载</strong><DpSkeleton active :paragraph="{ rows: 3 }" /></div><div><strong>卡片空态</strong><DpEmptyState variant="card" /></div><div><strong>表格空态</strong><DpEmptyState variant="table" /></div></div>
        <div class="fd-process-grid"><DpProgress :percent="72" /><DpSteps :current="1" :items="[{ title: '创建' }, { title: '校验' }, { title: '发布' }]" /></div>
      </section>
      <DpDialog v-model:open="dialogOpen" title="确认更新" ok-text="确定" cancel-text="取消"><p>将更新当前选择的对象。关闭后焦点返回触发按钮。</p></DpDialog>
    </template>

    <template v-else-if="page === 'components-composite'">
      <section class="fd-design-section">
        <div class="fd-design-section-heading"><div><h2>复合组件必须落在真实页面</h2><p>以下组合直接跳转到基座页面；旧展厅五场景模式不再作为新页面模板。</p></div></div>
        <div class="fd-composite-grid">
          <article v-for="item in compositeItems" :key="item.page"><span>可运行页面</span><h3>{{ item.title }}</h3><p>{{ item.purpose }}</p><DpButton type="link" @click="emit('openPage', item.page)">{{ item.label }} →</DpButton></article>
        </div>
      </section>
      <section class="fd-design-section">
        <div class="fd-design-section-heading"><div><h2>稳定语义组件</h2><p>页面间共享的是语义和状态，不是业务字段或固定后端协议。</p></div></div>
        <div class="fd-semantic-list"><div><strong>DpApplicationShell</strong><span>全局顶栏、侧栏、工作台页签和页面宿主</span></div><div><strong>DpWorkbenchTabs</strong><span>打开、去重、关闭、刷新与溢出</span></div><div><strong>DpContextMenu</strong><span>树节点右键、行操作、Esc 与焦点恢复</span></div><div><strong>DpObjectViewer</strong><span>对象身份、领域页签、动作和连续内容区</span></div><div><strong>DpEmptyState</strong><span>卡片与表格两个经过截图确认的空态</span></div></div>
      </section>
    </template>

    <template v-else-if="page === 'component-mapping'">
      <section class="fd-design-section fd-mapping-section">
        <div class="fd-design-section-heading"><div><h2>Make 原型组件 → DESIGN → Vue 生产候选</h2><p>共 {{ allMappingRows.length }} 项。只有从真实生产工程核实包名、版本、导出和数据契约后，才能标记为“可生产复用”。</p></div><a href="http://localhost:53817/?projectId=3dplaza&doc=3dplaza-ui-audit%2F10-make-design-vue-component-map.md" target="_blank" rel="noreferrer">打开完整映射文档</a></div>
        <div class="fd-mapping-toolbar"><DpSearch v-model="mappingSearch" placeholder="搜索组件或差异" allow-clear /><DpSelect v-model="mappingStatus" :options="mappingStatuses.map(status => ({ value: status, label: status === 'all' ? '全部状态' : status }))" /></div>
        <div class="fd-mapping-table-wrap"><table class="fd-mapping-table"><thead><tr><th>语义</th><th>Make 原型</th><th>DESIGN 裁决</th><th>Vue 候选</th><th>状态</th><th>下一步</th></tr></thead><tbody><tr v-for="row in mappingRows" :key="row.id"><td><strong>{{ row.id }}</strong></td><td>{{ row.make }}</td><td>{{ row.design }}</td><td>{{ row.vue }}</td><td><span class="fd-mapping-status">{{ row.status }}</span></td><td>{{ row.next }}</td></tr></tbody></table></div>
      </section>
    </template>

    <template v-else>
      <section class="fd-design-section">
        <div class="fd-core-assets">
          <article><span>核心资产 01</span><h2>DESIGN.md</h2><p>裁决颜色、字体、尺寸、密度、状态、交互、页面布局和生成约束。</p><a href="http://localhost:53817/?projectId=3dplaza&theme=3dplaza-plm" target="_blank" rel="noreferrer">打开设计规范</a></article>
          <article><span>核心资产 02</span><h2>可复用原型基座</h2><p>承载可运行页面、组件状态、分组导航、截图说明和规范落点。</p><DpButton type="link" @click="emit('openPage', 'list')">打开页面示例 →</DpButton></article>
        </div>
      </section>
      <section class="fd-design-section">
        <div class="fd-design-section-heading"><div><h2>证据优先级</h2><p>设计不清楚时才补查测试环境；账号、密码和真实业务数据不写入原型或文档。</p></div><a href="http://test01.3dplaza.cn/" target="_blank" rel="noreferrer">打开测试环境</a></div>
        <ol class="fd-evidence-order"><li><strong>用户当前确认与 DESIGN</strong><span>直接决定本轮范围和规则。</span></li><li><strong>当前测试环境与截图</strong><span>证明壳层、页面密度和可观察交互。</span></li><li><strong>当前验证记录</strong><span>用于补充运行状态和差异。</span></li><li><strong>历史 PRD 与旧规范</strong><span>只解释意图，不覆盖现状。</span></li></ol>
      </section>
      <section class="fd-design-section fd-source-reference">
        <div><h2>截图只补充页面无法直接表达的边界</h2><p>该截图用于说明管理后台壳层、左侧多级导航、工作台页签、参数区与长文本说明的层级；权限业务文案、身份信息和截图像素值不进入通用模板。</p><ul><li>可用于：布局层级、连续内容区、参数说明排版。</li><li>不可用于：补造权限业务、推导账号/租户、覆盖已确认 Token。</li></ul></div>
        <figure><img :src="permissionReference" alt="管理后台数据权限参数页面参考截图"><figcaption>用户提供的只读参考截图</figcaption></figure>
      </section>
    </template>
  </article>
</template>
