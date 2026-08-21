<script setup lang="ts">
import { computed } from 'vue';
import DpEmptyState from '../../components/DpEmptyState.vue';
import EChart from './EChart.vue';
import type { RequirementsChartClickEvent, RequirementsChartOption } from './chart-kernel';
import type { ChartSegment } from '../types';

const props = defineProps<{
  segments: ChartSegment[];
  centerLabel?: string;
  referenceLayout?: boolean;
  fontSize?: number;
}>();

const emit = defineEmits<{
  segmentClick: [segment: ChartSegment];
}>();

const total = computed(() => props.segments.reduce((sum, segment) => sum + segment.value, 0));
const chartFontSize = computed(() => props.fontSize ?? 12);
const option = computed<RequirementsChartOption>(() => {
  const referenceLayout = props.referenceLayout === true;
  return {
    animationDuration: 240,
    aria: {
      enabled: true,
      description: `${props.centerLabel || '合计'} ${total.value} 条，各分段可点击查看明细。`,
    },
    title: referenceLayout ? undefined : {
      text: String(total.value),
      subtext: props.centerLabel || '合计',
      left: '31%',
      top: '39%',
      textAlign: 'center',
      itemGap: 2,
      textStyle: { color: '#303542', fontFamily: 'Consolas, monospace', fontSize: 24, fontWeight: 600 },
      subtextStyle: { color: '#8b94a3', fontSize: 12 },
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b}<br/>{c} 条 · {d}%',
      textStyle: { fontSize: chartFontSize.value, fontFamily: 'Microsoft YaHei, sans-serif' },
    },
    legend: referenceLayout ? {
      type: 'scroll',
      orient: 'horizontal',
      left: 'center',
      bottom: 14,
      icon: 'circle',
      itemWidth: 12,
      itemHeight: 12,
      itemGap: 14,
      textStyle: { color: '#50545b', fontSize: chartFontSize.value, fontFamily: 'Microsoft YaHei, sans-serif' },
    } : {
      type: 'scroll',
      orient: 'vertical',
      right: 20,
      top: 'middle',
      itemWidth: 9,
      itemHeight: 9,
      itemGap: 10,
      textStyle: {
        color: '#606978',
        fontSize: 12,
        rich: { value: { color: '#303542', fontFamily: 'Consolas, monospace', fontWeight: 600 } },
      },
      formatter: (name: string) => {
        const segment = props.segments.find((item) => item.label === name);
        return `${name}  {value|${segment?.value ?? 0}}`;
      },
    },
    series: [{
      id: 'requirement-donut',
      type: 'pie',
      center: referenceLayout ? ['50%', '42%'] : ['31%', '50%'],
      radius: referenceLayout ? ['24%', '39%'] : ['49%', '70%'],
      avoidLabelOverlap: true,
      label: referenceLayout ? {
        show: true,
        position: 'outside',
        alignTo: 'edge',
        edgeDistance: 6,
        bleedMargin: 2,
        distanceToLabelLine: 3,
        color: '#4d4f54',
        fontSize: chartFontSize.value,
        lineHeight: 18,
        fontFamily: 'Microsoft YaHei, sans-serif',
        formatter: (params: any) => `${params.name}:${params.value} (${Number(params.percent).toFixed(2)}%)`,
      } : { show: false },
      labelLine: referenceLayout ? {
        show: true,
        length: 10,
        length2: 8,
        maxSurfaceAngle: 80,
        lineStyle: { width: 1 },
      } : { show: false },
      emphasis: { scaleSize: 5 },
      itemStyle: { borderWidth: 0 },
      data: props.segments.map((segment) => ({
        id: segment.key,
        name: segment.label,
        value: segment.value,
        itemStyle: { color: segment.color },
      })),
    }],
  };
});

function handleClick(event: RequirementsChartClickEvent) {
  if (event.componentType !== 'series' || event.dataIndex == null) return;
  const segment = props.segments[event.dataIndex];
  if (segment) emit('segmentClick', segment);
}
</script>

<template>
  <div class="rq-donut-chart">
    <EChart v-if="total > 0" :option="option" :chart-label="`${centerLabel || '合计'}分布图，共 ${total} 条`" @chart-click="handleClick" />
    <div v-else class="rq-chart-empty"><DpEmptyState description="暂无数据" /></div>
  </div>
</template>
