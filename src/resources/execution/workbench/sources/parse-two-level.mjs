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

function rollupStatus(counts) {
  const keys = Object.keys(counts).filter((key) => key !== '空');
  if (keys.length === 1 && !counts['空']) return keys[0];
  if (keys.length === 1 && counts['空']) return `${keys[0]}+未知`;
  if (keys.length === 0) return counts['空'] ? '未知' : '未知';
  return '混合';
}

const pkgRows = parseCsv(fs.readFileSync(path.join(dir, 'plm-product-package.csv'), 'utf8'));
const featRows = parseCsv(fs.readFileSync(path.join(dir, 'plm-feature-baseline.csv'), 'utf8'));

const categories = [];
const categoryByName = new Map();
const modules = [];
let lastCategory = '';

for (let i = 1; i < pkgRows.length; i += 1) {
  const row = pkgRows[i];
  const categoryName = String(row[1] || '').trim();
  const moduleName = String(row[3] || '').trim();
  if (categoryName) {
    lastCategory = categoryName;
    if (!categoryByName.has(categoryName)) {
      const category = { id: categories.length + 1, name: categoryName };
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

let lastL2 = '';
let lastL3 = '';
const featureMap = new Map();
const rawStatusCounts = {};

for (let i = 1; i < featRows.length; i += 1) {
  const row = featRows[i];
  if (String(row[1] || '').trim()) lastL2 = String(row[1] || '').trim();
  if (String(row[2] || '').trim()) lastL3 = String(row[2] || '').trim();
  const l2 = String(row[1] || '').trim() || lastL2;
  const l3 = String(row[2] || '').trim() || lastL3;
  const status = String(row[6] || '').trim();
  if (!l2 || !l3) continue;
  const key = `${l2}||${l3}`;
  const statusKey = status || '空';
  rawStatusCounts[statusKey] = (rawStatusCounts[statusKey] || 0) + 1;
  if (!featureMap.has(key)) {
    featureMap.set(key, {
      id: `L2-${featureMap.size + 1}`,
      moduleName: l2,
      name: l3,
      description: String(row[5] || '').trim(),
      statusCounts: {},
      sourceRow: i + 1,
      childRowCount: 0,
    });
  }
  const item = featureMap.get(key);
  item.childRowCount += 1;
  item.statusCounts[statusKey] = (item.statusCounts[statusKey] || 0) + 1;
  if (!item.description && String(row[5] || '').trim()) {
    item.description = String(row[5] || '').trim();
  }
}

const features = Array.from(featureMap.values()).map((item) => ({
  ...item,
  status: rollupStatus(item.statusCounts),
}));

const featureStatusCounts = {};
for (const item of features) {
  const key = item.status || '未知';
  featureStatusCounts[key] = (featureStatusCounts[key] || 0) + 1;
}

const snapshot = {
  revision: 11628,
  capturedAt: '2026-08-18',
  spreadsheetToken: 'E6gIs2yTrhDML3tINX1cLCcNnqd',
  sourceUrl: 'https://hoteamsoft.feishu.cn/sheets/E6gIs2yTrhDML3tINX1cLCcNnqd',
  packageSheet: { name: 'PLM产品包（模块大类、功能模块）', sheetId: 'qGAMcq' },
  featureSheet: { name: 'PLM功能基线', sheetId: '93f69b' },
  disclaimer: '来源：飞书产品包/功能基线 revision 11628，自报，非核验。空值保持未知。不是 UAT，不是正式 04 产品事实。最多两级：1级=产品包功能模块，2级=功能基线「细分功能」列。',
  packageMetrics: {
    categoryCount: categories.length,
    moduleCount: modules.length,
    in830: modules.filter((item) => item.in830Scope === 'yes').length,
    out830: modules.filter((item) => item.in830Scope === 'no').length,
    scopeUnknown: modules.filter((item) => item.in830Scope === 'unknown').length,
    reqYes: modules.filter((item) => item.hasRequirementDoc === 'yes').length,
    reqNo: modules.filter((item) => item.hasRequirementDoc === 'no').length,
    reqUnknown: modules.filter((item) => item.hasRequirementDoc === 'unknown').length,
  },
  categories,
  modules,
  featureCount: features.length,
  featureStatusCounts: { ...featureStatusCounts, total: features.length },
  rawChildRowStatusCounts: rawStatusCounts,
  features,
};

fs.writeFileSync(path.join(dir, 'status-snapshot-r11628.json'), JSON.stringify(snapshot, null, 2));
console.log(JSON.stringify({
  packageMetrics: snapshot.packageMetrics,
  featureCount: features.length,
  featureStatusCounts: snapshot.featureStatusCounts,
  sample: features.slice(0, 6),
}, null, 2));
