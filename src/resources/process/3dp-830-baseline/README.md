# 3DP 830 全量基线组合层

本目录用于把各模块的 `3dp-module-baseline-work-package@2.0.0` 组合成可被同事和 AI 使用的 3DP 830 基线索引。

当前状态是 `draft`，不是正式全量基线。

## 当前资产

| 资产 | 作用 |
| --- | --- |
| `module-registry.json` | 从 PLM 产品包页提取的机器可读模块登记 |
| `module-registry.csv` | 便于同事分工、筛选和补充的模块清单 |
| `modules/classification-management.json` | 首个分类管理模块工作包 |
| `index.json` | 汇总模块包路径、覆盖、批准、证据与组合层未决项 |
| `work-queue.csv` | 按当前组合状态生成的协作队列，区分待接入、范围待确认、已接入待补证据和 830 外模块 |

## 当前来源快照

- 来源：`src/resources/sources/云PLM历史文档/70云PLM产品包/云PLM功能基线.xlsx`
- 工作表：`PLM产品包（模块大类、功能模块）`
- 范围：`A1:L138`
- 模块大类：40
- 带 ID 的功能模块：135
- 明确属于 830：60
- 明确不属于 830：47
- 830 范围为空待确认：28

工作簿中的“是否 830 范围”“是否有需求文档”属于来源自报信息，不等于当前实现或 UAT 证据。空白保持为 `null`，不得由 AI 自动解释为“否”。

## 当前接入进度

- 已接入模块工作包：1 个（分类管理）
- 已覆盖模块大类：1 / 40
- 已覆盖明确 830 功能模块：2 / 60（3.3%）
- 已登记原子功能：74
- 已登记菜单：82
- 已登记功能—菜单关系：68
- 已登记分类相关首选项：5
- 分类管理证据位置：0 / 74

分类管理覆盖功能模块：

- 86：分类设计
- 87：分类应用

## 同事接入一个新模块

1. 从 `module-registry.csv` 领取一个模块大类或一组功能模块 ID。
2. 按 `src/prototypes/zhanghang-830-feature-workbench/docs/module-onboarding-template.md` 完成来源、产品包、功能基线、PRD、UAT 和菜单关系整理。
3. 使用 `/.agents/skills/build-3dp-baseline/` 生成并校验模块 JSON、两个 CSV 和 Markdown。
4. 将通过校验的模块 JSON 保存到本目录 `modules/`。
5. 重新生成组合索引并检查组合层待办。

```powershell
$bundledPython = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe'
$packages = Get-ChildItem -LiteralPath 'src/resources/process/3dp-830-baseline/modules' -Filter '*.json' |
  Sort-Object Name |
  Select-Object -ExpandProperty FullName

& $bundledPython .agents/skills/build-3dp-baseline/scripts/quick_validate.py `
  $packages

& $bundledPython .agents/skills/build-3dp-baseline/scripts/build_830_index.py `
  --registry src/resources/process/3dp-830-baseline/module-registry.json `
  --output src/resources/process/3dp-830-baseline/index.json `
  --queue-output src/resources/process/3dp-830-baseline/work-queue.csv `
  $packages
```

## 正式基线门槛

只有 `index.json` 中以下四项全部为 `true`，才能把组合结果称为正式全量 830 基线：

- `scopeDecisionsComplete`
- `modulePackageCoverageComplete`
- `allModulePackagesApproved`
- `allModuleEvidenceComplete`

最终裁决字段为：`completion.readyForFormalBaseline`。
