import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    const n = text[i + 1];
    if (quoted) {
      if (c === '"' && n === '"') {
        cell += '"';
        i += 1;
      } else if (c === '"') {
        quoted = false;
      } else {
        cell += c;
      }
    } else if (c === '"') {
      quoted = true;
    } else if (c === ',') {
      row.push(cell);
      cell = '';
    } else if (c === '\r') {
      continue;
    } else if (c === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += c;
    }
  }
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function triFromSheet(value) {
  const text = String(value || '').trim();
  if (text === '是') return 'yes';
  if (text === '否') return 'no';
  return 'unknown';
}

const pkgRows = parseCsv(fs.readFileSync(path.join(dir, 'plm-product-package-r11628.csv'), 'utf8'));
const featRows = parseCsv(fs.readFileSync(path.join(dir, 'plm-feature-baseline-r11628.csv'), 'utf8'));

const categories = [];
const categoryByName = new Map();
const modules = [];
let lastCategory = '';
let lastCategoryId = 0;

for (let i = 1; i < pkgRows.length; i += 1) {
  const row = pkgRows[i];
  const categoryName = String(row[1] || '').trim();
  const moduleName = String(row[3] || '').trim();
  if (categoryName) {
    lastCategory = categoryName;
    if (!categoryByName.has(categoryName)) {
      lastCategoryId += 1;
      const category = { id: lastCategoryId, name: categoryName };
      categoryByName.set(categoryName, category);
      categories.push(category);
    }
  }
  if (!moduleName) continue;
  const category = categoryByName.get(lastCategory);
  if (!category) continue;
  const moduleId = Number.parseInt(String(row[2] || '').trim(), 10) || modules.length + 1;
  modules.push({
    id: `FM-${moduleId}`,
    categoryId: category.id,
    category: category.name,
    moduleId,
    name: moduleName,
    description: String(row[4] || '').trim(),
    in830Scope: triFromSheet(row[6]),
    hasRequirementDoc: triFromSheet(row[7]),
    owner: String(row[8] || '').trim(),
    sourceRow: i + 1,
  });
}

const packageMetrics = {
  categoryCount: categories.length,
  moduleCount: modules.length,
  in830: modules.filter((item) => item.in830Scope === 'yes').length,
  out830: modules.filter((item) => item.in830Scope === 'no').length,
  scopeUnknown: modules.filter((item) => item.in830Scope === 'unknown').length,
  reqYes: modules.filter((item) => item.hasRequirementDoc === 'yes').length,
  reqNo: modules.filter((item) => item.hasRequirementDoc === 'no').length,
  reqUnknown: modules.filter((item) => item.hasRequirementDoc === 'unknown').length,
};

let lastL2 = '';
let lastL3 = '';
const features = [];
const statusCounts = {};
for (let i = 1; i < featRows.length; i += 1) {
  const row = featRows[i];
  if (String(row[1] || '').trim()) lastL2 = String(row[1] || '').trim();
  if (String(row[2] || '').trim()) lastL3 = String(row[2] || '').trim();
  const l2 = String(row[1] || '').trim() || lastL2;
  const l3 = String(row[2] || '').trim() || lastL3;
  const detail = String(row[3] || '').trim() || String(row[4] || '').trim();
  const status = String(row[6] || '').trim();
  if (!l2 && !l3 && !detail && !status) continue;
  const key = status || '空';
  statusCounts[key] = (statusCounts[key] || 0) + 1;
  features.push({
    id: `BF-${features.length + 1}`,
    moduleName: l2,
    name: l3 && detail && detail !== l3 ? `${l3} / ${detail}` : (l3 || detail),
    status,
    sourceRow: i + 1,
  });
}

const snapshot = {
  revision: 11628,
  capturedAt: '2026-08-18',
  spreadsheetToken: 'E6gIs2yTrhDML3tINX1cLCcNnqd',
  packageSheet: { name: 'PLM产品包（模块大类、功能模块）', sheetId: 'qGAMcq', range: 'A1:L138' },
  featureSheet: { name: 'PLM功能基线', sheetId: '93f69b', usedRange: 'A1:L2816' },
  disclaimer: '作战室暂定口径，来源自报。空值保持未知。不是 UAT，不是正式 04 产品事实。',
  packageMetrics,
  categories,
  modules,
  featureStatusCounts: {
    ...statusCounts,
    total: features.length,
  },
  features,
};

fs.writeFileSync(path.join(dir, 'baseline-r11628.json'), JSON.stringify(snapshot));
console.log(JSON.stringify({
  packageMetrics,
  featureStatusCounts: snapshot.featureStatusCounts,
  tooling: modules.filter((item) => /工装|分类/.test(item.name)),
  featureSample: features.slice(0, 4),
}, null, 2));
