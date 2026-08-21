---
name: build-3dp-baseline
description: Build, review, or update a reusable 3DP module baseline from PLM product-package and function-baseline workbooks, PRDs, atomic features, implementation/UAT evidence, and the current menu inventory. Use when users ask to整理模块功能、形成3DP 830功能基线、核对菜单与原子功能、复制分类管理样例到其他模块、生成AI可读工作包，或导出模块基线 JSON/CSV/Markdown。 
---

# Build 3DP Baseline

## Overview

Use this workflow to turn one 3DP module into a traceable, reviewable, and AI-readable baseline package. Keep product-package abstractions, PRD requirements, UAT facts, and menu inventory separate, then connect them with explicit relationships.

## Required outcome

Produce this five-layer chain:

```text
PLM product package
  -> PLM function baseline
    -> PRD atomic features and source links
      -> implementation/UAT status and evidence
        -> current menu carriers and source atomic features
```

The final package must include:

- a source register with authority boundaries;
- product-package and function-baseline records;
- stable atomic feature IDs with PRD source positions and links;
- implementation status, actual result, evidence position, verifier, and date;
- the complete current menu inventory;
- explicit feature-menu relations and non-menu dispositions;
- structured external entries and a menu-only business-action review queue;
- unresolved items and human decision gates;
- AI JSON, feature CSV, menu-relation CSV, and Markdown handoff outputs.

When the goal is the full 3DP 830 baseline, also produce a portfolio layer:

- a product-package-derived module registry with tri-state 830 scope;
- one validated work-package path for every covered function module;
- a portfolio index with coverage, package approval, evidence completion, ID conflicts, and unresolved portfolio gates;
- a machine-readable distinction between a runnable pilot package and a formally complete 830 baseline.

## Start here

1. Read the repository `AGENTS.md` and applicable prototype/resource rules.
2. If the task changes a prototype, follow the repository master-spec confirmation workflow before implementation.
3. Read [references/data-contract.md](references/data-contract.md) before shaping data.
4. Read [references/menu-mapping-policy.md](references/menu-mapping-policy.md) before creating menu relations.
5. Copy [assets/module-baseline-template.json](assets/module-baseline-template.json) as the starting contract when no module package exists.

## Workflow

### 1. Register sources

Inventory the PLM baseline workbook, current applicable PRD, UAT records, menu baseline, and any historical mappings. For every source, record its stable ID, type, title, version, location/link, fact layer, authority, and known limitations.

Do not silently treat the newest-looking filename as authoritative. If business sources conflict, use `$plm-fayan` to narrow evidence and return a decision package. Do not write the formal knowledge base unless the user separately authorizes it.

Human gate: confirm authoritative sources and obsolete-material boundaries.

### 2. Align the PLM product package

Extract module category, function modules, version scope, owner, and descriptions from the product-package layer.

Human gate: confirm module boundary and ownership.

### 3. Align the PLM function baseline

Group stable function abstractions above PRD detail. Preserve workbook self-reported status as source metadata only. Never treat source self-report as UAT evidence.

Human gate: distinguish historical scope, current implementation, target state, and pending decisions.

### 4. Atomize the PRD

Create stable IDs such as `FD-001`, `CD-001`, or a module-specific equivalent. Each record should express one verifiable behavior and retain feature name, capability area, requirement semantics, source ID, section/line/block, direct link, version, and owner.

Human gate: approve granularity, omissions, and acceptance boundary.

### 5. Record UAT facts

Create a check queue for every atomic feature. Record status independently from evidence completion. The canonical package values are `待核对 / 已实现 / 部分实现 / 未实现 / 无法验证 / 超 PRD 新增 / 口径冲突`; user-facing translations are allowed, but exports and validators must stay consistent:

- `status`: one canonical value from the list above;
- `actualResult`: what was observed;
- `currentEntry`: the real entry used;
- `evidencePosition`: screenshot, page, log, or record location;
- `verifiedAt` and `verifier`.

Do not say “no difference” merely because status is implemented. Missing evidence must remain visible.

Human gate: a person performs or verifies the actual operation.

### 6. Rebase menu semantics

Use only current menu IDs. Historical mappings may contribute path/action semantics but never IDs.

Create explicit many-to-many relation records:

- `direct-action`: visible trigger;
- `supporting-rule`: validation, permission, data, or automation inside an action;
- `cross-page-entry`: a real entry outside the current inventory;
- `confirmed`: supported by current-entry evidence or manual confirmation;
- `candidate`: semantic reconstruction awaiting review.

Give every atomic feature one disposition: `specific-menu`, `menu-context`, `cross-page`, `no-independent-menu`, or `pending`.

Record cross-page entries as structured `externalEntries`; do not invent a menu ID. Split baseline-only menus into generic controls and unmapped business actions. Put unmapped business actions into `menuOnlyActionCandidates` so reviewers can decide whether they are extra capabilities, omitted atomic features, or secondary entries.

Keep refresh, settings, saved layout, fullscreen, and similar generic controls as baseline inventory. Do not force-map them to inflate coverage.

Human gate: review candidates, cross-page entries, non-menu capabilities, and pending items.

### 7. Validate and deliver one module

Generate the four outputs and validate the JSON package:

Use the repository-local quick validator. It only uses the Python standard library:

```powershell
$bundledPython = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe'
& $bundledPython .agents/skills/build-3dp-baseline/scripts/quick_validate.py <work-package.json>
```

Validate the reusable template in the same run when changing the contract:

```powershell
& $bundledPython .agents/skills/build-3dp-baseline/scripts/quick_validate.py `
  .agents/skills/build-3dp-baseline/assets/module-baseline-template.json `
  <work-package.json>
```

Do not depend on the system `python` command on Windows; it may resolve to the Windows Store stub.

Human gate: the product owner approves the module snapshot and decides whether it enters a formal baseline.

### 8. Assemble the full 830 baseline

Extract a module registry from the PLM product-package layer. Keep `in830Scope` tri-state: `true`, `false`, or `null`; do not turn workbook blanks into an AI decision. Register validated module work packages by their product-package `functionModuleId` values.

Run the portfolio builder after one or more module packages exist:

```powershell
$bundledPython = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe'
$packages = Get-ChildItem -LiteralPath 'src/resources/process/3dp-830-baseline/modules' -Filter '*.json' |
  Sort-Object Name |
  Select-Object -ExpandProperty FullName
& $bundledPython .agents/skills/build-3dp-baseline/scripts/build_830_index.py `
  --registry src/resources/process/3dp-830-baseline/module-registry.json `
  --output src/resources/process/3dp-830-baseline/index.json `
  --queue-output src/resources/process/3dp-830-baseline/work-queue.csv `
  $packages
```

The builder validates every module package, requires each function module to be covered once, rejects duplicate global atomic-feature IDs, and rejects conflicting semantics for the same menu ID. It reports scope-unknown modules, missing module packages, unapproved snapshots, and evidence-incomplete packages as explicit portfolio-level unresolved items.

Human gate: confirm unknown 830 scope, module ownership, snapshot approvals, and whether the portfolio may be called a formal baseline.

## Validation expectations

The validator checks schema and required collections; source, product-package, and function-baseline structure; feature/menu/status enums; menu hierarchy, source and date; relationship foreign keys; machine-level function-baseline links; bidirectional feature/menu relation consistency; structured external-entry coverage; menu-only business-action coverage; concrete relations for `specific-menu`; unresolved-item coverage; duplicate relation tuples; and confirmed-relation source consistency.

After structural validation, still perform a business review. Passing JSON checks does not prove the mapping is correct.

For portfolio assembly, `build_830_index.py` is both the validator and generator. `completion.readyForFormalBaseline` may be `true` only when scope decisions, in-scope package coverage, package approvals, and evidence completion all pass.

## Completion checklist

- [ ] Product-package boundary and owner confirmed.
- [ ] Function-baseline abstractions linked to sources.
- [ ] Atomic features all have PRD sources or explicit gaps.
- [ ] UAT status completion and evidence completion reported separately.
- [ ] Current menu inventory complete and IDs unique.
- [ ] Every feature has a menu disposition.
- [ ] Candidate and confirmed relations are distinguishable.
- [ ] Baseline-only generic controls are retained.
- [ ] Bidirectional feature-menu review is possible.
- [ ] JSON validator passes.
- [ ] CSV and Markdown exports contain unresolved items.
- [ ] Product owner has approved or explicitly left the snapshot as draft.
- [ ] Full-baseline tasks have a product-package-derived module registry.
- [ ] Every registered module package passes the v2 validator.
- [ ] Portfolio coverage, scope unknowns, approvals, and evidence completion are reported separately.
- [ ] The generated work queue reflects current package paths/status instead of copying stale source-register placeholders.
- [ ] The portfolio index does not claim `formal-baseline` while any completion gate is open.
