# 3DPlaza 可复用原型基座

3DPLAZA 只保留两个长期核心资产：

1. `src/themes/3dplaza-plm/DESIGN.md`：设计规则的唯一事实源。
2. 本原型基座：可运行页面、组件状态、分组导航、截图说明和规范落点的唯一参考入口。

原“3DPLAZA 单页设计系统展厅”的有效内容已经按“页面示例、设计基础、组件规范、规范治理”四个导航分组迁入本基座；旧长页结构、五类历史场景模式和第二套应用壳不再加载。

基座首页是不可关闭的使用说明页，明确两个核心资产的职责、统一使用顺序、冲突裁决和按任务进入方式；点击 3DPlaza 品牌标识可随时返回。

首页“搭建页面”直接进入“通用布局组合”；该页首次打开时默认展开布局配置，完成或关闭后收为页面右侧边缘的浮动入口。

- 原型：<http://localhost:53817/?projectId=3dplaza&p=3dplaza-prototype-foundation>
- 主规格：<http://localhost:53817/?projectId=3dplaza&p=3dplaza-prototype-foundation&spec=1>
- 设计基底：<http://localhost:53817/?projectId=3dplaza&theme=3dplaza-plm>
- 组件映射：<http://localhost:53817/?projectId=3dplaza&doc=process%2F3dplaza-ui-audit%2F10-make-design-vue-component-map.md>

## 使用说明

- [首页：两个核心资产与使用方式](http://localhost:53817/?projectId=3dplaza&p=3dplaza-prototype-foundation&page=home)

## 页面示例

- [通用列表](http://localhost:53817/?projectId=3dplaza&p=3dplaza-prototype-foundation&page=list)
- [树表工作区](http://localhost:53817/?projectId=3dplaza&p=3dplaza-prototype-foundation&page=tree-table)
- [通用布局组合](http://localhost:53817/?projectId=3dplaza&p=3dplaza-prototype-foundation&page=configurable-layout)
- [对象查看器](http://localhost:53817/?projectId=3dplaza&p=3dplaza-prototype-foundation&page=object-viewer)
- [新建/编辑弹窗](http://localhost:53817/?projectId=3dplaza&p=3dplaza-prototype-foundation&page=editor-dialog)

## 设计基础

- [色彩与主题](http://localhost:53817/?projectId=3dplaza&p=3dplaza-prototype-foundation&page=design-color)
- [字体与数字](http://localhost:53817/?projectId=3dplaza&p=3dplaza-prototype-foundation&page=design-typography)
- [布局与密度](http://localhost:53817/?projectId=3dplaza&p=3dplaza-prototype-foundation&page=design-layout)

## 组件规范

- [操作与表单](http://localhost:53817/?projectId=3dplaza&p=3dplaza-prototype-foundation&page=components-form)
- [导航与数据](http://localhost:53817/?projectId=3dplaza&p=3dplaza-prototype-foundation&page=components-data)
- [状态与反馈](http://localhost:53817/?projectId=3dplaza&p=3dplaza-prototype-foundation&page=components-feedback)
- [复合与 PLM 组件](http://localhost:53817/?projectId=3dplaza&p=3dplaza-prototype-foundation&page=components-composite)

## 规范治理

- [组件映射](http://localhost:53817/?projectId=3dplaza&p=3dplaza-prototype-foundation&page=component-mapping)
- [来源与使用边界](http://localhost:53817/?projectId=3dplaza&p=3dplaza-prototype-foundation&page=design-sources)

首页与上述 14 个参考 page 共 15 个 page，均进入 Make 页面目录和工作台页签；14 个参考 page 同时进入左侧分组菜单。外层 `page` 与 Make 页面目录双向同步；`area`、`menu`、`active`、`tabs`、`collapsed` 等普通演示状态保留在 iframe hash。

## 使用边界

- 新原型先由 `DESIGN.md` 裁决，再从本基座选择页面骨架、组件状态或截图说明。
- 本基座的四个参考分组只服务基座自身；真实业务原型按实际业务菜单组织，不复制这些参考分组。
- 109 条业务菜单继续作为信息架构示意，支持搜索、展开、选中和收藏；未绑定 page 的菜单点击不切换示例页面。
- Make → DESIGN → Vue 映射只说明跨层对应关系，不表示需要把 Make 项目全量迁移到 Vue，也不把待核实候选写成生产事实。
- 所有示例使用脱敏合成数据；测试环境账号、密码、租户、真实人员和对象数据不进入源码或文档。
- 空数据统一使用共享 `DpEmptyState`：卡片变体使用 64px 图形并从内容区顶部向下 64px 后居中；表格变体使用 40px 图形并保留表头、横向滚动和分页。
