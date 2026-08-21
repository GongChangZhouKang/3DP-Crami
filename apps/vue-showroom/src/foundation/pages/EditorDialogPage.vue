<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { CloseOutlined, FolderFilled, SearchOutlined } from '@ant-design/icons-vue';
import { showErrorNotice, showSuccessNotice } from '../notifications';

defineProps<{ tabId: string; area: 'business' | 'admin' }>();
const emit = defineEmits<{ closeEditor: [] }>();

const categories = ['通用零组件', '工艺过程件', '图文档', '分组A', '工装', '毛坯件', '标准件', '链式流水区', '树状流水区', '其他分类'];
const selectedCategory = ref('工艺过程件');
const categoryQuery = ref('');
const maximized = ref(false);
const firstInvalid = ref<HTMLInputElement>();
const form = reactive({ type: '工艺过程件', number: '', name: '', location: '产品工作区 > 设计验证区', viewType: 'Design', source: '', unit: '', finished: '', firstProduct: '', general: '', material: '', materialType: '', drawingNo: '', weight: '' });
const errors = reactive({ number: '', name: '' });

function close() { emit('closeEditor'); }
function submit() {
  errors.number = form.number.trim() ? '' : '请输入编号';
  errors.name = form.name.trim() ? '' : '请输入名称';
  if (errors.number || errors.name) {
    showErrorNotice('请完成必填项');
    nextTick(() => firstInvalid.value?.focus());
    return;
  }
  showSuccessNotice('表单校验通过；当前为本地评审演示，未写入任何系统');
}
function handleKeydown(event: KeyboardEvent) { if (event.key === 'Escape') close(); }
onMounted(() => document.addEventListener('keydown', handleKeydown));
onBeforeUnmount(() => document.removeEventListener('keydown', handleKeydown));
</script>

<template>
  <article class="fd-page fd-dialog-stage" data-annotation-page="editor-dialog" data-annotation-id="foundation-editor-stage">
    <div class="fd-dialog-backdrop" data-annotation-layer="dialog-backdrop"></div>
    <section class="fd-editor-dialog" data-annotation-id="foundation-editor-dialog" :class="{ 'is-maximized': maximized }" role="dialog" aria-modal="true" aria-labelledby="fd-editor-title">
      <header class="fd-editor-titlebar" data-annotation-id="foundation-editor-titlebar"><h1 id="fd-editor-title">新建零组件</h1><div><button type="button" :aria-label="maximized ? '还原弹窗' : '最大化弹窗'" @click="maximized = !maximized">{{ maximized ? '↙' : '↗' }}</button><button type="button" aria-label="关闭弹窗" @click="close"><CloseOutlined /></button></div></header>
      <aside class="fd-editor-tree">
        <label class="fd-search-control fd-editor-search"><input v-model="categoryQuery" type="search" placeholder="请输入查询"><SearchOutlined /></label>
        <div class="fd-category-root">⌄　分类库</div>
        <button v-for="category in categories.filter((item) => item.includes(categoryQuery))" :key="category" type="button" :class="{ active: selectedCategory === category }" @click="selectedCategory = category"><span>›</span><FolderFilled /><span>{{ category }}</span></button>
      </aside>
      <form class="fd-editor-form" @submit.prevent="submit">
        <fieldset>
          <legend>基本属性</legend>
          <div class="fd-editor-form-grid">
            <label><span><b>*</b> 类型</span><select v-model="form.type"><option>工艺过程件</option><option>零组件</option><option>标准件</option></select></label>
            <label><span><b>*</b> 编号</span><div class="fd-number-control"><input ref="firstInvalid" v-model="form.number" :class="{ error: errors.number }" type="text" placeholder="请选择/请输入" @input="errors.number = ''"><button type="button" aria-label="选择编号规则">•••</button></div><small v-if="errors.number" class="fd-error-text">{{ errors.number }}</small></label>
            <label><span><b>*</b> 名称</span><div class="fd-counted-input"><input v-model="form.name" :class="{ error: errors.name }" type="text" maxlength="200" placeholder="请输入" @input="errors.name = ''"><small>{{ form.name.length }}/200</small></div><small v-if="errors.name" class="fd-error-text">{{ errors.name }}</small></label>
            <label><span>视图类型</span><select v-model="form.viewType"><option>Design</option><option>Manufacturing</option></select></label>
            <label><span><b>*</b> 位置</span><select v-model="form.location"><option>产品工作区 &gt; 设计验证区</option><option>产品工作区 &gt; 制造协同区</option></select></label>
            <label><span>来源</span><select v-model="form.source"><option value="">请选择</option><option>自制</option><option>外购</option></select></label>
            <label><span>基本单位</span><select v-model="form.unit"><option value="">请选择</option><option>件</option><option>套</option></select></label>
            <label><span>是否成品</span><select v-model="form.finished"><option value="">请选择</option><option>是</option><option>否</option></select></label>
            <label><span>首用产品代号</span><div class="fd-counted-input"><input v-model="form.firstProduct" type="text" maxlength="100" placeholder="请输入"><small>{{ form.firstProduct.length }}/100</small></div></label>
            <label><span>通用化</span><select v-model="form.general"><option value="">请选择</option><option>通用</option><option>专用</option></select></label>
            <label><span>单文本1</span><div class="fd-counted-input"><input type="text" maxlength="100" placeholder=""><small>0/100</small></div></label>
          </div>
        </fieldset>
        <fieldset>
          <legend>扩展属性</legend>
          <div class="fd-editor-form-grid">
            <label><span>材质</span><div class="fd-counted-input"><input v-model="form.material" type="text" maxlength="100" placeholder="请输入"><small>{{ form.material.length }}/100</small></div></label>
            <label><span>材料类型</span><div class="fd-counted-input"><input v-model="form.materialType" type="text" maxlength="100" placeholder="请输入"><small>{{ form.materialType.length }}/100</small></div></label>
            <label><span>图号</span><input v-model="form.drawingNo" type="text" placeholder="请输入"></label>
            <label><span>重量</span><input v-model="form.weight" type="text" placeholder="请输入"></label>
            <label><span>表面处理</span><input type="text" placeholder="请输入"></label>
            <label><span>备注</span><textarea rows="3" placeholder="请输入"></textarea></label>
          </div>
        </fieldset>
      </form>
      <footer class="fd-editor-footer"><button type="button" class="fd-secondary-button" @click="close">取 消</button><button type="button" class="fd-primary-button" @click="submit">确 定</button></footer>
    </section>
  </article>
</template>
