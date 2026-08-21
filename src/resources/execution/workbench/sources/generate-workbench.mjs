import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../../../../');
const kb = path.join(root, 'src/resources/knowledge-base/云PLM-3DPlaza');
const snap = JSON.parse(fs.readFileSync(path.join(here, 'status-snapshot-r11628.json'), 'utf8'));

function triLabel(v) {
  if (v === 'yes') return '是';
  if (v === 'no') return '否';
  return '未知';
}

const prd03ByModule = {
  用户登录: ['主框架', '运行时主框架'],
  身份切换: ['集团化', '运行时主框架'],
  消息通知: ['运行时主框架'],
  全局搜索: ['运行时主框架'],
  个人设置: ['运行时主框架'],
  管理后台: ['主框架'],
  页面加载: ['运行时主框架', '通用对象查看器'],
  组织机构: ['集团化'],
  权限管理: ['集团化'],
  业务定制: ['业务建模'],
  集团化: ['集团化'],
  首页工作台: ['首页和统计看板'],
  统计门户: ['首页和统计看板'],
  产品工作区: ['容器管理'],
  知识库: ['容器管理'],
  图文档管理: ['图文档管理'],
  图文档模板管理: ['图文档管理'],
  物料管理: ['零组件管理'],
  BOM管理: ['BOM管理', '位号'],
  产品型谱管理: ['型谱管理', '型谱查询'],
  分类设计: ['分类管理'],
  分类应用: ['分类管理'],
  变更管理: ['变更管理'],
};

const extra03 = ['优化功能需求/PLMBASE迭代', '优化功能需求/PLMBASE迭代-2025', '优化功能需求/PLM功能需求规格说明书2026', '优化功能需求/批量下载', '优化功能需求/复制粘贴逻辑梳理'];

const kb04 = new Set(['分类设计', '分类应用']);
const kb05 = new Set(['分类设计', '分类应用']);

const prototypes = [
  { id: 'zhanghang-830-feature-workbench-copy', name: '3DPlaza 产品基线中心', modules: ['分类设计', '分类应用'], note: '全量目录原型；事实样板仅分类管理' },
  { id: 'zhanghang-830-feature-workbench-copy-copy', name: '产品基线中心副本', modules: ['分类设计', '分类应用'], note: '副本，不另作权威' },
  { id: 'bom-reverse-filter-dialogs', name: 'BOM 反向查询筛选弹窗', modules: ['BOM管理'], note: '反向查询筛选改版' },
  { id: '1030-requirement-statistics', name: '1030 需求看板和统计', modules: ['需求管理', '我的原始需求', '我的产品需求', '首页工作台'], note: '首页需求卡 + 统计门户' },
  { id: '1030-requirement-statistics-copy', name: '1030 需求看板副本', modules: ['需求管理'], note: '副本' },
  { id: 'ai-rd-war-room', name: 'AI 驱动产品研发作战室', modules: [], note: '内部研发工作台，不映射业务模块' },
  { id: 'ai-product-rd-command-center', name: '产品研发 Command Center', modules: [], note: '作战室变体' },
  { id: '3dplaza-prototype-foundation', name: '3DPlaza 原型地基', modules: ['页面加载'], note: '壳层与导航，不是业务模块' },
  { id: 'beginner-guide', name: '新手指引', modules: [], note: '工具页' },
  { id: 'annotation-demo', name: '标注演示', modules: [], note: '工具页' },
  { id: 'touch-and-talk-annotation-demo', name: '点选讲解标注', modules: [], note: '工具页' },
];

const scenarios = [
  { name: '工装设计与管理', kind: '业务场景', url: 'https://hoteamsoft.feishu.cn/docx/L77Wd8aaMo3v3VxwkOCcIey3n5f', parse: '工装设计与管理-业务场景解析', modules: ['工装申请', '工装设计数据管理', '工装入库', '工装归类', '分类设计', '分类应用'] },
  { name: '模具设计与管理', kind: '业务场景', url: 'https://www.feishu.cn/docx/EU5DdV4Z2o18o7xuWMjcrC7tnrh', parse: '模具设计与管理-业务场景解析', modules: ['工装申请', '工装设计数据管理'] },
  { name: '需求管理', kind: '业务场景', url: 'https://hoteamsoft.feishu.cn/docx/RAF1dnLmLoTXnCx5bivcyl3Unsg', parse: '需求管理-业务场景解析', modules: ['需求管理', '我的原始需求', '我的产品需求'] },
  { name: '项目管理', kind: '业务场景', url: 'https://hoteamsoft.feishu.cn/docx/E6RSdOJMhoC66HxOAcacjUHGnQc', parse: '项目管理-业务场景解析', modules: ['我的项目', '项目中心', '项目计划管理'] },
  { name: '工艺设计', kind: '业务场景', url: 'https://hoteamsoft.feishu.cn/docx/HCrhdiQUEorHZQxlOwFc5vzLnSe', parse: '工艺设计-业务场景解析', modules: ['工艺路线管理', '工艺过程管理', '工艺卡片编制与设计'] },
  { name: '产品研发数据管理', kind: '业务场景', url: 'https://hoteamsoft.feishu.cn/docx/NsbqdAon1osGArxj2vocpJKXnCd', parse: '产品研发数据管理-业务场景解析', modules: ['物料管理', 'BOM管理', '图文档管理', '变更管理'] },
  { name: '产品研发数据管理 V0.4', kind: '业务场景', url: 'https://hoteamsoft.feishu.cn/docx/INvCdpkzDoJyPmxIP4icYYQ9nOo', parse: '产品研发数据管理V0.4-业务场景解析', modules: ['物料管理', 'BOM管理', '图文档管理'] },
  { name: '云PLM配置手册', kind: '配置场景', url: 'https://hoteamsoft.feishu.cn/docx/XvKkddQQkor17jx0FwXcjj5CnSR', parse: '云PLM配置手册-业务场景解析', modules: ['组织机构', '权限管理', '业务定制'] },
];

const disclaimer = '> 来源：飞书产品包/功能基线 revision 11628，自报，非核验。空值保持未知。最多两级。';

const genericObjects = [
  { obj: '零组件', modules: ['物料管理'], kb01: '有', kb02: '待确认', kb04: '无' },
  { obj: '图文档', modules: ['图文档管理'], kb01: '有', kb02: '待确认', kb04: '无' },
  { obj: '产品结构/BOM', modules: ['BOM管理'], kb01: '有', kb02: '待确认', kb04: '无' },
  { obj: '产品上下文与容器', modules: ['产品工作区', '知识库'], kb01: '有', kb02: '待确认', kb04: '无' },
  { obj: '视图', modules: ['BOM管理'], kb01: '有', kb02: '待确认', kb04: '无' },
  { obj: '产品族与型谱', modules: ['产品型谱管理'], kb01: '有', kb02: '待确认', kb04: '无' },
  { obj: '产品配置', modules: ['产品配置管理', '配置变量定义'], kb01: '有', kb02: '待确认', kb04: '无' },
  { obj: '分类与属性', modules: ['分类设计', '分类应用'], kb01: '有', kb02: '有', kb04: '部分确认' },
  { obj: '变更对象', modules: ['变更管理'], kb01: '有', kb02: '待确认', kb04: '无' },
];

function protoFor(name) {
  return prototypes.filter((p) => p.modules.includes(name));
}

function scnFor(name) {
  return scenarios.filter((s) => s.modules.includes(name));
}

function clarify(name) {
  const hits = prd03ByModule[name];
  const scns = scnFor(name);
  const parts = [];
  if (hits?.length) parts.push(`有03：${hits.join('、')}`);
  if (scns.length) parts.push(`有场景：${scns.map((s) => s.name).join('、')}`);
  return parts.join('；') || '无03/无场景';
}

function protoLabel(name) {
  const hits = protoFor(name);
  if (!hits.length) return '无原型';
  return hits.map((p) => p.id).join('、');
}

function verifyLabel(name) {
  return kb04.has(name) ? '有核验（分类管理部分确认）' : '无核验';
}

function planLabel(name) {
  return kb05.has(name) ? '有05草案' : '无规划文件';
}

const out06 = path.join(kb, '06-视图与AI应用');
fs.mkdirSync(path.join(out06, '环节状态'), { recursive: true });
fs.mkdirSync(path.join(out06, '对照'), { recursive: true });
fs.mkdirSync(path.join(out06, '业务场景解析'), { recursive: true });

const m = snap.packageMetrics;
const fsc = snap.featureStatusCounts;

let board = `---
title: PLM产品工作台
document_type: 派生视图
status: 派生
generated: 2026-08-18
source_revision: 11628
---

# PLM产品工作台

入口说明见 [[00-知识库说明/PLM产品工作台]]。现状口径见 [[00-知识库说明/现状澄清口径]]。

${disclaimer}

## 现状澄清摘要

| 指标 | 数量 |
|---|---|
| 模块大类 | ${m.categoryCount} |
| 1 级功能模块 | ${m.moduleCount} |
| 当前迭代有 | ${m.in830} |
| 当前迭代无 | ${m.out830} |
| 范围未知 | ${m.scopeUnknown} |
| 需求已分析 | ${m.reqYes} |
| 需求未分析 | ${m.reqNo} |
| 需求未知 | ${m.reqUnknown} |
| 2 级细分功能 | ${snap.featureCount} |
| 2 级已实现（自报，含汇总） | ${fsc['已实现'] || 0} |
| 2 级未实现 | ${fsc['未实现'] || 0} |
| 2 级部分实现 | ${fsc['部分实现'] || 0} |
| 2 级未规划 | ${fsc['未规划'] || 0} |
| 2 级混合（下级状态不一致） | ${fsc['混合'] || 0} |
| 2 级未知 | ${(fsc['未知'] || 0) + (fsc['已实现+未知'] || 0)} |

「混合」表示该 2 级下更细行状态不一致，已收束到两级，不展开更细行。

`;

for (const cat of snap.categories) {
  const mods = snap.modules.filter((x) => x.categoryId === cat.id);
  board += `## ${cat.name}\n\n`;
  board += `| 1级模块 | 当前迭代 | 需求已分析 | 开发现状(2级自报) | 原文澄清 | 规划 | 原型 | 核验 |\n|---|---|---|---|---|---|---|---|\n`;
  for (const mod of mods) {
    const feats = snap.features.filter((f) => f.moduleName === mod.name);
    const statusSummary = feats.length
      ? feats.reduce((acc, f) => {
          acc[f.status] = (acc[f.status] || 0) + 1;
          return acc;
        }, {})
      : { 无2级: 1 };
    const statusText = Object.entries(statusSummary).map(([k, v]) => `${k}${v}`).join(' / ');
    board += `| ${mod.name} | ${triLabel(mod.in830Scope)} | ${triLabel(mod.hasRequirementDoc)} | ${statusText} | ${clarify(mod.name)} | ${planLabel(mod.name)} | ${protoLabel(mod.name)} | ${verifyLabel(mod.name)} |\n`;
  }
  board += '\n';
}

board += `## 增量 PRD（跨模块）\n\n优化功能需求目录下的解析不对应单一 1 级模块：${extra03.join('；')}。\n`;

fs.writeFileSync(path.join(out06, 'PLM产品工作台.md'), board, 'utf8');

let l2 = `---
title: 规划功能环节状态-2级
document_type: 派生视图
status: 派生
generated: 2026-08-18
source_revision: 11628
---

# 2 级细分功能（开发自报）

1 级 = 产品包功能模块。2 级 = 功能基线「细分功能」列。状态为自报，禁止写入 04。

${disclaimer}

`;

for (const cat of snap.categories) {
  const mods = snap.modules.filter((x) => x.categoryId === cat.id);
  const block = [];
  for (const mod of mods) {
    const feats = snap.features.filter((f) => f.moduleName === mod.name);
    if (!feats.length) continue;
    for (const f of feats) {
      const counts = Object.entries(f.statusCounts).map(([k, v]) => `${k}:${v}`).join(', ');
      block.push(`| ${mod.name} | ${f.name} | ${f.status} | ${f.childRowCount} | ${counts} |`);
    }
  }
  if (!block.length) continue;
  l2 += `## ${cat.name}\n\n| 1级模块 | 2级细分功能 | 收束状态 | 下级行数 | 下级状态计数 |\n|---|---|---|---|---|\n${block.join('\n')}\n\n`;
}

fs.writeFileSync(path.join(out06, '环节状态/规划功能环节状态.md'), l2, 'utf8');

let match = `---
title: 需求匹配度对照
document_type: 派生视图
status: 派生
generated: 2026-08-18
---

# 需求匹配度

对照「产品包是否有需求文档」与知识库 \`03\`。这是原始需求澄清，不是实现结论。

${disclaimer}

| 1级模块 | 表：需求已分析 | 知识库03 | 判断 |
|---|---|---|---|
`;

for (const mod of snap.modules) {
  const has03 = Boolean(prd03ByModule[mod.name]);
  const analyzed = mod.hasRequirementDoc;
  let judge = '待确认';
  if (analyzed === 'yes' && has03) judge = '表称已分析，03已入库';
  else if (analyzed === 'yes' && !has03) judge = '表称已分析，分析材料未入库';
  else if ((analyzed === 'no' || analyzed === 'unknown') && has03) judge = '登记不一致';
  else if (analyzed === 'no' && !has03) judge = '需求未分析';
  else judge = '需求未知且无03';
  match += `| ${mod.name} | ${triLabel(analyzed)} | ${has03 ? prd03ByModule[mod.name].join('、') : '无'} | ${judge} |\n`;
}
fs.writeFileSync(path.join(out06, '对照/需求匹配度.md'), match, 'utf8');

let generic = `---
title: 通识满足度对照
document_type: 派生视图
status: 派生
generated: 2026-08-18
---

# 通识满足度

按对象走 01 / 02 /（有则）04。无 04 时实现满足度写无法验证。不把基线自报写成通识已满足。

${disclaimer}

| 行业对象 | 01 | 02 | 04 | 对照1级模块 | 实现满足度 |
|---|---|---|---|---|---|
`;
for (const row of genericObjects) {
  const impl = row.kb04 === '部分确认' ? '部分确认（仅分类，证据位置待补）' : '无法验证';
  generic += `| ${row.obj} | ${row.kb01} | ${row.kb02} | ${row.kb04} | ${row.modules.join('、')} | ${impl} |\n`;
}
generic += `\n平台类模块（主框架、查看器、首页、集团化、业务建模）进非 PDM 对象域，不在上表强行对应单一行业对象。\n`;
fs.writeFileSync(path.join(out06, '对照/通识满足度.md'), generic, 'utf8');

let plan = `---
title: 规划与核验对照
document_type: 派生视图
status: 派生
generated: 2026-08-18
---

# 规划与核验

规划读 \`05\`。核验读 \`04\`。功能基线自报不进入本表实现列。

${disclaimer}

| 1级模块 | 当前迭代 | 05规划 | 04核验 |
|---|---|---|---|
`;
for (const mod of snap.modules) {
  plan += `| ${mod.name} | ${triLabel(mod.in830Scope)} | ${planLabel(mod.name)} | ${verifyLabel(mod.name)} |\n`;
}
fs.writeFileSync(path.join(out06, '对照/规划与核验.md'), plan, 'utf8');

let scn = `---
title: 场景覆盖对照
document_type: 派生视图
status: 派生
generated: 2026-08-18
---

# 场景覆盖

以本地 20场景快照 + 作战室已登记链接为准。飞书活目录枚举因缺少 \`space:document:retrieve\` 未刷新。目录外消息链待解开。闭环验证一律无法验证。

| 场景 | 类型 | 对照1级模块 | 场景解析 | 原型 | 闭环验证 |
|---|---|---|---|---|---|
`;
for (const s of scenarios) {
  const proto = [...new Set(s.modules.flatMap((n) => protoFor(n).map((p) => p.id)))].join('、') || '无原型';
  scn += `| [${s.name}](${s.url}) | ${s.kind} | ${s.modules.join('、')} | [[06-视图与AI应用/业务场景解析/${s.parse}\\|${s.parse}]] | ${proto} | 无法验证 |\n`;
}
scn += `\n目录外：[消息分享链](https://applink.feishu.cn/client/message/link/open?token=Amovj1XtCczpaoRYYmHAC%2BQ%3D) 不是文档 URL，本轮未解开，不编造场景名。\n`;
fs.writeFileSync(path.join(out06, '对照/场景覆盖.md'), scn, 'utf8');

let protoDoc = `---
title: 原型与1级模块挂接
document_type: 派生视图
status: 派生
generated: 2026-08-18
---

# 原型设计索引

本轮只建挂接，不新建原型页面。原型不是当前实现证据。

${disclaimer}

| 原型 | 挂接1级模块 | 说明 |
|---|---|---|
`;
for (const p of prototypes) {
  protoDoc += `| \`${p.id}\` ${p.name} | ${p.modules.join('、') || '不映射业务模块'} | ${p.note} |\n`;
}
fs.writeFileSync(path.join(out06, '原型索引.md'), protoDoc, 'utf8');

console.log('wrote 06 workbench views');
