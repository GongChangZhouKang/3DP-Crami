<script setup lang="ts">
import { computed } from 'vue';
import type { ChartSegment } from '../types';

const props = withDefaults(defineProps<{
  segments: ChartSegment[];
  helper?: string;
}>(), { helper: '点击条目查看明细' });

const emit = defineEmits<{
  segmentClick: [segment: ChartSegment];
}>();

const total = computed(() => props.segments.reduce((sum, segment) => sum + segment.value, 0));
const maxValue = computed(() => Math.max(...props.segments.map((segment) => segment.value), 1));

function percentage(value: number) {
  return total.value ? `${(value / total.value * 100).toFixed(1)}%` : '0.0%';
}
</script>

<template>
  <div class="rq-breakdown">
    <div class="rq-breakdown-summary">
      <div><span>当前合计</span><strong>{{ total }}</strong></div>
      <small>{{ helper }}</small>
    </div>
    <div class="rq-breakdown-head" aria-hidden="true"><span>维度</span><span>占比</span><span>数量</span></div>
    <div class="rq-breakdown-list">
      <button
        v-for="segment in segments"
        :key="segment.key"
        type="button"
        class="rq-breakdown-row"
        @click="emit('segmentClick', segment)"
      >
        <span class="rq-breakdown-label"><i :style="{ background: segment.color }" />{{ segment.label }}</span>
        <span class="rq-breakdown-bar"><b :style="{ width: `${segment.value / maxValue * 100}%`, background: segment.color }" /></span>
        <strong>{{ segment.value }}</strong>
        <em>{{ percentage(segment.value) }}</em>
      </button>
    </div>
  </div>
</template>
