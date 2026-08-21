<script setup lang="ts">
import { computed, ref } from 'vue';
import { DpButton, DpProgress, DpSelect, DpTag } from '../../components/DpUi';

defineProps<{ title: string }>();
const period = ref('本月');
const metrics = computed(() => [
  { label: '待处理任务', value: period.value === '本月' ? 18 : 7, delta: '较上期 -12%', tone: 'blue' },
  { label: '进行中项目', value: 6, delta: '2 项存在偏差', tone: 'gold' },
  { label: '待审批流程', value: 9, delta: '3 项即将超时', tone: 'red' },
  { label: '本期完成率', value: '82%', delta: '较上期 +6%', tone: 'green' },
]);
</script>

<template>
  <section class="fd-template fd-dashboard" aria-label="门户与统计看板">
    <header class="fd-template-header">
      <div><h1>{{ title }}</h1><p>汇总当前用户的对象、流程和项目进展。</p></div>
      <div class="fd-actions">
        <DpSelect v-model="period" :options="['本周','本月','本季度'].map(value => ({label:value,value}))" aria-label="统计周期" />
        <DpButton>刷新</DpButton>
      </div>
    </header>
    <div class="fd-metric-grid">
      <article v-for="metric in metrics" :key="metric.label" class="fd-metric-card">
        <span>{{ metric.label }}</span><strong>{{ metric.value }}</strong><DpTag :color="metric.tone">{{ metric.delta }}</DpTag>
      </article>
    </div>
    <div class="fd-dashboard-grid">
      <article class="fd-panel">
        <header><strong>任务完成趋势</strong><span>最近 6 周</span></header>
        <div class="fd-bars" aria-label="任务完成趋势图">
          <div v-for="(height,index) in [45,62,54,76,68,84]" :key="index"><span :style="{height: height + '%'}"></span><small>W{{ index + 1 }}</small></div>
        </div>
      </article>
      <article class="fd-panel">
        <header><strong>项目健康度</strong><span>6 个项目</span></header>
        <div class="fd-progress-list">
          <label v-for="item in [{n:'动力模块平台',p:82},{n:'轻量化支架',p:64},{n:'通用工装库',p:91}]" :key="item.n">
            <span>{{ item.n }}<b>{{ item.p }}%</b></span><DpProgress :percent="item.p" :show-info="false" />
          </label>
        </div>
      </article>
    </div>
    <article class="fd-panel">
      <header><strong>快捷入口</strong><span>常用工作区</span></header>
      <div class="fd-quick-grid">
        <DpButton v-for="entry in ['我的任务','产品工作区','项目中心','变更申请','工艺设计','通用查询']" :key="entry">{{ entry }}</DpButton>
      </div>
    </article>
  </section>
</template>
