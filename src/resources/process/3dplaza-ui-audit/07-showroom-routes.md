# 展厅页面地图与路由

| 一级栏目 | 路由 | 内容 |
| --- | --- | --- |
| Overview | `/` | 设计系统定位、入口、关键指标与使用方法 |
| Foundations | `/foundations`、`/foundations/color`、`/foundations/type`、`/foundations/layout` | 色彩、排版、间距、栅格、圆角、边框、阴影、动效、图标热区 |
| Components | `/components`、`/components/actions`、`/components/forms`、`/components/navigation`、`/components/data`、`/components/feedback`、`/components/overlay` | 全组件状态、Do/Don't、交互示例 |
| Patterns | `/patterns`、`/patterns/tree-table`、`/patterns/master-detail`、`/patterns/form`、`/patterns/bom`、`/patterns/workbench` | 五类页面模式 |
| Demos | `/demos`、`/demos/product-data`、`/demos/process`、`/demos/project`、`/demos/change` | 四个脱敏业务 Demo |
| States | `/states` | 加载、空、错误、无权限、处理、部分成功、长文本、重试、危险确认 |
| Playground | `/playground` | 组件、密度、状态与 token/props 摘要 |

## 路由约定

- standalone 使用 Vue Router hash history，例如 `/#/components/data`。
- Axhub 嵌入使用 memory history，并由 React 启动适配器把 Vue 路径映射为 `#page=<pageId>`。
- pageId：根页为 `overview`；其余路径移除前导 `/` 并把 `/` 替换为 `-`，如 `patterns-tree-table`。
- 导航展开、搜索和密度存入 localStorage；页面切换不丢失目录状态。

