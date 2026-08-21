<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import {
  CaretDownFilled,
  CaretUpFilled,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SearchOutlined,
  StarFilled,
  StarOutlined,
} from '@ant-design/icons-vue';
import type { FoundationShellNavigationGroup } from './shellTypes';

const props = withDefaults(defineProps<{
  groups: ReadonlyArray<FoundationShellNavigationGroup>;
  activeItemId?: string;
  sidebarCollapsed: boolean;
  defaultOpenGroupIds?: ReadonlyArray<string>;
}>(), {
  activeItemId: '',
  defaultOpenGroupIds: () => [],
});

const emit = defineEmits<{
  select: [itemId: string];
  toggleFavorite: [itemId: string];
  toggleSidebar: [];
}>();

const query = ref('');
const openGroupIds = ref(new Set(props.defaultOpenGroupIds));

watch(() => props.defaultOpenGroupIds, (ids) => {
  openGroupIds.value = new Set(ids);
}, { deep: true });

watch([() => props.activeItemId, () => props.groups], ([activeItemId, groups]) => {
  const activeGroup = groups.find((group) => group.directItem?.id === activeItemId
    || group.items.some((item) => item.id === activeItemId));
  if (!activeGroup || openGroupIds.value.has(activeGroup.id)) return;
  openGroupIds.value = new Set([...openGroupIds.value, activeGroup.id]);
}, { deep: true, immediate: true });

const visibleGroups = computed(() => {
  const keyword = query.value.trim().toLowerCase();
  if (!keyword) return props.groups;
  return props.groups
    .map((group) => {
      const groupMatches = group.label.toLowerCase().includes(keyword);
      return {
        ...group,
        items: groupMatches
          ? group.items
          : group.items.filter((item) => `${item.label} ${item.keywords ?? ''}`.toLowerCase().includes(keyword)),
      };
    })
    .filter((group) => group.directItem
      ? group.label.toLowerCase().includes(keyword) || group.directItem.label.toLowerCase().includes(keyword)
      : group.label.toLowerCase().includes(keyword) || group.items.length > 0);
});

function isGroupOpen(groupId: string) {
  return Boolean(query.value.trim()) || openGroupIds.value.has(groupId);
}
function toggleGroup(groupId: string) {
  const next = new Set(openGroupIds.value);
  if (next.has(groupId)) next.delete(groupId); else next.add(groupId);
  openGroupIds.value = next;
}
</script>

<template>
  <label class="fd-nav-search">
    <input v-model="query" type="search" :placeholder="sidebarCollapsed ? '' : '导航搜索'" aria-label="导航搜索">
    <SearchOutlined />
  </label>
  <nav class="fd-navigation" aria-label="系统菜单">
    <section v-for="group in visibleGroups" :key="group.id" class="fd-nav-group">
      <button
        type="button"
        class="fd-nav-group-button"
        :class="{ active: group.directItem && activeItemId === group.directItem.id }"
        :aria-expanded="group.directItem ? undefined : isGroupOpen(group.id)"
        @click="group.directItem ? emit('select', group.directItem.id) : toggleGroup(group.id)"
      >
        <span class="fd-nav-glyph"><component :is="group.icon" /></span>
        <span>{{ group.label }}</span>
        <span v-if="!group.directItem" class="fd-nav-chevron" aria-hidden="true">
          <CaretUpFilled v-if="isGroupOpen(group.id)" />
          <CaretDownFilled v-else />
        </span>
      </button>
      <div v-if="!group.directItem && isGroupOpen(group.id)" class="fd-nav-items">
        <div
          v-for="item in group.items"
          :key="item.id"
          class="fd-nav-item-shell"
          :class="{ active: activeItemId === item.id }"
        >
          <button
            type="button"
            class="fd-nav-item"
            :class="{ active: activeItemId === item.id }"
            :title="item.keywords"
            @click="emit('select', item.id)"
          >
            <span class="fd-nav-item-icon" aria-hidden="true"><component :is="item.icon" /></span>
            <span class="fd-nav-copy"><strong>{{ item.label }}</strong></span>
          </button>
          <button
            v-if="item.favoriteEnabled"
            type="button"
            class="fd-nav-favorite"
            :class="{ 'is-favorite': item.favorite }"
            :aria-label="item.favorite ? `取消收藏菜单${item.label}` : `收藏菜单${item.label}`"
            :aria-pressed="Boolean(item.favorite)"
            :title="item.favorite ? '取消收藏菜单' : '收藏菜单'"
            @click="emit('toggleFavorite', item.id)"
          >
            <StarFilled v-if="item.favorite" />
            <StarOutlined v-else />
          </button>
        </div>
      </div>
    </section>
    <p v-if="!visibleGroups.length" class="fd-nav-empty">没有匹配菜单</p>
  </nav>
  <button type="button" class="fd-sidebar-toggle" :aria-label="sidebarCollapsed ? '展开导航' : '折叠导航'" @click="emit('toggleSidebar')">
    <MenuUnfoldOutlined v-if="sidebarCollapsed" /><MenuFoldOutlined v-else />
  </button>
</template>
