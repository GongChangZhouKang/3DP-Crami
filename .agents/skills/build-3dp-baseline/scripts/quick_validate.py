#!/usr/bin/env python3
"""Run the repository-local, standard-library-only baseline validator."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from validate_baseline import load_json, validate


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("work_packages", nargs="+", type=Path)
    args = parser.parse_args()

    failed = False
    for path in args.work_packages:
        try:
            payload = load_json(path)
        except ValueError as exc:
            failed = True
            print(f"[FAIL] {path}: {exc}", file=sys.stderr)
            continue

        errors = validate(payload)
        if errors:
            failed = True
            print(f"[FAIL] {path}: {len(errors)} validation error(s)", file=sys.stderr)
            for error in errors:
                print(f"  - {error}", file=sys.stderr)
            continue

        print(
            f"[OK] {path}: "
            f"{len(payload['atomicFeatures'])} features, "
            f"{len(payload['menuBaseline'])} menus, "
            f"{len(payload['featureMenuRelations'])} relations, "
            f"{len(payload['externalEntries'])} external entries"
        )

    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
