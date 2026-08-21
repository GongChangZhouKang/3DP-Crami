import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tokensPath = path.join(projectRoot, 'src/themes/3dplaza-plm/assets/tokens.json');
const generatedDir = path.join(projectRoot, 'apps/vue-showroom/src/generated');
const embedDir = path.join(projectRoot, 'apps/vue-showroom/dist/embed');
const targetDirs = [
  path.join(projectRoot, 'src/themes/3dplaza-plm/assets'),
  path.join(projectRoot, 'src/prototypes/3dplaza-prototype-foundation/assets'),
];

const tokens = JSON.parse(fs.readFileSync(tokensPath, 'utf8'));
fs.mkdirSync(generatedDir, { recursive: true });
fs.writeFileSync(path.join(generatedDir, 'tokens.json'), `${JSON.stringify({ generatedFrom: 'src/themes/3dplaza-plm/assets/tokens.json', version: '2.2.2', ...tokens }, null, 2)}\n`);

const p = tokens.palette;
const empty = tokens.emptyState;
const css = `:root,\n.dp-theme-root {\n` + [
  ['color-shell', p.shell], ['color-shell-start', p.shellGradientStart], ['color-shell-end', p.shellGradientEnd], ['color-primary', p.primary], ['color-primary-hover', p.primaryHover], ['color-primary-active', p.primaryActive],
  ['color-primary-disabled-bg', p.primaryDisabledBg], ['color-primary-disabled-text', p.primaryDisabledText], ['color-primary-selected', p.primarySelected],
  ['color-text-strong', p.textStrong], ['color-text', p.text], ['color-text-secondary', p.textSecondary], ['color-text-muted', p.textMuted], ['color-bg-page', p.page], ['color-bg-surface', p.surface],
  ['color-empty-icon', empty.icon], ['color-empty-icon-subtle', empty.iconSubtle], ['color-empty-text', empty.text],
  ['color-bg-header', p.header], ['color-bg-subtle', p.subtle], ['color-border', p.border], ['color-border-strong', p.borderStrong], ['color-divider', p.divider], ['color-border-subtle', p.borderSubtle],
  ['color-success', p.success], ['color-warning', p.warning], ['color-error', p.error], ['color-processing', p.processing], ['color-submitted', p.submitted], ['color-completed', p.completed],
].map(([name, value]) => `  --dp-${name}: ${String(value).toLowerCase()};`).join('\n')
  + `\n  --dp-font-family: ${tokens.typography.fontFamily};\n  --dp-font-mono: ${tokens.typography.monoFamily};\n  --dp-radius: ${tokens.radius.control};\n  --dp-control-height: ${tokens.sizes.control};\n  --dp-dialog-control-height: ${tokens.sizes.dialogControl};\n  --dp-table-header-height: ${tokens.sizes.tableHeader};\n  --dp-table-row-height: ${tokens.sizes.tableRow};\n  --dp-page-padding: ${tokens.sizes.showroomPagePadding};\n  --dp-showroom-page-padding: ${tokens.sizes.showroomPagePadding};\n  --dp-business-page-inset: ${tokens.sizes.businessPageInset};\n  --dp-sidebar-width-expanded: ${tokens.sizes.sidebar};\n  --dp-sidebar-width-collapsed: ${tokens.sizes.sidebarCollapsed};\n  --dp-global-header-height: ${tokens.sizes.globalHeader};\n  --dp-workbench-tabs-height: ${tokens.sizes.workbenchTabs};\n  --dp-showroom-header-height: ${tokens.sizes.showroomHeader};\n  --dp-object-header-height: ${tokens.sizes.objectHeader};\n  --dp-scope-toolbar-height: ${tokens.sizes.scopeToolbar};\n  --dp-local-tree-width: ${tokens.sizes.localTree};\n  --dp-dialog-tree-width: ${tokens.sizes.dialogTree};\n  --dp-dialog-title-height: ${tokens.sizes.dialogTitle};\n  --dp-empty-card-icon-size: ${empty.cardIconSize};\n  --dp-empty-table-icon-size: ${empty.tableIconSize};\n  --dp-empty-gap: ${empty.gap};\n  --dp-empty-card-top-offset: ${empty.cardTopOffset};\n  --dp-shadow-raised: ${tokens.shadows.raised};\n  --dp-shadow-overlay: ${tokens.shadows.overlay};\n  --dp-focus-ring: ${tokens.shadows.focus};\n  --dp-motion-fast: ${tokens.motion.fast};\n  --dp-motion-normal: ${tokens.motion.normal};\n  --dp-motion-overlay: ${tokens.motion.overlay};\n  --dp-easing: ${tokens.motion.easing};\n  --dp-shell-gradient: linear-gradient(343deg, ${p.shellGradientStart} 0%, ${p.shellGradientEnd} 95%);\n}\n`;
fs.writeFileSync(
  path.join(generatedDir, 'tokens.css'),
  css.replace(
    `linear-gradient(343deg, ${p.shellGradientStart} 0%, ${p.shellGradientEnd} 95%)`,
    `linear-gradient(90deg, ${p.shellGradientEnd} 0%, ${p.shellGradientStart} 100%)`,
  ),
);

if (!process.argv.includes('--tokens-only')) {
  for (const file of ['showroom.js', 'showroom.css']) {
    const source = path.join(embedDir, file);
    if (!fs.existsSync(source)) throw new Error(`Missing embed artifact: ${source}`);
    for (const targetDir of targetDirs) {
      fs.mkdirSync(targetDir, { recursive: true });
      fs.copyFileSync(source, path.join(targetDir, file));
    }
  }
}

console.log(process.argv.includes('--tokens-only') ? 'Showroom tokens synchronized.' : 'Showroom tokens and embed assets synchronized.');
