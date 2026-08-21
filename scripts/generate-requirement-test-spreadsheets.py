from __future__ import annotations

import csv
import re
from pathlib import Path

from openpyxl import Workbook, load_workbook
from openpyxl.comments import Comment
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.worksheet.table import Table, TableStyleInfo


ROOT = Path(__file__).resolve().parents[1]
PROTOTYPE_DIR = ROOT / "src" / "prototypes" / "1030-requirement-statistics-copy"
DOCS_DIR = PROTOTYPE_DIR / "docs"
RESOURCE_TEMPLATES_DIR = ROOT / "src" / "resources" / "templates"
SOURCE_MD = DOCS_DIR / "【3DPlaza】需求看板和统计测试用例.md"
TEMPLATE_XLSX = DOCS_DIR / "【3DPlaza】禅道测试用例导入模板.xlsx"
CASES_XLSX = DOCS_DIR / "【3DPlaza】需求看板和统计测试用例.xlsx"
TEMPLATE_CSV = DOCS_DIR / "【3DPlaza】禅道测试用例导入模板.csv"
CASES_CSV = DOCS_DIR / "【3DPlaza】需求看板和统计测试用例.csv"
RESOURCE_TEMPLATE_XLSX = RESOURCE_TEMPLATES_DIR / "华天测试用例模板(禅道).xlsx"

HEADERS = [
    "用例编号", "所属产品", "所属模块", "相关研发需求", "所属场景", "用例标题",
    "前置条件", "步骤", "预期", "实际情况", "关键词", "优先级", "用例类型",
    "适用阶段", "用例状态", "B", "R", "S", "执行人", "执行时间", "结果",
    "由谁创建", "创建日期", "最后修改者", "修改日期", "用例版本", "相关用例", "附件",
]

NOTES = {
    "用例编号": "新建用例时留空，由禅道生成。",
    "所属产品": "导入前替换为目标禅道中的产品名称及对象编号。",
    "所属模块": "使用目标禅道中的完整模块路径及对象编号。",
    "相关研发需求": "导入前关联目标禅道中已存在的研发需求。",
    "所属场景": "导入前关联目标禅道中已存在的场景。",
    "用例标题": "保留 TC-模块-序号作为文档追溯编号。",
    "前置条件": "账号、权限、对象状态、配置与测试数据，每项单独一行。",
    "步骤": "连续编号，每一步只写可执行动作；测试数据附在对应步骤后。",
    "预期": "与步骤编号一一对应，描述可观察结果。",
    "实际情况": "设计与首次导入阶段留空，执行后填写。",
    "关键词": "用于检索和回归批次管理。",
    "优先级": "当前使用 L1/L2；导入前核对目标环境枚举及含义。",
    "用例类型": "当前使用功能测试/冒烟测试；导入前核对目标环境枚举。",
    "适用阶段": "导入前核对目标环境枚举和多值格式。",
    "用例状态": "当前统一为待评审；导入前核对目标环境枚举。",
    "B": "含义未确认，留空。",
    "R": "含义未确认，留空。",
    "S": "含义未确认，留空。",
    "执行人": "首次导入留空，执行后由禅道记录。",
    "执行时间": "首次导入留空，执行后由禅道记录。",
    "结果": "首次导入留空，执行后由禅道记录。",
    "由谁创建": "系统生成，首次导入留空。",
    "创建日期": "系统生成，首次导入留空。",
    "最后修改者": "系统生成，首次导入留空。",
    "修改日期": "系统生成，首次导入留空。",
    "用例版本": "系统生成或按目标环境规则处理，首次导入留空。",
    "相关用例": "仅在目标禅道已有稳定用例编号时填写。",
    "附件": "仅在目标环境支持导入附件时填写。",
}

WIDTHS = [12, 22, 34, 24, 18, 48, 48, 62, 62, 28, 28, 10, 14, 22, 12, 8, 8, 8, 12, 20, 12, 14, 16, 14, 16, 12, 18, 28]


def clean(value: str) -> str:
    value = re.sub(r"<br\s*/?>", "\n", value, flags=re.IGNORECASE)
    value = value.replace(chr(96), "")
    return re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", value).strip()


def parse_fields(block: str) -> dict[str, str]:
    result: dict[str, str] = {}
    for raw_line in block.splitlines():
        line = raw_line.strip()
        if not line.startswith("|") or line.startswith("| ---"):
            continue
        cells = [cell.strip() for cell in line.strip("|").split("|")]
        if len(cells) == 2 and cells[0] not in {"项目", "序号"}:
            result[cells[0]] = clean(cells[1])
    return result


def parse_steps(block: str) -> tuple[str, str]:
    marker = "| 序号 | 操作步骤 | 测试数据 | 预期结果 |"
    if marker not in block:
        raise ValueError("Missing step table")
    steps: list[str] = []
    expected: list[str] = []
    for raw_line in block.split(marker, 1)[1].splitlines():
        line = raw_line.strip()
        if not line.startswith("|"):
            if steps:
                break
            continue
        if line.startswith("| ---"):
            continue
        cells = [clean(cell.strip()) for cell in line.strip("|").split("|")]
        if len(cells) != 4 or not cells[0].isdigit():
            continue
        number, action, test_data, result = cells
        step = f"{number}. {action}"
        if test_data and test_data != "不适用":
            step += f"\n   测试数据：{test_data}"
        steps.append(step)
        expected.append(f"{number}. {result}")
    if not steps or len(steps) != len(expected):
        raise ValueError("Steps and expected results are missing or mismatched")
    return "\n".join(steps), "\n".join(expected)


def parse_cases() -> list[dict[str, str]]:
    text = SOURCE_MD.read_text(encoding="utf-8")
    pattern = re.compile(
        r"^### 7\.\d+ (.+?)（(TC-[A-Z]+-\d{3})）\s*$"
        r"(.*?)(?=^### 7\.\d+ |^## 8\.)",
        flags=re.MULTILINE | re.DOTALL,
    )
    cases: list[dict[str, str]] = []
    for match in pattern.finditer(text):
        title, case_id, block = match.groups()
        fields = parse_fields(block)
        steps, expected = parse_steps(block)
        type_priority_stage = fields["用例类型 / 优先级 / 阶段"].split(" / ", 2)
        if len(type_priority_stage) != 3:
            raise ValueError(f"Invalid type/priority/stage for {case_id}")
        case_type, priority, stage = type_priority_stage
        stage = stage.replace("冒烟测试阶段、系统测试阶段", "冒烟测试阶段,系统测试阶段")
        case = {header: "" for header in HEADERS}
        case.update({
            "所属产品": "3DPlaza(#[待确认])",
            "所属模块": "/需求管理/需求看板和统计(#[待确认])",
            "相关研发需求": fields.get("相关研发需求", ""),
            "所属场景": fields.get("所属场景", ""),
            "用例标题": f"{case_id} {clean(title)}",
            "前置条件": fields.get("前置条件", ""),
            "步骤": steps,
            "预期": expected,
            "关键词": fields.get("关键词", ""),
            "优先级": priority,
            "用例类型": case_type,
            "适用阶段": stage,
            "用例状态": "待评审",
        })
        cases.append(case)
    ids = [case["用例标题"].split(" ", 1)[0] for case in cases]
    if len(cases) != 34 or len(set(ids)) != 34:
        raise ValueError(f"Expected 34 unique cases, got {len(cases)}")
    return cases


def add_validations(workbook: Workbook, sheet, max_row: int) -> None:
    enum_sheet = workbook.create_sheet("_枚举")
    enum_values = {
        "A": ["L1", "L2", "L3"],
        "B": ["功能测试", "冒烟测试"],
        "C": ["系统测试阶段", "冒烟测试阶段", "冒烟测试阶段,系统测试阶段"],
        "D": ["待评审", "正常"],
        "E": ["未执行", "通过", "失败", "阻塞"],
    }
    for column, items in enum_values.items():
        for row, item in enumerate(items, 1):
            enum_sheet[f"{column}{row}"] = item
    enum_sheet.sheet_state = "hidden"
    specifications = {
        "L": ("'_枚举'!$A$1:$A$3", "优先级"),
        "M": ("'_枚举'!$B$1:$B$2", "用例类型"),
        "N": ("'_枚举'!$C$1:$C$3", "适用阶段"),
        "O": ("'_枚举'!$D$1:$D$2", "用例状态"),
        "U": ("'_枚举'!$E$1:$E$4", "结果"),
    }
    for column, (formula, title) in specifications.items():
        validation = DataValidation(type="list", formula1=formula, allow_blank=True)
        validation.error = f"请选择允许的{title}值；如目标禅道枚举不同，请先更新模板。"
        validation.errorTitle = f"{title}值不受支持"
        validation.prompt = f"导入前请核对目标禅道允许的{title}枚举。"
        validation.promptTitle = f"填写{title}"
        validation.showErrorMessage = True
        validation.showInputMessage = True
        sheet.add_data_validation(validation)
        validation.add(f"{column}2:{column}{max_row}")


def add_instructions(workbook: Workbook, is_template: bool) -> None:
    sheet = workbook.create_sheet("填写说明")
    sheet["A1"] = "3DPlaza 禅道测试用例导入表说明"
    sheet["A1"].font = Font(size=16, bold=True, color="FFFFFF")
    sheet["A1"].fill = PatternFill("solid", fgColor="1F4E78")
    sheet.merge_cells("A1:D1")
    instructions = [
        ("文件用途", "空白导入模板" if is_template else "需求看板和统计 34 条用例导入数据"),
        ("导入前必须替换", "所属产品、所属模块、相关研发需求、所属场景中的目标禅道名称、路径及对象编号"),
        ("系统字段", "用例编号、执行记录、创建/修改信息、用例版本、B/R/S 默认留空，不得伪造"),
        ("多行字段", "前置条件、步骤、预期使用单元格内换行；步骤与预期编号必须一一对应"),
        ("CSV", "配套 CSV 使用 UTF-8 BOM 和标准 CSV 引号规则，可用于后续禅道试导"),
        ("试导要求", "先用 2～3 条用例试导，核对中文、换行、模块归属、研发需求和场景关联，再批量导入"),
    ]
    for row, (label, value) in enumerate(instructions, 3):
        sheet.cell(row, 1, label)
        sheet.cell(row, 2, value)
    sheet["A10"] = "字段"
    sheet["B10"] = "填写规则"
    for cell in sheet[10]:
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = PatternFill("solid", fgColor="4472C4")
    for row, header in enumerate(HEADERS, 11):
        sheet.cell(row, 1, header)
        sheet.cell(row, 2, NOTES[header])
    sheet.column_dimensions["A"].width = 20
    sheet.column_dimensions["B"].width = 100
    sheet.freeze_panes = "A11"
    for row in sheet.iter_rows():
        for cell in row:
            cell.alignment = Alignment(vertical="top", wrap_text=True)


def build_workbook(path: Path, cases: list[dict[str, str]], is_template: bool) -> None:
    workbook = Workbook()
    sheet = workbook.active
    sheet.title = "禅道导入"
    sheet.freeze_panes = "A2"
    sheet.sheet_view.showGridLines = False
    header_fill = PatternFill("solid", fgColor="1F4E78")
    header_font = Font(color="FFFFFF", bold=True)
    border_side = Side(style="thin", color="D9E2F3")
    border = Border(left=border_side, right=border_side, top=border_side, bottom=border_side)
    for column, (header, width) in enumerate(zip(HEADERS, WIDTHS), 1):
        cell = sheet.cell(1, column, header)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = border
        cell.comment = Comment(NOTES[header], "Codex")
        sheet.column_dimensions[cell.column_letter].width = width
    sheet.row_dimensions[1].height = 36
    rows = cases if not is_template else [{header: "" for header in HEADERS}]
    for row_number, case in enumerate(rows, 2):
        for column, header in enumerate(HEADERS, 1):
            cell = sheet.cell(row_number, column, case.get(header, ""))
            cell.alignment = Alignment(vertical="top", wrap_text=True)
            cell.border = border
        sheet.row_dimensions[row_number].height = 90 if not is_template else 40
    last_row = len(rows) + 1
    table = Table(
        displayName="ZentaoImportTemplate" if is_template else "ZentaoRequirementCases",
        ref=f"A1:AB{last_row}",
    )
    table.tableStyleInfo = TableStyleInfo(
        name="TableStyleMedium2",
        showFirstColumn=False,
        showLastColumn=False,
        showRowStripes=True,
        showColumnStripes=False,
    )
    sheet.add_table(table)
    add_validations(workbook, sheet, max(200, last_row))
    add_instructions(workbook, is_template)
    workbook.properties.title = "3DPlaza 禅道测试用例导入模板" if is_template else "3DPlaza 需求看板和统计测试用例"
    workbook.properties.subject = "禅道测试用例导入"
    workbook.properties.creator = "Codex"
    workbook.properties.description = "字段顺序依据华天测试用例模板（禅道）附录 A。"
    workbook.save(path)


def write_csv(path: Path, cases: list[dict[str, str]]) -> None:
    with path.open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=HEADERS, quoting=csv.QUOTE_MINIMAL)
        writer.writeheader()
        writer.writerows(cases)


def validate_xlsx(path: Path, expected_rows: int) -> None:
    workbook = load_workbook(path, data_only=False)
    sheet = workbook["禅道导入"]
    headers = [sheet.cell(1, column).value for column in range(1, len(HEADERS) + 1)]
    if headers != HEADERS:
        raise ValueError(f"Header mismatch in {path.name}")
    if sheet.max_row != expected_rows + 1:
        raise ValueError(f"Expected {expected_rows} data rows in {path.name}, got {sheet.max_row - 1}")
    if expected_rows > 1:
        titles = [sheet.cell(row, 6).value for row in range(2, sheet.max_row + 1)]
        if len(set(titles)) != expected_rows:
            raise ValueError(f"Duplicate titles in {path.name}")
        for row in range(2, sheet.max_row + 1):
            steps = str(sheet.cell(row, 8).value or "")
            expected = str(sheet.cell(row, 9).value or "")
            step_numbers = re.findall(r"(?m)^(\d+)\.", steps)
            expected_numbers = re.findall(r"(?m)^(\d+)\.", expected)
            if step_numbers != expected_numbers:
                raise ValueError(f"Step mismatch at row {row} in {path.name}")


def validate_csv(path: Path, expected_rows: int) -> None:
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        reader = csv.DictReader(handle)
        rows = list(reader)
    if reader.fieldnames != HEADERS:
        raise ValueError(f"Header mismatch in {path.name}")
    if len(rows) != expected_rows:
        raise ValueError(f"Expected {expected_rows} rows in {path.name}, got {len(rows)}")


def main() -> None:
    cases = parse_cases()
    build_workbook(TEMPLATE_XLSX, [], is_template=True)
    build_workbook(RESOURCE_TEMPLATE_XLSX, [], is_template=True)
    build_workbook(CASES_XLSX, cases, is_template=False)
    write_csv(TEMPLATE_CSV, [])
    write_csv(CASES_CSV, cases)
    validate_xlsx(TEMPLATE_XLSX, 1)
    validate_xlsx(RESOURCE_TEMPLATE_XLSX, 1)
    validate_xlsx(CASES_XLSX, 34)
    validate_csv(TEMPLATE_CSV, 0)
    validate_csv(CASES_CSV, 34)
    print(f"Generated template: {TEMPLATE_XLSX}")
    print(f"Generated resource template: {RESOURCE_TEMPLATE_XLSX}")
    print(f"Generated cases: {CASES_XLSX}")
    print(f"Generated template CSV: {TEMPLATE_CSV}")
    print(f"Generated cases CSV: {CASES_CSV}")
    print(f"Cases: {len(cases)}, columns: {len(HEADERS)}")


if __name__ == "__main__":
    main()
