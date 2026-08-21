# Make 原型组件 → 设计规范 → Vue 生产组件映射

版本：0.1  
建立日期：2026-08-17  
适用范围：3DPLAZA Make 原型、`3dplaza-plm` 设计规范、Crami/Vue 生产组件文档  
当前结论：先建立语义映射，不推进 Make 项目全量 Vue 化。

## 1. 使用边界

这张表用于统一“原型怎么表达、规范怎么裁决、生产代码优先找什么”，不是框架迁移清单。

1. **Make 原型组件**描述稳定语义和页面落点。当前 `Dp*` / Ant Design Vue 实现只是可运行示例，不构成生产技术约束。
2. **设计规范**是尺寸、颜色、密度、状态、交互和页面布局的最终裁决源，统一指向 [`DESIGN.md`](../../themes/3dplaza-plm/DESIGN.md)。
3. **Vue 生产组件**先登记 Crami 前端组件文档中的候选；只有包名、导出名、在用版本、数据契约和关键状态经过生产工程验证后，才能标记为“可生产复用”。
4. 组件候选不能反向覆盖现行规范。候选的默认样式、英文文案、历史视觉或演示数据与 `DESIGN.md` 冲突时，必须增加 3DPLAZA 适配层。
5. 本表不会自动产生“把 Make 组件改写为 Vue”的任务。只有具体业务原型进入开发交付时，才按对应行选择生产组件。

## 2. 映射状态

| 状态 | 含义 |
| --- | --- |
| 可生产复用 | 已从实际生产工程核实包名、导出、版本、数据契约和关键交互，可进入具体页面实施 |
| 直接映射 | 语义和能力基本一致，仅需接入 3DPLAZA token 与受控默认值 |
| 适配映射 | 生产候选可承载，但必须补视觉、状态、文案或交互约束 |
| 组合映射 | 一个 Make 语义需要多个生产组件和页面状态共同实现 |
| 待核实 | 文档可见，但包、导出、版本、数据契约或当前生产使用情况尚未证实 |
| 不采用 | 与当前规范冲突，或仅属历史展厅/旧视觉，不进入新实现 |

“候选”不等于“已接入”；下表中的 Crami 名称均按前端文档页面标题登记。

## 3. P0 核心映射表

| ID | Make 原型组件 / 页面落点 | `DESIGN.md` 裁决 | Vue 生产组件候选 | 状态 | 主要差异与下一步 |
| --- | --- | --- | --- | --- | --- |
| M01 应用壳 | `FoundationShell`：全局顶栏、全局侧栏、工作台页签、页面宿主 | 48px 渐变顶栏、224px 侧栏、40px 工作台页签；桌面窄视口不自动折叠 | `Layout` + 导航/Menu + Tabs + Dropdown 组合；暂无已确认的一体化业务壳 | 组合映射、待核实 | Crami `Layout` 抽查页正文为空；先核实生产主框架真实组件，不按文档目录猜测 |
| M02 按钮 | `DpButton`、`DpIconButton`；工具栏、表格行操作、弹窗底栏 | 默认 32px、圆角 4px；主/次/文字/图标/危险覆盖 focus、disabled、loading | Crami `Button`；图标按钮由 `Button` + Tooltip/可访问名称组合 | 适配映射 | 核实基础包导出；危险色固定 `#E63039`，点击热区至少 32×32px |
| M03 文本录入 | `DpInput`、`DpSearch`、`DpTextarea`、`DpInputNumber` | 普通区域 32px；大型编辑弹窗 40px；错误同时提供文字或图标 | Crami `Input`、`Search`、`Textarea`、`InputNumber` | 适配映射 | 核实 40px 弹窗变体、帮助/错误文案和清空行为 |
| M04 选择器 | `DpSelect`、`DpCascader`、`DpTreeSelect` | 普通区域 32px、弹窗 40px；长选项、空状态、错误和禁用必须受控 | Crami `Select`、`Cascader`、`TreeSelect`；业务候选 `HBSelect`、`HBTreeSelect` | 适配映射、待核实 | 基础选择器可先适配；HB 组件的数据结构、远程搜索和字段协议需在生产工程核实 |
| M05 单选/多选/开关 | `DpCheckbox`、`DpRadio`、`DpSwitch` | 状态清楚、键盘焦点可见；开关不可替代需要显式提交的业务动作 | Crami `Checkbox`、`Radio`、`Switch` | 直接映射 | 接入 token，核实半选、禁用和表头批量选择状态 |
| M06 表单与编辑布局 | `DpForm`、`EditorDialogPage` | 大弹窗内约 320px 分类树 + 两列表单 + 固定底栏；内容区内部滚动 | Crami `Form`；业务候选 `HForm` / `HBForm` | 组合映射、待核实 | 文档表单 API 可参考，但横向演示布局不能覆盖当前编辑弹窗骨架；核实校验触发与字段 schema |
| M07 数据表格 | `DpTable`、`ListPage` | 表头 40px、默认行 40px、选中底 `#E8F0FD`；宽表只在内容区横滚 | Crami `Table`；业务候选 `HBProTable` | 待核实 | 基础 Table 跳转外部站点，HBProTable 也依赖独立文档；先确认生产项目实际用包、版本、列协议和虚拟滚动能力 |
| M08 树 | `DpTree`、树表页面左侧对象树 | 节点 36–40px；搜索、展开、选中保持层级上下文 | Crami `Tree`；业务候选 `HBTree` | 适配映射、待核实 | 基础 Tree 的事件/方法文档较完整；HBTree 数据接口和懒加载需核实 |
| M09 树表 / BOM | `DpTreeTable`、`TreeTablePage` | 页面树与宽表联动；层级列、选中计数、右键与横滚不能丢失 | `HBProTable` + Tree/展开列，或生产工程现有树表组件 | 组合映射、待核实 | 不把普通 Table 加缩进就视作完成；核实层级数据、固定列、批量选择和大数据性能 |
| M10 页签 | `DpTabs`、`FoundationWorkbenchTabs` | 领域页签约 40px；工作台页签 40px，支持打开、去重、关闭、刷新、溢出和焦点恢复 | Crami `Tabs`；业务候选 `HBTabs` | 组合映射、待核实 | 普通 Tabs 只覆盖内容切换；工作台页签的路由、去重、关闭策略需由业务壳组合实现 |
| M11 分页 | `DpPagination`、列表固定底栏 | 与表格状态联动；零数据时显示 `第 0~0 条 / 共 0 条` 并禁用翻页 | Crami `Pagination` | 适配映射 | 统一 total、pageSize、pageNo 事件与零数据文案，不使用组件默认英文 |
| M12 面包屑 | `DpBreadcrumb`；仅用于明确的页面/对象路径 | 不额外制造页面大标题；层级过长时可折叠 | Crami `Breadcrumb` | 直接映射 | 明确与工作台页签、对象身份行的分工，避免重复导航 |
| M13 标签与状态 | `DpTag`；生命周期、流程、任务状态、延期 | 不同状态族分别映射；必须同时提供文字、数字或图标，不只靠颜色 | Crami `Tag`；生命周期选择可参考 `HBLifecycleSelect` | 适配映射 | 建立状态族枚举，不把生命周期、流程和进度压成同一套颜色 |
| M14 空状态 | `DpEmptyState`；卡片与表格两个变体 | 默认“暂无数据”；卡片图形 64px、距内容区顶部 64px；表格图形 40px 且保留表头/横滚/分页 | Crami `Empty` | 适配映射 | Crami 示例出现英文 `No Data` 与通用插图，不能直接采用；3DPLAZA 文案、图形和定位必须覆盖默认值 |
| M15 弹窗与确认 | `DpDialog`、`DpConfirm`、`EditorDialogPage` | 大型编辑弹窗与小型危险确认分开；编辑弹窗为 48px 蓝标题栏、内部滚动、固定底栏 | Crami `Modal`；业务候选 `HModal` | 组合映射、待核实 | Modal 文档 API 较完整；需核实焦点圈闭、Esc、异步提交、关闭前确认及 HModal 差异 |
| M16 抽屉 | `DpDrawer`；仅在页面规格明确时承载同页详情 | 不是对象查看器默认形态；关闭后恢复列表选择与触发焦点 | Crami `Drawer`；业务候选 `HDrawer` | 适配映射、待核实 | 核实宽度、内部滚动、焦点恢复和路由回退；不能用 Drawer 替代完整对象页 |
| M17 上下文菜单 | `DpContextMenu`；树节点右键、表格行省略号 | 4px 圆角、轻边框/阴影；命令显式配置；Esc/外部点击关闭并恢复焦点 | 业务候选 `HContextMenu` | 适配映射、待核实 | 核实指令、定位、禁用、危险动作和可访问键盘操作；不得补造无证据业务命令 |
| M18 反馈与异步状态 | `DpMessage`、`DpNotification`、`Alert`、`Spin`、`Skeleton`、`Result` | loading、empty、error、partial error 互斥；反馈必须提供可恢复路径 | Crami `Message`、`Notification`、`Alert`、`Spin`、`Skeleton`、`Result` | 适配映射 | 建立页面状态优先级；核实异步关闭、重复提示合并和网络重试入口 |
| M19 对象身份 / 页头 | `DpObjectViewer` 的对象身份行与对象级动作 | 对象身份标题 16/24；身份、版本、生命周期和动作同行，不使用营销式大页头 | 业务候选 `HBPageHeader` | 适配映射、待核实 | HBPageHeader 示例带自身数据集/方法；需确认能否作为无数据耦合的展示层，不能照搬默认大标题 |
| M20 筛选与查询 | `DpSearch` + 页面级字段组合；列表/树表紧凑工具栏 | 筛选区不单独包卡片；作用域、已选条件、清空和零结果状态明确 | 业务候选 `HBFilter`、`HBSearchBar` | 适配映射、待核实 | 核实 schema、字段类型、查询值格式和后端协议；简单查询优先用基础 Input/Select 组合 |
| M21 属性对比 | 当前无全局复用组件；只在具体对象页规格要求时加入 | `DESIGN.md` 尚未定义全局默认布局；必须保留字段分组、差异语义和对象身份 | `HBAttrCompare`（文档显示位于 `@crami/bui`） | 待核实 | 已看到 options/events 文档，但需核实真实数据模型、差异算法、空值和大字段表现 |
| M22 生命周期选择 | 当前用 `DpSelect` 表达具体页面中的生命周期字段 | 生命周期是独立状态族；选择前后必须有清楚文字与权限边界 | `HBLifecycleSelect`（文档显示位于 `@crami/bui`） | 待核实 | 核实 `listView`、字段映射、后端字典、权限和只读态后再替换通用 Select |

## 4. P1 补充映射

| ID | Make 原型语义 | `DESIGN.md` 裁决 | Vue 生产组件候选 | 状态 | 说明 |
| --- | --- | --- | --- | --- | --- |
| M23 日期与时间 | `DpDatePicker`、`DpRangePicker`、`DpTimePicker` | 32px；错误/禁用同 Input；数字对齐 | Crami `DatePicker`、`TimePicker` | 适配映射 | 核实格式、时区、清空和范围边界 |
| M24 上传 | `DpUpload` | 必须说明格式、大小、数量、上传中、失败、移除与重试 | Crami `Upload` | 适配映射 | 先对齐产品文件服务和权限，演示接口不能进入生产 |
| M25 过程表达 | `Steps`、`Timeline`、`Progress` | 步骤/时间轴/进度语义分离，进度同时显示数字 | Crami `Steps`、`Timeline`、`Progress` | 直接映射 | 只在业务事实明确时使用，不用装饰性时间轴替代审计记录 |
| M26 提示与轻浮层 | `Tooltip`、`Dropdown`、`Popover` | 截断说明、更多动作和轻量设置分工；Esc/外部点击关闭 | Crami `Tooltip`、`Dropdown`、`Popover` | 适配映射 | 统一触发方式、最大宽度、键盘访问和焦点恢复 |

## 5. 三层内容分工

| 内容 | Make 原型 | `DESIGN.md` | Vue 组件文档 / 生产工程 |
| --- | --- | --- | --- |
| 组件语义与页面落点 | 展示可运行示例和业务组合 | 定义什么时候用、不能退化为什么 | 实现对应 API 与组合能力 |
| 颜色、尺寸、密度、间距 | 依据规范呈现 | **唯一裁决源** | 通过 token/适配层落实，不另立视觉规则 |
| 交互状态 | 展示关键正常/空/错/禁用/加载状态 | 定义状态优先级与可恢复路径 | 提供 props、events、methods 和可访问行为 |
| 业务数据协议 | 使用脱敏合成数据 | 只定义必要业务语义 | **由生产工程确认字段、请求和权限** |
| API 与代码示例 | 不承担生产 API 文档 | 不记录框架导出 | **组件文档负责** |
| 页面组合和评审 | **原型负责** | 定义稳定页面骨架 | 生产组件被页面按规范组装 |

## 6. 已观察事实与风险

- 当前 Make 原型基座的可运行示例使用 `Dp*` 封装与 Ant Design Vue；已检查范围内没有发现 `@crami/*` 依赖。这说明当前是“语义参考 + 候选映射”，不是已有代码的一对一替换。
- Crami 基础组件中的 Button、Form、Tree、Modal 页面具备“何时使用”、可运行示例、API 和事件/方法，适合作为生产实现契约候选。
- Crami 的 `Empty` 默认表现与 3DPLAZA 当前空状态规则冲突，必须适配。
- `Layout`、`ConfigProvider` 抽查页正文为空；基础 Table 和 HBProTable 依赖站外/独立文档，不能在未验证前标记为可生产复用。
- 视觉规范与业务组件总览页主内容较弱，部分视觉页仍是旧 ICP 图稿；当前 `DESIGN.md` 优先级更高。
- 抽查到的可见更新记录停留在 2023-03-30，不能据此推断当前生产包版本或维护状态。

## 7. 下一轮核实清单

以下事项完成后，再把对应行从“待核实”升级为“可生产复用”：

1. 从实际 Vue 生产工程读取锁定版本、包名、导出名与全局主题接入方式。
2. 确认 Table / HBProTable / 树表的组件归属、列协议、虚拟滚动、固定列与批量选择能力。
3. 确认 `HBFilter`、`HBPageHeader`、`HBAttrCompare`、`HBLifecycleSelect` 的真实数据契约和后端耦合。
4. 以 Empty、Table、Tree、Modal 四个高差异组件做小范围适配验证，不迁移整套 Make 项目。
5. 补查键盘焦点、Esc、焦点恢复、禁用和异步错误等文档未充分展示的行为。

## 8. 来源

- 当前设计事实源：[`src/themes/3dplaza-plm/DESIGN.md`](../../themes/3dplaza-plm/DESIGN.md)
- 当前 Make 原型组件示例：`apps/vue-showroom/src/components/DpUi.ts`，由可复用原型基座运行入口加载。
- 当前可复用基座：`src/prototypes/3dplaza-prototype-foundation/`
- Crami 前端组件文档：`http://10.0.64.86:4001/components/` 与 `http://10.0.64.86:4001/business/`（内网，只读检查）
- 历史组件审计：[`02-component-inventory.md`](./02-component-inventory.md)。该文件是 2026-08-03 的审计快照，其中个别尺寸已经被当前 `DESIGN.md` 修订，不能作为本表的裁决源。
