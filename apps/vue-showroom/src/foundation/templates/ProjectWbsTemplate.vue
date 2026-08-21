<script setup lang="ts">
import { ref } from 'vue';
import { DpButton, DpProgress, DpSearch, DpTag } from '../../components/DpUi';
defineProps<{ title: string }>();
const expanded = ref(true);
const rows = [
  {level:0,no:'1',name:'动力模块平台项目',duration:16,start:'2026-08-01',end:'2026-08-24',plan:72,actual:68,status:'进行中'},
  {level:1,no:'1.1',name:'需求基线确认',duration:3,start:'2026-08-01',end:'2026-08-03',plan:100,actual:100,status:'已完成'},
  {level:1,no:'1.2',name:'结构方案设计',duration:6,start:'2026-08-04',end:'2026-08-10',plan:100,actual:84,status:'延期'},
  {level:1,no:'1.3',name:'设计评审',duration:2,start:'2026-08-11',end:'2026-08-12',plan:50,actual:40,status:'进行中'},
  {level:1,no:'1.4',name:'样件试制',duration:7,start:'2026-08-13',end:'2026-08-21',plan:0,actual:0,status:'未开始'},
];
</script>

<template>
  <section class="fd-template fd-wbs-template" aria-label="项目 WBS 计划树表">
    <header class="fd-object-identity"><div class="fd-object-icon project">项</div><div><span>研发项目</span><h1>{{ title }}</h1><DpTag color="green">执行中</DpTag></div><div class="fd-actions"><DpButton>刷新</DpButton><DpButton type="primary">编辑计划</DpButton><DpButton>更多</DpButton></div></header>
    <nav class="fd-domain-tabs"><button>详情</button><button>团队资源</button><button class="active">计划</button><button>文件夹</button><button>项目看板</button><button>相关对象</button><button>风险</button><button>问题</button><button>流程</button></nav>
    <div class="fd-scope-toolbar"><div class="fd-actions"><DpButton @click="expanded = !expanded">{{ expanded ? '全部折叠' : '全部展开' }}</DpButton><DpButton>切换视图</DpButton><DpButton>显示关键路径</DpButton></div><div class="fd-actions"><DpSearch placeholder="搜索任务" /><DpButton type="primary">发布计划</DpButton></div></div>
    <div class="fd-table-scroll"><table class="fd-data-table fd-wbs-table"><thead><tr><th>大纲号</th><th>任务名称</th><th>工期</th><th>计划开始</th><th>计划结束</th><th>计划进度</th><th>实际进度</th><th>偏差</th><th>任务状态</th></tr></thead>
      <tbody><tr v-for="row in rows.filter(r => expanded || r.level === 0)" :key="row.no"><td>{{ row.no }}</td><td><span :style="{paddingLeft:(row.level*24)+'px'}">{{ row.level ? '↳' : '⊟' }} <button class="fd-link">{{ row.name }}</button></span></td><td>{{ row.duration }} 天</td><td>{{ row.start }}</td><td>{{ row.end }}</td><td><DpProgress :percent="row.plan" :show-info="false" /></td><td><DpProgress :percent="row.actual" :show-info="false" /></td><td :class="{danger:row.actual < row.plan}">{{ row.actual - row.plan }}%</td><td><DpTag :color="row.status === '已完成' ? 'green' : row.status === '延期' ? 'red' : row.status === '进行中' ? 'blue' : 'default'">{{ row.status }}</DpTag></td></tr></tbody>
    </table></div>
  </section>
</template>
