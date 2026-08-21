<script setup lang="ts">
import { computed, ref } from 'vue';
import { requirementClosureTrend } from '../fixtures';

const selectedIndex = ref(requirementClosureTrend.length - 1);
const selected = computed(() => requirementClosureTrend[selectedIndex.value]);
const maxCount = computed(() => Math.max(...requirementClosureTrend.map((item) => item.onTimeClosed + item.delayedClosed + item.open), 1));
function x(index: number) { return 50 + index * 136; }
function countY(value: number) { return 210 - (value / maxCount.value) * 136; }
function rateY(value: number) { return 210 - (value / 100) * 136; }
function points(key: 'closeRate' | 'onTimeRate') { return requirementClosureTrend.map((item, index) => `${x(index)},${rateY(item[key])}`).join(' '); }
</script>

<template>
  <div class="rq-closure-chart">
    <div class="rq-closure-toolbar">
      <div class="rq-closure-legend" aria-label="需求关闭率图例">
        <span><i class="is-ontime" />按期关闭</span><span><i class="is-delayed" />延期关闭</span><span><i class="is-open" />未关闭</span><span><i class="is-rate" />关闭率</span><span><i class="is-ontime-rate" />按期关闭率</span>
      </div>
      <div class="rq-closure-period"><span>{{ selected.period }}</span><strong>{{ selected.closeRate.toFixed(1) }}%</strong><small>关闭率</small></div>
    </div>
    <div class="rq-closure-stage">
      <svg viewBox="0 0 900 250" role="img" aria-label="需求关闭率趋势">
        <g class="rq-grid-lines"><line v-for="value in [0, 25, 50, 75, 100]" :key="value" x1="28" :y1="rateY(value)" x2="870" :y2="rateY(value)" /></g>
        <g v-for="(item, index) in requirementClosureTrend" :key="item.period" class="rq-closure-bar" :class="{ active: selectedIndex === index }" @click="selectedIndex = index">
          <rect :x="x(index) - 17" :y="countY(item.onTimeClosed)" width="34" :height="210 - countY(item.onTimeClosed)" fill="#5b78c9" />
          <rect :x="x(index) - 17" :y="countY(item.onTimeClosed + item.delayedClosed)" width="34" :height="countY(item.onTimeClosed) - countY(item.onTimeClosed + item.delayedClosed)" fill="#8bc86e" />
          <rect :x="x(index) - 17" :y="countY(item.onTimeClosed + item.delayedClosed + item.open)" width="34" :height="countY(item.onTimeClosed + item.delayedClosed) - countY(item.onTimeClosed + item.delayedClosed + item.open)" fill="#f4c54e" />
          <text :x="x(index)" y="236" text-anchor="middle">{{ item.period }}</text>
        </g>
        <polyline :points="points('closeRate')" fill="none" stroke="#ee5b63" stroke-width="3" /><polyline :points="points('onTimeRate')" fill="none" stroke="#60b6d4" stroke-width="3" />
        <g v-for="(item, index) in requirementClosureTrend" :key="`${item.period}-points`"><circle :cx="x(index)" :cy="rateY(item.closeRate)" r="4" fill="#fff" stroke="#ee5b63" stroke-width="3" /><circle :cx="x(index)" :cy="rateY(item.onTimeRate)" r="4" fill="#fff" stroke="#60b6d4" stroke-width="3" /></g>
      </svg>
    </div>
    <div class="rq-closure-detail"><div><span>按期关闭</span><strong>{{ selected.onTimeClosed }}</strong></div><div><span>延期关闭</span><strong>{{ selected.delayedClosed }}</strong></div><div><span>未关闭</span><strong>{{ selected.open }}</strong></div><div><span>关闭率</span><strong class="is-rate">{{ selected.closeRate.toFixed(1) }}%</strong></div><div><span>按期关闭率</span><strong class="is-ontime-rate">{{ selected.onTimeRate.toFixed(1) }}%</strong></div></div>
  </div>
</template>
