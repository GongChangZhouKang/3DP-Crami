<script setup lang="ts">
withDefaults(defineProps<{
  description?: string;
  variant?: 'card' | 'table';
}>(), {
  description: '暂无数据',
  variant: 'card',
});
</script>

<template>
  <div
    class="dp-empty-state"
    :class="`is-${variant}`"
    role="status"
    :aria-label="description"
  >
    <svg class="dp-empty-state-icon" viewBox="0 0 64 48" aria-hidden="true">
      <ellipse class="dp-empty-state-shadow" cx="32" cy="42" rx="28" ry="5" />
      <path class="dp-empty-state-lid" d="M14 7h36l10 13H4L14 7Z" />
      <path class="dp-empty-state-box" d="M4 20h17l4 6h14l4-6h17v20H4V20Z" />
    </svg>
    <span>{{ description }}</span>
  </div>
</template>
