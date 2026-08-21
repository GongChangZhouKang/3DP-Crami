# 来源台账

## src-001 · 本地 Sketch 结构化导出

- 原始位置：`.local/sketch-3dplaza/extracted/`
- 访问日期：2026-08-05
- 访问条件：仓库内可读；包含 `document.json`、`meta.json`、页面 JSON 与预览图
- 本地证据：`.local/sketch-3dplaza/extracted/document.json`、`.local/sketch-3dplaza/extracted/meta.json`、`.local/sketch-3dplaza/extracted/previews/preview.png`
- 覆盖范围：全局颜色与栅格、通用（按钮/圆角/阴影/标题/容器）、导航、数据展示、数据录入、反馈、典型页面标注、版本更新、图标和业务组件命名
- 状态：已完成
- 证据属性：已观察事实
- 缺口：未包含可直接消费的 Variables、Component Set、Variants、Auto Layout 约束或交互连线

## src-002 · 用户提供的 Figma 文件

- 原始位置：https://www.figma.com/design/K3dQSMBgrs8js5JsJMzuvK/3DPLAZA-UI%E8%AE%BE%E8%AE%A1%E8%A7%84%E8%8C%8324-2-28-%E6%96%B0?m=auto&t=N0nFGDiy8TddDMPx-6
- 访问日期：2026-08-05
- 访问条件：本次会话没有可用的结构化 Figma MCP/Agent 工具；普通浏览未取得设计节点数据
- 覆盖范围：未知
- 状态：阻塞
- 证据属性：待用户确认
- 解除条件：提供 Figma 导出文件、Variables/Styles 导出或启用结构化 Figma 工具后，补录节点、组件属性和变量证据

## src-003 · 第一阶段任务要求

- 原始位置：`C:\Users\Puck\.codex\attachments\1bd975ae-f4be-461c-86ea-34fe28348493\pasted-text.txt`
- 访问日期：2026-08-05
- 覆盖范围：桌面优先、Token 分层、通用组件清单、PLM 业务组件候选、三类业务场景、文档与验收边界
- 状态：已完成
- 证据属性：已观察事实
- 备注：本次用户指令将范围收窄为“新建设计规范”，因此一期只交付主题规范与派生文件；组件和场景保留在 `PLAN.md` 作为后续任务。

## src-004 · 真实系统截图补充

- 原始位置：用户消息附带的 6 张 PNG 截图
- 访问日期：2026-08-05
- 本地证据：`.local/theme-capture-3dplaza-design-system/screenshots/`
- 覆盖范围：App Shell、AppSidebar、WorkbenchTabs、产品工作区、对象查看器、BOM TreeTable、Split Master-Detail、Dense Attribute Matrix、项目计划树表
- 状态：已完成
- 证据属性：已观察事实
- 缺口：截图无法确认后端接口、权限计算、完整编辑校验、3D 渲染协议和最终响应式断点

## src-005 · 用户补充的组件与模式草稿

- 原始位置：`C:\Users\Puck\Downloads\plm-component-mapping.md`、`C:\Users\Puck\Downloads\patterns-overview.md`
- 访问日期：2026-08-05
- 覆盖范围：组件分层、模式骨架、Registry 草案、第一阶段实现顺序和待确认项
- 状态：已完成
- 证据属性：已观察事实（用户提供文档）；具体业务规则仍需业务确认

## src-006 · 现行 3DPLAZA 主题补充

- 原始位置：`src/themes/3dplaza-plm/DESIGN.md`、`src/themes/3dplaza-plm/assets/tokens.json`
- 访问日期：2026-08-11
- 访问条件：仓库内可读；用户指定的 `src/themes/3dplaza` 目录在当前工作区不存在，因此采用同项目现行 `3dplaza-plm` 主题作为实际来源
- 覆盖范围：壳层蓝、禁用/选中/页面表面、状态色、五类场景色、SourceHanSansSC 字体栈与标题层级
- 状态：已完成
- 证据属性：已观察事实
- 处理边界：仅补入 Core UI 的色值与字体，不同步业务组件、布局尺寸或场景工作区规则
