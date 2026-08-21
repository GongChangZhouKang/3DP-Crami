<script setup lang="ts">
import { computed, ref } from 'vue';
import { DpButton, DpSearch, DpTag } from '../../components/DpUi';
defineProps<{ title: string }>();
const selected = ref('通用对象模板');
const activeTab = ref('基本信息');
const query = ref('');
const nodes = ['对象模板','通用对象模板','产品模板','文档模板','变更模板','项目模板'];
const rows = computed(() => [
  {code:'TPL-001',name:selected.value,type:'系统模板',status:'启用',updated:'2026-08-11 10:20'},
  {code:'TPL-002',name:selected.value + '（扩展）',type:'组织模板',status:'草稿',updated:'2026-08-10 16:42'},
].filter(row => !query.value || (row.code + row.name).includes(query.value)));
</script>

<template>
  <section class="fd-template fd-admin-template" aria-label="管理后台树与详情">
    <header class="fd-template-header"><div><h1>{{ title }}</h1><p>后台结构化配置使用树、子页签与详情区协同工作。</p></div><div class="fd-actions"><DpButton>刷新</DpButton><DpButton type="primary">新建配置</DpButton><DpButton>更多</DpButton></div></header>
    <div class="fd-admin-layout">
      <aside class="fd-admin-tree"><DpSearch v-model="query" placeholder="搜索配置节点" /><button v-for="(node,index) in nodes" :key="node" :class="{active:selected === node,child:index>0}" @click="selected = node">▸　{{ node }}</button></aside>
      <div class="fd-admin-detail">
        <nav class="fd-inner-tabs"><button v-for="tab in ['基本信息','属性配置','权限范围','使用记录']" :key="tab" :class="{active:activeTab===tab}" @click="activeTab=tab">{{ tab }}</button></nav>
        <div class="fd-detail-summary"><div><strong>当前节点</strong><span>{{ selected }}</span></div><div><strong>配置状态</strong><span><DpTag color="green">已启用</DpTag></span></div><div><strong>所属范围</strong><span>示例组织</span></div></div>
        <div class="fd-table-scroll"><table class="fd-data-table"><thead><tr><th>编码</th><th>名称</th><th>类型</th><th>状态</th><th>更新时间</th><th>操作</th></tr></thead><tbody><tr v-for="row in rows" :key="row.code"><td class="fd-mono">{{ row.code }}</td><td><button class="fd-link">{{ row.name }}</button></td><td>{{ row.type }}</td><td><DpTag :color="row.status==='启用'?'green':'gold'">{{ row.status }}</DpTag></td><td>{{ row.updated }}</td><td><button class="fd-icon-action">···</button></td></tr></tbody></table></div>
      </div>
    </div>
  </section>
</template>
