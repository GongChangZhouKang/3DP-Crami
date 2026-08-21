<script setup lang="ts">
import {
  ArrowRightOutlined,
  BookFilled,
  CheckCircleFilled,
  CodeFilled,
  ContainerFilled,
  DatabaseFilled,
} from '@ant-design/icons-vue';
import type { FoundationPageId } from '../types';

defineProps<{ tabId: string; area: 'business' | 'admin' }>();
const emit = defineEmits<{ openPage: [page: FoundationPageId] }>();

const workflow = [
  ['1', '先读 DESIGN', '确认色彩、字体、尺寸、密度、状态和交互边界；它是设计规则的唯一裁决源。'],
  ['2', '再选页面样板', '从基座选择最接近的列表、树表、通用布局、对象查看器或编辑弹窗。'],
  ['3', '按语义复用组件', '通过组件规范和跨层映射确认 Make 语义、DESIGN 规则与 Vue 生产候选。'],
  ['4', '实现并对照验收', '检查页面布局、关键状态和响应式；不清楚的部分再查来源说明、截图或测试环境。'],
] as const;
</script>

<template>
  <article class="fd-page fd-home-guide" data-annotation-page="home" data-annotation-id="foundation-home-guide">
    <header class="fd-guide-hero">
      <div>
        <span class="fd-guide-eyebrow"><CheckCircleFilled /> 一致性入口</span>
        <h1>3DPlaza 原型生成与修改说明</h1>
        <p>所有新建或修改工作围绕两个核心资产进行：DESIGN 负责裁决规则，原型基座负责展示规则怎样落到可运行页面。两者配合使用，不再维护独立设计系统展厅。</p>
      </div>
      <div class="fd-guide-hero-actions">
        <button type="button" class="fd-primary-button" @click="emit('openPage', 'list')">查看页面示例 <ArrowRightOutlined /></button>
        <button type="button" class="fd-secondary-button" @click="emit('openPage', 'design-sources')">查看来源边界</button>
      </div>
    </header>

    <section class="fd-guide-section" aria-labelledby="core-assets-title">
      <div class="fd-guide-section-heading">
        <div><span>01</span><h2 id="core-assets-title">两个核心资产</h2></div>
        <p>先确定由谁裁决，再确定到哪里找运行参考。</p>
      </div>
      <div class="fd-core-asset-grid">
        <article class="fd-core-asset-card is-design">
          <div class="fd-core-asset-icon"><BookFilled /></div>
          <div class="fd-core-asset-copy">
            <span class="fd-core-asset-role">规则事实源</span>
            <h3>设计规范 DESIGN.md</h3>
            <code>src/themes/3dplaza-plm/DESIGN.md</code>
            <p>定义视觉与行为的一致性，包括色彩、字体、布局尺寸、密度、组件状态、反馈、响应式和验收边界。</p>
            <ul>
              <li>生成原型前必须先读，修改既有原型时也要先核对。</li>
              <li>基座示例、截图或组件默认值发生冲突时，以 DESIGN 为准。</li>
              <li>只写稳定规则，不承载完整页面演示和业务信息架构。</li>
            </ul>
            <button type="button" class="fd-guide-link" @click="emit('openPage', 'design-color')">从设计基础开始 <ArrowRightOutlined /></button>
          </div>
        </article>

        <article class="fd-core-asset-card is-foundation">
          <div class="fd-core-asset-icon"><ContainerFilled /></div>
          <div class="fd-core-asset-copy">
            <span class="fd-core-asset-role">运行参考入口</span>
            <h3>3DPlaza 可复用原型基座</h3>
            <code>src/prototypes/3dplaza-prototype-foundation</code>
            <p>把 DESIGN 转成可直接观察和复用的应用壳、页面布局、组件状态、组合模式与截图说明。</p>
            <ul>
              <li>优先从五个页面示例中选择接近业务目标的骨架。</li>
              <li>通过组件规范查看正常、加载、空、错误和浮层等状态。</li>
              <li>参考结构和交互方式，但真实原型仍按业务菜单组织。</li>
            </ul>
            <button type="button" class="fd-guide-link" @click="emit('openPage', 'components-composite')">查看复合组件 <ArrowRightOutlined /></button>
          </div>
        </article>
      </div>
    </section>

    <section class="fd-guide-section" aria-labelledby="workflow-title">
      <div class="fd-guide-section-heading">
        <div><span>02</span><h2 id="workflow-title">统一使用顺序</h2></div>
        <p>这条链路同时适用于新原型和既有原型修改。</p>
      </div>
      <ol class="fd-guide-workflow">
        <li v-for="item in workflow" :key="item[0]">
          <span>{{ item[0] }}</span>
          <div><strong>{{ item[1] }}</strong><p>{{ item[2] }}</p></div>
        </li>
      </ol>
    </section>

    <section class="fd-guide-section" aria-labelledby="entries-title">
      <div class="fd-guide-section-heading">
        <div><span>03</span><h2 id="entries-title">按任务进入</h2></div>
        <p>不需要从头浏览全部规范，按当前问题选择入口。</p>
      </div>
      <div class="fd-guide-entry-grid">
        <button type="button" @click="emit('openPage', 'configurable-layout')"><ContainerFilled /><span><strong>搭建页面</strong><small>进入通用布局组合配置页面结构</small></span><ArrowRightOutlined /></button>
        <button type="button" @click="emit('openPage', 'components-form')"><CodeFilled /><span><strong>确认组件状态</strong><small>查看表单、数据与反馈组件</small></span><ArrowRightOutlined /></button>
        <button type="button" @click="emit('openPage', 'component-mapping')"><DatabaseFilled /><span><strong>对照生产组件</strong><small>查看 Make → DESIGN → Vue 映射</small></span><ArrowRightOutlined /></button>
        <button type="button" @click="emit('openPage', 'design-sources')"><BookFilled /><span><strong>处理不清楚之处</strong><small>检查证据优先级、截图和查看边界</small></span><ArrowRightOutlined /></button>
      </div>
    </section>

    <aside class="fd-guide-boundary">
      <strong>使用边界</strong>
      <span>DESIGN 不负责展示完整页面；基座不替代 DESIGN 作规则裁决；组件映射中的 Vue 项只是生产候选，不代表需要把 Make 项目整体 Vue 化。</span>
    </aside>
  </article>
</template>
