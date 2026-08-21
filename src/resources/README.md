# 云 PLM-3DPlaza 统一上下文工作区

本目录是 Make 项目内的长期上下文底座：人与 AI 都从这里判断该读什么、什么算正式事实、什么只是过程资产。

知识库按 **PLM 产品工作台** 使用，服务四件事：原始需求澄清、需求规划、原型设计、规划功能各环节状态。现状澄清以飞书产品包/功能基线两级自报为底，**不是** `04` 核验。

作战室原型：`src/prototypes/ai-rd-war-room/`。结构化数据：`execution/war-room/`。工作台快照：`execution/workbench/`。本目录仍是事实与上下文底座，页面只做展示。

## 先读这三份

| 文档 | 作用 |
|---|---|
| [CONTEXT.md](./CONTEXT.md) | 权威层、调用顺序、写入门禁、与原型/主题/Skill 的边界 |
| [MATURITY.md](./MATURITY.md) | 模块与资产覆盖盘点；缺口如实记录 |
| [knowledge-base/README.md](./knowledge-base/README.md) | 正式知识库入口；工作台从 `00-知识库说明/PLM产品工作台.md` 进 |

Make 预览（管理端默认 `http://localhost:53817/`）：

- [工作区地图](http://localhost:53817/?projectId=3dplaza&doc=README.md)
- [上下文约定](http://localhost:53817/?projectId=3dplaza&doc=CONTEXT.md)
- [成熟度索引](http://localhost:53817/?projectId=3dplaza&doc=MATURITY.md)
- [正式知识库](http://localhost:53817/?projectId=3dplaza&doc=knowledge-base/README.md)
- [产品工作台口径](http://localhost:53817/?projectId=3dplaza&doc=knowledge-base/云PLM-3DPlaza/00-知识库说明/PLM产品工作台.md)
- [06 工作台主表](http://localhost:53817/?projectId=3dplaza&doc=knowledge-base/云PLM-3DPlaza/06-视图与AI应用/PLM产品工作台.md)

## 分区

| 分区 | 路径 | 放什么 | 不放什么 |
|---|---|---|---|
| 正式知识库 | `knowledge-base/` | 已迁入的 00–06 活性层；产品语义、对象映射、已确认产品事实、规划、工作台派生 | 历史 PRD 原文、未确认推断、`_backup/` 快照；功能基线自报不得写入 `04` |
| 只读来源 | `sources/` | 飞书「云PLM」目录的本地检索快照；只证明曾经设计或申报过 | 当前实现结论、正式产品事实；飞书新增未再下载的材料 |
| 过程资产 | `process/` | 试点、830 组合层、UI 审计、分析 inbox | 不升格为正式 KB |
| 执行资产 | `execution/` | 作战室索引、工作台两级快照（自报，非核验）、预留 prompts/skills | 不替代 `04` |
| 模板 | `templates/` | 规格与评审模板 | 业务事实 |

原型仍在 `src/prototypes/`，主题仍在 `src/themes/`，不迁入本目录。

## 推荐阅读顺序

1. 本文件：定位资产落点。
2. `CONTEXT.md`：先分清“应该怎样”、现状澄清、核验。
3. `knowledge-base/云PLM-3DPlaza/00-知识库说明/PLM产品工作台.md`：四件事与禁止串层。
4. `06-视图与AI应用/PLM产品工作台.md`：按 1 级模块看环节状态。
5. 需要对象语义时再进 `01` / `02`；需要核验时再进 `04`；需要历史要求时才进 `sources/`。
6. 用 `MATURITY.md` 判断证据是否够用，不够就停在待验证，不脑补。
