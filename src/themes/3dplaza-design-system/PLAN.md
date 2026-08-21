# 3DPlaza Core UI 一期计划

状态：已完成（设计规范与截图校准一期）

## 已完成

| 任务 | 来源 | 依赖 | 验收标准 | 状态 |
| --- | --- | --- | --- | --- |
| 建立独立主题目录与来源台账 | `src-001`, `src-002`, `src-003` | 主题目录约定 | 不覆盖既有原型或既有主题 | 已完成 |
| 编写 9 段式 `DESIGN.md` | `src-001`, `src-003` | 来源事实分层 | 颜色、字体、组件、布局、动效、响应式和 Prompt 可执行 | 已完成 |
| 派生 `theme.json` 与 `assets/tokens.json` | `src-001`, `src-004` | `DESIGN.md` | palette、typography、spacing、radius、borders、shadows 与截图校准尺寸同源 | 已完成 |
| 创建 `style.css`、`tw.css`、`index.tsx` | `src-001`, `src-003` | 主题运行时 | 主题入口可被 Make 扫描并显示本地预览图 | 已完成 |
| 运行 ready、构建与类型检查 | `src-001`, `src-003` | 主题文件 | 无路径、JSON、TypeScript 或 CSS 导入错误 | 已完成 |
| 建立截图分析与组件映射文档 | `src-004`, `src-005` | 截图稳定事实 | 记录 App Shell、Workspace、Object Viewer、Split Master-Detail、TreeTable、Attribute Matrix | 已完成 |
| 补充现行主题的色值与字体 Token | `src-006` | Core UI 现有 DESIGN.md 与派生文件 | DESIGN.md、theme.json、assets/tokens.json、style.css、tw.css 同步包含语义色、场景色与 SourceHanSansSC 字体栈 | 已完成 |

## 下一批实现（待执行）

| 批次 | 目标 | 路由/产物 | 状态 |
| --- | --- | --- | --- |
| P0 | Shell + 基础数据组件 | `/design-system`、`/design-system/components/navigation`、`/design-system/components/data-display` | 待执行 |
| P0 | 对象与结构业务组件 | `/design-system/plm/object`、`/design-system/plm/bom` | 待执行 |
| P1 | 模式总览与三类场景 | `/design-system/patterns`、`/design-system/scenes/*` | 待执行 |

## 后续任务（待确认）

### 组件任务

- `Button`、`Input`、`Search`、`Tabs`、`Dialog`、`Table`、`Tree`、`Toolbar`：补齐 Component Set、Variants、键盘交互和无障碍验收。
- `ObjectHeader`、`LifecycleBadge`、`StructureTree`、`BOMGrid`、`AttributeGroup`、`RelationPanel`：基于基础组件组合，不复制独立视觉规则。

### 场景模板任务

- `ProductWorkspace`
- `ObjectViewerScene`
- `BOMEditorScene`

以上模板暂不实现接口或业务规则。需要真实系统截图或业务确认后，补充状态、权限、错误和数据密度证据。

### 来源补录

- 解除 `src-002` 后，核对 Figma Variables、组件属性、状态命名、Auto Layout 和导出图标；只更新 `DESIGN.md`，再同步派生文件。
