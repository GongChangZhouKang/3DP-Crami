<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { DpButton, DpInput, DpSearch, DpSelect, DpSwitch, DpTag, dpMessage } from '../../components/DpUi';
const props = defineProps<{ title: string; variant?: string }>();
const query = ref('');
const settings = reactive({language:'简体中文',timezone:'Asia/Shanghai',retention:'180',audit:true,notice:true});
const monitorRows = computed(() => [
  {id:'JOB-240811-01',name:'文件转换任务',node:'转换节点 A',status:'运行中',time:'2026-08-11 10:42:18'},
  {id:'JOB-240811-02',name:'文件同步任务',node:'同步节点 B',status:'已完成',time:'2026-08-11 10:40:07'},
  {id:'JOB-240811-03',name:'消息投递任务',node:'消息节点 A',status:'异常',time:'2026-08-11 10:36:22'},
].filter(row => !query.value || (row.id + row.name + row.node).includes(query.value)));
const isMonitor = computed(() => props.variant === 'monitor');
</script>

<template>
  <section class="fd-template" aria-label="监控与系统设置">
    <header class="fd-template-header"><div><h1>{{ title }}</h1><p>{{ isMonitor ? '查看运行任务、节点和异常状态。' : '维护当前系统范围内的基础设置。' }}</p></div><div class="fd-actions"><DpButton v-if="isMonitor">刷新</DpButton><DpButton v-else type="primary" @click="dpMessage.success('设置已保存到本地演示状态')">保存设置</DpButton></div></header>
    <template v-if="isMonitor">
      <div class="fd-filterbar"><DpSearch v-model="query" placeholder="请输入任务编号、名称或节点" /><DpSelect :options="['全部状态','运行中','已完成','异常'].map(value=>({label:value,value}))" placeholder="全部状态" /><DpButton>查询</DpButton></div>
      <div class="fd-table-scroll"><table class="fd-data-table"><thead><tr><th>任务编号</th><th>任务名称</th><th>执行节点</th><th>状态</th><th>最近更新时间</th><th>操作</th></tr></thead><tbody><tr v-for="row in monitorRows" :key="row.id"><td class="fd-mono">{{ row.id }}</td><td>{{ row.name }}</td><td>{{ row.node }}</td><td><DpTag :color="row.status==='异常'?'red':row.status==='已完成'?'green':'blue'">{{ row.status }}</DpTag></td><td>{{ row.time }}</td><td><button class="fd-link">查看日志</button></td></tr></tbody></table></div>
    </template>
    <template v-else>
      <div class="fd-settings-layout">
        <nav><button class="active">通用设置</button><button>文件服务</button><button>消息通知</button><button>审计与安全</button></nav>
        <form @submit.prevent class="fd-settings-form">
          <label><span><strong>默认语言</strong><small>用于新用户的初始显示语言</small></span><DpSelect v-model="settings.language" :options="['简体中文','English'].map(value=>({label:value,value}))" /></label>
          <label><span><strong>默认时区</strong><small>日期时间按该时区展示</small></span><DpSelect v-model="settings.timezone" :options="[{label:'Asia/Shanghai',value:'Asia/Shanghai'},{label:'UTC',value:'UTC'}]" /></label>
          <label><span><strong>审计日志保留天数</strong><small>仅演示设置项，不执行清理</small></span><DpInput v-model="settings.retention" /></label>
          <label><span><strong>启用审计记录</strong><small>记录关键配置和权限操作</small></span><DpSwitch v-model:checked="settings.audit" /></label>
          <label><span><strong>启用系统通知</strong><small>异常任务触发站内提示</small></span><DpSwitch v-model:checked="settings.notice" /></label>
        </form>
      </div>
    </template>
  </section>
</template>
