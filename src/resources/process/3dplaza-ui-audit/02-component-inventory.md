# 组件清单

> 本文是 2026-08-03 的审计快照，个别尺寸已被当前设计规范修订。跨层组件映射与当前裁决请查看 [`10-make-design-vue-component-map.md`](./10-make-design-vue-component-map.md)，不要用本文覆盖 `src/themes/3dplaza-plm/DESIGN.md`。

| 组件 | 基准尺寸 | 必备状态 | 使用场景 | UAT/Sketch 差异与处理 |
| --- | --- | --- | --- | --- |
| DpButton | 32px 默认；24/40px变体 | default/hover/active/focus/disabled/loading | 主操作、次操作、文字/图标动作 | Preserve 4px 圆角与主蓝；补齐可见 focus |
| DpIconButton | 32px 热区，图标 16px | 同按钮，含 tooltip | 表格、树、工具栏 | Normalize 所有点击热区至少 32px |
| DpInput/Textarea/Search/InputNumber | 32px；textarea 自适应 | default/hover/focus/disabled/error/loading | 筛选、字段编辑、搜索 | Preserve 14px 文本；统一帮助/错误文本 |
| DpSelect/Cascader/TreeSelect | 32px | open/focus/disabled/error/loading/empty | 分类、版本、人员、资源选择 | 页面只使用 Dp 封装，覆盖长选项 |
| DpCheckbox/Radio/Switch | 32px 热区 | checked/indeterminate/focus/disabled | 表格批量、条件、开关 | Improve 空表头复选框异常 |
| DpTabs | 36px 页签条 | default/hover/active/disabled/overflow | 详情多属性区、模式切换 | Preserve UAT 多 Tabs；增加溢出与键盘焦点 |
| DpTag | 22/24px | neutral/success/warning/error/processing/info | 生命周期、风险、审批状态 | Normalize 状态色语义，不只依赖颜色 |
| DpPagination | 32px | current/hover/disabled/simple | 列表分页 | 统一总数、页大小和页码事件 |
| DpBreadcrumb | 32px 行高 | current/overflow | 页面层级与返回 | 展厅显示章节层级，不照搬业务导航 |
| DpTable | 表头 36px；行 36/40/48px | loading/empty/error/selection/sort/filter | 高密度数据表、宽表 | Improve 选中行为 #E8F0FD；不使用约 55px 历史行高 |
| DpTree | 节点 32px；建议宽 240px | expand/select/search/empty/loading | 分类、产品、BOM 层级 | Preserve 树表联动；选中样式统一 |
| DpTreeTable | 同 Table/Tree | hierarchy/selection/sort/empty | BOM、项目结构 | Add 统一树列缩进与横向滚动 |
| Tooltip/Dropdown/Popover | Tooltip 最大 256px | open/close/focus/disabled | 截断值说明、更多动作、轻量设置 | 补齐 Esc、点击外部关闭和焦点返回 |
| Message/Alert/Notification | Message 高约 42px | success/warning/error/info/loading | 操作反馈与状态说明 | Add 部分成功、网络重试 |
| DpDialog/DpConfirm | 414/820/1300px；max 88vh | open/closing/loading/error/danger | 表单、详情、危险确认 | Preserve Sketch 尺寸；确认框约 428px |
| DpDrawer | 480px 默认，可扩展 | open/close/loading/error | 列表详情与属性面板 | Add 焦点管理和返回列表上下文 |
| Skeleton/Empty/Result | 随容器 | loading/empty/error/no-permission | 表格、卡片、详情 | Improve loading/empty 不同时闪现 |

## 重复实现与差异

- UAT 中按钮、筛选栏和表格工具栏在不同模块存在间距与禁用表现差异；统一由 DpButton/DpToolbar 约束。
- 树选中、表格选中、导航选中使用相近但不一致的蓝色背景；统一到 `--dp-color-primary-selected`。
- 状态标签的色彩与文案并非所有模块一一对应；保留业务文案，通过统一语义 variant 映射。
- 详情既有全页 Tabs，也有适合 Drawer 的轻量详情；二者作为不同页面模式保留，不强行合并。
