---
name: write-prd
description: Use when the user explicitly asks to write, draft, create, update, or synthesize a PRD for an Axhub Make client project, especially when the PRD may aggregate multiple prototypes, resources, canvas notes, or existing product context.
---

# Write PRD

把当前对话、项目资源、原型和画布上下文整理成简洁 PRD。不要进行长轮需求访谈；如果缺少会影响范围或验收的关键决策，最多问一个聚焦问题，或写明合理假设。

## 上下文读取

优先看需求资料，不默认把工作流文档当成需求来源：

1. 用户当前说明、附件、截图，以及用户提供的模板。
2. `src/resources/` 中已有产品资料、PRD、素材和长期文档；项目模板位于 `templates/`。
3. 按 `rules/requirements-alignment-guide.md` 读取相关原型主规格。
4. 相关原型页面、`annotation-source.json`、批注、状态定义和可见文案。
5. 相关 `src/resources/**/*.excalidraw` 和 `src/resources/.assets/<resource-relative-path>/`，用于识别跨原型关系、流程草图和补充说明。

## 模板

编写 3DPlaza PRD 时，标准模板是项目内的 `src/resources/templates/华天 PRD 模板（AutoPRD）.md`。按该模板的章节、字段和填写约定编写；只有用户或项目上下文明示其他模板时才改用指定模板。

PRD 只写产品决策、用户体验、范围、业务模型、规则和验收。不要堆易过期的代码片段或实现清单。

原型 README、主规格和历史 PRD 是需求来源，不替代所选模板的文档结构。

## 命名与存储规则

输出路径不是固定路径。使用 Skill 的人需要先根据当前任务、原型 URL/目录或项目上下文确定目标原型目录，再在该原型目录下定位项目已有的“需求文档目录”（例如已明确承担需求文档用途的 `docs` 或 `requirements` 目录）；不要把 PRD 写到 Skill 目录、项目根目录或统一资源目录。上下文没有提供目标原型目录或需求文档目录时，报告路径缺口，不要猜测或自行扫描无关目录。

文件名统一为 `【3DPlaza】<需求主题>需求规格说明书.md`，其中 `<需求主题>` 从当前任务中提取，不直接使用原型目录名。输出路径遵循 `<目标原型目录>/<需求文档目录>/【3DPlaza】<需求主题>需求规格说明书.md`。不得追加日期、版本号、需求编号或其他前后缀；若宿主平台自动处理 `.md` 扩展名，名称主体保持不变。

只有用户明确指定其他输出位置时才改变落点；否则统一保存到当前目标原型的需求文档目录。

## 原型目录登记

PRD 写入后，若目标原型目录存在 `annotation-source.json`，必须同步登记该 PRD，不能只把文件放进 `docs/` 或其他需求文档目录。先读取现有 `data.directory.nodes` 结构，找到标题为“需求文档”的 folder 节点，在其 `children` 中新增或更新一个 Markdown 节点：

- `type` 为 `markdown`；
- `id` 在该目录中唯一，并沿用现有 ID 命名风格；
- `title` 为 PRD 文件名去掉 `.md` 扩展名；
- `markdownPath` 为相对于目标原型目录的路径，使用 `/` 分隔符。

如果登记项已存在，更新其路径或标题，不重复添加。保持 `annotation-source.json` 的其他目录节点、顺序和字段不变；不要凭空创建不同的目录配置结构。完成后校验 JSON 可解析、PRD 文件存在、`markdownPath` 指向正确文件，并确认该文件出现在“需求文档”目录下。若不存在 `annotation-source.json` 或找不到“需求文档”节点，报告登记缺口，不要猜测 schema。

如果内容会改变单个原型的范围或行为，按 `rules/requirements-alignment-guide.md` 同步更新主规格中的引用或相关决策。

## 完成输出

完成后说明：

- PRD 路径。
- 使用了哪些主要来源，包括资源、原型和画布文件。
- 使用的模板入口文件。
- 仍然存在的开放问题或关键假设。
