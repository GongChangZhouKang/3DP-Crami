import { copyFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const appRoot = fileURLToPath(new URL('..', import.meta.url));
const dist = resolve(appRoot, 'dist/embed');
const target = resolve(appRoot, '../../src/prototypes/1030-requirement-statistics-copy-copy2/assets');

mkdirSync(target, { recursive: true });
copyFileSync(resolve(dist, 'requirements-portal.js'), resolve(target, 'requirements-portal.js'));
copyFileSync(resolve(dist, 'requirements-portal.css'), resolve(target, 'requirements-portal.css'));
console.log(`Synced embed assets to ${target}`);
