# Crami 迁移记录：1030-requirement-statistics-copy-copy2

> 结论口径（双 Gate）  
> - **技术 Gate**：Crami 兼容原型验证通过  
> - **研发 Gate**：开发侧未确认前，**不能**写“研发可直接承接验证通过”

## 1. 迁移单元与工程边界

- 迁移单元是完整原型 `src/prototypes/1030-requirement-statistics-copy-copy2`，包含 `#page=home` 与 `#page=statistics`。
- 两页进入同一个隔离工程 `vue-app/`（Vue 3.2.37 + `@crami/ui`），由一份 embed 发布。该目录随原型进入 Make 含源码导出的 `source/vue-app/`。
- **禁止**双运行时：不再让任一 Page 继续依赖 `apps/vue-showroom`。
- React `index.tsx` 仍只做 AnnotationViewer + `mountRequirementsPortal`。

## 2. 页面角色

| Page | 角色 | 深度 |
|------|------|------|
| `statistics` | 本轮重点 Crami 验证页 | 查询区 / Form / Modal / Drawer 真实替换 |
| `home` | 完整性兼容迁移页 | 保证切页、发布、现有交互不回退；不扩展 Pattern / BUI |

## 3. 依赖与 registry

### `.npmrc`（第一轮原始配置，未改 scoped）

```ini
registry=http://10.0.59.229:5055/
sass-binary-site=https://npmmirror.com/mirrors/node-sass/
canvas-binary-host=https://npmmirror.com/mirrors/node-canvas
optional=false
```

第一轮安装成功，**未调整**为 scoped registry。

### 新增依赖

- `@crami/ui@2.0.542-beta.27`
- `@crami/ui-types@2.0.186-beta.5`
- `vue@3.2.37`
- `@ant-design/icons-vue@6.1.0`
- `echarts@5.5.1`
- 构建需要：`less`（Crami 组件 `style/index` 会拉 `.less`）

本轮**未引入**：`@crami/bui`、`@crami/bui-platform`、`@crami/lowcode-runtime-core`

### Vue / ant-design-vue 依赖树检查

命令：

```bash
pnpm why vue
pnpm list vue -r
pnpm why ant-design-vue
```

结果摘要：

- 应用与 `@crami/ui` 解析到**同一** `vue@3.2.37` 路径（无 `@crami/ui/node_modules/vue` 嵌套副本）。
- `ant-design-vue@3.2.20` 由 `@crami/ui` 带入；页面不再直接 `app.use(Antd)`。
- peer 告警：`vue3-json-viewer` 希望 `vue@^3.5.16`，当前为 3.2.37；本页未使用该能力，仅记录。

## 4. 可直接使用的 Crami 能力

### statistics（验证页）

- `Button` / `HButton`
- `Input` / `HInput`
- `Select`（本轮用 `:options`；`h-select-option` 子节点会把当前项显示成 value，如 `all`）
- `DatePicker` 插件注册的 `HRangePicker`（注意：单独 `app.use(RangePicker)` 无效，必须 `app.use(DatePicker)`）
- `HModal`（`v-model:visible`，另有 `isFull`）
- `Drawer` / `HDrawer`（`v-model:visible`）
- `Alert` / `HAlert`
- `message`
- `ConfigProvider` / `HConfigProvider`

### home（完整性页）

- `Button`、`InputSearch`、`Select`、`Switch`、`Tag`、`Alert`、`message`
- `PortalCard` 工具提示：`ToolTip` / `HTooltip`

## 5. 尚未覆盖 / 无直接替代

- **未覆盖**：Crami `Table` / `Pagination`。本样板未补造列表，后续应另选真实列表页补验。
- **原型有、Crami 无直接 Pattern**：
  - 统计查询条（展开高级筛选）
  - 图表卡工具栏（刷新 / 筛选 / 最大化）
  - KPI 指标条
  - 钻取说明 Drawer
  - 工作台卡片网格
- **继续本地实现**：ECharts 图表、`PortalCard`、`DpEmptyState`、Foundation 壳层

## 6. Crami 使用约束（先记录，不抽象）

1. Modal / Drawer 使用 `visible`，不是 Ant Design Vue 4 的 `open`。
2. 模板全局名为 `H*`（如 `h-button`、`h-modal`）；导出名不完全一致（`Button` vs `HModal`）。
3. `RangePicker` 需通过 `DatePicker.install` 注册。
4. 全量 `app.use(CramiUI)` 会把大量无关模块打进 embed（实测约 10MB JS）；本轮改为按需 `app.use` 实际组件，仍是真实 Crami API。
5. 仍引入全量 `@crami/ui/dist/CramiUI.css`（约 1.1MB），样式体积大。
6. 组件 `style` 侧效应会拉 `.less`，Vite 需安装 `less` 并 `javascriptEnabled: true`。
7. Vite `dedupe: ['vue']` + 锁定 `vue@3.2.37`，避免双 Vue 实例。
9. `h-select-option` 插槽在当前版本下不能稳定展示 label，查询/筛选 Select 改用 `:options`。
10. `lowcode-runtime-core` 不是普通页面必需依赖。

## 7. 候选原型 Pattern（只列名，本轮不实施）

1. 标准查询条（基础条件 + 展开高级条件 + 查询/重置）
2. 图表卡筛选 Modal（卡片局部条件，不影响全局查询）
3. 钻取说明 Drawer（目标页 + 携带条件 + 跳转提示）
4. 工作台卡片网格（显隐设置 + 搜索 + 空态）
5. 门户壳层（全局头 + 侧栏 + 工作台页签）

## 8. 构建与发布

```bash
cd src/prototypes/1030-requirement-statistics-copy-copy2/vue-app
pnpm install
pnpm build:embed
pnpm sync:prototype
# 同步 dist/embed/requirements-portal.{js,css} -> ../assets/
```

预览：

- Make：`http://localhost:53817/?projectId=3dplaza&p=1030-requirement-statistics-copy-copy2`
- 运行时：`http://localhost:51720/prototypes/1030-requirement-statistics-copy-copy2/`
- 统计页：同 URL + `#page=statistics`

含源码导出依赖 `@axhub/make` 排除 `node_modules` / `dist` / `.vite` / `coverage`。本仓库最小补丁见 `patches/axhub-make-exportHtmlArchive-source-excludes.patch`（可 `git apply`）与配套测试补丁 `patches/axhub-make-exportHtmlArchive-source-excludes.test.patch`；说明见 `patches/README-axhub-make-source-excludes.md`。HTML 导出与云发布共用 `collectSourceStaticFiles`。不要用导出前手工删依赖目录代替该补丁。

## 9. 技术 Gate 验收摘录

- home / statistics 同工程运行：通过
- Crami 真实接入（非视觉仿造）：通过
- build / embed / 资产同步：通过
- 查询区 Select / Input / RangePicker：通过
- 卡片筛选 Modal：通过
- KPI 钻取 Drawer：通过
- 双页切页与 KPI 数值基线（236 / 148 / 88）：通过

`check-app-ready.mjs` 仍可能因 Windows `spawn EINVAL` 在 server 阶段报错（历史已知）；运行时 URL 与页面实测可用。

## 10. 研发评审问题（请开发确认）

1. 隔离工程 `vue-app/`（随原型含源码导出）作为交棒源码根是否可接受？
2. 产品正式栈若已是 Vue 3.5，如何与本样板锁定的 Vue 3.2.37 对齐？
3. 全量 `CramiUI.css` 体积是否可接受，还是要改为按组件 CSS？
4. `HModal` 的 `isFull` / 自定义全屏按钮，哪种是研发标准写法？
5. 交棒以 Vue 源码为准，还是也需要维护 Make 编译 embed？开发是否愿意直接在该源码上继续开发？

开发确认第 5 点之前，正式结论只写：**Crami 兼容原型验证通过**。
