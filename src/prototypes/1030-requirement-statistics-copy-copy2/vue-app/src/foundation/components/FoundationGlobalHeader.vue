<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import {
  BellOutlined,
  CaretDownFilled,
  ControlOutlined,
  DownloadOutlined,
  GlobalOutlined,
  LogoutOutlined,
  QuestionCircleOutlined,
  SearchOutlined,
  SettingOutlined,
  UserOutlined,
} from '@ant-design/icons-vue';
import { ToolTip as Tooltip } from '@crami/ui';
import dplazaLogo from '../assets/dplaza-logo-90x20.png';
import { showSuccessNotice } from '../notifications';
import type { FoundationShellArea } from './shellTypes';

const props = withDefaults(defineProps<{
  area: FoundationShellArea;
  annotationPrefix?: string;
  accountLabel?: string;
}>(), {
  annotationPrefix: 'foundation',
  accountLabel: '演示用户',
});

const emit = defineEmits<{
  brandClick: [];
  switchArea: [area: FoundationShellArea];
}>();

const accountOpen = ref(false);
const tenantOpen = ref(false);
const languageOpen = ref(false);
const selectedTenant = ref('平台部');
const selectedLanguage = ref('中文');
const accountTrigger = ref<HTMLButtonElement>();
const tenants = ['平台部', '租户一', '0527-01', '0527', '测试用例0720'];
const languages = ['中文', '英文', '繁體中文', 'Vietnamese'];

function annotationId(name: string) {
  return `${props.annotationPrefix}-${name}`;
}
function passiveAction(_label: string) {
  showSuccessNotice('操作成功');
}
function selectTenant(tenant: string) {
  selectedTenant.value = tenant;
  tenantOpen.value = false;
  showSuccessNotice('操作成功');
}
function selectLanguage(language: string) {
  selectedLanguage.value = language;
  languageOpen.value = false;
  showSuccessNotice('操作成功');
}
function requestArea(area: FoundationShellArea) {
  accountOpen.value = false;
  emit('switchArea', area);
  showSuccessNotice(area === 'admin' ? '已进入管理后台演示壳' : '已返回业务前台');
}
function closeTransientMenus(restoreAccountFocus = false) {
  const wasAccountOpen = accountOpen.value;
  accountOpen.value = false;
  tenantOpen.value = false;
  languageOpen.value = false;
  if (restoreAccountFocus && wasAccountOpen) nextTick(() => accountTrigger.value?.focus());
}
function handleDocumentKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') closeTransientMenus(true);
}
function handleDocumentPointer(event: PointerEvent) {
  const target = event.target as HTMLElement;
  if (!target.closest('.fd-account')) accountOpen.value = false;
  if (!target.closest('.fd-tenant-picker')) tenantOpen.value = false;
  if (!target.closest('.fd-language-picker')) languageOpen.value = false;
}
function onAccountFocusOut() {
  nextTick(() => {
    if (!document.activeElement?.closest('.fd-account')) accountOpen.value = false;
  });
}

onMounted(() => {
  document.addEventListener('keydown', handleDocumentKeydown);
  document.addEventListener('pointerdown', handleDocumentPointer);
});
onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleDocumentKeydown);
  document.removeEventListener('pointerdown', handleDocumentPointer);
});
</script>

<template>
  <header class="fd-global-header" :data-annotation-id="annotationId('global-header')">
    <button class="fd-brand" type="button" aria-label="返回首页" @click="emit('brandClick')">
      <img class="fd-brand-logo" :data-annotation-id="annotationId('brand-logo')" :src="dplazaLogo" alt="DPlaza">
    </button>
    <div class="fd-tenant-picker">
      <button
        class="fd-tenant"
        :data-annotation-id="annotationId('tenant')"
        type="button"
        aria-haspopup="listbox"
        :aria-expanded="tenantOpen"
        @click="tenantOpen = !tenantOpen; languageOpen = false; accountOpen = false"
      >
        <span>{{ selectedTenant }}</span>
        <span class="fd-tenant-chevron" aria-hidden="true"><CaretDownFilled /></span>
      </button>
      <div v-if="tenantOpen" class="fd-floating-menu fd-tenant-menu" role="listbox" aria-label="租户选择">
        <button
          v-for="tenant in tenants"
          :key="tenant"
          type="button"
          role="option"
          :aria-selected="selectedTenant === tenant"
          :class="{ active: selectedTenant === tenant }"
          @click="selectTenant(tenant)"
        >
          <span>{{ tenant }}</span>
          <span v-if="tenant === '平台部'" class="fd-menu-default">默认</span>
        </button>
      </div>
    </div>
    <div class="fd-global-tools">
      <Tooltip title="全局搜索" placement="bottom">
        <button class="fd-icon-tool" :data-annotation-id="annotationId('global-search')" type="button" aria-label="全局搜索" @click="passiveAction('全局搜索')"><SearchOutlined /></button>
      </Tooltip>
      <Tooltip title="通知" placement="bottom">
        <button class="fd-icon-tool fd-badge" type="button" aria-label="通知" @click="passiveAction('通知')"><BellOutlined /><span>99+</span></button>
      </Tooltip>
      <Tooltip title="帮助" placement="bottom">
        <button class="fd-icon-tool" type="button" aria-label="帮助" @click="passiveAction('帮助')"><QuestionCircleOutlined /></button>
      </Tooltip>
      <div class="fd-language-picker">
        <Tooltip title="语言切换" placement="bottom">
          <button
            class="fd-icon-tool"
            type="button"
            :data-annotation-id="annotationId('language-switch')"
            aria-label="语言切换"
            aria-haspopup="listbox"
            :aria-expanded="languageOpen"
            @click="languageOpen = !languageOpen; tenantOpen = false; accountOpen = false"
          ><GlobalOutlined /></button>
        </Tooltip>
        <div v-if="languageOpen" class="fd-floating-menu fd-language-menu" role="listbox" aria-label="语言选择">
          <button
            v-for="language in languages"
            :key="language"
            type="button"
            role="option"
            :aria-selected="selectedLanguage === language"
            :class="{ active: selectedLanguage === language }"
            @click="selectLanguage(language)"
          >{{ language }}</button>
        </div>
      </div>
      <div class="fd-account" @mouseenter="accountOpen = true" @mouseleave="accountOpen = false" @focusout="onAccountFocusOut">
        <button ref="accountTrigger" type="button" class="fd-account-trigger" aria-haspopup="menu" :aria-expanded="accountOpen" @click="accountOpen = true; tenantOpen = false; languageOpen = false">
          <span class="fd-avatar" aria-hidden="true"><UserOutlined /></span><strong>{{ accountLabel }}</strong>
        </button>
        <div v-if="accountOpen" class="fd-floating-menu fd-account-menu" role="menu">
          <button type="button" role="menuitem" @click="passiveAction('个人设置')"><span class="fd-floating-menu-icon" aria-hidden="true"><SettingOutlined /></span><span>个人设置</span></button>
          <button type="button" role="menuitem" @click="passiveAction('我的下载')"><span class="fd-floating-menu-icon" aria-hidden="true"><DownloadOutlined /></span><span>我的下载</span></button>
          <button v-if="area === 'business'" type="button" role="menuitem" @click="requestArea('admin')"><span class="fd-floating-menu-icon" aria-hidden="true"><ControlOutlined /></span><span>管理后台</span></button>
          <button v-else type="button" role="menuitem" @click="requestArea('business')"><span class="fd-floating-menu-icon" aria-hidden="true"><ControlOutlined /></span><span>返回业务前台</span></button>
          <button type="button" class="fd-menu-divider-before" role="menuitem" @click="passiveAction('退出登录')"><span class="fd-floating-menu-icon" aria-hidden="true"><LogoutOutlined /></span><span>退出登录</span></button>
        </div>
      </div>
    </div>
  </header>
</template>
