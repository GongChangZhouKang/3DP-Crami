import json
import re
from pathlib import Path

from docx import Document
from pypdf import PdfReader

ROOTS = [
    Path(r"E:\Axhub_Projects\3dplaza\src\resources\云PLM历史文档\10产品需求"),
    Path(r"E:\知识库\云PLM知识库"),
]
OUTPUT = Path(r"E:\Axhub_Projects\3dplaza\outputs\019fea7f-b6c5-71e3-a962-2e4e5b9ff816\binary-prd-matches.json")
PATTERN = re.compile(r"模板管理|模板对象|产品库模板|知识库模板|存储库模板|图文档模板")


def extract_docx(path: Path):
    document = Document(path)
    chunks = []
    for paragraph in document.paragraphs:
        text = paragraph.text.strip()
        if text:
            style = paragraph.style.name if paragraph.style else ""
            chunks.append({"kind": "paragraph", "style": style, "text": text})
    for table_index, table in enumerate(document.tables, start=1):
        for row_index, row in enumerate(table.rows, start=1):
            text = " | ".join(cell.text.strip().replace("\n", " / ") for cell in row.cells)
            if text.strip(" |"):
                chunks.append({"kind": "table", "table": table_index, "row": row_index, "text": text})
    props = document.core_properties
    meta = {
        "title": props.title,
        "subject": props.subject,
        "author": props.author,
        "last_modified_by": props.last_modified_by,
        "created": props.created.isoformat() if props.created else None,
        "modified": props.modified.isoformat() if props.modified else None,
        "revision": props.revision,
    }
    return meta, chunks


def extract_pdf(path: Path):
    reader = PdfReader(path)
    chunks = []
    for page_number, page in enumerate(reader.pages, start=1):
        text = page.extract_text() or ""
        for line_number, line in enumerate(text.splitlines(), start=1):
            line = line.strip()
            if line:
                chunks.append({"kind": "page-line", "page": page_number, "line": line_number, "text": line})
    meta = dict(reader.metadata or {})
    return meta, chunks


results = []
for root in ROOTS:
    for path in sorted(root.rglob("*")):
        if not path.is_file() or path.suffix.lower() not in {".docx", ".pdf"}:
            continue
        try:
            if path.suffix.lower() == ".docx":
                meta, chunks = extract_docx(path)
            else:
                meta, chunks = extract_pdf(path)
            matches = []
            for index, chunk in enumerate(chunks):
                if PATTERN.search(chunk["text"]):
                    before = chunks[max(0, index - 2):index]
                    after = chunks[index + 1:index + 3]
                    matches.append({"context_before": before, "match": chunk, "context_after": after})
            if matches:
                results.append({"path": str(path), "metadata": meta, "matches": matches})
        except Exception as exc:
            results.append({"path": str(path), "error": f"{type(exc).__name__}: {exc}"})

OUTPUT.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
print(json.dumps({"matched_files": len([r for r in results if r.get('matches')]), "errored_files": len([r for r in results if r.get('error')])}, ensure_ascii=False))
