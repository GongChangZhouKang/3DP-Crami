# 3DPlaza PLM 组件映射

版本：0.1.0  
分析日期：2026-08-05  
依据：`docs/screenshot-analysis.md`、`.local/theme-capture-3dplaza-design-system/screenshots/`、本地 Sketch 结构化导出与用户提供的 `plm-component-mapping.md` 草稿。

本表是第一阶段的组件边界和建设顺序，不代表所有组件已经实现。实现时必须保持“基础组件 -> PLM 业务组件 -> 页面模式 -> 场景页”的依赖方向。

## 1. 分层总览

| 层级 | 目标 | 本阶段范围 |
| --- | --- | --- |
| Shell | 统一产品壳层和任务切换 | GlobalHeader、AppSidebar、WorkbenchTabs、PageHeader |
| General | 统一交互、数据展示和反馈 | Button、SearchInput、Tabs、Dropdown、Table、Tree、Pagination、Toolbar、SplitPane、StatusTag |
| PLM | 组合出对象、结构和状态语义 | ObjectHeader、ObjectIdentity、LifecycleBadge、CheckoutState、AttributeMatrix、StructureTreeTable、BOMToolbar、DetailSidePanel、ObjectTypeIcon |
| Patterns / Scenes | 用稳定模式验证组件组合 | ProductWorkspace、ObjectViewer、BOMStructure |

## 2. 截图映射总表

| 组件 | 层级 | 主要证据 | 组合关系 | 首批路由 | 优先级 | 状态 |
| --- | --- | --- | --- | --- | --- | --- |
| GlobalHeader | Shell | `shot-001/002/005/006` | Logo + Tenant + GlobalActions | `/design-system/components/navigation` | P0 | planned |
| AppSidebar | Shell | `shot-001/002/005/006` | SearchInput + AppGroup + MenuItem | `/design-system/components/navigation` | P0 | planned |
| WorkbenchTabs | Shell | `shot-001/002/003/006` | Tabs + CloseButton + Overflow | `/design-system/components/navigation` | P0 | planned |
| PageHeader | Shell | `shot-001/002/003/006` | Breadcrumb + ObjectIdentity + ActionGroup | `/design-system/plm/object` | P0 | planned |
| Button | General | `shot-001/002/003/004` | Token + Icon + LoadingState | `/design-system/components/actions` | P0 | planned |
| SearchInput | General | `shot-001/003/004/005` | Input + SearchIcon + Clear + FilterTrigger | `/design-system/components/forms` | P0 | planned |
| Tabs | General | `shot-001/002/003/006` | TabList + Tab + Overflow | `/design-system/components/navigation` | P0 | planned |
| Dropdown | General | `shot-001/003/004/006` | Trigger + Menu + MenuItem | `/design-system/components/navigation` | P1 | planned |
| Table | General | `shot-001/004/006` | Header + Row + Cell + Pagination | `/design-system/components/data-display` | P0 | planned |
| Tree | General | `shot-001/005` | TreeNode + Expand + Select + Search | `/design-system/components/data-display` | P0 | planned |
| Pagination | General | `shot-001` | Prev + Page + Next + PageSize | `/design-system/components/data-display` | P1 | planned |
| Toolbar | General | `shot-001/003/004/006` | ActionGroup + Search + Filter + More | `/design-system/components/data-display` | P0 | planned |
| SplitPane | General | `shot-003` | PrimaryPane + DetailPane + Resize + Collapse | `/design-system/patterns` | P1 | planned |
| StatusTag | General | `shot-001/002/003/004/006` | Text + Color + Optional Icon | `/design-system/components/data-display` | P0 | planned |
| ObjectHeader | PLM | `shot-002/003` | ObjectIdentity + LifecycleBadge + CheckoutState + Actions | `/design-system/plm/object` | P0 | planned |
| ObjectIdentity | PLM | `shot-001/002/003/004` | ObjectTypeIcon + Name + Number + Revision | `/design-system/plm/object` | P0 | planned |
| LifecycleBadge | PLM | `shot-002/003/004/006` | StatusTag + StatusText | `/design-system/plm/object` | P1 | planned |
| CheckoutState | PLM | `shot-001/002/003/004` | StatusTag + User + Time Tooltip | `/design-system/plm/object` | P1 | planned |
| AttributeMatrix | PLM | `shot-002/003` | Grid + LabelCell + ValueCell + Section | `/design-system/plm/object` | P0 | planned |
| StructureTreeTable | PLM | `shot-003/004/006` | Tree + Table + ObjectIdentity + StatusTag | `/design-system/plm/bom` | P0 | planned |
| BOMToolbar | PLM | `shot-003/004` | Toolbar + SearchInput + Dropdown + Button | `/design-system/plm/bom` | P1 | planned |
| DetailSidePanel | PLM | `shot-003` | SplitPane + ObjectHeader + AttributeMatrix | `/design-system/plm/bom` | P0 | planned |
| ObjectTypeIcon | PLM | `shot-001/002/003/004/005/006` | IconRegistry | `/design-system/plm/object` | P1 | planned |

## 3. 平台壳层组件契约

### 3.1 GlobalHeader

```ts
type GlobalHeaderProps = {
  tenantName: string;
  notificationCount?: number;
  user: { name: string; avatar?: string };
  onGlobalSearch?: () => void;
  onHelp?: () => void;
  onLocaleChange?: () => void;
  onUserMenu?: () => void;
};
```

截图边界：左侧 Logo/租户和右侧全局操作稳定存在；通知数量可显示 `99+`。精确图标和租户切换规则待 Figma/业务确认。

### 3.2 AppSidebar

```ts
type AppNavigationItem = {
  key: string;
  label: string;
  icon: string;
  children?: AppNavigationItem[];
  group?: string;
  expandable?: boolean;
};
```

截图边界：导航搜索、应用分组、二级菜单、选中态、展开/收起和底部控制已观察；收藏、权限隐藏和拖拽排序暂不固化。

### 3.3 WorkbenchTabs

```ts
type WorkbenchTabItem = {
  id: string;
  title: string;
  closable?: boolean;
  dirty?: boolean;
  objectId?: string;
};
```

WorkbenchTabs 不承载对象内部的“详情 / 结构 / 文档”等业务页签。

### 3.4 PageHeader

组合：`Breadcrumb` + `ObjectIdentity` + `StatusTag` + `ActionGroup`。

规则：主动作最多两个；刷新、更多、关闭、最大化等动作使用图标或溢出菜单；标题过长省略并保留 Tooltip。

## 4. 通用组件契约

| 组件 | 必须状态 | 必须能力 | 不能退化为 |
| --- | --- | --- | --- |
| Button | default / hover / active / focus / disabled / loading | primary、secondary、text、danger、icon、dropdown | 只支持一种蓝色按钮 |
| SearchInput | default / focus / disabled / loading / error | 清空、回车搜索、搜索图标、可选筛选入口 | 只读展示框 |
| Tabs | default / active / disabled / overflow | 工作台、对象业务、局部属性三层变体 | 所有页签同一视觉层级 |
| Dropdown | closed / open / disabled / selected | 键盘导航、溢出菜单、危险项分隔 | 只支持鼠标点击的浮层 |
| Table | default / hover / selected / loading / empty | 排序、固定表头、横向滚动、分页、Tooltip | 卡片列表 |
| Tree | collapsed / expanded / selected / disabled / loading | 节点图标、搜索定位、懒加载、空状态 | 缩进文本列表 |
| Pagination | default / disabled / compact | 页码、前后翻页、页大小 | 只显示当前页数字 |
| Toolbar | default / disabled action / overflow | 主动作、搜索、筛选、更多、视图操作 | 一排不分组的图标 |
| SplitPane | open / collapsed / maximized / resizing | 最小宽度、拖拽、记忆比例、关闭 | 两个固定宽度 div |
| StatusTag | default / success / warning / danger / info / disabled | 文字 + 颜色 + 可选图标/Tooltip | 只用颜色圆点 |

## 5. PLM 业务组件契约

### ObjectHeader / ObjectIdentity

对象身份至少包含：对象类型图标、名称、编号、版本/版次；对象头额外承载生命周期、检入状态和主操作。

### LifecycleBadge / CheckoutState

- LifecycleBadge 表达流程或生命周期；
- CheckoutState 表达检入、检出、锁定及相关用户；
- 两者不可合并为一个“状态”字段；
- 表格中使用紧凑变体，对象头中使用上下文变体。

### AttributeMatrix

支持 1/2/3/4 列，label 与 value 分层，允许跨列字段、人员头像、链接、日期、状态、空值和对象预览插槽。

### StructureTreeTable

首列组合 `Checkbox + ExpandControl + ObjectTypeIcon + ObjectIdentity`，其余列承载检入状态、图文档、位号、数量、流程、生命周期、来源、创建人和时间。第一批状态实现 default、hover、selected、editing。

### BOMToolbar

动作分成结构编辑、结构分析、基线/状态和视图四组。`进入编辑模式`是明确主动作，其他低频动作进入 Dropdown/More。

### DetailSidePanel

由 `SplitPane + PageHeader/ObjectHeader + Tabs + AttributeMatrix` 组合，支持 open、closed、maximized、empty-selection。右侧面板是可选能力，不应阻塞 BOM 主表浏览。

### ObjectTypeIcon

通过注册表映射 `workspace / folder / product / part / document / change / project / process / knowledge / classification` 等对象类型。图标只表达类型，不表达状态。

## 6. Registry 草案

```ts
type ComponentLayer = "shell" | "general" | "plm" | "pattern" | "scene";

type DesignSystemComponentMeta = {
  id: string;
  name: string;
  layer: ComponentLayer;
  description: string;
  status: "planned" | "draft" | "beta" | "stable";
  sourceScreenshots?: string[];
  figmaNodeIds?: string[];
  tokens: string[];
  usedInRoutes: string[];
};
```

第一阶段 Registry 先登记元数据，不提前生成所有组件源码。Figma 节点 ID 在结构化访问恢复后补录。

## 7. 待确认项

1. Header 和 Sidebar 的精确尺寸与收起行为；
2. 业务页签是否按对象类型配置；
3. BOM 编辑动作完整清单与权限前置条件；
4. 检入/检出状态与流程状态的最终色彩映射；
5. 3D 预览的实际渲染能力和资源格式；
6. 表格列设置、保存视图和虚拟滚动是否属于一期。

