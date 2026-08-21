# 3DPlaza 页面模式总览

版本：0.1.0  
分析日期：2026-08-05  
依据：`docs/screenshot-analysis.md`、真实系统截图与 `patterns-overview.md` 补充草稿。

页面模式不是单个组件，而是由 Shell、通用组件、PLM 业务组件和场景状态组合出的稳定页面语法。本文件用于约束展厅页面框架和后续原型实现，不替代业务 PRD。

## 1. 模式层级

```text
Foundations
└─ Shell Patterns
   ├─ App Shell
   ├─ Workspace Pattern
   └─ Workbench Navigation
      └─ PLM Patterns
         ├─ Object Viewer
         ├─ Split Master-Detail
         ├─ Tree Table
         └─ Dense Attribute Matrix
            └─ Scenes
               ├─ ProductWorkspaceScene
               ├─ ObjectViewerScene
               └─ BOMStructureScene
```

## 2. App Shell Pattern

### 骨架

```text
GlobalHeader
├─ Brand / Tenant
└─ GlobalActions

WorkbenchTabs

AppSidebar
├─ NavigationSearch
├─ AppGroup
└─ MenuItem

MainContent
```

### 适用范围

所有桌面业务页面，包括产品工作区、对象查看器、BOM、项目计划和工艺页面。

### 组合组件

`GlobalHeader`、`AppSidebar`、`WorkbenchTabs`、`PageHeader`、`MainContent`。

### 交互规则

- 左侧应用导航只负责模块和页面入口，不替代业务对象搜索；
- WorkbenchTabs 负责多任务切换和关闭，不能承载对象内部业务页签；
- 全局操作在页面切换后保持稳定；
- MainContent 独立滚动，表格横向滚动不拖动 Header 或 Sidebar；
- 收起 Sidebar 后保留图标、选中态和 Tooltip。

### 首批展厅路由

`/design-system`、`/design-system/components/navigation`。

## 3. Workspace Pattern

### 骨架

```text
PageHeader / Breadcrumb
├─ WorkspaceTree
└─ WorkspaceListArea
   ├─ Toolbar
   │  ├─ SearchInput
   │  ├─ Filter
   │  ├─ Create
   │  └─ More
   ├─ Table
   └─ Pagination
```

### 适用场景

产品工作区、文档工作区、分类管理、对象查询、资源库和项目列表。

### 交互规则

- 树选择决定右侧列表上下文；
- 搜索和筛选不丢失当前树节点；
- 新建是主动作；更多、刷新、列设置和视图操作进入次级动作区；
- 未选择节点、空节点、加载和无权限必须区分；
- 表格底部保留分页，宽表使用横向滚动而不是卡片化。

### 首批场景

`ProductWorkspaceScene`：左树右表、搜索、新建、更多、列表、分页。

## 4. Object Viewer Pattern

### 骨架

```text
ObjectHeader
├─ ObjectIdentity
├─ LifecycleBadge
├─ CheckoutState
└─ PrimaryActions

ObjectBusinessTabs

SectionTabs
├─ 基本属性
├─ 扩展属性
└─ 分类属性

AttributeMatrix ── ObjectPreview
```

### 适用场景

产品、零组件、图文档、变更、工艺、项目和问题对象。

### 交互规则

- 对象头和一级业务页签保持可见；
- 基本属性、扩展属性和分类属性属于局部页签，视觉层级低于业务页签；
- 属性矩阵允许跨列、链接、人员和预览插槽；
- 编辑、刷新和更多位于对象头右上角；
- 3D/2D 预览是右侧区域能力，不应压缩主属性表到不可读。

### 首批展厅路由

`/design-system/plm/object`、`/design-system/scenes/object-viewer`。

## 5. Split Master-Detail Pattern

### 骨架

```text
SplitPane
├─ MasterPane
│  └─ TreeTable / Table
└─ DetailPane
   ├─ ObjectHeader
   ├─ ObjectBusinessTabs
   └─ AttributeMatrix
```

### 适用场景

BOM 结构、对象关联、文档列表 + 预览、分类树 + 属性编辑、项目结构 + 任务详情。

### 交互规则

- MasterPane 的选中行驱动 DetailPane；
- DetailPane 可关闭、放大、恢复；
- DetailPane 有最小宽度和独立滚动；
- 关闭后 MasterPane 恢复全宽；
- 选中对象在面板切换或关闭后保持一致。

### 首批展厅路由

`/design-system/patterns`、`/design-system/scenes/bom-structure`。

## 6. Tree Table Pattern

### 骨架

```text
Checkbox | Expand | ObjectTypeIcon + ObjectIdentity | Status | Data Columns...
```

### 适用场景

BOM、项目计划、工艺路线、文档结构、分类层级。

### 交互规则

- 首列固定层级、选择和对象身份；
- 展开/收起不改变其他列宽；
- 支持行选中、横向滚动、固定首列和懒加载；
- BOM 场景增加进入编辑模式和行操作；
- 项目计划场景增加进度条、完成标记、计划/实际百分比和偏差；
- 行状态至少有 default、hover、selected、editing。

### 首批展厅路由

`/design-system/plm/bom`、`/design-system/scenes/bom-structure`。

## 7. Dense Attribute Matrix Pattern

### 骨架

```text
AttributeSection
├─ SectionHeader + Collapse
└─ MatrixGrid
   ├─ LabelCell / ValueCell
   ├─ LabelCell / ValueCell
   └─ Optional PreviewSlot
```

### 适用场景

对象查看器详情、右侧详情面板、属性比较和只读对象摘要。

### 交互规则

- label 使用浅灰表面和强调字重；value 使用白色表面；
- 支持 1、2、3、4 列和跨列字段；
- 长值允许换行或 Tooltip；
- 用户、组织、日期、链接、状态有专用展示器；
- 查看态不把所有 value 替换成输入框；
- 空值需要可读文案或明确空状态，不依赖装饰横线。

### 首批展厅路由

`/design-system/plm/object`、`/design-system/components/data-display`。

## 8. Scene 页面框架

### 8.1 ProductWorkspaceScene

```text
AppShell
└─ WorkspacePattern
   ├─ PageHeader
   ├─ AppTree / WorkspaceTree
   └─ TableArea
      ├─ SearchInput
      ├─ CreateButton
      ├─ MoreDropdown
      ├─ ObjectTable
      └─ Pagination
```

数据只使用脱敏 Mock；截图中的文件夹和对象名称不固化为业务规则。

### 8.2 ObjectViewerScene

```text
AppShell
└─ ObjectViewerPattern
   ├─ ObjectHeader
   ├─ ObjectBusinessTabs
   └─ DetailArea
      ├─ SectionTabs
      ├─ AttributeMatrix
      └─ ObjectPreview
```

首批验证：对象头、一级业务页签、基本/扩展/分类属性、右上角操作和预览区域。

### 8.3 BOMStructureScene

```text
AppShell
└─ ObjectViewerPattern
   ├─ ObjectHeader
   ├─ ObjectBusinessTabs (结构 active)
   └─ BOMWorkspace
      ├─ BOMToolbar
      └─ SplitPane (optional DetailSidePanel)
         ├─ StructureTreeTable
         └─ DetailSidePanel
```

首批验证：搜索、BOM 行操作、进入编辑模式、高密度多列、行选中和可选右侧面板。

## 9. 页面路由框架

```text
/design-system
├─ /foundations/colors
├─ /components/navigation
├─ /components/data-display
├─ /plm/object
├─ /plm/bom
├─ /patterns
├─ /scenes/product-workspace
├─ /scenes/object-viewer
└─ /scenes/bom-structure
```

建议先实现总览、导航、数据展示、PLM 对象、PLM BOM 和模式总览，再实现三个场景页。路由可以由统一 Registry 生成，避免散落硬编码导航。

## 10. 模式级验收

- [ ] 每个场景都挂载同一个 App Shell；
- [ ] WorkbenchTabs 与对象业务 Tabs 视觉和语义分离；
- [ ] Workspace 左树与右表选择上下文一致；
- [ ] Object Viewer 的属性矩阵不退化为卡片列表；
- [ ] SplitPane 支持面板关闭和独立滚动；
- [ ] TreeTable 保留层级、选择、对象身份和横向滚动；
- [ ] 三个场景都使用 Token 和已登记组件；
- [ ] 未确认的权限、接口和 3D 渲染规则不进入页面事实。

