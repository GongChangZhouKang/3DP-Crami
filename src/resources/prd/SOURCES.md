# 来源清单

## 状态与证据属性

- 处理状态：`待处理`、`处理中`、`部分完成`（仍有可执行采集）、`已完成`（全部子项完成）、`阻塞`（已尝试且因外部或待用户决策无法继续）
- 证据属性：`已观察事实`、`合理推断`、`外部研究`、`待用户确认`

## 来源总表

| 来源 ID | 类型 | 原始位置 | 访问日期 | 访问条件 | 本地路径 | 覆盖范围 | 处理状态 | 证据属性 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `src-001` | 本地可运行原型 | `src/prototypes/1030-requirement-statistics-copy/` | 2026-08-20 | 本地项目与 Make 预览可用 | `sources/web/001-requirement-statistics-prototype.md`；`sources/images/013-runtime-*.jpg` | 需求看板、需求列表、图表统计、筛选与可见交互状态 | 部分完成 | 已观察事实 |
| `src-002` | 主规格与 Markdown 规格说明 | `src/prototypes/1030-requirement-statistics-copy/.spec/spec.html`；`docs/【3DPlaza】需求看板和统计需求规格说明书.md` | 2026-08-20 | 本地文件可读 | `sources/documents/002-main-spec-v26.html`；`sources/documents/003-requirement-dashboard-statistics-spec.md` | 版本基线、需求背景、角色、范围、业务规则、交互与验收要求 | 已完成 | 已观察事实 |
| `src-003` | Markdown 概览 | `src/prototypes/1030-requirement-statistics-copy/docs/requirements-overview.md` | 2026-08-20 | 本地文件可读 | `sources/documents/004-requirements-overview.md` | 原型定位、信息架构、页面与能力概览 | 已完成 | 已观察事实 |
| `src-004` | Markdown 核验记录 | `src/prototypes/1030-requirement-statistics-copy/docs/verification-and-open-items.md` | 2026-08-20 | 本地文件可读 | `sources/documents/005-verification-and-open-items.md` | 已核验事实、缺口、冲突与开放问题 | 已完成 | 已观察事实 |
| `src-005` | 测试用例工作簿 | `src/prototypes/1030-requirement-statistics-copy/docs/【3DPlaza】需求看板和统计测试用例.xlsx` | 2026-08-20 | 本地文件与内置表格运行环境可读 | `sources/documents/006-requirement-dashboard-statistics-test-cases.xlsx`；`sources/documents/006-workbook-extract.md` | 测试用例、前置条件、步骤、预期结果与覆盖范围 | 已完成 | 已观察事实 |
| `src-006` | 测试用例结构化副本 | `src/prototypes/1030-requirement-statistics-copy/docs/【3DPlaza】需求看板和统计测试用例.md`、`.csv` | 2026-08-20 | 本地文件可读 | `sources/documents/007-requirement-dashboard-statistics-test-cases.md`、`.csv` | 工作簿内容的 Markdown 与 CSV 表达，用于交叉核对 | 已完成 | 已观察事实 |
| `src-007` | 禅道导入模板工作簿 | `src/prototypes/1030-requirement-statistics-copy/docs/【3DPlaza】禅道测试用例导入模板.xlsx` | 2026-08-20 | 本地文件与内置表格运行环境可读 | `sources/documents/008-zentao-test-case-import-template.xlsx`；`sources/documents/006-workbook-extract.md` | 测试用例的禅道导入字段、结构与映射 | 已完成 | 已观察事实 |
| `src-008` | 禅道导入模板结构化副本 | `src/prototypes/1030-requirement-statistics-copy/docs/【3DPlaza】禅道测试用例导入模板.csv` | 2026-08-20 | 本地文件可读 | `sources/documents/008-zentao-test-case-import-template.csv` | 禅道导入模板的 CSV 表达，用于交叉核对 | 已完成 | 已观察事实 |
| `src-009` | 原型标注数据 | `src/prototypes/1030-requirement-statistics-copy/annotation-source.json` | 2026-08-20 | 本地文件可读 | `sources/documents/009-prototype-annotation-source.json` | 标注分组、锚点、状态控件、补充说明及与原型页面的关联 | 已完成 | 已观察事实 |
| `src-010` | 主规格证据与原型评审资料 | `src/prototypes/1030-requirement-statistics-copy/.spec/acceptance-traceability.json`、`implementation-blueprint.json`、`menu-scope.json`、`reconstruction/`、`reviews/prototype-review.md` | 2026-08-20 | 本地文件可读；运行校验证据可复用 | `sources/documents/010-acceptance-traceability.json`、`011-implementation-blueprint.json`、`011-menu-scope.json`、`012-prototype-review.md`、`013-runtime-validation.json`；`sources/images/013-runtime-*.jpg` | 追溯、实现边界、菜单范围、视觉/运行验证与已知风险 | 已完成 | 已观察事实 |

## 网站架构

| 来源 ID | 页面/视图 | 路由或进入路径 | 核心状态 | 关键交互 | 截图路径 | 采集状态 |
| --- | --- | --- | --- | --- | --- | --- |
| `src-001` | 首页工作台 | `http://localhost:5173/?projectId=3dplaza&p=1030-requirement-statistics-copy` | 有数据默认态；两张需求卡；设置入口 | 切换本人关系/受理分组、筛选、行操作、设置工作台 | `sources/images/013-runtime-home-2048x1146.jpg` | 已完成主采集 |
| `src-001` | 统计门户 | `http://localhost:5173/?projectId=3dplaza&p=1030-requirement-statistics-copy&page=statistics` | 全部需求默认态；11 项指标；4 张环图、2 张类型图、1 张趋势图 | 对象切换、类型联动、展开筛选、查询/重置、图表筛选弹窗、指标/图表钻取 | `sources/images/013-runtime-statistics-2048x1146.jpg`；`sources/images/013-runtime-statistics-1440x900.jpg` | 已完成主采集 |

## 图片与文档

| 来源 ID | 文件 | 内容范围 | 关联模块 | 提取结果 | 处理状态 |
| --- | --- | --- | --- | --- | --- |
| `src-002` | 主规格与需求规格说明书 | 版本基线、范围、规则、交互、验收 | `sources/documents/002-main-spec-v26.html`；`003-requirement-dashboard-statistics-spec.md` | 已完成 | 已完成 |
| `src-003` | 需求概览 | 定位、信息架构、能力概览 | `sources/documents/004-requirements-overview.md` | 已完成 | 已完成 |
| `src-004` | 核验记录 | 已核验项、缺口、开放问题 | `sources/documents/005-verification-and-open-items.md` | 已完成 | 已完成 |
| `src-005` | 测试用例工作簿 | 用例与覆盖 | `sources/documents/006-requirement-dashboard-statistics-test-cases.xlsx`；`006-workbook-extract.md` | 已完成 | 已完成 |
| `src-006` | 测试用例 Markdown / CSV | 用例与覆盖 | `sources/documents/007-requirement-dashboard-statistics-test-cases.md`、`.csv` | 已完成 | 已完成 |
| `src-007` | 禅道导入模板工作簿 | 导入结构与用例映射 | `sources/documents/008-zentao-test-case-import-template.xlsx`；`006-workbook-extract.md` | 已完成 | 已完成 |
| `src-008` | 禅道导入模板 CSV | 导入结构与用例映射 | `sources/documents/008-zentao-test-case-import-template.csv` | 已完成 | 已完成 |
| `src-009` | 原型标注数据 | 标注、状态控件与页面关联 | `sources/documents/009-prototype-annotation-source.json` | 已完成 | 已完成 |
| `src-010` | 追溯、实现与评审资料 | 实现边界、运行验证、已知风险 | `sources/documents/010-acceptance-traceability.json`、`011-implementation-blueprint.json`、`011-menu-scope.json`、`012-prototype-review.md`、`013-runtime-validation.json` | 已完成 | 已完成 |

## 来源缺口与冲突

| 来源 ID | 缺口/冲突/决定（含范围与日期） | 影响 | 后续处理 |
| --- | --- | --- | --- |
| `src-001` | 主采集已完成；失败、无权限、加载中、数据过期、完整空态控件和所有抽屉/钻取状态未逐项采集（2026-08-20） | 不能据此宣称异常/权限/恢复闭环已完成 | 用户可选择继续补采，或接受缺口后进入计划确认；保留为计划开放问题 |
| `src-001`、`src-002`、`src-004`、`src-010` | 当前运行统计页显示 11 项核心指标；部分旧验证和标注文字仍写 9 项，且 V22 评审曾要求移除“新建原始需求”并保留受理率（2026-08-20） | 产品基线、标注、测试和运行页可能不一致 | 进入计划前先以当前运行态为观察事实；正式 PRD 将该项列为待确认，不擅自定案 |
| `src-001`、`src-002`、`src-004`、`src-010` | 扩展筛选曾显示并进入条件摘要，但不存在关键字查询后核心指标仍保持旧结果（2026-08-20）；本轮 V27 已在原型夹具范围修复并补做局部回归 | 原型统计与筛选已一致；生产权限结果集、接口字段和正式口径仍待确认 | 保留原始缺陷证据；后续完整验收继续覆盖六类扩展条件、权限和正式接口 |
| `src-002`、`src-003`、`src-009` | 需求类型/状态应随对象配置同步，但固定指标的稳定 ID、语义映射、改名/停用/历史迁移规则未确认（2026-08-20） | 配置变更可能导致指标、图表和钻取失配 | 进入开放问题，待产品与研发确认后再固化 |
| `src-002`、`src-004`、`src-005`、`src-010` | 原始需求受理率的公式、时间/归档/权限口径未形成唯一合同；运行页当前呈现的是生命周期分布而非可解释比率（2026-08-20） | KPI 语义和验收无法闭环 | 统计 PRD 只登记为待确认，不把示例数值当正式指标 |
| `src-001` | 用户于 2026-08-20 选择“接受这些缺口，进入计划确认”；接受主采集已完成但不再补采失败、无权限、加载中、数据过期、完整空态控件和所有抽屉/钻取状态 | 计划可进入确认；上述状态不得在 PRD 中写成已观察事实 | 在 `PROJECT.md`、`PLAN.md` 和后续 PRD 的开放问题/风险中保留 |
