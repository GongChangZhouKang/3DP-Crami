import { fileURLToPath, URL } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import vue from '@vitejs/plugin-vue';

function cramiPrebuiltCss(): Plugin {
  return {
    name: 'crami-prebuilt-css',
    enforce: 'pre',
    load(id) {
      const normalized = id.replace(/\\/g, '/');
      if (!normalized.includes('/@crami/ui/')) return;
      if (normalized.endsWith('.less')) return '';
      if (/\/style\/index\.(js|mjs|cjs|ts)$/.test(normalized)) return '';
    },
  };
}

export default defineConfig(({ mode }) => {
  const embedBuild = mode === 'embed';
  return {
    plugins: [cramiPrebuiltCss(), vue()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
      dedupe: ['vue'],
    },
    define: embedBuild
      ? { 'process.env.NODE_ENV': JSON.stringify('production') }
      : undefined,
    build: embedBuild
      ? {
          outDir: 'dist/embed',
          emptyOutDir: true,
          target: 'es2020',
          cssCodeSplit: false,
          lib: {
            entry: fileURLToPath(new URL('./src/requirements-statistics/embed.ts', import.meta.url)),
            formats: ['es'],
            fileName: () => 'requirements-portal.js',
          },
          rollupOptions: {
            output: {
              assetFileNames: 'requirements-portal.css',
              inlineDynamicImports: true,
              entryFileNames: 'requirements-portal.js',
            },
          },
        }
      : {
          outDir: 'dist/standalone',
          emptyOutDir: true,
          target: 'es2020',
        },
  };
});
