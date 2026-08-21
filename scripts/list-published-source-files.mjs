#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCE_EXCLUDED_DIR_NAMES = new Set([
  '.spec',
  'node_modules',
  'dist',
  '.vite',
  'coverage',
]);
const SOURCE_EXCLUDED_FILE_NAMES = new Set([
  'manifest.json',
]);

function shouldExcludeSourceFile(relativePath) {
  const normalizedPath = relativePath.split(path.sep).join('/');
  const segments = normalizedPath.split('/').filter(Boolean);
  if (segments.some((segment) => SOURCE_EXCLUDED_DIR_NAMES.has(segment.toLowerCase()))) {
    return true;
  }
  const fileName = (segments[segments.length - 1] || '').toLowerCase();
  return SOURCE_EXCLUDED_FILE_NAMES.has(fileName) || /\.spec(?:\.|$)/iu.test(fileName);
}

function listFilesRecursive(rootDir, baseDir = rootDir) {
  if (!fs.existsSync(rootDir) || !fs.statSync(rootDir).isDirectory()) return [];
  const files = [];
  for (const entry of fs.readdirSync(rootDir, { withFileTypes: true })) {
    const fullPath = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      if (SOURCE_EXCLUDED_DIR_NAMES.has(entry.name.toLowerCase())) continue;
      files.push(...listFilesRecursive(fullPath, baseDir));
      continue;
    }
    if (entry.isFile()) files.push(path.relative(baseDir, fullPath));
  }
  return files.sort((a, b) => a.localeCompare(b));
}

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const prototypeName = process.argv[2] || '1030-requirement-statistics-copy-copy2';
const sourceDir = path.join(projectRoot, 'src', 'prototypes', prototypeName);
const files = listFilesRecursive(sourceDir)
  .filter((relativePath) => !shouldExcludeSourceFile(relativePath))
  .map((relativePath) => relativePath.split(path.sep).join('/'));

const vueFiles = files.filter((file) => file.startsWith('vue-app/') && file.endsWith('.vue'));
const blocked = files.filter((file) => /(^|\/)(node_modules|dist|\.vite|coverage)(\/|$)/u.test(file));
const required = [
  'vue-app/package.json',
  'vue-app/pnpm-lock.yaml',
  'vue-app/.npmrc',
  'index.tsx',
];
const missingRequired = required.filter((file) => !files.includes(file));

const report = {
  prototype: prototypeName,
  sourceRoot: `src/prototypes/${prototypeName}`,
  fileCount: files.length,
  vueAppVueCount: vueFiles.length,
  vueFiles,
  missingRequired,
  blocked,
};

console.log(JSON.stringify(report, null, 2));

if (vueFiles.length === 0 || missingRequired.length > 0 || blocked.length > 0) {
  process.exit(1);
}
