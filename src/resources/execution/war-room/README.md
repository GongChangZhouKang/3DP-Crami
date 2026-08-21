# 作战室数据

页面只展示这里的结构化数据。业务事实不写在 JSX 里。

## 口径

| 层 | 来源 | 能证明什么 | 不能证明什么 |
|---|---|---|---|
| 现在产品做什么 | 飞书功能基线表，修订 11628 | 产品包：当前迭代范围、需求是否已分析；功能基线：细分功能开发状态（来源自报） | UAT、正式 04 产品事实 |
| 业务场景纲领 | 飞书「20场景」目录 | 场景文档存在、标题、链接 | 场景已覆盖全部功能、场景进度 |
| AI 全链路 | 本地 `链路图.drawio` 副本 | 规划中的协作链路与技能节点 | 节点均已落地 |

空值保持未知，不改成「否」。不把本表「状态」写成 UAT 或正式知识库 04 事实。

## 快照

- 在线表：https://hoteamsoft.feishu.cn/sheets/E6gIs2yTrhDML3tINX1cLCcNnqd
- 修订：11628
- 产品包 sheet `qGAMcq`，功能基线 sheet `93f69b`
- 原始 CSV：`sources/plm-product-package-r11628.csv`、`sources/plm-feature-baseline-r11628.csv`
- 运行时 JSON：`sources/baseline-r11628.json`
- 重新生成：`node src/resources/execution/war-room/sources/parse-snapshot.mjs`

## 文件

- `schema.ts` 类型（链路阶段、模块大类/功能模块、细分功能、业务场景、资产、成熟度、证据）
- `chain.ts` 链路图节点
- `scenarios.ts` 场景文档清单
- `snapshot.ts` 产品包与功能基线快照
- `assets.ts` 可复制/下载资产
- `sources/ai-rd-chain.drawio` 用户提供的链路图
