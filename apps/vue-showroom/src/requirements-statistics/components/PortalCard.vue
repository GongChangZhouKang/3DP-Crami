<script setup lang="ts">
import {
  FilterOutlined,
  FullscreenExitOutlined,
  FullscreenOutlined,
  SearchOutlined,
  SyncOutlined,
} from '@ant-design/icons-vue';

withDefaults(defineProps<{
  title: string;
  maximized?: boolean;
  searchable?: boolean;
  filterable?: boolean;
  filterActive?: boolean;
}>(), {
  maximized: false,
  searchable: false,
  filterable: false,
  filterActive: false,
});

const emit = defineEmits<{
  search: [];
  refresh: [];
  filter: [];
  toggleMaximize: [];
}>();
</script>

<template>
  <section class="rq-portal-card" :class="{ 'is-maximized': maximized }">
    <header class="rq-card-head">
      <div class="rq-card-title"><i aria-hidden="true" />{{ title }}<slot name="title-extra" /></div>
      <div class="rq-card-tools">
        <slot name="tools" />
        <a-tooltip v-if="searchable" title="搜索">
          <button type="button" aria-label="搜索" @click="emit('search')"><SearchOutlined /></button>
        </a-tooltip>
        <a-tooltip title="刷新">
          <button type="button" aria-label="刷新" @click="emit('refresh')"><SyncOutlined /></button>
        </a-tooltip>
        <a-tooltip v-if="filterable" :title="filterActive ? '筛选（已应用）' : '筛选'">
          <button type="button" :class="{ 'is-active': filterActive }" :aria-label="filterActive ? '筛选（已应用）' : '筛选'" :aria-pressed="filterActive" @click="emit('filter')"><FilterOutlined /></button>
        </a-tooltip>
        <a-tooltip :title="maximized ? '退出全屏' : '最大化'">
          <button type="button" :aria-label="maximized ? '退出全屏' : '最大化'" @click="emit('toggleMaximize')">
            <FullscreenExitOutlined v-if="maximized" />
            <FullscreenOutlined v-else />
          </button>
        </a-tooltip>
      </div>
    </header>
    <div class="rq-card-content"><slot /></div>
    <footer v-if="$slots.footer" class="rq-card-footer"><slot name="footer" /></footer>
  </section>
</template>
