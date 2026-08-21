import json
from pathlib import Path

from docx import Document

path = Path(r"E:\Axhub_Projects\3dplaza\src\resources\云PLM历史文档\10产品需求\PM需求规格\交付物管理\【PLM自研项目一期】产品需求规格说明书_交付物管理（TCL审核版本）V1.3.docx")
doc = Document(path)

out = {
    "path": str(path),
    "headings": [
        {"style": p.style.name if p.style else "", "text": p.text.strip()}
        for p in doc.paragraphs
        if p.text.strip() and p.style and p.style.name.startswith("Heading")
    ],
    "tables": {},
}

for table_number in (4, 7, 13):
    table = doc.tables[table_number - 1]
    out["tables"][str(table_number)] = [
        [cell.text.strip().replace("\n", " / ") for cell in row.cells]
        for row in table.rows
    ]

print(json.dumps(out, ensure_ascii=False, indent=2))
