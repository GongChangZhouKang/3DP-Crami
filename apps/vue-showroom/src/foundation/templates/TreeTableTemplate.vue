<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { FolderOutlined, FileOutlined } from '@ant-design/icons-vue';
import { DpButton, DpSearch, DpTag } from '../../components/DpUi';

defineProps<{ title: string }>();
const emit = defineEmits<{ openObject: [id: string] }>();
const selectedNode = ref('设计验证区');
const query = ref('');
const context = ref<{ x: number; y: number; label: string } | null>(null);
const contextTarget = ref<HTMLElement | null>(null);
const nodes = ['产品工作区','产品样例','产品 01','产品 A','设计验证区','工艺过程件','标准件'];
const rows = [
  { id:'PRD-240018',type:'新增件',name:'动力模块支架',version:'A.001',checkout:'检出',flow:'新建' },
  { id:'DOC-240106',type:'普通文档',name:'材料定额导入模板',version:'A',checkout:'检入',flow:'新建' },
  { id:'CN-240032',type:'变更通知',name:'结构变更通知',version:'A',checkout:'—',flow:'流程中' },
  { id:'PRD-240005',type:'产品',name:'动力模块总成',version:'A.001',checkout:'检出',flow:'新建' },
];
function openContext(event: MouseEvent | KeyboardEvent, label: string) {
  event.preventDefault();
  contextTarget.value = event.currentTarget as HTMLElement;
  const rect = contextTarget.value.getBoundingClientRect();
  context.value = { x: 'clientX' in event && event.clientX ? event.clientX : rect.left + 32, y: 'clientY' in event && event.clientY ? event.clientY : rect.bottom, label };
}
function closeContext() {
  if (!context.value) return;
  context.value = null;
  void nextTick(() => contextTarget.value?.focus());
}
function onKey(event: KeyboardEvent) { if (event.key === 'Escape') closeContext(); }
function onPointer(event: MouseEvent) { if (!(event.target as HTMLElement).closest('.fd-context-menu')) closeContext(); }
onMounted(() => { document.addEventListener('keydown', onKey); document.addEventListener('mousedown', onPointer); });
onBeforeUnmount(() => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onPointer); });
</script>

<template>
  <section class="fd-template fd-tree-template" aria-label="树表工作区">
    <aside class="fd-local-tree">
      <div class="fd-tree-heading"><strong>{{ title }}</strong><DpButton type="text" size="small">＋</DpButton></div>
      <DpSearch v-model="query" placeholder="搜索节点" allow-clear />
      <div class="fd-tree-list" role="tree">
        <button v-for="(node,index) in nodes.filter(n => n.includes(query))" :key="node" role="treeitem" :aria-selected="selectedNode === node" :class="{active:selectedNode === node, child:index > 0}" @click="selectedNode = node" @contextmenu="openContext($event,node)" @keydown.shift.f10="openContext($event,node)">
          <FolderOutlined v-if="index < 2" /><FileOutlined v-else />{{ node }}
        </button>
      </div>
    </aside>
    <div class="fd-tree-content">
      <header class="fd-template-header">
        <div><h1>{{ selectedNode }}</h1><p>当前节点下共 {{ rows.length }} 个对象</p></div>
        <div class="fd-actions"><DpSearch placeholder="请输入名称、编号" /><DpButton type="primary">新建</DpButton><DpButton>更多</DpButton></div>
      </header>
      <div class="fd-table-scroll">
        <table class="fd-data-table"><thead><tr><th>编号</th><th>对象类型</th><th>名称</th><th>版本</th><th>检出状态</th><th>流程状态</th><th>操作</th></tr></thead>
          <tbody><tr v-for="row in rows" :key="row.id"><td class="fd-mono">{{ row.id }}</td><td>{{ row.type }}</td><td><button class="fd-link" @click="emit('openObject',row.id)">{{ row.name }}</button></td><td>{{ row.version }}</td><td>{{ row.checkout }}</td><td><DpTag color="blue">{{ row.flow }}</DpTag></td><td><button class="fd-icon-action">···</button></td></tr></tbody>
        </table>
      </div>
    </div>
    <div v-if="context" class="fd-context-menu" role="menu" :style="{left:context.x+'px',top:context.y+'px'}">
      <strong>{{ context.label }}</strong><button role="menuitem" @click="closeContext">新建下级节点</button><button role="menuitem" @click="closeContext">重命名</button><button role="menuitem" @click="closeContext">查看节点属性</button><button role="menuitem" @click="closeContext">刷新</button>
    </div>
  </section>
</template>
