import json
from pathlib import Path

from openpyxl import load_workbook

WORKBOOKS = {
    "atomic": Path(r"E:\需求规划\20260830\云PLM原子功能.xlsx"),
    "baseline": Path(r"E:\需求规划\20260830\云PLM功能基线.xlsx"),
    "navigation": Path(r"E:\需求规划\20260830\云PLM3DP菜单导航.xlsx"),
    "menu": Path(r"E:\Axhub_Projects\3dplaza\outputs\019fea7f-b6c5-71e3-a962-2e4e5b9ff816\menu-saved-snapshot.xlsx"),
}
OUTPUT = Path(r"E:\Axhub_Projects\3dplaza\outputs\019fea7f-b6c5-71e3-a962-2e4e5b9ff816\workbook-links.json")

results = {}
for key, path in WORKBOOKS.items():
    workbook = load_workbook(path, read_only=False, data_only=False)
    sheets = {}
    for sheet in workbook.worksheets:
        items = []
        for row in sheet.iter_rows():
            for cell in row:
                hyperlink = cell.hyperlink.target if cell.hyperlink else None
                comment = cell.comment.text if cell.comment else None
                if hyperlink or comment:
                    items.append(
                        {
                            "cell": cell.coordinate,
                            "row": cell.row,
                            "value": cell.value,
                            "hyperlink": hyperlink,
                            "comment": comment,
                        }
                    )
        sheets[sheet.title] = items
    results[key] = sheets

OUTPUT.write_text(json.dumps(results, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
print(json.dumps({key: sum(len(v) for v in sheets.values()) for key, sheets in results.items()}, ensure_ascii=False))
