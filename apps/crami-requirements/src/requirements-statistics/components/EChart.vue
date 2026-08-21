<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { init, type EChartsType } from 'echarts/core';
import type { RequirementsChartClickEvent, RequirementsChartOption } from './chart-kernel';
import './chart-kernel';

const props = defineProps<{
  option: RequirementsChartOption;
  chartLabel: string;
}>();

const emit = defineEmits<{
  chartClick: [event: RequirementsChartClickEvent];
}>();

const container = ref<HTMLDivElement | null>(null);
let chart: EChartsType | null = null;
let resizeObserver: ResizeObserver | null = null;

function renderChart() {
  if (!chart) return;
  chart.setOption(props.option, { notMerge: true });
}

onMounted(() => {
  if (!container.value) return;
  chart = init(container.value, undefined, { renderer: 'canvas' });
  chart.on('click', (event) => emit('chartClick', event as RequirementsChartClickEvent));
  renderChart();
  resizeObserver = new ResizeObserver(() => chart?.resize());
  resizeObserver.observe(container.value);
});

watch(() => props.option, () => {
  void nextTick(renderChart);
}, { deep: true });

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  chart?.dispose();
  chart = null;
});
</script>

<template>
  <div ref="container" class="rq-echart" role="img" :aria-label="chartLabel" />
</template>
