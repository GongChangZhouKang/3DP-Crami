<script setup lang="ts">
import { computed } from 'vue';
import type { FoundationObjectRef, FoundationPageId } from './types';
import ListPage from './pages/ListPage.vue';
import TreeTablePage from './pages/TreeTablePage.vue';
import ConfigurableLayoutPage from './pages/ConfigurableLayoutPage.vue';
import ObjectViewerPage from './pages/ObjectViewerPage.vue';
import EditorDialogPage from './pages/EditorDialogPage.vue';
import DesignSystemPage from './pages/DesignSystemPage.vue';
import HomeGuidePage from './pages/HomeGuidePage.vue';

const props = defineProps<{ page: FoundationPageId; tabId: string; area: 'business' | 'admin' }>();
const emit = defineEmits<{
  openPage: [page: FoundationPageId];
  openObject: [object: FoundationObjectRef];
  closeEditor: [];
}>();

const components = {
  home: HomeGuidePage,
  list: ListPage,
  'tree-table': TreeTablePage,
  'configurable-layout': ConfigurableLayoutPage,
  'object-viewer': ObjectViewerPage,
  'editor-dialog': EditorDialogPage,
};
const activeComponent = computed(() => components[props.page as keyof typeof components]);
const isDesignSystemPage = computed(() => !activeComponent.value);
</script>

<template>
  <DesignSystemPage
    v-if="isDesignSystemPage"
    :page="page"
    @open-page="emit('openPage', $event)"
  />
  <component
    v-else
    :is="activeComponent"
    :tab-id="tabId"
    :area="area"
    @open-page="emit('openPage', $event)"
    @open-object="emit('openObject', $event)"
    @close-editor="emit('closeEditor')"
  />
</template>
