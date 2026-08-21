<script setup lang="ts">
import FoundationGlobalHeader from './FoundationGlobalHeader.vue';
import type { FoundationShellArea } from './shellTypes';

withDefaults(defineProps<{
  sidebarCollapsed: boolean;
  annotationRoot: string;
  annotationPage: string;
  area: FoundationShellArea;
  annotationPrefix?: string;
  accountLabel?: string;
  rootClass?: string;
  pageHostClass?: string;
}>(), {
  annotationPrefix: 'foundation',
  accountLabel: '演示用户',
  rootClass: '',
  pageHostClass: '',
});

const emit = defineEmits<{
  brandClick: [];
  switchArea: [area: FoundationShellArea];
}>();
</script>

<template>
  <div
    class="fd-app"
    :class="rootClass"
    :data-annotation-root="annotationRoot"
    :data-annotation-page="annotationPage"
    :data-area="area"
    :data-sidebar-collapsed="sidebarCollapsed"
  >
    <FoundationGlobalHeader
      :area="area"
      :annotation-prefix="annotationPrefix"
      :account-label="accountLabel"
      @brand-click="emit('brandClick')"
      @switch-area="emit('switchArea', $event)"
    />
    <div class="fd-workbench">
      <aside class="fd-global-sidebar" :data-annotation-id="`${annotationPrefix}-global-sidebar`">
        <slot name="navigation" />
      </aside>
      <section class="fd-main-shell">
        <slot name="tabs" />
        <main class="fd-page-host" :class="pageHostClass" :data-annotation-id="`${annotationPrefix}-page-host`" tabindex="-1">
          <slot />
        </main>
      </section>
    </div>
  </div>
</template>
