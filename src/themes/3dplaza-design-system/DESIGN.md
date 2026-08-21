# 3DPlaza 设计规范 · Core UI

版本：0.1.0

事实源：本地 Sketch 结构化导出（`src-001`）、用户提供的第一阶段范围（`src-003`）与现行 3DPLAZA 主题补充（`src-006`）。远程 Figma 文件（`src-002`）在本次执行中未能通过结构化 Figma 工具读取，因此变量、组件属性和 Auto Layout 不视为已确认事实。

## 1. 视觉主题与氛围

3DPlaza Core UI 面向桌面端工业软件、产品数据和结构化业务工作台。视觉目标是让对象、动作和数据关系清晰可追溯，关键词为：清晰、紧凑、克制、稳定、可扫描。

- 以浅色中性画布承载高密度数据，主蓝只负责交互和选中反馈。
- 页面优先使用连续分区、边界和对齐关系，不使用营销式 Hero、渐变背景、玻璃拟态或装饰性大圆角。
- 默认基准为 1440px 桌面宽度；1280px 和 1920px 只调整容器与可见列，不改变核心控件尺寸。
- 组件应先表达对象身份、当前作用域和可用动作，再展示辅助信息。
- 业务色只作为小面积状态、图标或边线使用；不为每个业务域创建独立按钮体系。

适用：PLM、BOM、分类、变更、项目、工艺等桌面工作台。

不适用：移动端消费产品、营销落地页、沉浸式视觉展示。

## 2. 色彩系统

### 2.1 直接观察到的基础色

以下值来自 Sketch 共享色板或全局颜色画板，可作为第一版基础 Token：

| Token | 值 | 语义与边界 |
| --- | --- | --- |
| `color.blue.600` | `#135AE8` | 主按钮、链接、当前导航、选中与焦点；不铺满大面积背景 |
| `color.blue.500` | `#3B7FF5` | hover 与可交互强调 |
| `color.blue.700` | `#063EC2` | active/pressed 与高对比焦点状态 |
| `color.blue.200` | `#B8D9FF` | 主色表面上的禁用文字或低对比提示 |
| `color.shell.500` | `#3979F9` | 全局品牌壳层基色；不替代页面内主操作色 |
| `color.shell.gradient.start` | `#3B7FF5` | 全局壳层渐变起点 |
| `color.shell.gradient.end` | `#135AE8` | 全局壳层渐变终点 |
| `color.primary.disabled-bg` | `#8FBFFF` | 主按钮禁用背景 |
| `color.primary.disabled-text` | `#B8D9FF` | 主色表面上的禁用文字 |
| `color.primary.selected` | `#E8F0FD` | 导航、树、表格的选中表面 |
| `color.text.900` | `#333333` | 主文本、标题、菜单默认文字 |
| `color.text.800` | `#444444` | 基础正文与对象属性值 |
| `color.text.700` | `#666666` | 次要文本、表格正文、辅助说明 |
| `color.text.500` | `#999999` | 弱提示、占位、禁用说明 |
| `color.page` | `#EDEFF2` | 桌面工作区页面背景 |
| `color.surface.0` | `#FFFFFF` | 控件与内容表面 |
| `color.surface.50` | `#F5F5F7` | 次级表面、表头或轻量分区 |
| `color.surface.25` | `#FAFAFB` | 弱表面与辅助分区 |
| `color.line.100` | `#E9E9E9` | 分割线 |
| `color.line.200` | `#E1E1E1` | 输入框与普通控件边框 |
| `color.line.300` | `#EBECEE` | 表格、弹窗、内容容器边界 |
| `color.line.subtle` | `#ECEFF2` | 弱边界与页面背景过渡 |
| `color.disabled.fill` | `#DDDDDD` | 禁用控件填充 |
| `color.status.error` | `#E63039` | 错误、删除、危险动作；必须伴随文字或图标 |
| `color.status.success` | `#22A06B` | 成功、完成；必须伴随文字、图标或数值 |
| `color.status.warning` | `#D99000` | 警告、待处理；必须伴随文字、图标或数值 |
| `color.status.processing` | `#7A5AF8` | 处理中、进行中；必须伴随文字、图标或数值 |
| `color.status.info` | `#2F7FE5` | 信息、已提交等辅助状态 |

### 2.2 场景色

以下场景色来自现行 3DPLAZA 主题，用于小面积边线、图标、场景标签、局部选中和图表系列，不创建五套互不一致的按钮或表单体系：

| Token | 值 | 语义与边界 |
| --- | --- | --- |
| `color.scenario.classification` | `#2563EB` | 分类节点、分类属性与分析入口 |
| `color.scenario.product` | `#0E7490` | 产品库、零组件版本与 BOM |
| `color.scenario.change` | `#B7791F` | 变更影响范围与待处理提示 |
| `color.scenario.project` | `#0F766E` | WBS、任务与里程碑 |
| `color.scenario.process` | `#6D5BD0` | 工艺过程、工序与专业域 |

### 2.3 语义映射

状态语义以现行主题补充的 `success / warning / error / processing / info` 为运行时标准；Sketch 中的旧辅助色不再作为 Core UI 的运行时 Token。状态不得仅靠颜色表达，至少同时使用文字、图标或数值。

禁止：在组件内重新声明另一套蓝色；将 `color.status.error` 用于普通校验提示；用低对比灰色承载唯一可操作信息。

## 3. 字体系统

来源中观察到的字体为 PingFang SC：Regular、Medium、Semibold；现行 3DPLAZA 主题补充了 SourceHanSansSC 作为首选中文字体。运行时使用以下回退栈：

```css
font-family: "SourceHanSansSC", "PingFang SC", "Microsoft YaHei", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif;
```

| 角色 | 字号/行高 | 字重 | 用途 |
| --- | --- | --- | --- |
| `type.page-title` | 24px / 32px | 600 | 页面标题 |
| `type.object-title` | 20px / 28px | 600 | 对象名称与对象工作台主标题 |
| `type.section-title` | 18px / 26px | 600 | 页面分区与业务章节标题 |
| `type.panel-title` | 16px / 24px | 500 | 面板、分区标题 |
| `type.body` | 14px / 22px | 400 | 表单、表格、正文 |
| `type.body-emphasis` | 14px / 22px | 600 | 菜单选中、重点字段 |
| `type.caption` | 12px / 18px | 400 | 辅助说明、状态标签 |
| `type.caption-relaxed` | 12px / 20px | 400 | 多行辅助说明与状态描述 |
| `type.mono` | 12px / 18px | 400 | 编号、版本、时间与技术值 |

数字、版本号和长对象编号可使用 `ui-monospace, SFMono-Regular, Consolas, monospace`。不使用负字距或随视口缩放字号。

## 4. 组件规范

### 4.1 基础组件

- **Button**：默认高度 32px，紧凑 24px，宽松 40px；4px 圆角；支持 primary、secondary、text、danger、loading、disabled。
- **IconButton**：32x32px 点击区域，图标 16px 或 20px；必须提供可访问名称与 Tooltip。
- **Input / Select / Search**：默认高度 32px，左右内边距 12px；边框使用 `color.line.200`；focus 使用 `color.blue.700` 和 2px ring；错误同时显示红边与辅助文本。
- **Checkbox / Radio / Switch**：图标或滑块状态必须有文本标签；禁用状态降低对比度但仍满足可读性。
- **Tag**：高度 24px，12px 文字，4px 圆角；用于状态或分类，不替代主要动作。
- **Tabs / Dropdown**：选中态使用主蓝文字或底边，保留清晰焦点；溢出内容进入菜单而不是压缩文字。
- **Dialog / Drawer**：普通确认框宽度约 420px；详情 Drawer 以 480px 为起点；大型编辑优先使用整页工作区。
- **Pagination / Toolbar**：工具栏保持 44px 高，分页与表格底部对齐；批量动作显示作用域与已选数量。
- **Table / Tree**：表头 36px，默认行 40px，紧凑行 36px；树节点 32px；宽表允许横向滚动，不改成卡片流。
- **Empty / Loading**：空、加载、错误、无权限为互斥状态；保留上下文标题与恢复动作。

### 4.2 状态契约

所有交互组件至少定义 default、hover、active、focus、disabled；表格、树和标签额外定义 selected、error。loading 必须保留布局尺寸，禁止因文案变化造成跳动。

### 4.3 PLM 组合组件（后续任务）

`ObjectIdentity`、`ObjectHeader`、`LifecycleBadge`、`RevisionBadge`、`CheckoutState`、`ObjectViewer`、`StructureTree`、`BOMGrid`、`BOMToolbar`、`AttributeGroup`、`RelationPanel`、`AttachmentPanel` 只允许由本节基础组件组合而成。本期记录结构与 Token 依赖，不实现业务接口。

## 5. 布局与间距

- 间距基准为 4px，推荐标尺：4、8、12、16、20、24、32、40、48、64px。
- 页面内边距默认 20px（1440px）或 24px（1600px 以上）；面板之间使用 16px 或 24px。
- 全局导航建议 248px，折叠态 60px；顶部工具区建议 52px。它们是实现候选，不是远程 Figma 已确认的组件属性。
- 业务工作区使用稳定列轨道和显式分区；树、表格、工具栏和对象信息不得被装饰性卡片包裹。
- 复杂表单使用 8px 内部节奏和 24px 分组节奏；长文本允许换行，编号字段可省略并提供完整值。

## 6. 深度、阴影与边框

- 普通容器优先使用 1px 边框和分割线，不使用阴影制造层级。
- 轻量浮起候选：`0 2px 8px rgb(31 42 68 / 8%)`；浮层候选：`0 8px 24px rgb(31 42 68 / 12%)`。
- focus ring 候选：`0 0 0 2px rgb(19 90 232 / 18%)`。
- 默认圆角 4px；仅对标签、弹窗和输入控件使用圆角，不使用 9999px 胶囊作为主要按钮。

## 7. 动效

动效规则为保守默认，待真实组件验收后细化：快速反馈 120ms，常规过渡 180ms，Dialog/Drawer 220ms，缓动 `cubic-bezier(.2, 0, 0, 1)`。

- hover 只改变颜色、边框或最多 1px 位移。
- 展开、切换和浮层动画不得重置选择、滚动位置或输入内容。
- 尊重 `prefers-reduced-motion`，loading 使用稳定骨架或轻量进度反馈。

## 8. 响应式行为

本规范优先桌面端，不定义移动业务端：

- `>=1600px`：显示完整导航、主工作区和上下文面板。
- `1280-1599px`：导航可折叠，低频工具进入更多菜单；宽表保持横向滚动。
- `<1280px`：保证规范浏览与关键操作可用，面板可转 Drawer；不把复杂表格改为卡片流。
- 所有断点下，按钮文字、表头和状态标签不得互相遮挡；内容不足时换行或滚动。

## 9. Prompt guide

推荐写法：

1. “先识别主对象、作用域和状态，再使用 3DPlaza Core UI 的基础组件与 4px 间距标尺。”
2. “使用 SourceHanSansSC（PingFang SC 作为回退）14px/22px 正文、32px 控件、36px 表头和 40px 表格行，保持高信息密度。”
3. “主交互使用 `color.blue.600`，错误使用 `color.status.error`，所有状态同时提供文字或图标。”
4. “宽表保留横向滚动，树节点使用 32px 稳定高度，loading/empty/error 不改变布局尺寸。”

禁止写法：

1. 不在页面内硬编码第二套主色、间距或圆角。
2. 不把所有业务场景做成同一张卡片列表，只更换标题和字段。
3. 不使用渐变、玻璃拟态、重阴影、大圆角或仅靠颜色表达状态。
4. 不把复杂表格改造成移动卡片流，也不虚构来源中未出现的业务规则。

## 10. 截图校准附录（2026-08-05）

本附录将真实系统截图中的稳定骨架补充到 Core UI 事实源。精确像素仍需在真实组件实现和 1280/1440/1920 视口验收时校准。

- 全局壳层候选：`global-header` 52px、`workbench-tabs` 40px、展开态 `sidebar` 240-248px。
- 工作区候选：产品工作区左侧树约 300px，表格保持剩余宽度并允许横向滚动。
- 对象查看器候选：右侧预览或详情面板从 360px 起步，常用宽度 420px。
- 数据密度候选：表头 36px，普通行 40px，BOM/计划密集行 36px；树节点 32px。
- 选中态候选：使用浅蓝表面 `#E8F0FD`，同时保留蓝色文字、边线或图标，不仅依靠背景色。
- 属性矩阵候选：label 使用 `#F5F5F7`，value 使用 `#FFFFFF`，边界使用 `#EBECEE`，支持 2-4 列网格。

证据详情与待确认项见仓库根目录 `docs/screenshot-analysis.md`。
