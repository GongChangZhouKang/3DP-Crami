# 规范决策表

| 决策对象 | 决策 | 最终规则 | 依据 |
| --- | --- | --- | --- |
| 主色与交互态 | Preserve | #135AE8 / #3B7FF5 / #063EC2；选中底 #E8F0FD | DESIGN、Sketch、UAT |
| 正文字体 | Preserve | 14px/22px，系统中文无衬线 | DESIGN、UAT |
| 间距 | Preserve | 4px 基础网格，页面 24px | DESIGN、Sketch |
| 控件/树/表格 | Preserve + Normalize | 控件 32、树 32、表头 36、行 36/40/48 默认 40 | Sketch、UAT 偏差 |
| 禁用蓝别名 | Normalize | `primary-disabled-bg`=#8FBFFF；`primary-disabled-text`=#B8D9FF | Sketch 色板语义 |
| 重复色名 | Normalize | 主蓝与 #333/#666/#999 重复别名合并为语义 token | Sketch swatches |
| 行/树/导航选中 | Normalize | 统一 #E8F0FD，并保持文本/图标主蓝 | Sketch、UAT |
| 选中行白底 | Improve | selected 行及 hover-selected 均保持可见浅蓝 | UAT 实现缺陷 |
| 空表头复选框 | Improve | 无可选行时 disabled；部分选中使用 indeterminate | 产品判断 |
| Loading/Empty 闪现 | Improve | 主异步状态互斥，延迟 skeleton 可选 | UAT 状态观察 |
| 48px 顶栏与 224px 侧栏 | Deprecate | 仅作为旧业务壳层兼容证据，不进入新展厅规范 | UAT 历史实现 |
| 反馈/权限状态 | Add | focus/error/loading/skeleton/no-permission/partial-success/retry/danger confirm | 用户要求 |
| Ant Design Vue | Add（实现约束） | 仅可在 Dp* 内部使用，页面不得直接使用 a-* | 用户确认计划 |
| OneOS | Preserve 边界 | 只参考信息密度、树表和展厅组织，不复制品牌/IA | 用户要求 |

