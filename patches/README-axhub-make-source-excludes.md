# Axhub Make includeSource 排除补丁

上游：https://github.com/lintendo/Axhub-Make  
目标文件：`src/server/exportHtmlArchive.ts`  
配套测试：`src/server/__tests__/cloud-publishing-api.test.ts`

## 补丁

- [`axhub-make-exportHtmlArchive-source-excludes.patch`](./axhub-make-exportHtmlArchive-source-excludes.patch)  
  排除目录：`.spec`（原有）、`node_modules`、`dist`、`.vite`、`coverage`  
  遍历时直接跳过，避免先走进 `node_modules` 再过滤。
- [`axhub-make-exportHtmlArchive-source-excludes.test.patch`](./axhub-make-exportHtmlArchive-source-excludes.test.patch)  
  覆盖嵌套 `vue-app` 场景，并确认 `.spec` 排除不回退。

## 应用

```bash
cd /path/to/Axhub-Make
git apply /path/to/prototypes-crami/patches/axhub-make-exportHtmlArchive-source-excludes.patch
git apply /path/to/prototypes-crami/patches/axhub-make-exportHtmlArchive-source-excludes.test.patch
pnpm exec vitest run src/server/__tests__/cloud-publishing-api.test.ts -t "excludes nested build|can include source files while excluding spec"
```

HTML 导出与云发布共用 `collectSourceStaticFiles`，改一处两边生效。不要用导出前手工删除 `node_modules`/`dist` 代替本补丁。
