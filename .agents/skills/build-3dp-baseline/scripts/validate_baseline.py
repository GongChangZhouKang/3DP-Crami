#!/usr/bin/env python3
"""Validate a 3DP module baseline JSON work package using the v2 contract."""

from __future__ import annotations

import argparse
import json
import re
import sys
from collections import Counter
from pathlib import Path
from typing import Any


ALLOWED_DISPOSITIONS = {
    "specific-menu",
    "menu-context",
    "cross-page",
    "no-independent-menu",
    "pending",
}
ALLOWED_RELATION_TYPES = {"direct-action", "supporting-rule", "cross-page-entry"}
ALLOWED_RELATION_STATUS = {"confirmed", "candidate"}
ALLOWED_RELATION_SOURCES = {"current-entry", "legacy-semantic-rebase", "manual"}
ALLOWED_FEATURE_STATUSES = {
    "待核对",
    "已实现",
    "部分实现",
    "未实现",
    "无法验证",
    "超 PRD 新增",
    "口径冲突",
}
ALLOWED_MENU_KINDS = {"business-action", "generic-control"}
ALLOWED_MENU_RELATION_STATES = {"related", "baseline-only"}
ALLOWED_EXTERNAL_ENTRY_TYPES = {
    "navigation",
    "object-action",
    "standalone-page",
    "object-detail",
}
ALLOWED_EXTERNAL_ENTRY_STATUS = {"confirmed", "candidate"}
REQUIRED_COLLECTIONS = (
    "sourceRegister",
    "productPackageBaseline",
    "functionBaseline",
    "atomicFeatures",
    "menuBaseline",
    "featureMenuRelations",
    "externalEntries",
    "menuOnlyActionCandidates",
    "unresolvedItems",
)
DATE_PATTERN = re.compile(r"^\d{4}-\d{2}-\d{2}$")


def load_json(path: Path) -> dict[str, Any]:
    try:
        raw = sys.stdin.read() if str(path) == "-" else path.read_text(encoding="utf-8-sig")
        payload = json.loads(raw)
    except FileNotFoundError as exc:
        raise ValueError(f"file not found: {path}") from exc
    except json.JSONDecodeError as exc:
        raise ValueError(
            f"invalid JSON at line {exc.lineno}, column {exc.colno}: {exc.msg}"
        ) from exc
    if not isinstance(payload, dict):
        raise ValueError("top-level JSON value must be an object")
    return payload


def validate(payload: dict[str, Any]) -> list[str]:
    errors: list[str] = []

    if payload.get("schema") != "3dp-module-baseline-work-package":
        errors.append("schema must be '3dp-module-baseline-work-package'")
    if payload.get("schemaVersion") != "2.0.0":
        errors.append("schemaVersion must be '2.0.0'")
    snapshot = payload.get("snapshot")
    policy = payload.get("policy")
    if not isinstance(snapshot, dict):
        errors.append("snapshot must be an object")
    if not isinstance(policy, dict):
        errors.append("policy must be an object")
    for key in REQUIRED_COLLECTIONS:
        if not isinstance(payload.get(key), list):
            errors.append(f"{key} must be an array")

    if errors:
        return errors

    for key in ("product", "version", "module", "owner", "snapshotDate", "status"):
        if not isinstance(snapshot.get(key), str) or not snapshot.get(key, "").strip():
            errors.append(f"snapshot.{key} must be a non-empty string")
    if isinstance(snapshot.get("snapshotDate"), str) and not DATE_PATTERN.match(
        snapshot["snapshotDate"]
    ):
        errors.append("snapshot.snapshotDate must use YYYY-MM-DD")

    for key in ("menuIdAuthority", "legacyMappingUse"):
        if not isinstance(policy.get(key), str) or not policy.get(key, "").strip():
            errors.append(f"policy.{key} must be a non-empty string")
    for key in (
        "implementationStatusDoesNotImplyMenu",
        "menuExistenceDoesNotImplyImplementation",
        "genericControlsAreBaselineOnlyByDefault",
    ):
        if not isinstance(policy.get(key), bool):
            errors.append(f"policy.{key} must be boolean")

    sources = payload["sourceRegister"]
    product_package = payload["productPackageBaseline"]
    function_baseline = payload["functionBaseline"]
    features = payload["atomicFeatures"]
    menus = payload["menuBaseline"]
    relations = payload["featureMenuRelations"]
    external_entries = payload["externalEntries"]
    menu_only_candidates = payload["menuOnlyActionCandidates"]
    unresolved_items = payload["unresolvedItems"]

    if not sources:
        errors.append("sourceRegister must not be empty")
    if not product_package:
        errors.append("productPackageBaseline must not be empty")
    if not function_baseline:
        errors.append("functionBaseline must not be empty")

    source_ids: set[str] = set()
    for index, source in enumerate(sources):
        prefix = f"sourceRegister[{index}]"
        if not isinstance(source, dict):
            errors.append(f"{prefix} must be an object")
            continue
        source_id = source.get("id")
        if not isinstance(source_id, str) or not source_id.strip():
            errors.append(f"{prefix}.id must be a non-empty string")
            continue
        if source_id in source_ids:
            errors.append(f"duplicate source id: {source_id}")
        source_ids.add(source_id)
        for required in (
            "type",
            "title",
            "version",
            "location",
            "factLayer",
            "authority",
            "limitations",
        ):
            if not isinstance(source.get(required), str) or not source.get(required, "").strip():
                errors.append(f"{prefix}.{required} must be a non-empty string")

    function_module_ids: set[int] = set()
    for index, record in enumerate(product_package):
        prefix = f"productPackageBaseline[{index}]"
        if not isinstance(record, dict):
            errors.append(f"{prefix} must be an object")
            continue
        for required in ("moduleCategoryId", "functionModuleId"):
            value = record.get(required)
            if not isinstance(value, int) or isinstance(value, bool):
                errors.append(f"{prefix}.{required} must be an integer")
        if isinstance(record.get("functionModuleId"), int):
            function_module_ids.add(record["functionModuleId"])
        for required in ("moduleCategory", "functionModule", "owner"):
            if not isinstance(record.get(required), str) or not record.get(required, "").strip():
                errors.append(f"{prefix}.{required} must be a non-empty string")
        if not isinstance(record.get("in830Scope"), bool):
            errors.append(f"{prefix}.in830Scope must be boolean")

    feature_ids: set[str] = set()
    menu_ids: set[int] = set()
    disposition_by_feature: dict[str, str] = {}
    feature_menu_relation_keys: dict[str, set[tuple[str, int, str]]] = {}
    feature_function_baseline_ids: dict[str, set[str]] = {}

    for index, feature in enumerate(features):
        prefix = f"atomicFeatures[{index}]"
        if not isinstance(feature, dict):
            errors.append(f"{prefix} must be an object")
            continue
        feature_id = feature.get("id")
        if not isinstance(feature_id, str) or not feature_id.strip():
            errors.append(f"{prefix}.id must be a non-empty string")
            continue
        if feature_id in feature_ids:
            errors.append(f"duplicate feature id: {feature_id}")
        feature_ids.add(feature_id)
        for required in ("feature", "prdSource", "status"):
            if required not in feature:
                errors.append(f"{prefix}.{required} is required")
        if feature.get("status") not in ALLOWED_FEATURE_STATUSES:
            errors.append(f"{prefix}.status has invalid value: {feature.get('status')!r}")
        for field in ("actualResult", "currentEntry", "evidencePosition", "verifiedAt", "verifier"):
            if field in feature and not isinstance(feature.get(field), str):
                errors.append(f"{prefix}.{field} must be a string")
        if feature.get("verifiedAt") and not DATE_PATTERN.match(feature["verifiedAt"]):
            errors.append(f"{prefix}.verifiedAt must use YYYY-MM-DD")
        baseline_ids = feature.get("functionBaselineIds")
        if not isinstance(baseline_ids, list) or not baseline_ids:
            errors.append(f"{prefix}.functionBaselineIds must be a non-empty array")
            feature_function_baseline_ids[feature_id] = set()
        else:
            feature_function_baseline_ids[feature_id] = {
                value for value in baseline_ids if isinstance(value, str)
            }
            if len(feature_function_baseline_ids[feature_id]) != len(baseline_ids):
                errors.append(f"{prefix}.functionBaselineIds must contain unique strings")
        menu_disposition = feature.get("menuDisposition")
        if not isinstance(menu_disposition, dict):
            errors.append(f"{prefix}.menuDisposition must be an object")
            continue
        disposition = menu_disposition.get("disposition")
        if disposition not in ALLOWED_DISPOSITIONS:
            errors.append(
                f"{prefix}.menuDisposition.disposition has invalid value: {disposition!r}"
            )
        else:
            disposition_by_feature[feature_id] = disposition
        if (
            not isinstance(menu_disposition.get("note"), str)
            or not menu_disposition.get("note", "").strip()
        ):
            errors.append(f"{prefix}.menuDisposition.note must be a non-empty string")
        reverse_relations = feature.get("menuRelations")
        if not isinstance(reverse_relations, list):
            errors.append(f"{prefix}.menuRelations must be an array")
            feature_menu_relation_keys[feature_id] = set()
        else:
            reverse_keys: set[tuple[str, int, str]] = set()
            for relation in reverse_relations:
                if not isinstance(relation, dict):
                    errors.append(f"{prefix}.menuRelations entries must be objects")
                    continue
                key = (relation.get("featureId"), relation.get("menuId"), relation.get("relationType"))
                if isinstance(key[0], str) and isinstance(key[1], int) and isinstance(key[2], str):
                    reverse_keys.add(key)
            feature_menu_relation_keys[feature_id] = reverse_keys

    function_baseline_ids: set[str] = set()
    baseline_feature_counter: Counter[str] = Counter()
    baseline_features_by_id: dict[str, set[str]] = {}
    for index, record in enumerate(function_baseline):
        prefix = f"functionBaseline[{index}]"
        if not isinstance(record, dict):
            errors.append(f"{prefix} must be an object")
            continue
        record_id = record.get("id")
        if not isinstance(record_id, str) or not record_id.strip():
            errors.append(f"{prefix}.id must be a non-empty string")
            continue
        if record_id in function_baseline_ids:
            errors.append(f"duplicate function baseline id: {record_id}")
        function_baseline_ids.add(record_id)
        for required in ("module", "capability", "atomicPrefix", "sourceRange"):
            if not isinstance(record.get(required), str) or not record.get(required, "").strip():
                errors.append(f"{prefix}.{required} must be a non-empty string")
        if record.get("functionModuleId") not in function_module_ids:
            errors.append(
                f"{prefix}.functionModuleId references unknown product-package function module: "
                f"{record.get('functionModuleId')!r}"
            )
        if record.get("sourceId") not in source_ids:
            errors.append(f"{prefix}.sourceId references unknown source: {record.get('sourceId')!r}")
        source_rows = record.get("sourceRows")
        if not isinstance(source_rows, list) or not source_rows or not all(
            isinstance(row, int) and not isinstance(row, bool) and row > 0 for row in source_rows
        ):
            errors.append(f"{prefix}.sourceRows must be a non-empty array of positive integers")
        atomic_ids = record.get("atomicFeatureIds")
        if not isinstance(atomic_ids, list) or not atomic_ids:
            errors.append(f"{prefix}.atomicFeatureIds must be a non-empty array")
            baseline_features_by_id[record_id] = set()
        else:
            atomic_id_set = {value for value in atomic_ids if isinstance(value, str)}
            baseline_features_by_id[record_id] = atomic_id_set
            if len(atomic_id_set) != len(atomic_ids):
                errors.append(f"{prefix}.atomicFeatureIds must contain unique strings")
            for feature_id in atomic_id_set:
                baseline_feature_counter[feature_id] += 1
                if feature_id not in feature_ids:
                    errors.append(f"{prefix}.atomicFeatureIds references unknown feature: {feature_id!r}")

    for feature_id in feature_ids:
        count = baseline_feature_counter[feature_id]
        if count != 1:
            errors.append(f"feature {feature_id} must belong to exactly one function baseline, found {count}")
        expected_ids = {
            baseline_id
            for baseline_id, atomic_ids in baseline_features_by_id.items()
            if feature_id in atomic_ids
        }
        if feature_function_baseline_ids.get(feature_id, set()) != expected_ids:
            errors.append(
                f"feature {feature_id} functionBaselineIds mismatch: "
                f"expected {sorted(expected_ids)}, got {sorted(feature_function_baseline_ids.get(feature_id, set()))}"
            )

    menu_reverse_relation_keys: dict[int, set[tuple[str, int, str]]] = {}
    menu_kind_by_id: dict[int, str] = {}
    menu_relation_state_by_id: dict[int, str] = {}
    for index, menu in enumerate(menus):
        prefix = f"menuBaseline[{index}]"
        if not isinstance(menu, dict):
            errors.append(f"{prefix} must be an object")
            continue
        menu_id = menu.get("id")
        if not isinstance(menu_id, int) or isinstance(menu_id, bool):
            errors.append(f"{prefix}.id must be an integer")
            continue
        if menu_id in menu_ids:
            errors.append(f"duplicate menu id: {menu_id}")
        menu_ids.add(menu_id)
        if not isinstance(menu.get("operation"), str) or not menu.get("operation", "").strip():
            errors.append(f"{prefix}.operation must be a non-empty string")
        for required in ("business", "level1", "level2"):
            if not isinstance(menu.get(required), str) or not menu.get(required, "").strip():
                errors.append(f"{prefix}.{required} must be a non-empty string")
        for optional in ("level3", "level4"):
            if optional in menu and not isinstance(menu.get(optional), str):
                errors.append(f"{prefix}.{optional} must be a string")
        if menu.get("sourceId") not in source_ids:
            errors.append(f"{prefix}.sourceId references unknown source: {menu.get('sourceId')!r}")
        if not isinstance(menu.get("syncDate"), str) or not DATE_PATTERN.match(menu.get("syncDate", "")):
            errors.append(f"{prefix}.syncDate must use YYYY-MM-DD")
        menu_kind = menu.get("menuKind")
        relation_state = menu.get("relationState")
        if menu_kind not in ALLOWED_MENU_KINDS:
            errors.append(f"{prefix}.menuKind has invalid value: {menu_kind!r}")
        if relation_state not in ALLOWED_MENU_RELATION_STATES:
            errors.append(f"{prefix}.relationState has invalid value: {relation_state!r}")
        menu_kind_by_id[menu_id] = menu_kind
        menu_relation_state_by_id[menu_id] = relation_state
        reverse_relations = menu.get("sourceAtomicFeatures")
        if not isinstance(reverse_relations, list):
            errors.append(f"{prefix}.sourceAtomicFeatures must be an array")
            menu_reverse_relation_keys[menu_id] = set()
        else:
            reverse_keys: set[tuple[str, int, str]] = set()
            for relation in reverse_relations:
                if not isinstance(relation, dict):
                    errors.append(f"{prefix}.sourceAtomicFeatures entries must be objects")
                    continue
                key = (relation.get("featureId"), relation.get("menuId"), relation.get("relationType"))
                if isinstance(key[0], str) and isinstance(key[1], int) and isinstance(key[2], str):
                    reverse_keys.add(key)
            menu_reverse_relation_keys[menu_id] = reverse_keys

    relation_keys: set[tuple[str, int, str]] = set()
    relation_feature_ids: set[str] = set()
    relation_keys_by_feature: dict[str, set[tuple[str, int, str]]] = {}
    relation_keys_by_menu: dict[int, set[tuple[str, int, str]]] = {}
    for index, relation in enumerate(relations):
        prefix = f"featureMenuRelations[{index}]"
        if not isinstance(relation, dict):
            errors.append(f"{prefix} must be an object")
            continue
        feature_id = relation.get("featureId")
        menu_id = relation.get("menuId")
        relation_type = relation.get("relationType")
        status = relation.get("status")
        source = relation.get("source")
        if feature_id not in feature_ids:
            errors.append(f"{prefix}.featureId references unknown feature: {feature_id!r}")
        else:
            relation_feature_ids.add(feature_id)
        if menu_id not in menu_ids:
            errors.append(f"{prefix}.menuId references unknown menu: {menu_id!r}")
        if relation_type not in ALLOWED_RELATION_TYPES:
            errors.append(f"{prefix}.relationType has invalid value: {relation_type!r}")
        if status not in ALLOWED_RELATION_STATUS:
            errors.append(f"{prefix}.status has invalid value: {status!r}")
        if source not in ALLOWED_RELATION_SOURCES:
            errors.append(f"{prefix}.source has invalid value: {source!r}")
        if not isinstance(relation.get("primary"), bool):
            errors.append(f"{prefix}.primary must be boolean")
        if status == "confirmed" and source == "legacy-semantic-rebase":
            errors.append(
                f"{prefix}: confirmed relation cannot use legacy-semantic-rebase as its source"
            )
        if (
            isinstance(feature_id, str)
            and isinstance(menu_id, int)
            and isinstance(relation_type, str)
        ):
            key = (feature_id, menu_id, relation_type)
            if key in relation_keys:
                errors.append(f"duplicate relation tuple: {key}")
            relation_keys.add(key)
            relation_keys_by_feature.setdefault(feature_id, set()).add(key)
            relation_keys_by_menu.setdefault(menu_id, set()).add(key)

    for feature_id, disposition in disposition_by_feature.items():
        if disposition == "specific-menu" and feature_id not in relation_feature_ids:
            errors.append(f"feature {feature_id} has specific-menu disposition but no relation")

    for feature_id in feature_ids:
        expected = relation_keys_by_feature.get(feature_id, set())
        actual = feature_menu_relation_keys.get(feature_id, set())
        if actual != expected:
            errors.append(
                f"feature {feature_id} menuRelations mismatch: expected {sorted(expected)}, got {sorted(actual)}"
            )

    for menu_id in menu_ids:
        expected = relation_keys_by_menu.get(menu_id, set())
        actual = menu_reverse_relation_keys.get(menu_id, set())
        if actual != expected:
            errors.append(
                f"menu {menu_id} sourceAtomicFeatures mismatch: expected {sorted(expected)}, got {sorted(actual)}"
            )
        expected_state = "related" if expected else "baseline-only"
        if menu_relation_state_by_id.get(menu_id) != expected_state:
            errors.append(
                f"menu {menu_id} relationState must be {expected_state!r} based on relation table"
            )

    external_entry_ids: set[str] = set()
    external_feature_ids: set[str] = set()
    for index, entry in enumerate(external_entries):
        prefix = f"externalEntries[{index}]"
        if not isinstance(entry, dict):
            errors.append(f"{prefix} must be an object")
            continue
        entry_id = entry.get("id")
        if not isinstance(entry_id, str) or not entry_id.strip():
            errors.append(f"{prefix}.id must be a non-empty string")
        elif entry_id in external_entry_ids:
            errors.append(f"duplicate external entry id: {entry_id}")
        else:
            external_entry_ids.add(entry_id)
        for required in ("name", "path", "note"):
            if not isinstance(entry.get(required), str) or not entry.get(required, "").strip():
                errors.append(f"{prefix}.{required} must be a non-empty string")
        if entry.get("entryType") not in ALLOWED_EXTERNAL_ENTRY_TYPES:
            errors.append(f"{prefix}.entryType has invalid value: {entry.get('entryType')!r}")
        if entry.get("status") not in ALLOWED_EXTERNAL_ENTRY_STATUS:
            errors.append(f"{prefix}.status has invalid value: {entry.get('status')!r}")
        if entry.get("sourceId") not in source_ids:
            errors.append(f"{prefix}.sourceId references unknown source: {entry.get('sourceId')!r}")
        entry_feature_ids = entry.get("featureIds")
        if not isinstance(entry_feature_ids, list) or not entry_feature_ids:
            errors.append(f"{prefix}.featureIds must be a non-empty array")
            continue
        for feature_id in entry_feature_ids:
            if feature_id not in feature_ids:
                errors.append(f"{prefix}.featureIds references unknown feature: {feature_id!r}")
            else:
                external_feature_ids.add(feature_id)
                if disposition_by_feature.get(feature_id) != "cross-page":
                    errors.append(f"{prefix}: feature {feature_id} must have cross-page disposition")

    expected_external_feature_ids = {
        feature_id
        for feature_id, disposition in disposition_by_feature.items()
        if disposition == "cross-page"
    }
    if external_feature_ids != expected_external_feature_ids:
        errors.append(
            "externalEntries feature coverage mismatch: "
            f"expected {sorted(expected_external_feature_ids)}, got {sorted(external_feature_ids)}"
        )

    candidate_menu_ids: set[int] = set()
    for index, candidate in enumerate(menu_only_candidates):
        prefix = f"menuOnlyActionCandidates[{index}]"
        if not isinstance(candidate, dict):
            errors.append(f"{prefix} must be an object")
            continue
        menu_id = candidate.get("menuId")
        if menu_id not in menu_ids:
            errors.append(f"{prefix}.menuId references unknown menu: {menu_id!r}")
            continue
        if menu_id in candidate_menu_ids:
            errors.append(f"duplicate menu-only action candidate: {menu_id}")
        candidate_menu_ids.add(menu_id)
        if menu_kind_by_id.get(menu_id) != "business-action":
            errors.append(f"{prefix}.menuId must reference a business-action menu")
        if relation_keys_by_menu.get(menu_id):
            errors.append(f"{prefix}.menuId must not have a feature-menu relation")
        if candidate.get("reviewState") != "candidate":
            errors.append(f"{prefix}.reviewState must be 'candidate'")
        for required in ("menuPath", "operation", "reason"):
            if not isinstance(candidate.get(required), str) or not candidate.get(required, "").strip():
                errors.append(f"{prefix}.{required} must be a non-empty string")

    expected_candidate_menu_ids = {
        menu_id
        for menu_id in menu_ids
        if menu_kind_by_id.get(menu_id) == "business-action" and not relation_keys_by_menu.get(menu_id)
    }
    if candidate_menu_ids != expected_candidate_menu_ids:
        errors.append(
            "menuOnlyActionCandidates coverage mismatch: "
            f"expected {sorted(expected_candidate_menu_ids)}, got {sorted(candidate_menu_ids)}"
        )

    unresolved_feature_ids: set[str] = set()
    for index, item in enumerate(unresolved_items):
        prefix = f"unresolvedItems[{index}]"
        if not isinstance(item, dict):
            errors.append(f"{prefix} must be an object")
            continue
        for required in ("id", "itemType", "featureId", "featureName", "resolutionGate"):
            if not isinstance(item.get(required), str) or not item.get(required, "").strip():
                errors.append(f"{prefix}.{required} must be a non-empty string")
        feature_id = item.get("featureId")
        if feature_id not in feature_ids:
            errors.append(f"{prefix}.featureId references unknown feature: {feature_id!r}")
        else:
            unresolved_feature_ids.add(feature_id)
        issue_types = item.get("issueTypes")
        if not isinstance(issue_types, list) or not issue_types or not all(
            isinstance(value, str) and value.strip() for value in issue_types
        ):
            errors.append(f"{prefix}.issueTypes must be a non-empty array of strings")

    expected_unresolved_feature_ids = {
        feature["id"]
        for feature in features
        if disposition_by_feature.get(feature["id"]) == "pending"
        or not feature.get("evidencePosition")
    }
    if not expected_unresolved_feature_ids.issubset(unresolved_feature_ids):
        errors.append(
            "unresolvedItems must cover pending and missing-evidence features: missing "
            f"{sorted(expected_unresolved_feature_ids - unresolved_feature_ids)}"
        )

    return errors


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "work_package",
        type=Path,
        help="Path to a v2 module baseline JSON file, or '-' to read JSON from stdin",
    )
    args = parser.parse_args()

    try:
        payload = load_json(args.work_package)
    except ValueError as exc:
        print(f"[FAIL] {exc}", file=sys.stderr)
        return 1

    errors = validate(payload)
    if errors:
        print(f"[FAIL] {len(errors)} validation error(s):", file=sys.stderr)
        for error in errors:
            print(f"  - {error}", file=sys.stderr)
        return 1

    print(
        "[OK] valid 3DP baseline package: "
        f"{len(payload['atomicFeatures'])} features, "
        f"{len(payload['menuBaseline'])} menus, "
        f"{len(payload['featureMenuRelations'])} relations"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
