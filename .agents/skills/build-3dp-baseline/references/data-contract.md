# 3DP Module Baseline Data Contract

## Identity

- `schema`: `3dp-module-baseline-work-package`
- `schemaVersion`: `2.0.0`

## Required top-level collections

- `snapshot`
- `policy`
- `sourceRegister`
- `productPackageBaseline`
- `functionBaseline`
- `atomicFeatures`
- `menuBaseline`
- `featureMenuRelations`
- `externalEntries`
- `menuOnlyActionCandidates`
- `unresolvedItems`

## Atomic feature minimum

Each atomic feature needs `id`, `feature`, `prdSource`, `status`, `menuDisposition.disposition`, and `menuDisposition.note`.

Recommended fields include `category`, `area`, `prdRequirement`, `prdDocumentUrl`, `actualResult`, `currentEntry`, `evidencePosition`, `verifiedAt`, `verifier`, `functionBaselineIds`, `version`, `owner`, `nextVersionCandidate`, and reverse `menuRelations`.

## Function baseline minimum

Each function baseline record needs `id`, `functionModuleId`, `module`, `capability`, `sourceId`, `sourceRange`, concrete `sourceRows`, and reverse `atomicFeatureIds`. Every atomic feature should belong to exactly one stable function-baseline record for machine-level five-layer tracing.

## Menu minimum

Each menu needs a unique numeric `id`, hierarchy fields, `operation`, registered `sourceId`, sync date, menu kind, relation state, and reverse source atomic features.

## External entry minimum

Cross-page entries are not menus. Record them in `externalEntries` with a stable ID, path, entry type, source, status, affected atomic features, and a note. Do not invent an in-inventory menu ID.

## Menu-only action candidate minimum

Every baseline-only business-action menu belongs in `menuOnlyActionCandidates`. Generic controls remain baseline-only but do not enter this queue.

## Relation minimum

```json
{
  "featureId": "CA-020",
  "menuId": 665,
  "relationType": "direct-action",
  "primary": true,
  "status": "confirmed",
  "source": "current-entry"
}
```

## Non-inference rules

- Menu existence does not prove implementation.
- Implementation does not prove an independent menu exists.
- Workbook self-report does not prove UAT.
- Missing evidence does not mean no difference.
- Historical mapping IDs are never current IDs unless independently rebased and verified.

## Full 830 portfolio contracts

The module package remains the source of detailed facts. Full-baseline assembly adds two lightweight contracts instead of flattening every module into one untraceable JSON blob.

### Module registry

- `schema`: `3dp-830-module-registry`
- `schemaVersion`: `1.0.0`
- source: PLM product-package layer;
- each record needs `moduleCategoryId`, `moduleCategory`, `functionModuleId`, `functionModule`, `in830Scope`, `sourceId`, `sourceSheet`, and `sourceRow`;
- `in830Scope` is `true / false / null`; `null` is an unresolved human decision, not false;
- workbook requirement-document and scope flags are source metadata, not implementation evidence.

### Portfolio index

- `schema`: `3dp-830-baseline-index`
- `schemaVersion`: `1.0.0`
- `modulePackages` stores validated package paths, covered product-package IDs, package status, approval state, and compact metrics;
- `metrics` reports source scope, package coverage, approval, evidence, atomic-feature, menu, and relationship counts separately;
- `completion` contains explicit gates and `readyForFormalBaseline`;
- `unresolvedPortfolioItems` includes scope unknowns, missing packages, unapproved packages, and evidence-incomplete packages.
- `work-queue.csv` is a derived collaboration view: source scope plus current package status, path, approval, evidence completion, and next action. It must be regenerated with the portfolio index.

Portfolio invariants:

1. One `functionModuleId` is covered by at most one module package.
2. Atomic feature IDs are globally unique across registered packages; use module-specific prefixes.
3. Repeated menu IDs are allowed only when their full path and operation semantics are identical.
4. A pilot package may be structurally valid while the portfolio remains `draft`.
5. `formal-baseline` is forbidden until every completion gate is true.
