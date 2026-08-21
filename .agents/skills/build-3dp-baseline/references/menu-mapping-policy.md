# Menu Mapping Policy

## Authority order

1. Current menu inventory: authoritative for menu IDs and current hierarchy.
2. Current UAT entry: strongest mapping evidence.
3. Current PRD semantics: requirement evidence.
4. Historical mapping: semantic evidence only.
5. Name similarity: candidate-generation aid only.

## Mapping test

Before adding a relation, compare the business/module, full hierarchy, atomic feature verb and object, visible-action versus page-context semantics, supporting-rule semantics, and current-entry/manual evidence.

## Ambiguity handling

- Same action name in multiple paths: keep separate candidate relations until path context is confirmed.
- PRD action missing from the current inventory: use `pending` or `cross-page`; never invent an ID.
- Internal calculation or permission precedence: use `no-independent-menu`.
- One dialog implementing several rules: one direct relation plus supporting-rule relations is valid.
- Generic control: retain as `baseline-only` unless the PRD explicitly treats it as a product feature.
- Baseline-only business action: add it to `menuOnlyActionCandidates`; decide whether it is an extra capability, a missing atomic feature, or a secondary entry.
- Entry outside the current inventory: record a structured `externalEntries` item and keep the feature disposition as `cross-page`.

## Confirmation upgrade

Upgrade `candidate` to `confirmed` only when the current UAT entry identifies the menu, a product owner manually confirms the mapping, or another current authoritative source explicitly binds the atomic feature and current menu path.

Record the upgrade source as `current-entry` or `manual`.
