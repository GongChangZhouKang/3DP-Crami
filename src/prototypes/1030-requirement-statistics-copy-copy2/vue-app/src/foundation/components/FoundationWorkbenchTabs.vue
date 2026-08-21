<script setup lang="ts">
import { ref } from 'vue';
import { CompressOutlined, ReloadOutlined } from '@ant-design/icons-vue';
import type { FoundationShellTab } from './shellTypes';

defineProps<{
  tabs: ReadonlyArray<FoundationShellTab>;
  activeTabId: string;
}>();

const emit = defineEmits<{
  activate: [tabId: string];
  close: [tabId: string];
  refresh: [];
  fullscreen: [];
}>();

const overflowOpen = ref(false);

function activateFromOverflow(tabId: string) {
  emit('activate', tabId);
  overflowOpen.value = false;
}
</script>

<template>
  <nav class="fd-workbench-tabs" aria-label="工作台页签">
    <div class="fd-tabs-scroll">
      <button v-for="tab in tabs" :key="tab.id" type="button" class="fd-workbench-tab" :class="{ active: activeTabId === tab.id }" @click="emit('activate', tab.id)">
        <span>{{ tab.label }}</span>
        <ReloadOutlined v-if="activeTabId === tab.id" class="fd-tab-refresh" @click.stop="emit('refresh')" />
        <span v-if="tab.closable" class="fd-tab-close" role="button" tabindex="0" aria-label="关闭页签" @click.stop="emit('close', tab.id)" @keydown.enter.stop="emit('close', tab.id)">×</span>
      </button>
    </div>
    <div class="fd-tab-tools">
      <button type="button" aria-label="刷新当前页签" @click="emit('refresh')"><ReloadOutlined /></button>
      <div class="fd-overflow">
        <button type="button" aria-label="页签列表" aria-haspopup="menu" :aria-expanded="overflowOpen" @click="overflowOpen = !overflowOpen">⋮</button>
        <div v-if="overflowOpen" class="fd-popup-menu fd-tabs-menu" role="menu">
          <button v-for="tab in tabs" :key="tab.id" type="button" role="menuitem" @click="activateFromOverflow(tab.id)">{{ tab.label }}</button>
        </div>
      </div>
      <button type="button" aria-label="全屏提示" @click="emit('fullscreen')"><CompressOutlined /></button>
    </div>
  </nav>
</template>
