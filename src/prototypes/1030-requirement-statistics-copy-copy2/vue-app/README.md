# Crami 需求门户隔离工程

这是 `1030-requirement-statistics-copy-copy2` 的研发可查看源码，不是 Axhub Make 的 React 标注壳。Make 含源码导出时，本目录会进入 `source/vue-app/`。

- Vue `3.2.37` + `@crami/ui@2.0.542-beta.27`
- `#page=home` 完整性迁移页
- `#page=statistics` 重点 Crami 验证页
- 构建：`npx pnpm@10.20.0 build:embed`
- 产物同步到同原型 `../assets/`
- 本目录保持独立 pnpm / `.npmrc`，不加入仓库根 workspace
- 维护本目录源码，不要手改 `../assets/requirements-portal.*`

`.npmrc` 第一轮使用开发提供的原始 registry 全文，未改成 scoped registry。
