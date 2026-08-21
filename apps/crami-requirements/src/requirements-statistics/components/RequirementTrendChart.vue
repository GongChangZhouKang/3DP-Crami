<script setup lang="ts">
import { computed } from 'vue';
import DpEmptyState from '../../components/DpEmptyState.vue';
import EChart from './EChart.vue';
import type { RequirementsChartOption } from './chart-kernel';

interface TrendRow {
  period: string;
  raw: number;
  product: number;
}

const props = defineProps<{
  rows: TrendRow[];
}>();
const hasData = computed(() => props.rows.some((item) => item.raw > 0 || item.product > 0));

const option = computed<RequirementsChartOption>(() => ({
  animationDuration: 240,
  aria: {
    enabled: true,
    description: '双折线图按月分别展示原始需求和产品需求的新增数量。',
  },
  color: ['#3979f9', '#31a97b'],
  tooltip: {
    trigger: 'axis',
    axisPointer: { type: 'line' },
    valueFormatter: (value: unknown) => `${value} 条`,
    textStyle: { fontSize: 12, fontFamily: 'Microsoft YaHei, sans-serif' },
  },
  legend: {
    top: 4,
    right: 18,
    itemWidth: 18,
    itemHeight: 10,
    itemGap: 18,
    textStyle: { color: '#555a62', fontSize: 12, fontFamily: 'Microsoft YaHei, sans-serif' },
  },
  grid: { left: 42, right: 24, top: 46, bottom: 32 },
  xAxis: {
    type: 'category',
    data: props.rows.map((item) => item.period),
    axisTick: { show: false },
    axisLine: { lineStyle: { color: '#d7d9dd' } },
    axisLabel: { color: '#555a62', fontSize: 12, fontFamily: 'Microsoft YaHei, sans-serif' },
  },
  yAxis: {
    type: 'value',
    minInterval: 1,
    axisLabel: { color: '#858a92', fontSize: 12, fontFamily: 'Microsoft YaHei, sans-serif' },
    axisLine: { show: false },
    axisTick: { show: false },
    splitLine: { lineStyle: { color: '#eceef1', type: 'dashed' } },
  },
  series: [
    {
      id: 'raw-monthly-added',
      name: '原始需求新增',
      type: 'line',
      showSymbol: true,
      symbol: 'circle',
      symbolSize: 7,
      lineStyle: { width: 2 },
      emphasis: { focus: 'series' },
      itemStyle: { color: '#3979f9' },
      data: props.rows.map((item) => item.raw),
      label: { show: true, position: 'top', color: '#4d5158', fontFamily: 'Microsoft YaHei, sans-serif', fontSize: 12 },
    },
    {
      id: 'product-monthly-added',
      name: '产品需求新增',
      type: 'line',
      showSymbol: true,
      symbol: 'circle',
      symbolSize: 7,
      lineStyle: { width: 2 },
      emphasis: { focus: 'series' },
      itemStyle: { color: '#31a97b' },
      data: props.rows.map((item) => item.product),
      label: { show: true, position: 'bottom', color: '#4d5158', fontFamily: 'Microsoft YaHei, sans-serif', fontSize: 12 },
    },
  ],
}));
</script>

<template>
  <div class="rq-trend-chart">
    <EChart v-if="hasData" :option="option" chart-label="原始需求和产品需求新增趋势图" />
    <div v-else class="rq-chart-empty"><DpEmptyState description="暂无数据" /></div>
  </div>
</template>
