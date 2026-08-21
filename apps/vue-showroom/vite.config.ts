import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig(({ mode }) => {
  const requirementsEmbed = mode === 'requirements-embed';
  const embedBuild = mode === 'embed' || requirementsEmbed;
  return {
    plugins: [vue()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      port: 51721,
      strictPort: true,
      host: '0.0.0.0',
      cors: true,
    },
    define: embedBuild
      ? { 'process.env.NODE_ENV': JSON.stringify('production') }
      : undefined,
    build: embedBuild
      ? {
          outDir: requirementsEmbed ? 'dist/requirements-embed' : 'dist/embed',
          emptyOutDir: true,
          target: 'es2020',
          cssCodeSplit: false,
          lib: {
            entry: fileURLToPath(new URL(
              requirementsEmbed ? './src/requirements-statistics/embed.ts' : './src/embed.ts',
              import.meta.url,
            )),
            formats: ['es'],
            fileName: () => requirementsEmbed ? 'requirements-portal.js' : 'showroom.js',
          },
          rollupOptions: {
            output: { assetFileNames: requirementsEmbed ? 'requirements-portal.css' : 'showroom.css' },
          },
        }
      : {
          outDir: 'dist/standalone',
          emptyOutDir: true,
          target: 'es2020',
        },
  };
});
