# 单页展厅 → 可复用原型基座内容覆盖矩阵

版本：V8  
日期：2026-08-17  
裁决：长期核心资产只保留 `src/themes/3dplaza-plm/DESIGN.md` 与 `src/prototypes/3dplaza-prototype-foundation`。

## 覆盖矩阵

| 原展厅章节 | 基座一级导航 | 基座二级菜单 / pageId | 主要呈现方式 | 事实源与边界 | 迁移结论 |
| --- | --- | --- | --- | --- | --- |
| 01 色彩 Tokens | 设计基础 | 色彩与主题 / `design-color` | Token 色板、语义用途、复制值 | 值从当前主题 token 派生；`DESIGN.md` 裁决 | 迁移 |
| 02 字体与数字 | 设计基础 | 字体与数字 / `design-typography` | 字号、行高、字重、编号与数值样例 | 不保留旧 24px 业务标题规则 | 迁移并按 V2.2.2 修订 |
| 03 布局与密度 | 设计基础 | 布局与密度 / `design-layout` | 48/224/40 壳层、控件/表格/树密度、五页落点 | 页面布局优先；截图只补无法运行证明的边界 | 迁移并关联页面示例 |
| 04 操作与表单 | 组件规范 | 操作与表单 / `components-form` | Button、Input、Select、选择、日期、上传等运行状态 | 使用现有 `Dp*` 示例；不建立第三套组件 | 迁移 |
| 05 导航与数据 | 组件规范 | 导航与数据 / `components-data` | Tabs、Tag、Table、Tree、Pagination 等运行状态 | 宽表和树表组合同时关联现有页面示例 | 迁移 |
| 06 状态与反馈 | 组件规范 | 状态与反馈 / `components-feedback` | focus/disabled/error/loading/empty、Alert、Progress、Dialog | Empty 必须服从当前卡片/表格空状态规则 | 迁移并按 V2.2.2 修订 |
| 07 复合组件 | 组件规范 | 复合与 PLM 组件 / `components-composite` | 筛选工具栏、页签壳、右键菜单、对象身份等组合说明 | 可运行布局直接跳转五个页面示例 | 合并迁移 |
| 08 PLM 组件 | 组件规范 | 复合与 PLM 组件 / `components-composite` | 对象、作用域、状态族、层级和工作台组合 | 删除旧五类场景色；保留当前有页面证据的组合 | 合并迁移并纠偏 |
| 09 页面与场景 | 页面示例 | 五个现有页面 / 原 pageId | 通用列表、树表、通用布局组合、对象查看器、编辑弹窗 | 旧五场景模式不再裁决新页面 | 由当前页面示例取代 |
| 10 规范来源 | 规范治理 | 来源与使用边界 / `design-sources` | 两个核心资产、证据优先级、截图说明、深链 | 不在运行页复制完整 SOURCES/PLAN | 迁移摘要 |
| Make → DESIGN → Vue 映射 | 规范治理 | 组件映射 / `component-mapping` | 读取跨层映射表并展示 P0/P1 与核实状态 | Vue 候选不自动成为生产事实，不触发 Make Vue 化 | 新增治理入口 |
| 独立展厅壳与长页 Router | 不进入基座 | 无 | 无 | 第二套品牌顶栏、连续长页、模式栏、锚点栏均不再加载 | 退役 |

## 两个核心资产的职责

| 资产 | 负责 | 不负责 |
| --- | --- | --- |
| `src/themes/3dplaza-plm/DESIGN.md` | 颜色、字体、尺寸、密度、状态、交互、布局与生成约束的最终裁决 | 不保存运行页面，不记录 Vue 包 API |
| `src/prototypes/3dplaza-prototype-foundation` | 可运行页面、组件状态、分组导航、截图说明和规范落点 | 不产生独立 token，不替代 DESIGN 裁决，不证明未核实的生产组件 |

## 退役门槛

独立 `src/prototypes/3dplaza-ui-showroom` 只有在以下条件全部满足后才移除：

1. 以上每一条有效内容均有基座 page、当前页面示例或稳定截图落点。
2. 主题预览与基座都改用 `mountFoundation`，不再加载独立长页展厅。
3. 全库消费者核查确认没有仍需 `3dplaza-ui-showroom` 原型入口的引用。
4. 首页说明与 14 个参考 page 共 15 个 page 的 Make 目录、工作台页签和外层 `&page=` 双向同步通过验收；14 个参考 page 同步进入左侧分组菜单。
5. TypeScript、embed 构建、资源同步、READY 与 Chrome 三视口验收通过。
