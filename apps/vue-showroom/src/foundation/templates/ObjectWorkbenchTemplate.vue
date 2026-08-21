<script setup lang="ts">
import { computed, ref } from 'vue';
import { DpButton, DpSearch, DpTag, dpMessage } from '../../components/DpUi';

const props = defineProps<{ title: string }>();
const activeDomain = ref('结构');
const editMode = ref(false);
const domains = ['详情','结构','文档','相关对象','可视化','基线','历史','引用','问题','流程','权限','日志'];
const bomRows = [
  {level:0,id:'PRD-240005',name:'动力模块总成',position:'—',qty:1,status:'新建'},
  {level:1,id:'PRT-240011',name:'支架组件',position:'10',qty:1,status:'已发布'},
  {level:1,id:'PRT-240012',name:'连接板',position:'20',qty:2,status:'新建'},
];
const titleText = computed(() => props.title || '对象工作台');
function save() { editMode.value = false; dpMessage.success('编辑结果已保存到本地演示状态'); }
</script>

<template>
  <section class="fd-template fd-object-template" aria-label="对象工作台">
    <header class="fd-object-identity">
      <div class="fd-object-icon">⚙</div><div><span>产品 / A.001</span><h1>[PRD-240005] {{ titleText }}</h1><DpTag color="green">检入</DpTag></div>
      <div class="fd-actions"><DpButton v-if="editMode" type="primary" @click="save">保存</DpButton><DpButton v-else type="primary" @click="editMode = true">编辑</DpButton><DpButton>刷新</DpButton><DpButton>更多</DpButton></div>
    </header>
    <nav class="fd-domain-tabs" aria-label="对象领域">
      <button v-for="domain in domains" :key="domain" :class="{active:activeDomain === domain}" @click="activeDomain = domain">{{ domain }}</button>
    </nav>
    <div v-if="activeDomain === '结构'" class="fd-object-body">
      <div class="fd-scope-toolbar"><div class="fd-actions"><DpButton>制造目标工艺流程</DpButton><DpButton>工艺合并应用</DpButton><DpButton>替换件管理</DpButton><DpButton>保存基线</DpButton></div><div class="fd-actions"><DpSearch placeholder="请输入编号、名称" /><DpButton type="primary">{{ editMode ? '添加 BOM 行' : '进入编辑模式' }}</DpButton></div></div>
      <div class="fd-table-scroll"><table class="fd-data-table"><thead><tr><th>BOM 行</th><th>检出状态</th><th>图文档</th><th>位号</th><th>位置号</th><th>数量</th><th>流程状态</th><th>生命周期</th><th>来源</th></tr></thead>
        <tbody><tr v-for="row in bomRows" :key="row.id"><td><span :style="{paddingLeft:(row.level*24)+'px'}">{{ row.level ? '↳' : '⊟' }} <button class="fd-link">{{ row.name }}/{{ row.id }}</button></span></td><td>{{ row.level ? '检入' : '检出' }}</td><td>▧</td><td>—</td><td>{{ row.position }}</td><td>{{ row.qty }}</td><td>{{ row.status }}</td><td>试制</td><td>{{ row.level ? '自制件' : '—' }}</td></tr></tbody>
      </table></div>
    </div>
    <div v-else class="fd-detail-grid">
      <div v-for="item in [{k:'名称',v:titleText},{k:'编号',v:'PRD-240005'},{k:'版本',v:'A.001'},{k:'生命周期',v:'试制'},{k:'创建人',v:'用户 A'},{k:'所属组织',v:'示例组织'}]" :key="item.k"><strong>{{ item.k }}</strong><span>{{ item.v }}</span></div>
    </div>
  </section>
</template>
