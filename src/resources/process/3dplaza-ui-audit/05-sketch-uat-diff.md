# Sketch × UAT 差异表

| 项目 | Sketch / 候选规范 | UAT 观察 | 分类 | 处理 |
| --- | --- | --- | --- | --- |
| 主色状态 | #135AE8 / #3B7FF5 / #063EC2 | 主按钮实测 #135AE8 | 一致 | Preserve |
| 禁用蓝 | 背景 #8FBFFF；禁用文字 #B8D9FF | 不同页面角色易混用 | 别名/语义混淆 | Normalize 为两个 token |
| 顶部栏 | 设计稿 72px 应用壳层 | UAT 约 48px | 历史偏差 | Deprecate UAT 尺寸；展厅用独立 56px |
| 侧栏 | 272px，折叠 60px | UAT 约 224px | 历史偏差 | Preserve 交互，Normalize 尺寸 272/60 |
| 表格 | 表头 36；行 36/40/48 | UAT 虚拟行约 55px | 实现偏差 | Normalize 默认 40px |
| 选中行 | 应有蓝色浅底 | selected class 下仍可见白底 | 缺陷 | Improve 为 #E8F0FD |
| 树节点 | 32px，240px 建议宽 | UAT 节点 32px，选中圆角约 6px | 基本一致/圆角差异 | Preserve 高度，Normalize 圆角 4px |
| 控件 | 默认 32px、14px、4px 圆角 | 按钮与输入实测一致 | 一致 | Preserve |
| 页面内边距 | 24px | 模块间存在差异 | 实现漂移 | Normalize 24px |
| Dialog | 414/820/1300/full，max 88vh | 本轮未进入写弹窗 | 未覆盖状态 | Preserve Sketch；在状态实验室补齐 |
| Tooltip | 最大 256px | 长值存在 Tooltip 需求 | 部分实现 | Improve 可访问与键盘触发 |
| Loading/Empty | 状态互斥 | 个别页面存在短暂并显风险 | 状态缺陷 | Improve 状态机互斥 |
| Focus/Error | 明确需要完整状态 | UAT 可见覆盖不足/不一致 | 缺失状态 | Add |
| 宽表 | 横向滚动 | 项目中心 20+ 列 | 一致 | Preserve，禁止改卡片流 |
| 页面组织 | 多 Tabs、树表、工作台 | UAT 真实存在 | 一致 | Preserve 模式，不复刻业务导航到展厅 |

