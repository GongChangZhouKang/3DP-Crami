<script setup lang="ts">
import { computed } from 'vue';
import DpEmptyState from '../../components/DpEmptyState.vue';
import EChart from './EChart.vue';
import type { RequirementsChartClickEvent, RequirementsChartOption } from './chart-kernel';

interface RequirementTypeItem {
  id: string;
  label: string;
  color: string;
  value: number;
  percentage: number;
}

interface RequirementTypeGroup {
  key: 'raw' | 'product';
  label: string;
  total: number;
  items: RequirementTypeItem[];
}

const props = defineProps<{ groups: RequirementTypeGroup[] }>();
const emit = defineEmits<{
  itemClick: [payload: { object: 'raw' | 'product'; key: string; label: string }];
}>();
const total = computed(() => props.groups.reduce((sum, group) => sum + group.total, 0));

const option = computed<RequirementsChartOption>(() => {
  const grids = props.groups.map(() => ({ left: 46, right: 28, top: 38, bottom: 42 }));

  return {
    animationDuration: 240,
    aria: {
      enabled: true,
      description: '原始需求与产品需求分别使用柱状图展示，点击柱子可查看对应需求类型明细。',
    },
    tooltip: {
      trigger: 'item',
      textStyle: { fontSize: 12, fontFamily: 'Microsoft YaHei, sans-serif' },
      formatter: (params: any) => {
        const group = props.groups.find((item) => item.key === params.seriesId);
        const item = group?.items[params.dataIndex];
        return item ? `${group?.label}<br/>${item.label}：${item.value} 条（${item.percentage.toFixed(1)}%）` : '';
      },
    },
    grid: grids,
    xAxis: props.groups.map((group, index) => ({
      type: 'category',
      gridIndex: index,
      data: group.items.map((item) => item.label),
      axisLabel: { color: '#555a62', fontSize: 12, fontFamily: 'Microsoft YaHei, sans-serif', interval: 0, width: 78, overflow: 'truncate' },
      axisLine: { lineStyle: { color: '#d7d9dd' } },
      axisTick: { show: false },
    })),
    yAxis: props.groups.map((group, index) => ({
      type: 'value',
      gridIndex: index,
      max: Math.ceil(Math.max(...group.items.map((item) => item.value), 1) * 1.3 / 10) * 10,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#858a92', fontSize: 12, fontFamily: 'Microsoft YaHei, sans-serif' },
      splitLine: { lineStyle: { color: '#eceef1', type: 'dashed' } },
    })),
    series: props.groups.map((group, index) => ({
      id: group.key,
      name: group.label,
      type: 'bar',
      xAxisIndex: index,
      yAxisIndex: index,
      barMaxWidth: 42,
      label: {
        show: true,
        position: 'top',
        color: '#4d5158',
        fontFamily: 'Microsoft YaHei, sans-serif',
        fontSize: 12,
        lineHeight: 16,
        formatter: (params: any) => {
          const item = group.items[params.dataIndex];
          return item ? `${item.value}条\n${item.percentage.toFixed(1)}%` : '';
        },
      },
      emphasis: { focus: 'series' },
      data: group.items.map((item) => ({
        value: item.value,
        itemStyle: { color: item.color, borderRadius: [3, 3, 0, 0] },
      })),
    })),
  };
});

function handleClick(event: RequirementsChartClickEvent) {
  if (event.componentType !== 'series' || event.dataIndex == null) return;
  const group = props.groups.find((item) => item.key === event.seriesId);
  const item = group?.items[event.dataIndex];
  if (group && item) emit('itemClick', { object: group.key, key: item.id, label: item.label });
}
</script>

<template>
  <div class="rq-type-chart">
    <EChart v-if="total > 0" :option="option" chart-label="需求类型分布图" @chart-click="handleClick" />
    <div v-else class="rq-chart-empty"><DpEmptyState description="暂无数据" /></div>
  </div>
</template>
