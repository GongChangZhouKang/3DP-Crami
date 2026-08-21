import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(root, 'apps/vue-showroom/src/foundation/navigation.json');
const source = JSON.parse(fs.readFileSync(file, 'utf8'));
const items = source.items ?? [];
const errors = [];
const ids = new Set();
const templates = new Set([
  'dashboard', 'entity-list', 'tree-table', 'object-workbench',
  'edit-form', 'project-wbs', 'admin-tree-detail', 'settings-monitor',
]);

if (items.length !== 110) errors.push(`Expected 110 menu records, received ${items.length}`);
for (const item of items) {
  if (ids.has(item.id)) errors.push(`Duplicate id: ${item.id}`);
  ids.add(item.id);
  if (!templates.has(item.template)) errors.push(`Invalid template for ${item.id}`);
  if (!['business', 'admin'].includes(item.area)) errors.push(`Invalid area for ${item.id}`);
}

const business = items.filter((item) => item.area === 'business');
const admin = items.filter((item) => item.area === 'admin');
if (business.length !== 38) errors.push(`Expected 38 business records, received ${business.length}`);
if (admin.length !== 72) errors.push(`Expected 72 admin records, received ${admin.length}`);
if (new Set(business.map((item) => item.level1)).size !== 5) errors.push('Business level-one group count must be 5');
if (new Set(admin.map((item) => item.level1)).size !== 5) errors.push('Admin level-one group count must be 5');

if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Foundation navigation READY: 110 records, 5 business groups, 5 admin groups, 8 templates.');
}
