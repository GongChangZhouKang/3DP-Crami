# 3DPlaza 真实系统截图分析

版本：0.1.0  
分析日期：2026-08-05  
范围：3DPlaza 第一阶段设计系统与 UI 展厅建设  
证据边界：本文件只使用本次补充的真实系统截图、用户提供的两份 Markdown 草稿和仓库中的独立 Core UI 主题；不读取或复用既有展厅原型实现。

## 1. 截图证据索引

截图已经复制到 `.local/theme-capture-3dplaza-design-system/screenshots/`，原始临时文件位置由用户消息登记。

| ID | 稳定证据文件 | 主要用途 | 证据属性 |
| --- | --- | --- | --- |
| `shot-001` | `product-workspace.png` | 产品工作区：应用壳层、工作区树、对象列表、分页 | 已观察事实 |
| `shot-002` | `object-viewer-detail.png` | 对象查看器：对象头、业务页签、属性矩阵、模型预览 | 已观察事实 |
| `shot-003` | `bom-split-master-detail.png` | BOM 结构 + 右侧详情面板的主从布局 | 已观察事实 |
| `shot-004` | `bom-tree-table.png` | BOM 树表、密集列、编辑模式入口、横向滚动 | 已观察事实 |
| `shot-005` | `app-sidebar.png` | 应用侧边栏完整导航、应用分组和收起入口 | 已观察事实 |
| `shot-006` | `project-plan-tree-table.png` | 计划树表、进度条、负责人和偏差列 | 已观察事实 |

## 2. 仓库现状审计

### 2.1 技术与运行入口

- 工程为 Vite + React + TypeScript，主题入口位于 `src/themes/<theme-key>/`。
- 独立主题 `src/themes/3dplaza-design-system/` 已具备 `DESIGN.md`、`theme.json`、`assets/tokens.json`、`style.css`、`tw.css` 和 `index.tsx`。
- 当前没有独立的 `src/design-system` 组件目录，也没有可供本阶段直接复用的通用 React 组件 Registry。
- 项目存在 `apps/vue-showroom` 和既有 PLM 主题资产，但本轮不把它们当作截图事实源，也不复制其展厅页面实现。

### 2.2 已有设计基础

- 本地 Sketch 结构化导出已提供颜色、文字样式、全局栅格和组件命名证据。
- Core UI 主题已沉淀主蓝、中性文本、边框、基础圆角和 4px 间距标尺。
- 截图补充了此前缺少的真实页面骨架证据：平台壳层、工作台页签、树表/属性矩阵、右侧详情面板和业务工具栏。

### 2.3 当前缺口

- 通用组件尚未形成独立源码包和统一 Registry。
- 展厅路由目前只有主题预览入口，没有用户要求的 `/design-system/*` 页面树。
- 组件状态、无障碍属性、键盘交互、列配置和虚拟滚动尚未完成实现验收。
- Figma 的 Variables、Component Set、Variants 和 Auto Layout 仍需结构化访问后补录。

## 3. 跨截图稳定事实

### 3.1 App Shell

- 全局顶部为贯穿全宽的品牌蓝 Header，左侧放 Logo 与租户，右侧放搜索、通知、帮助、语言/区域和用户信息。
- Header 下方有工作台页签条，页签可关闭，当前页签以白色或高对比表面突出。
- 左侧 AppSidebar 在业务页面间保持稳定宽度，顶部有导航搜索，底部有收起控制。
- 业务内容区独立滚动，导航和全局 Header 不随内容表格横向滚动。
- 侧边栏同时承载应用域分组和二级菜单，产品数据管理、项目管理和工艺管理是明显的域分组。

### 3.2 高密度桌面信息结构

- 页面以表格、树、工具栏和属性矩阵为主，空白区域服务于表格横向滚动和内容伸展，不构成营销式留白。
- 控件高度、表头高度和行高保持稳定；表格列多时保留横向滚动条。
- 蓝色用于主操作、选中、链接和当前导航；状态文字、行背景和图标承担额外语义。
- 大部分容器使用浅色背景和 1px 边框，不依赖重阴影或大圆角区分层级。

### 3.3 对象中心

- 对象头部始终展示对象名称、编号/版本、对象类型和检入状态。
- 业务页签位于对象头下方，详情、结构、文档、相关对象、历史、流程、权限和日志等能力按对象域展开。
- 右上角主动作通常是编辑、刷新或进入编辑模式，低频动作进入“更多”。

## 4. Pattern 分析

## 4.1 App Shell Pattern

证据：`shot-001`、`shot-002`、`shot-005`、`shot-006`

```text
GlobalHeader
├─ Brand / Tenant
└─ GlobalActions

WorkbenchTabs

AppSidebar
├─ NavigationSearch
├─ AppGroups
└─ CollapseControl

MainContent
```

稳定边界：

- GlobalHeader 不因业务模块变化而重绘；
- AppSidebar 的展开、选中和应用分组与业务页面解耦；
- WorkbenchTabs 与对象内部业务 Tabs 分离；
- MainContent 允许工作区树、表格和面板独立滚动。

实现候选：`GlobalHeader`、`AppSidebar`、`WorkbenchTabs`、`PageHeader`。

待确认：Header 精确高度、Sidebar 折叠宽度、页签溢出策略、租户切换权限。

## 4.2 Workspace Pattern

证据：`shot-001`

```text
PageHeader / Breadcrumb
├─ WorkspaceTree
└─ WorkspaceListArea
   ├─ SearchInput + Filter + Create + More
   ├─ ObjectTable
   └─ Pagination
```

截图确认的交互优先级：

1. 在左树定位当前产品工作区或文件夹；
2. 在右侧搜索对象名称/编号；
3. 使用新建作为主动作；
4. 通过更多、列操作或刷新处理低频动作；
5. 在表格底部翻页。

不应固化的内容：截图中的临时文件夹名、对象名和具体列排序不属于全局规范。

## 4.3 Object Viewer Pattern

证据：`shot-002`、`shot-003`

```text
ObjectHeader
├─ ObjectIdentity + LifecycleBadge + CheckoutState
└─ PrimaryActions

ObjectBusinessTabs

SectionTabs
├─ 基本属性
├─ 扩展属性
└─ 分类属性

AttributeMatrix ── ObjectPreview
```

截图确认：

- 对象头在业务页签上方保持可见；
- 一级业务页签和局部属性页签是两层不同导航；
- 属性矩阵使用灰色 label 行和白色 value 行，支持跨列字段；
- 右侧预览区可以展示 2D/3D 缩略图，也允许无预览空状态。

## 4.4 Split Master-Detail Pattern

证据：`shot-003`

```text
StructureTreeTable  ║  DetailSidePanel
                    ║  ObjectHeader
                    ║  BusinessTabs
                    ║  AttributeMatrix
```

稳定交互：

- 左侧行选择驱动右侧对象详情；
- 右侧面板可关闭、放大或恢复；
- 面板打开后不改变主表选中状态；
- 主表和详情面板各自滚动，避免页面整体滚动失控；
- 面板宽度应有最小值，且支持记忆上次宽度作为后续增强。

## 4.5 Tree Table Pattern

证据：`shot-003`、`shot-004`、`shot-006`

```text
Checkbox | TreeIndent + ObjectTypeIcon + ObjectIdentity | DataColumns...
```

截图确认：

- 首列同时承担层级展开、选择、对象类型和对象身份；
- 结构行可显示检入/检出、图文档、位号、数量、流程、生命周期、来源和创建信息；
- 行选中使用浅蓝背景，层级关系通过缩进和展开图标表达；
- 进度型树表可以在数据列中组合进度条、完成标记、百分比和偏差；
- 宽表保留横向滚动，不退化成卡片流。

## 4.6 Dense Attribute Matrix Pattern

证据：`shot-002`、`shot-003`

```text
Label / Value | Label / Value | Label / Value | Preview
```

截图确认：

- 属性按分组展示，分组可展开/收起；
- label 行使用更深字重和浅灰表面，value 行保持白色表面；
- 一个属性区可以跨两列或四列，长值需要自然换行或 Tooltip；
- 用户、组织和位置字段可使用头像、链接或路径表达；
- 该模式适合只读查看，不应直接把所有值替换成输入框。

## 5. 截图驱动 Token 初稿

这些值分为“来源已确认”和“截图/实现候选”。候选值在真实组件验收前不能当作最终品牌规范。

| Token | 初稿值 | 证据级别 | 用途 |
| --- | --- | --- | --- |
| `color.brand.primary` | `#135AE8` | Sketch 已确认，截图一致 | Header、主按钮、链接、选中 |
| `color.brand.hover` | `#3B7FF5` | Sketch 已确认 | hover |
| `color.brand.active` | `#063EC2` | Sketch 已确认 | active/focus |
| `color.text.primary` | `#333333` | Sketch 已确认 | 标题、对象名称、表头 |
| `color.text.secondary` | `#666666` | Sketch 已确认 | 正文、表格值 |
| `color.text.muted` | `#999999` | Sketch 已确认 | 辅助文本、占位 |
| `color.bg.page` | `#F5F5F7` | Sketch 已确认 | 页面和次级表面 |
| `color.bg.surface` | `#FFFFFF` | Sketch 已确认 | 内容表面 |
| `color.bg.selected` | `#E8F0FD` | 实现候选，需截图像素校准 | 树、表格、导航选中 |
| `color.border.control` | `#E1E1E1` | Sketch 已确认 | 输入框与控件 |
| `color.border.container` | `#EBECEE` | Sketch 已确认 | 表格、矩阵、面板 |
| `color.border.divider` | `#E9E9E9` | Sketch 已确认 | 分割线 |
| `size.global-header` | `52px` | 截图/Sketch 栅格候选 | 全局壳层 |
| `size.workbench-tabs` | `40px` | 截图候选 | 工作台页签 |
| `size.sidebar-expanded` | `240-248px` | 截图候选 | AppSidebar |
| `size.workspace-tree` | `300px` | 截图候选 | 产品工作区左树 |
| `size.control` | `32px` | Sketch/截图一致 | Button、Input、Tabs |
| `size.table-header` | `36px` | 截图候选 | 表格表头 |
| `size.table-row-dense` | `36-40px` | 截图候选 | BOM、工作区、计划表 |
| `radius.control` | `4px` | Sketch 已确认 | 控件和标签 |
| `space.unit` | `4px` | Sketch/主题已确认 | 基础间距 |

## 6. 业务臆造边界

以下内容截图无法确认，本阶段不写入组件行为：

- 真实权限计算和按钮禁用条件；
- 检入/检出接口时序、冲突解决和并发规则；
- BOM 行增删改的完整业务校验；
- 3D 模型格式、渲染引擎和加载协议；
- 页签是否可配置、是否按对象类型动态隐藏；
- 保存视图、列设置和虚拟滚动的持久化范围。

## 7. 第一阶段验收重点

- [ ] App Shell 在 1280、1440、1920 宽度下保持稳定；
- [ ] 产品工作区树与列表的选择上下文一致；
- [ ] Object Viewer 的两级页签和属性矩阵层级清晰；
- [ ] BOM TreeTable 支持横向滚动、选中和编辑模式入口；
- [ ] Split Master-Detail 不遮挡主表首列；
- [ ] 所有颜色、间距、字号和圆角均来自 Token；
- [ ] 组件文档保留截图证据与待确认项。

