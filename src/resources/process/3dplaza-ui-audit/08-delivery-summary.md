# 3DPLAZA 设计系统与 UI 展厅交付摘要

## 已完成

- 已将候选规范、Sketch 证据、UAT 只读审计与产品判断收敛为 `src/themes/3dplaza-plm/DESIGN.md`，并同步主题元数据、JSON 令牌、CSS Variables 与 Tailwind 片段。
- 已完成页面地图、组件清单、页面模式、交互闭环、Sketch × UAT 差异、规范决策与展厅路由七类审计文档。
- 已建立唯一 Vue 业务源码 `apps/vue-showroom`，实现 AppShell、Foundations、Components、Patterns、四个业务 Demo、States 与 Playground。
- 已建立 Dp* 组件封装边界；页面不直接使用 Ant Design Vue 组件或标签。
- 已建立 Vue standalone/embed 构建、主题/原型本地资源同步、开发代理和 Axhub `#page=` 路由桥。
- 已完成主题与原型最小 React 挂载入口；React 不实现任何展厅业务 UI。
- 已覆盖导航、复制、搜索、筛选、排序、分页、批量选择、Tree 联动、Drawer/Dialog/Dropdown/Popover/Tooltip、异步状态与模拟反馈。
- 已验证 1920×1080 与 1440px：侧栏可收起，密度状态可持久化，复杂宽表保持横向滚动。
- 已验证 Axhub Make 管理器可加载该原型、进入批注/元素选择模式，并识别同一预览文档中的 Vue 语义结构。

## 未覆盖

- 不包含真实后端、UAT 写接口、持久化数据库、真实文件上传、真实审批和发布。
- 不包含生产级 3D 引擎、模型渲染、模型批注或超大 BOM 虚拟滚动。
- 不提供移动端业务布局；当前响应式目标是 1440px 及以上的桌面工业软件场景。
- 不复制真实客户、项目、用户、文件和保密业务规则；Demo 全部使用统一的脱敏中文模拟数据。

## 废弃与历史兼容

- UAT 的 48px 顶栏、224px 侧栏与约 55px 表格行高仅保留为历史实现偏差，不纳入新规范。
- “选中 class 但仍白底”、空表头复选框异常、loading/empty 同时闪现均不兼容，统一按新状态契约修复。
- 遗留 `dist/themes/3dplaza-plm.js` 只作为历史实现证据，不作为可编辑源码或令牌事实源。
- Sketch 中重复的主蓝与中性色别名已合并；禁用背景和禁用文字已拆分为不同语义令牌。

## 后续扩展建议

1. 将 `tokens.json` 进一步发布为可版本化的多端 token 包，并增加令牌差异检查。
2. 为 DpTable、DpTreeTable 增加虚拟滚动、列配置持久化与大数据性能基准。
3. 接入无业务数据的视觉回归截图，覆盖 1920、1440、三档密度与暗色可行性实验。
4. 在保持 Dp* 公共接口不变的前提下扩展 3D 查看、文件预览和流程编排模式。
5. 后续局部修改优先落在共享令牌、Dp* 组件或模式层，并同步 `DESIGN.md` 与 `.spec/spec.html`。
