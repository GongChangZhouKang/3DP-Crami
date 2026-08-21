#!/usr/bin/env python3
"""Assemble validated 3DP module work packages into a portfolio-level 830 index."""

from __future__ import annotations

import argparse
import csv
import json
import sys
from collections import Counter
from pathlib import Path
from typing import Any

from validate_baseline import load_json, validate


REGISTRY_SCHEMA = "3dp-830-module-registry"
INDEX_SCHEMA = "3dp-830-baseline-index"
INDEX_SCHEMA_VERSION = "1.0.0"
APPROVED_STATUSES = {"approved", "formal-baseline", "baseline-approved"}


def load_registry(path: Path) -> dict[str, Any]:
    try:
        payload = json.loads(path.read_text(encoding="utf-8-sig"))
    except FileNotFoundError as exc:
        raise ValueError(f"registry not found: {path}") from exc
    except json.JSONDecodeError as exc:
        raise ValueError(
            f"invalid registry JSON at line {exc.lineno}, column {exc.colno}: {exc.msg}"
        ) from exc

    if not isinstance(payload, dict):
        raise ValueError("registry top-level value must be an object")
    if payload.get("schema") != REGISTRY_SCHEMA:
        raise ValueError(f"registry schema must be {REGISTRY_SCHEMA!r}")
    if not isinstance(payload.get("modules"), list):
        raise ValueError("registry.modules must be an array")
    return payload


def normalized_path(path: Path, base: Path) -> str:
    try:
        return path.resolve().relative_to(base.resolve()).as_posix()
    except ValueError:
        return path.resolve().as_posix()


def relation_metric(package: dict[str, Any], status: str) -> int:
    metrics = package.get("metrics")
    key = "confirmedRelations" if status == "confirmed" else "candidateRelations"
    if isinstance(metrics, dict) and isinstance(metrics.get(key), int):
        return metrics[key]
    return sum(
        1
        for relation in package.get("featureMenuRelations", [])
        if isinstance(relation, dict) and relation.get("status") == status
    )


def evidence_count(package: dict[str, Any]) -> int:
    metrics = package.get("metrics")
    if isinstance(metrics, dict) and isinstance(metrics.get("evidencePositionRecorded"), int):
        return metrics["evidencePositionRecorded"]
    return sum(
        1
        for feature in package.get("atomicFeatures", [])
        if isinstance(feature, dict) and str(feature.get("evidencePosition") or "").strip()
    )


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--registry", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--queue-output", type=Path)
    parser.add_argument("work_packages", nargs="+", type=Path)
    args = parser.parse_args()

    try:
        registry = load_registry(args.registry)
    except ValueError as exc:
        print(f"[FAIL] {exc}", file=sys.stderr)
        return 1

    registry_modules = registry["modules"]
    registry_by_function_id: dict[int, dict[str, Any]] = {}
    registry_category_names: dict[int, str] = {}
    registry_errors: list[str] = []
    for index, record in enumerate(registry_modules):
        prefix = f"registry.modules[{index}]"
        if not isinstance(record, dict):
            registry_errors.append(f"{prefix} must be an object")
            continue
        function_id = record.get("functionModuleId")
        category_id = record.get("moduleCategoryId")
        if not isinstance(function_id, int) or function_id <= 0:
            registry_errors.append(f"{prefix}.functionModuleId must be a positive integer")
            continue
        if function_id in registry_by_function_id:
            registry_errors.append(f"duplicate registry functionModuleId: {function_id}")
        registry_by_function_id[function_id] = record
        if not isinstance(category_id, int) or category_id <= 0:
            registry_errors.append(f"{prefix}.moduleCategoryId must be a positive integer")
        else:
            name = str(record.get("moduleCategory") or "")
            previous = registry_category_names.setdefault(category_id, name)
            if previous != name:
                registry_errors.append(
                    f"moduleCategoryId {category_id} has conflicting names: {previous!r} / {name!r}"
                )

    if registry_errors:
        print(f"[FAIL] registry has {len(registry_errors)} validation error(s)", file=sys.stderr)
        for error in registry_errors:
            print(f"  - {error}", file=sys.stderr)
        return 1

    workspace_root = Path.cwd()
    packages: list[dict[str, Any]] = []
    covered_function_ids: set[int] = set()
    covered_category_ids: set[int] = set()
    global_feature_ids: dict[str, str] = {}
    global_menu_records: dict[int, tuple[str, str]] = {}
    assembly_errors: list[str] = []
    aggregate = Counter()

    for package_path in args.work_packages:
        try:
            package = load_json(package_path)
        except ValueError as exc:
            assembly_errors.append(str(exc))
            continue
        package_errors = validate(package)
        if package_errors:
            assembly_errors.append(
                f"{package_path}: {len(package_errors)} module-package validation error(s)"
            )
            assembly_errors.extend(f"{package_path}: {error}" for error in package_errors)
            continue

        snapshot = package["snapshot"]
        module_name = str(snapshot.get("module") or "")
        if snapshot.get("product") != "3DP" or str(snapshot.get("version")) != "830":
            assembly_errors.append(f"{package_path}: snapshot must target 3DP / 830")

        package_function_ids: set[int] = set()
        package_category_ids: set[int] = set()
        for record in package["productPackageBaseline"]:
            function_id = record.get("functionModuleId")
            category_id = record.get("moduleCategoryId")
            if function_id not in registry_by_function_id:
                assembly_errors.append(
                    f"{package_path}: unknown functionModuleId {function_id!r}"
                )
                continue
            registry_record = registry_by_function_id[function_id]
            if category_id != registry_record.get("moduleCategoryId"):
                assembly_errors.append(
                    f"{package_path}: functionModuleId {function_id} has moduleCategoryId "
                    f"{category_id!r}, expected {registry_record.get('moduleCategoryId')!r}"
                )
            if str(record.get("functionModule") or "") != str(
                registry_record.get("functionModule") or ""
            ):
                assembly_errors.append(
                    f"{package_path}: functionModuleId {function_id} name mismatch"
                )
            package_function_ids.add(function_id)
            if isinstance(category_id, int):
                package_category_ids.add(category_id)

        overlap = covered_function_ids & package_function_ids
        if overlap:
            assembly_errors.append(
                f"{package_path}: function modules already covered by another package: {sorted(overlap)}"
            )
        covered_function_ids.update(package_function_ids)
        covered_category_ids.update(package_category_ids)

        for feature in package["atomicFeatures"]:
            feature_id = feature["id"]
            existing = global_feature_ids.get(feature_id)
            if existing is not None:
                assembly_errors.append(
                    f"duplicate global atomic feature ID {feature_id!r}: {existing} / {package_path}"
                )
            else:
                global_feature_ids[feature_id] = str(package_path)

        for menu in package["menuBaseline"]:
            menu_id = menu["id"]
            signature = (
                " / ".join(
                    str(menu.get(key) or "")
                    for key in ("business", "level1", "level2", "level3", "level4")
                ),
                str(menu.get("operation") or ""),
            )
            existing_signature = global_menu_records.get(menu_id)
            if existing_signature is not None and existing_signature != signature:
                assembly_errors.append(
                    f"menu ID {menu_id} conflicts across packages: "
                    f"{existing_signature!r} / {signature!r}"
                )
            global_menu_records[menu_id] = signature

        feature_count = len(package["atomicFeatures"])
        menu_count = len(package["menuBaseline"])
        relation_count = len(package["featureMenuRelations"])
        evidence_recorded = evidence_count(package)
        confirmed_relations = relation_metric(package, "confirmed")
        candidate_relations = relation_metric(package, "candidate")
        status = str(snapshot.get("status") or "draft")
        package_record = {
            "module": module_name,
            "owner": snapshot.get("owner"),
            "snapshotDate": snapshot.get("snapshotDate"),
            "status": status,
            "approved": status in APPROVED_STATUSES or status.endswith("-approved"),
            "path": normalized_path(package_path, workspace_root),
            "moduleCategoryIds": sorted(package_category_ids),
            "functionModuleIds": sorted(package_function_ids),
            "metrics": {
                "atomicFeatures": feature_count,
                "menus": menu_count,
                "relations": relation_count,
                "confirmedRelations": confirmed_relations,
                "candidateRelations": candidate_relations,
                "externalEntries": len(package["externalEntries"]),
                "menuOnlyActionCandidates": len(package["menuOnlyActionCandidates"]),
                "unresolvedItems": len(package["unresolvedItems"]),
                "evidencePositionRecorded": evidence_recorded,
                "evidenceCompletionRate": round(
                    evidence_recorded / feature_count, 4
                )
                if feature_count
                else 0,
            },
        }
        packages.append(package_record)
        aggregate.update(
            {
                "atomicFeatures": feature_count,
                "menus": menu_count,
                "relations": relation_count,
                "confirmedRelations": confirmed_relations,
                "candidateRelations": candidate_relations,
                "externalEntries": len(package["externalEntries"]),
                "menuOnlyActionCandidates": len(package["menuOnlyActionCandidates"]),
                "unresolvedItems": len(package["unresolvedItems"]),
                "evidencePositionRecorded": evidence_recorded,
            }
        )

    if assembly_errors:
        print(f"[FAIL] assembly has {len(assembly_errors)} validation error(s)", file=sys.stderr)
        for error in assembly_errors:
            print(f"  - {error}", file=sys.stderr)
        return 1

    in_scope_ids = {
        record["functionModuleId"]
        for record in registry_modules
        if record.get("in830Scope") is True
    }
    unknown_scope_ids = {
        record["functionModuleId"]
        for record in registry_modules
        if record.get("in830Scope") is None
    }
    uncovered_in_scope_ids = in_scope_ids - covered_function_ids
    evidence_complete_packages = sum(
        1
        for package in packages
        if package["metrics"]["evidencePositionRecorded"]
        == package["metrics"]["atomicFeatures"]
    )
    approved_packages = sum(1 for package in packages if package["approved"])

    unresolved_portfolio_items: list[dict[str, Any]] = []
    if unknown_scope_ids:
        unresolved_portfolio_items.append(
            {
                "id": "PORTFOLIO-SCOPE-UNKNOWN",
                "issueType": "scope-unknown",
                "functionModuleIds": sorted(unknown_scope_ids),
                "resolutionGate": "产品负责人确认这些功能模块是否属于 830 范围",
            }
        )
    if uncovered_in_scope_ids:
        unresolved_portfolio_items.append(
            {
                "id": "PORTFOLIO-PACKAGE-MISSING",
                "issueType": "missing-module-package",
                "functionModuleIds": sorted(uncovered_in_scope_ids),
                "resolutionGate": "为每个 830 范围功能模块登记所属模块工作包",
            }
        )
    for package in packages:
        if not package["approved"]:
            unresolved_portfolio_items.append(
                {
                    "id": f"PORTFOLIO-APPROVAL-{package['module']}",
                    "issueType": "module-package-not-approved",
                    "module": package["module"],
                    "packagePath": package["path"],
                    "resolutionGate": "产品负责人批准模块快照或明确保留为草案",
                }
            )
        if package["metrics"]["evidencePositionRecorded"] < package["metrics"]["atomicFeatures"]:
            unresolved_portfolio_items.append(
                {
                    "id": f"PORTFOLIO-EVIDENCE-{package['module']}",
                    "issueType": "module-evidence-incomplete",
                    "module": package["module"],
                    "recorded": package["metrics"]["evidencePositionRecorded"],
                    "total": package["metrics"]["atomicFeatures"],
                    "packagePath": package["path"],
                    "resolutionGate": "补齐证据位置，或由产品负责人明确批准证据不完整的阶段快照",
                }
            )

    ready_for_formal_baseline = (
        not unknown_scope_ids
        and not uncovered_in_scope_ids
        and approved_packages == len(packages)
        and evidence_complete_packages == len(packages)
    )

    portfolio = {
        "schema": INDEX_SCHEMA,
        "schemaVersion": INDEX_SCHEMA_VERSION,
        "snapshot": {
            "product": "3DP",
            "version": "830",
            "snapshotDate": registry.get("snapshot", {}).get("snapshotDate"),
            "status": "formal-baseline" if ready_for_formal_baseline else "draft",
        },
        "policy": {
            "modulePackagesMustPassV2Validator": True,
            "functionModuleCoveredOnce": True,
            "atomicFeatureIdsGloballyUnique": True,
            "duplicateMenuIdsMustHaveIdenticalSemantics": True,
            "sourceSelfReportDoesNotImplyImplementation": True,
        },
        "registry": {
            "path": normalized_path(args.registry, workspace_root),
            "schema": registry.get("schema"),
            "schemaVersion": registry.get("schemaVersion"),
            "sourceRegister": registry.get("sourceRegister", []),
        },
        "metrics": {
            "moduleCategories": len(registry_category_names),
            "functionModules": len(registry_modules),
            "in830Scope": len(in_scope_ids),
            "outOf830Scope": sum(
                1 for record in registry_modules if record.get("in830Scope") is False
            ),
            "scopeUnknown": len(unknown_scope_ids),
            "modulePackagesRegistered": len(packages),
            "moduleCategoriesCovered": len(covered_category_ids),
            "functionModulesCovered": len(covered_function_ids),
            "in830FunctionModulesCovered": len(in_scope_ids & covered_function_ids),
            "in830CoverageRate": round(
                len(in_scope_ids & covered_function_ids) / len(in_scope_ids), 4
            )
            if in_scope_ids
            else 0,
            "approvedModulePackages": approved_packages,
            "evidenceCompleteModulePackages": evidence_complete_packages,
            **dict(aggregate),
        },
        "completion": {
            "scopeDecisionsComplete": not unknown_scope_ids,
            "modulePackageCoverageComplete": not uncovered_in_scope_ids,
            "allModulePackagesApproved": approved_packages == len(packages),
            "allModuleEvidenceComplete": evidence_complete_packages == len(packages),
            "readyForFormalBaseline": ready_for_formal_baseline,
        },
        "modulePackages": sorted(packages, key=lambda item: item["moduleCategoryIds"]),
        "unresolvedPortfolioItems": unresolved_portfolio_items,
    }

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(
        json.dumps(portfolio, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    if args.queue_output is not None:
        package_by_function_id = {
            function_id: package
            for package in packages
            for function_id in package["functionModuleIds"]
        }
        queue_headers = [
            "moduleCategoryId",
            "模块大类",
            "functionModuleId",
            "功能模块",
            "是否830范围",
            "是否有需求文档",
            "负责人",
            "来源行",
            "当前工作包状态",
            "工作包路径",
            "工作包已批准",
            "证据完成率",
            "下一步",
        ]
        args.queue_output.parent.mkdir(parents=True, exist_ok=True)
        with args.queue_output.open("w", encoding="utf-8-sig", newline="") as handle:
            writer = csv.writer(handle)
            writer.writerow(queue_headers)
            for record in registry_modules:
                function_id = record["functionModuleId"]
                package = package_by_function_id.get(function_id)
                in_scope = record.get("in830Scope")
                if package is not None:
                    status = package["status"]
                    path = package["path"]
                    approved = "是" if package["approved"] else "否"
                    evidence_rate = f"{package['metrics']['evidenceCompletionRate']:.1%}"
                    if package["approved"] and package["metrics"]["evidenceCompletionRate"] == 1:
                        next_action = "保持模块包与来源同步"
                    elif package["metrics"]["evidenceCompletionRate"] < 1:
                        next_action = "补齐模块证据并申请快照批准"
                    else:
                        next_action = "申请产品负责人批准模块快照"
                elif in_scope is True:
                    status = "not-started"
                    path = ""
                    approved = "否"
                    evidence_rate = ""
                    next_action = "创建并校验模块工作包"
                elif in_scope is None:
                    status = "scope-pending"
                    path = ""
                    approved = "否"
                    evidence_rate = ""
                    next_action = "先确认是否属于 830 范围"
                else:
                    status = "out-of-830"
                    path = ""
                    approved = "不适用"
                    evidence_rate = ""
                    next_action = "不进入 830 组合；范围变化时重新确认"
                writer.writerow(
                    [
                        record.get("moduleCategoryId"),
                        record.get("moduleCategory"),
                        function_id,
                        record.get("functionModule"),
                        "是" if in_scope is True else "否" if in_scope is False else "待确认",
                        "是"
                        if record.get("hasRequirementDocument") is True
                        else "否"
                        if record.get("hasRequirementDocument") is False
                        else "待确认",
                        record.get("owner"),
                        record.get("sourceRow"),
                        status,
                        path,
                        approved,
                        evidence_rate,
                        next_action,
                    ]
                )
    print(
        f"[OK] {args.output}: {len(packages)} packages, "
        f"{len(covered_function_ids)}/{len(in_scope_ids)} in-scope function modules covered, "
        f"formal={ready_for_formal_baseline}"
        + (f", queue={args.queue_output}" if args.queue_output is not None else "")
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
