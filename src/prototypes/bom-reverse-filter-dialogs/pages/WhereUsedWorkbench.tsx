import React, { useEffect, useMemo, useState } from 'react';
import { Icon, PanelTitle, PrototypeSwitcher } from '../components/dialog-controls';
import type { PrototypePageId } from '../prototype-pages';
import {
  flattenWorkbenchRows,
  identityLabel,
  WORKBENCH_ANCHOR,
  WORKBENCH_PATHS,
  WORKBENCH_USAGE_ROWS,
  WORKBENCH_VIEW_MAPPINGS,
  workbenchScopeLabel,
  type BomUsageRow,
  type ReferenceScope,
  type WorkbenchViewTab,
} from '../where-used-model';

type ExportSheet = {
  id: string;
  label: string;
  description: string;
};

type ExportTask = {
  id: string;
  status: '等待中' | '处理中' | '已完成';
  submittedAt: string;
  sheetCount: number;
};

const EXPORT_SHEETS: ExportSheet[] = [
  { id: 'summary', label: '查询摘要', description: '查询起点、范围、状态与数量汇总' },
  { id: 'direct', label: '直接父级', description: '直接引用当前子件的 BOM 行' },
  { id: 'upstream', label: '完整上游链路', description: '一条路径一行，不合并路径' },
  { id: 'materials', label: '去重物料汇总', description: '按物料 + 版本 + BOM 视图去重' },
  { id: 'views', label: '多视图对比', description: 'Design / Process 视图分开列示' },
  { id: 'exceptions', label: '异常清单', description: '待确认的跨视图映射' },
];

const DEFAULT_SHEETS = EXPORT_SHEETS.map((sheet) => sheet.id);

function formatNow(): string {
  return new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date());
}

function viewClass(view: BomUsageRow['parent']['viewType']): string {
  return view === 'Design' ? 'view-tag design' : 'view-tag process';
}

function WorkbenchInput({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className="workbench-field">
    <span>{label}</span>
    <input value={value} onChange={(event) => onChange(event.target.value)} />
  </label>;
}

function WorkbenchSelect({ label, value, options, onChange }: { label: string; value: string; options: Array<{ label: string; value: string }>; onChange: (value: string) => void }) {
  return <label className="workbench-field">
    <span>{label}</span>
    <span className="workbench-select-control">
      <select value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}</select>
      <Icon name="chevron" size={14} />
    </span>
  </label>;
}

function WorkbenchRow({ row, selected, onSelect, onToggle }: { row: BomUsageRow; selected: boolean; onSelect: () => void; onToggle: () => void }) {
  const selectable = row.direct;
  return <tr className={`${selected ? 'is-selected' : ''}${selectable ? '' : ' is-locked'}`} onClick={onSelect}>
    <td className="checkbox-col">
      <input type="checkbox" aria-label={`选择 ${row.parent.name} 引用行`} checked={selected} disabled={!selectable} onClick={(event) => event.stopPropagation()} onChange={onToggle} />
    </td>
    <td>
      <div className="workbench-tree-cell" style={{ paddingLeft: `${(row.depth - 1) * 18}px` }}>
        {row.depth > 1 ? <span className="tree-branch">↳</span> : <span className="tree-root-dot">●</span>}
        <span className="parent-identity"><strong>{row.parent.code}</strong><span>{row.parent.name}</span></span>
      </div>
    </td>
    <td className="numeric-cell">{row.depth}</td>
    <td><span className="version-cell">{row.parent.version}</span></td>
    <td><span className={viewClass(row.parent.viewType)}>{row.parent.viewType}</span></td>
    <td className="numeric-cell">{row.quantity}</td>
    <td><span>{row.position} / {row.findNumber}</span></td>
    <td><span className={`lifecycle-tag ${row.lifecycle === '已发布' ? 'published' : 'checked-out'}`}>{row.lifecycle}</span><small className="checkout-note">{row.checkout}</small></td>
    <td>{row.effectiveRange}</td>
    <td className="path-cell" title={row.pathLabel}>{row.pathLabel}</td>
  </tr>;
}

function WorkbenchDetails({ row, onToast }: { row: BomUsageRow | null; onToast: (message: string) => void }) {
  if (!row) return <aside className="workbench-details empty-details">
    <div className="detail-placeholder-icon"><Icon name="stack" size={22} /></div>
    <strong>选择一条引用行查看详情</strong>
    <p>点击中央结果区的任一父件记录，右侧显示版本、视图和上游链路上下文。</p>
  </aside>;

  const path = WORKBENCH_PATHS.find((item) => item.pathId === row.pathId);
  const directCount = WORKBENCH_USAGE_ROWS.filter((item) => item.pathId === row.pathId && item.direct).length;
  const topProductCount = path?.topProduct ? 1 : 0;
  return <aside className="workbench-details">
    <div className="details-heading"><div><span className="detail-eyebrow">选中引用行</span><h2>{row.parent.name}</h2><p>{row.parent.code} · {row.parent.version}</p></div><span className={viewClass(row.parent.viewType)}>{row.parent.viewType}</span></div>
    <div className="detail-section">
      <PanelTitle>父件基本信息</PanelTitle>
      <dl className="detail-grid"><div><dt>父件编码</dt><dd>{row.parent.code}</dd></div><div><dt>父件版本</dt><dd>{row.parent.version}</dd></div><div><dt>BOM视图</dt><dd>{row.parent.viewType}</dd></div><div><dt>生命周期</dt><dd>{row.lifecycle}</dd></div><div><dt>用量</dt><dd>{row.quantity}</dd></div><div><dt>位号 / 查找号</dt><dd>{row.position} / {row.findNumber}</dd></div></dl>
    </div>
    <div className="detail-section">
      <PanelTitle>向上链路预览</PanelTitle>
      <div className="path-preview">{path?.nodes.map((node, index) => <React.Fragment key={`${node.code}-${node.viewType}`}><span>{node.name}<small>{node.code} · {node.viewType}</small></span>{index < (path.nodes.length - 1) ? <b>›</b> : null}</React.Fragment>)}</div>
      <div className="detail-metrics"><div><strong>{directCount}</strong><span>当前路径直接引用</span></div><div><strong>{topProductCount}</strong><span>顶层产品</span></div></div>
    </div>
    <div className="detail-section detail-note-section">
      <div className={`mapping-note ${row.mappingStatus === 'pending' ? 'pending' : ''}`}><span className="mapping-dot" /><span>{row.mappingStatus === 'pending' ? '跨视图映射待确认' : '视图映射已确认'}</span></div>
      <p>当前页面仅用于反向查询和路径追溯，不直接修改 BOM 或创建变更对象。</p>
      <button type="button" className="text-button" onClick={() => onToast(`已复制查询身份：${identityLabel(row.parent)}`)}>复制父件身份</button>
    </div>
  </aside>;
}

function ThreeDpApplicationShell({ children, page, onSwitch, onClose, onToast }: { children: React.ReactNode; page: PrototypePageId; onSwitch: (page: PrototypePageId) => void; onClose: () => void; onToast: (message: string) => void }) {
  return <div className="dp-app-shell">
    <header className="dp-global-topbar">
      <div className="dp-brand-area"><span className="dp-brand-mark">3D</span><strong>3DPLAZA</strong></div>
      <nav className="dp-global-modules" aria-label="全局模块"><button type="button" className="is-active">产品研发</button><button type="button">项目协同</button><button type="button">工艺管理</button></nav>
      <div className="dp-global-actions">
        <button type="button" aria-label="全局搜索" title="全局搜索" onClick={() => onToast('全局搜索仅作原型展示')}><Icon name="search" size={18} /></button>
        <button type="button" aria-label="帮助" title="帮助" onClick={() => onToast('帮助中心仅作原型展示')}><Icon name="help" size={18} /></button>
        <button type="button" aria-label="消息" title="消息" onClick={() => onToast('暂无新消息')}><Icon name="bell" size={18} /></button>
        <button type="button" className="dp-account" aria-label="账户菜单" title="账户菜单"><Icon name="user" size={17} /><span>演示用户</span><Icon name="chevron" size={12} /></button>
      </div>
    </header>

    <aside className="dp-global-sidebar">
      <div className="dp-sidebar-home"><Icon name="home" size={17} /><span>工作台</span></div>
      <div className="dp-sidebar-group">
        <div className="dp-sidebar-group-title"><Icon name="structure" size={17} /><strong>产品结构</strong><Icon name="chevron" size={12} /></div>
        <button type="button">零组件</button>
        <button type="button" className="is-active">BOM管理</button>
        <button type="button">产品配置</button>
      </div>
      <div className="dp-sidebar-item"><Icon name="change" size={17} /><span>变更管理</span></div>
      <div className="dp-sidebar-item"><Icon name="document" size={17} /><span>文档管理</span></div>
      <button type="button" className="dp-sidebar-collapse" aria-label="折叠侧栏" onClick={() => onToast('侧栏折叠仅作原型展示')}><Icon name="menu" size={16} /><span>收起导航</span></button>
    </aside>

    <main className="dp-main-shell">
      <nav className="dp-workbench-tabs" aria-label="工作台页签">
        <button type="button" className="dp-home-tab" aria-label="首页"><Icon name="home" size={16} /></button>
        <div className="dp-workbench-tab is-active"><Icon name="structure" size={15} /><span>反向BOM查询</span><button type="button" className="dp-tab-close" aria-label="关闭反向BOM查询页签" onClick={onClose}>×</button></div>
        <div className="dp-workbench-tab-tools"><button type="button" aria-label="刷新当前页" title="刷新" onClick={() => onToast('当前查询页已刷新')}><Icon name="refresh" size={16} /></button><button type="button" aria-label="页签菜单" title="页签菜单"><Icon name="chevron" size={14} /></button></div>
      </nav>
      <div className="dp-page-host">{children}</div>
    </main>
    <PrototypeSwitcher page={page} onSwitch={onSwitch} />
  </div>;
}

export function WhereUsedWorkbench({ page, onSwitch, onToast, onClose }: { page: PrototypePageId; onSwitch: (page: PrototypePageId) => void; onToast: (message: string) => void; onClose: () => void }) {
  const [code, setCode] = useState(WORKBENCH_ANCHOR.code);
  const [name, setName] = useState(WORKBENCH_ANCHOR.name);
  const [version, setVersion] = useState(WORKBENCH_ANCHOR.version);
  const [anchorView, setAnchorView] = useState<WorkbenchViewTab>(WORKBENCH_ANCHOR.viewType);
  const [status, setStatus] = useState('已发布');
  const [scope, setScope] = useState<ReferenceScope>('direct');
  const [depthText, setDepthText] = useState('2');
  const [applied, setApplied] = useState({ code, name, version, anchorView, status, scope, depth: 2 });
  const [viewTab, setViewTab] = useState<WorkbenchViewTab>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedRowId, setSelectedRowId] = useState<string | null>('usage-drive-design');
  const [exportOpen, setExportOpen] = useState(false);
  const [selectedSheets, setSelectedSheets] = useState<string[]>(DEFAULT_SHEETS);
  const [exportTask, setExportTask] = useState<ExportTask | null>(null);

  const rows = useMemo(() => flattenWorkbenchRows(applied.scope, applied.scope === 'upto' ? applied.depth : null, viewTab), [applied, viewTab]);
  const directVisibleRows = rows.filter((row) => row.direct);
  const selectedRow = rows.find((row) => row.usageId === selectedRowId) ?? null;
  const summary = useMemo(() => ({
    direct: WORKBENCH_USAGE_ROWS.filter((row) => row.direct).length,
    paths: WORKBENCH_PATHS.length,
    views: new Set(WORKBENCH_USAGE_ROWS.map((row) => row.parent.viewType)).size,
  }), []);
  const queryError = scope === 'upto' && (!/^\d+$/u.test(depthText.trim()) || Number(depthText) < 1) ? '向上 N 层必须填写正整数' : null;

  useEffect(() => {
    if (!exportTask || exportTask.status === '已完成') return undefined;
    const timer = window.setTimeout(() => setExportTask((current) => current ? { ...current, status: current.status === '等待中' ? '处理中' : '已完成' } : current), 850);
    return () => window.clearTimeout(timer);
  }, [exportTask]);

  const runQuery = () => {
    if (queryError) { onToast(queryError); return; }
    const nextDepth = scope === 'upto' ? Number(depthText) : 2;
    setApplied({ code, name, version, anchorView, status, scope, depth: nextDepth });
    setSelectedIds([]);
    setSelectedRowId(null);
    onToast(`已查询 ${code} · ${version} · ${anchorView}，范围：${workbenchScopeLabel(scope, scope === 'upto' ? nextDepth : null)}`);
  };

  const resetQuery = () => {
    setCode(WORKBENCH_ANCHOR.code); setName(WORKBENCH_ANCHOR.name); setVersion(WORKBENCH_ANCHOR.version); setAnchorView(WORKBENCH_ANCHOR.viewType); setStatus('已发布'); setScope('direct'); setDepthText('2');
    setApplied({ code: WORKBENCH_ANCHOR.code, name: WORKBENCH_ANCHOR.name, version: WORKBENCH_ANCHOR.version, anchorView: WORKBENCH_ANCHOR.viewType, status: '已发布', scope: 'direct', depth: 2 });
    setViewTab('all'); setSelectedIds([]); setSelectedRowId('usage-drive-design'); onToast('已恢复默认反向查询条件');
  };

  const toggleSelected = (usageId: string) => setSelectedIds((current) => current.includes(usageId) ? current.filter((id) => id !== usageId) : [...current, usageId]);
  const toggleAll = () => {
    const ids = directVisibleRows.map((row) => row.usageId);
    setSelectedIds((current) => ids.every((id) => current.includes(id)) ? current.filter((id) => !ids.includes(id)) : Array.from(new Set([...current, ...ids])));
  };

  const submitExport = () => {
    if (!selectedSheets.length) { onToast('请至少选择一个导出 Sheet'); return; }
    setExportTask({ id: `EXP-${Date.now().toString().slice(-6)}`, status: '等待中', submittedAt: formatNow(), sheetCount: selectedSheets.length });
    setExportOpen(false);
    onToast(`已提交异步导出任务（${selectedSheets.length} 个 Sheet）`);
  };

  return <ThreeDpApplicationShell page={page} onSwitch={onSwitch} onClose={onClose} onToast={onToast}><div className="where-used-workbench">
    <header className="workbench-header">
      <div className="workbench-breadcrumb"><span>产品结构</span><b>›</b><span>BOM管理</span><b>›</b><strong>反向BOM查询</strong></div>
      <div className="workbench-header-actions">
        {exportTask ? <span className={`export-status ${exportTask.status === '已完成' ? 'done' : ''}`}><span className="status-dot" />导出{exportTask.status}</span> : null}
        <div className="export-wrap"><button type="button" className="button secondary" onClick={() => setExportOpen((open) => !open)}><Icon name="stack" size={15} />导出</button>{exportOpen ? <div className="export-popover"><div className="popover-heading"><div><strong>异步导出</strong><span>选择要包含的 Sheet</span></div><button type="button" aria-label="关闭导出面板" onClick={() => setExportOpen(false)}><Icon name="close" size={14} /></button></div><div className="sheet-list">{EXPORT_SHEETS.map((sheet) => <label key={sheet.id}><input type="checkbox" checked={selectedSheets.includes(sheet.id)} onChange={(event) => setSelectedSheets((current) => event.target.checked ? [...current, sheet.id] : current.filter((id) => id !== sheet.id))} /><span><strong>{sheet.label}</strong><small>{sheet.description}</small></span></label>)}</div><div className="popover-footer"><span>{selectedSheets.length} / {EXPORT_SHEETS.length} 个 Sheet</span><button type="button" className="button primary compact" onClick={submitExport}>提交任务</button></div></div> : null}</div>
      </div>
    </header>

    <section className="workbench-query">
      <div className="query-section-title"><span className="accent-bar" /><strong>查询条件</strong><span className="query-key-note">查询身份：物料 + 版本 + BOM视图</span></div>
      <div className="workbench-query-fields">
        <WorkbenchInput label="子件编码" value={code} onChange={setCode} />
        <WorkbenchInput label="子件名称" value={name} onChange={setName} />
        <WorkbenchSelect label="子件版本" value={version} options={[{ label: 'Rev.03（当前）', value: 'Rev.03' }, { label: 'Rev.02', value: 'Rev.02' }]} onChange={setVersion} />
        <WorkbenchSelect label="起点 BOM 视图" value={anchorView} options={[{ label: 'Design', value: 'Design' }, { label: 'Process', value: 'Process' }]} onChange={(value) => setAnchorView(value as WorkbenchViewTab)} />
        <WorkbenchSelect label="有效状态" value={status} options={[{ label: '已发布 + 检出', value: '已发布' }, { label: '仅已发布', value: '仅已发布' }]} onChange={setStatus} />
        <WorkbenchSelect label="引用范围" value={scope} options={[{ label: '直接引用', value: 'direct' }, { label: '全部上游', value: 'all' }, { label: '向上 N 层', value: 'upto' }]} onChange={(value) => setScope(value as ReferenceScope)} />
        {scope === 'upto' ? <label className="workbench-field depth-input"><span>层数 N</span><input inputMode="numeric" value={depthText} onChange={(event) => setDepthText(event.target.value)} /></label> : null}
        <div className="workbench-query-actions"><button type="button" className="button secondary" onClick={resetQuery}>重置</button><button type="button" className="button primary" onClick={runQuery}>查询</button></div>
      </div>
      {queryError ? <p className="workbench-error">{queryError}</p> : null}
    </section>

    <section className="workbench-summary">
      <div className="anchor-summary"><span className="anchor-icon">件</span><div><strong>{WORKBENCH_ANCHOR.code} · {WORKBENCH_ANCHOR.name}</strong><span>{WORKBENCH_ANCHOR.version} · {WORKBENCH_ANCHOR.viewType} · 有效状态：{applied.status}</span></div></div>
      <div className="summary-metrics"><div><strong>{summary.direct}</strong><span>直接父级</span></div><div><strong>{summary.paths}</strong><span>上游路径</span></div><div><strong>{summary.views}</strong><span>涉及视图</span></div></div>
    </section>

    <div className="workbench-result-tabbar"><button type="button" className="result-tab active">引用结果 <span>{rows.length}</span></button><span className="scope-applied">当前范围：{workbenchScopeLabel(applied.scope, applied.scope === 'upto' ? applied.depth : null)}</span><div className="view-filter-tabs" role="tablist" aria-label="BOM视图过滤">{(['all', 'Design', 'Process'] as WorkbenchViewTab[]).map((tab) => <button type="button" key={tab} role="tab" aria-selected={viewTab === tab} className={viewTab === tab ? 'is-active' : ''} onClick={() => { setViewTab(tab); setSelectedIds([]); }}>{tab === 'all' ? '全部视图' : tab}</button>)}</div></div>

    <section className="workbench-content">
      <div className="workbench-results">
        <div className="results-toolbar"><div><strong>引用当前子件的 BOM</strong><span>{rows.length} 条记录 · {selectedIds.length} 条已选</span></div><span className="results-hint">上游节点仅展示链路，不可选择</span></div>
        <div className="workbench-table-scroll"><table className="data-table workbench-table"><thead><tr><th className="checkbox-col"><input type="checkbox" aria-label="选择全部直接引用行" checked={directVisibleRows.length > 0 && directVisibleRows.every((row) => selectedIds.includes(row.usageId))} onChange={toggleAll} /></th><th>父件编码 / 名称</th><th>层级</th><th>父件版本</th><th>BOM视图</th><th>用量</th><th>位号 / 查找号</th><th>状态</th><th>生效范围</th><th>所在链路</th></tr></thead><tbody>{rows.length ? rows.map((row) => <WorkbenchRow key={row.usageId} row={row} selected={selectedIds.includes(row.usageId)} onSelect={() => setSelectedRowId(row.usageId)} onToggle={() => toggleSelected(row.usageId)} />) : <tr><td colSpan={10} className="empty-cell">暂无符合当前引用范围和视图条件的结果</td></tr>}</tbody></table></div>
        <div className="results-footer"><span>已选择 {selectedIds.length} 条直接引用行</span><span>跨视图映射：{WORKBENCH_VIEW_MAPPINGS.filter((item) => item.status === 'confirmed').length} 条已确认 · {WORKBENCH_VIEW_MAPPINGS.filter((item) => item.status === 'pending').length} 条待确认</span><div className="table-pagination"><span>{rows.length ? `第 1~${rows.length} 条 / 共 ${rows.length} 条` : '第 0~0 条 / 共 0 条'}</span><button type="button" disabled aria-label="上一页">‹</button><button type="button" disabled aria-label="下一页">›</button></div></div>
      </div>
      <WorkbenchDetails row={selectedRow} onToast={onToast} />
    </section>
  </div></ThreeDpApplicationShell>;
}
