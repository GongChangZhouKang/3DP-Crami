# 产品工作台过程资产

飞书 [PLM产品包 / 功能基线](https://hoteamsoft.feishu.cn/sheets/E6gIs2yTrhDML3tINX1cLCcNnqd) 的两级快照与生成脚本。

**这是过程数据，不是 `04`，不是 UAT。** 正式入口在知识库 `00` / `06`。

```text
workbench/
  sources/
    plm-product-package.csv
    plm-feature-baseline.csv
    status-snapshot-r11628.json
    parse-two-level.mjs
    generate-workbench.mjs
```

页脚固定：来源：飞书产品包/功能基线 revision 11628，自报，非核验。

重拉活表后先跑 `parse-two-level.mjs`，再跑 `generate-workbench.mjs` 刷新 `06` 派生视图。空值保持未知。最多两级，不把更细基线行写入知识库现状层。
