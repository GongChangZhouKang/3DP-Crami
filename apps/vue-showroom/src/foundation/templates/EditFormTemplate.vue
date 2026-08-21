<script setup lang="ts">
import { reactive, ref } from 'vue';
import { DpButton, DpDialog, DpDrawer, DpInput, DpSelect, DpTextarea, dpMessage } from '../../components/DpUi';

defineProps<{ title: string }>();
const dialogOpen = ref(false);
const drawerOpen = ref(false);
const form = reactive({ type:'工艺过程件', code:'', name:'', position:'产品工作区 / 设计验证区', unit:'件', material:'', description:'' });
function submit() {
  if (!form.code.trim() || !form.name.trim()) { dpMessage.warning('请填写必填字段：编号和名称'); return; }
  dpMessage.success('已保存为本地合成记录');
}
</script>

<template>
  <section class="fd-template fd-form-template" aria-label="新建与编辑表单">
    <header class="fd-template-header"><div><h1>{{ title }}</h1><p>分组表单支持整页、弹窗和抽屉三种承载方式。</p></div><div class="fd-actions"><DpButton @click="dialogOpen = true">弹窗示例</DpButton><DpButton @click="drawerOpen = true">抽屉示例</DpButton></div></header>
    <div class="fd-form-layout">
      <aside class="fd-form-tree"><DpInput placeholder="请输入查询" /><strong>分类库</strong><button v-for="node in ['通用零组件','工艺过程件','图文档','工装','毛坯件','标准件']" :key="node">▸　{{ node }}</button></aside>
      <form class="fd-form-content" @submit.prevent="submit">
        <fieldset><legend>基本属性</legend><div class="fd-form-grid">
          <label><span>类型 <b>*</b></span><DpSelect v-model="form.type" :options="['工艺过程件','零组件','普通文档'].map(value=>({label:value,value}))" /></label>
          <label><span>编号 <b>*</b></span><DpInput v-model="form.code" placeholder="请选择/请输入" /></label>
          <label><span>名称 <b>*</b></span><DpInput v-model="form.name" placeholder="请输入名称" :maxlength="200" /></label>
          <label><span>位置 <b>*</b></span><DpInput v-model="form.position" /></label>
          <label><span>基本单位</span><DpSelect v-model="form.unit" :options="['件','套','千克'].map(value=>({label:value,value}))" /></label>
          <label><span>是否成品</span><DpSelect :options="[{label:'否',value:'否'},{label:'是',value:'是'}]" placeholder="请选择" /></label>
        </div></fieldset>
        <fieldset><legend>扩展属性</legend><div class="fd-form-grid"><label><span>材质</span><DpInput v-model="form.material" placeholder="请输入" /></label><label><span>材料类型</span><DpInput placeholder="请输入" /></label><label class="wide"><span>描述</span><DpTextarea v-model="form.description" :rows="3" /></label></div></fieldset>
        <footer class="fd-form-footer"><DpButton>取消</DpButton><DpButton type="primary" html-type="submit">确定</DpButton></footer>
      </form>
    </div>
    <DpDialog v-model:open="dialogOpen" title="新建配置项" ok-text="保存" @ok="dialogOpen = false"><p>弹窗用于字段较少、不会丢失页面上下文的编辑任务。</p><DpInput placeholder="配置项名称" /></DpDialog>
    <DpDrawer v-model:open="drawerOpen" title="编辑扩展属性" width="480"><div class="fd-drawer-form"><label>属性名称<DpInput value="示例扩展属性" /></label><label>属性值<DpInput placeholder="请输入" /></label><DpButton type="primary" @click="drawerOpen = false">保存</DpButton></div></DpDrawer>
  </section>
</template>
