/**
 * @name BOM 反向查询方案对照
 */
import React, { useEffect, useMemo, useState } from 'react';
import {
  AnnotationViewer,
  type AnnotationSourceDocument,
  type AnnotationViewerOptions,
} from '@axhub/annotation';
import { defineHashPageRoute, useHashPage } from '../../common/useHashPage';
import {
  DepthFilterField,
  Icon,
  MultiSelectField,
  PanelTitle,
  PrototypeSwitcher,
  QueryField,
  SelectField,
} from './components/dialog-controls';
import { WhereUsedWorkbench } from './pages/WhereUsedWorkbench';
import {
  depthDescription,
  depthError,
  matchesDepth,
  parseSpecifiedDepth,
  type DepthFilterState,
  type DepthMode,
} from './filter-utils';
import {
  DEFAULT_PAGE_ID,
  isPrototypePageId,
  migrateLegacyViewHash,
  pageTitle,
  PROTOTYPE_PAGES,
  type PrototypePageId,
} from './prototype-pages';
import annotationSourceDocument from './annotation-source.json';
import './style.css';

migrateLegacyViewHash();

const route = defineHashPageRoute(
  PROTOTYPE_PAGES.map((page) => ({ id: page.id, title: page.title, group: page.group })),
  { defaultPageId: DEFAULT_PAGE_ID },
);

type SummaryFilterState = DepthFilterState & {
  viewTypes: string[];
};

type BatchFilterState = DepthFilterState & {
  viewType: string;
};

type SummaryRow = {
  id: string;
  level: string;
  code: string;
  name: string;
  version: string;
  type: string;
  viewType: string;
  position: string;
  bomDepth: number;
  directParent: boolean;
};

type BatchBomRow = {
  id: string;
  bomLine: string;
  checkout: string;
  position: string;
  positionNumber: string;
  quantity: number;
  viewType: string;
  bomDepth: number;
  directParent: boolean;
};

const SUMMARY_DEFAULT: SummaryFilterState = { depthMode: 'direct', specifiedDepth: null, viewTypes: ['Design'] };
const BATCH_DEFAULT: BatchFilterState = { viewType: 'Design', depthMode: 'direct', specifiedDepth: null };

const summaryRows: SummaryRow[] = [
  { id: 'summary-1', level: '1', code: '0001X', name: '伺服电机总成', version: 'A.001', type: '工艺过程件', viewType: 'Design', position: '—', bomDepth: 1, directParent: true },
  { id: 'summary-2', level: '1.1', code: '00015', name: '电机安装座', version: 'A.001', type: '部品', viewType: 'Design', position: '10', bomDepth: 1, directParent: true },
  { id: 'summary-3', level: '2', code: '00016', name: '定位销', version: 'A.002', type: '零件', viewType: 'Process', position: '20', bomDepth: 1, directParent: false },
  { id: 'summary-4', level: '2.1', code: '00017', name: '联轴器', version: 'A.001', type: '零件', viewType: 'Design', position: '30', bomDepth: 2, directParent: false },
  { id: 'summary-5', level: '3', code: '00018', name: '防护罩', version: 'A.003', type: '部品', viewType: 'Design', position: '40', bomDepth: 3, directParent: false },
];

const batchRows: BatchBomRow[] = [
  { id: 'batch-1', bomLine: '伺服电机总成/0001X/A.001(Design)', checkout: '检出（草稿）', position: '—', positionNumber: '10', quantity: 1, viewType: 'Design', bomDepth: 1, directParent: true },
  { id: 'batch-2', bomLine: '电机安装座/00015/A.001(Design)', checkout: '检出（草稿）', position: '—', positionNumber: '10', quantity: 1, viewType: 'Design', bomDepth: 1, directParent: true },
  { id: 'batch-3', bomLine: '电机安装座/00015/A.001(Design)', checkout: '检出（草稿）', position: '—', positionNumber: '40', quantity: 1, viewType: 'Design', bomDepth: 1, directParent: true },
  { id: 'batch-4', bomLine: '定位销/00016/A.002(Process)', checkout: '检出（草稿）', position: '—', positionNumber: '60', quantity: 2, viewType: 'Process', bomDepth: 2, directParent: false },
  { id: 'batch-5', bomLine: '联轴器/00017/A.001(Design)', checkout: '检出（草稿）', position: '—', positionNumber: '80', quantity: 1, viewType: 'Design', bomDepth: 2, directParent: false },
  { id: 'batch-6', bomLine: '防护罩/00018/A.003(Design)', checkout: '检出（草稿）', position: '—', positionNumber: '90', quantity: 1, viewType: 'Design', bomDepth: 3, directParent: false },
];

function SummaryDialog({ page, onSwitch, onToast, onClose }: { page: PrototypePageId; onSwitch: (page: PrototypePageId) => void; onToast: (message: string) => void; onClose: () => void }) {
  const [number, setNumber] = useState('0001X');
  const [direction, setDirection] = useState('reverse');
  const [rule, setRule] = useState('latest');
  const [draft, setDraft] = useState<SummaryFilterState>(SUMMARY_DEFAULT);
  const [specifiedDepthText, setSpecifiedDepthText] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const rows = useMemo(() => summaryRows.filter((row) => matchesDepth(row.bomDepth, row.directParent, draft) && draft.viewTypes.includes(row.viewType)), [draft]);

  const updateDepthMode = (depthMode: DepthMode) => {
    setDraft((current) => ({ ...current, depthMode, specifiedDepth: depthMode === 'specified' ? current.specifiedDepth : null }));
    if (depthMode !== 'specified') setSpecifiedDepthText('');
    setSelected([]);
  };
  const updateSpecifiedDepth = (value: string) => {
    setSpecifiedDepthText(value);
    setDraft((current) => ({ ...current, specifiedDepth: parseSpecifiedDepth(value) }));
    setSelected([]);
  };
  const runSearch = () => {
    const error = depthError(draft, specifiedDepthText);
    if (error) { onToast(error); return; }
    const next = { ...draft, specifiedDepth: draft.depthMode === 'specified' ? parseSpecifiedDepth(specifiedDepthText) : null };
    setDraft(next);
    setSelected([]);
    const directLabel = direction === 'forward' ? '直接下级' : '直接上级';
    onToast(`已按${depthDescription(next, directLabel)}和${draft.viewTypes.join('、') || '未选择视图'}过滤 ${number || '当前子件'} 的${direction === 'forward' ? '正向' : '反向'} BOM`);
  };
  const reset = () => { setDraft(SUMMARY_DEFAULT); setSpecifiedDepthText(''); setSelected([]); onToast('已恢复默认二次过滤条件'); };
  const toggleRow = (id: string) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);

  return <div className="dialog summary-dialog">
    <header className="dialog-titlebar"><strong>综合BOM汇总</strong><div className="title-actions"><button type="button" aria-label="全屏预览"><Icon name="expand" /></button><button type="button" aria-label="关闭弹窗" onClick={onClose}><Icon name="close" /></button></div></header>
    <div className="dialog-body">
      <aside className="query-pane"><PanelTitle>查询</PanelTitle><div className="query-fields">
        <QueryField label="编号" value={number} onChange={setNumber} onReplace={() => onToast('请选择新的零组件')} />
        <SelectField label="方向" value={direction} onChange={setDirection} options={[{ label: '反向', value: 'reverse' }, { label: '正向', value: 'forward' }]} />
        <SelectField label="规则" value={rule} onChange={setRule} options={[{ label: '最新', value: 'latest' }, { label: '全部版本', value: 'all' }]} />
      </div><div className="query-actions"><button type="button" className="button secondary" onClick={reset}>重置</button><button type="button" className="button primary" onClick={runSearch}>查询</button></div></aside>
      <section className="result-pane"><div className="result-toolbar"><div className="result-heading"><PanelTitle>综合BOM汇总</PanelTitle><span className="result-count">{rows.length} 条结果</span></div><div className="secondary-filters"><DepthFilterField depthMode={draft.depthMode} directLabel={direction === 'forward' ? '直接下级' : '直接上级'} specifiedDepthText={specifiedDepthText} onModeChange={updateDepthMode} onSpecifiedDepthChange={updateSpecifiedDepth} /><MultiSelectField label="视图类型" values={draft.viewTypes} options={['Design', 'Process']} onChange={(values) => { setDraft((current) => ({ ...current, viewTypes: values })); setSelected([]); }} /><button type="button" className="button secondary compact filter-reset-button" onClick={reset}>重置</button></div></div>
        <div className="table-scroll"><table className="data-table summary-table"><thead><tr><th className="checkbox-col"><input type="checkbox" aria-label="选择全部" checked={rows.length > 0 && selected.length === rows.length} onChange={(event) => setSelected(event.target.checked ? rows.map((row) => row.id) : [])} /></th><th>层级</th><th>编号</th><th>名称</th><th>版本</th><th>类型</th><th>视图类型</th><th>位置</th></tr></thead><tbody>{rows.length ? rows.map((row) => <tr key={row.id} className={selected.includes(row.id) ? 'is-selected' : ''}><td className="checkbox-col"><input type="checkbox" aria-label={`选择 ${row.name}`} checked={selected.includes(row.id)} onChange={() => toggleRow(row.id)} /></td><td>{row.level}</td><td>{row.code}</td><td><button type="button" className="link-button" onClick={() => onToast(`已定位零件 ${row.name}（${row.code}）`)}>{row.name}</button></td><td>{row.version}</td><td>{row.type}</td><td>{row.viewType}</td><td>{row.position}</td></tr>) : <tr><td colSpan={8} className="empty-cell">没有符合当前二次过滤条件的零件信息</td></tr>}</tbody></table></div></section>
    </div>
    <footer className="dialog-footer"><div className="footer-actions"><span className="selection-hint">{selected.length ? `已选择 ${selected.length} 项` : '请选择需要导出的零件'}</span><button type="button" className="button secondary" onClick={() => onToast('取消仅作原型反馈，当前筛选结果未提交')}>取消</button><button type="button" className="button primary" onClick={() => onToast(`导出动作仅作视觉保留（${selected.length || rows.length} 项）`)}>导出</button></div></footer>
    <PrototypeSwitcher page={page} onSwitch={onSwitch} />
  </div>;
}

function BatchEditDialog({ page, onSwitch, onToast, onClose }: { page: PrototypePageId; onSwitch: (page: PrototypePageId) => void; onToast: (message: string) => void; onClose: () => void }) {
  const [number, setNumber] = useState('0001X');
  const [name, setName] = useState('伺服电机总成');
  const [draft, setDraft] = useState<BatchFilterState>(BATCH_DEFAULT);
  const [specifiedDepthText, setSpecifiedDepthText] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [changeTarget, setChangeTarget] = useState('');
  const rows = useMemo(() => batchRows.filter((row) => row.viewType === draft.viewType && matchesDepth(row.bomDepth, row.directParent, draft)), [draft]);
  const updateDepthMode = (depthMode: DepthMode) => {
    setDraft((current) => ({ ...current, depthMode, specifiedDepth: depthMode === 'specified' ? current.specifiedDepth : null }));
    if (depthMode !== 'specified') setSpecifiedDepthText('');
    setSelected([]);
  };
  const updateSpecifiedDepth = (value: string) => {
    setSpecifiedDepthText(value);
    setDraft((current) => ({ ...current, specifiedDepth: parseSpecifiedDepth(value) }));
    setSelected([]);
  };
  const runSearch = () => {
    const error = depthError(draft, specifiedDepthText);
    if (error) { onToast(error); return; }
    const next = { ...draft, specifiedDepth: draft.depthMode === 'specified' ? parseSpecifiedDepth(specifiedDepthText) : null };
    setDraft(next);
    setSelected([]);
    onToast(`已按${depthDescription(next)} / ${draft.viewType} 过滤 BOM 列表`);
  };
  const reset = () => { setDraft(BATCH_DEFAULT); setSpecifiedDepthText(''); setSelected([]); onToast('已恢复默认二次过滤条件'); };
  const toggleRow = (id: string) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);

  return <div className="dialog batch-dialog">
    <header className="dialog-titlebar"><strong>批量修改BOM</strong><div className="title-actions"><button type="button" aria-label="全屏预览"><Icon name="expand" /></button><button type="button" aria-label="关闭弹窗" onClick={onClose}><Icon name="close" /></button></div></header>
    <div className="dialog-body"><aside className="query-pane batch-query-pane"><PanelTitle annotationId="batch-search-title">查询</PanelTitle><div className="query-fields"><QueryField label="编号" value={number} onChange={setNumber} required /><QueryField label="名称" value={name} onChange={setName} disabled /></div><div className="query-actions" data-annotation-id="batch-query-actions"><button type="button" className="button secondary" onClick={reset}>重置</button><button type="button" className="button primary" onClick={runSearch}>查询</button></div></aside>
      <section className="result-pane batch-result-pane"><div className="result-toolbar"><div className="result-heading"><PanelTitle>BOM列表</PanelTitle><span className="result-count">{rows.length} 条结果</span></div><div className="secondary-filters"><SelectField label="视图类型" value={draft.viewType} onChange={(value) => { setDraft((current) => ({ ...current, viewType: value })); setSelected([]); }} options={[{ label: 'Design', value: 'Design' }, { label: 'Process', value: 'Process' }]} /><DepthFilterField depthMode={draft.depthMode} directLabel="直接上级" specifiedDepthText={specifiedDepthText} onModeChange={updateDepthMode} onSpecifiedDepthChange={updateSpecifiedDepth} /><button type="button" className="text-button" onClick={reset}>重置</button></div></div>
        <div className="table-scroll"><table className="data-table batch-table"><thead><tr><th className="checkbox-col"><input type="checkbox" aria-label="选择全部" checked={rows.length > 0 && selected.length === rows.length} onChange={(event) => setSelected(event.target.checked ? rows.map((row) => row.id) : [])} /></th><th>BOM行</th><th>检出状态</th><th>位号</th><th>位置号</th><th>数量</th></tr></thead><tbody>{rows.length ? rows.map((row) => <tr key={row.id} className={selected.includes(row.id) ? 'is-selected' : ''}><td className="checkbox-col"><input type="checkbox" aria-label={`选择 ${row.bomLine}`} checked={selected.includes(row.id)} onChange={() => toggleRow(row.id)} /></td><td><button type="button" className="link-button bom-line" onClick={() => onToast(`已定位 BOM 行 ${row.bomLine}`)}>{row.bomLine}</button></td><td><span className="status-text">{row.checkout}</span></td><td>{row.position}</td><td>{row.positionNumber}</td><td>{row.quantity}</td></tr>) : <tr><td colSpan={6} className="empty-cell">没有符合当前二次过滤条件的 BOM 行</td></tr>}</tbody></table></div>
        <div className="related-change"><PanelTitle>关联变更</PanelTitle><label className="change-field"><span>变更对象：</span><select value={changeTarget} onChange={(event) => { setChangeTarget(event.target.value); onToast(event.target.value ? `已选择变更对象 ${event.target.value}` : '已清空变更对象'); }}><option value="">请选择</option><option value="ECN-2026-014">ECN-2026-014 · 子件替换</option><option value="ECN-2026-021">ECN-2026-021 · 结构调整</option></select><Icon name="stack" size={16} /></label></div>
      </section>
    </div>
    <footer className="dialog-footer"><div className="footer-actions"><span className="selection-hint">{selected.length ? `已选择 ${selected.length} 条 BOM 行` : '选择 BOM 行后可继续关联变更'}</span><button type="button" className="button secondary" onClick={() => onToast('取消仅作原型反馈，未提交批量修改')}>取消</button></div></footer>
    <PrototypeSwitcher page={page} onSwitch={onSwitch} />
  </div>;
}

function ActiveDialog({ page, onSwitch, onToast, onClose }: { page: PrototypePageId; onSwitch: (page: PrototypePageId) => void; onToast: (message: string) => void; onClose: () => void }) {
  if (page === 'where-used-workbench') return <WhereUsedWorkbench page={page} onSwitch={onSwitch} onToast={onToast} onClose={onClose} />;
  if (page === 'batch-edit') return <BatchEditDialog page={page} onSwitch={onSwitch} onToast={onToast} onClose={onClose} />;
  return <SummaryDialog page={page} onSwitch={onSwitch} onToast={onToast} onClose={onClose} />;
}

export default function BomReverseFilterDialogs() {
  const { page, setPage } = useHashPage(route);
  const activePage: PrototypePageId = isPrototypePageId(page) ? page : DEFAULT_PAGE_ID;
  const [open, setOpen] = useState(true);
  const [toast, setToast] = useState('');
  const annotationOptions = useMemo<AnnotationViewerOptions>(() => ({
    currentPageId: activePage,
    toolbarEdge: 'right',
    showToolbar: true,
    showThemeToggle: true,
    showColorFilter: true,
    emptyWhenNoData: false,
  }), [activePage]);

  const switchPage = (nextPage: PrototypePageId) => {
    setPage(nextPage);
    setOpen(true);
  };

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return <main className="prototype-root">
    <div className="fake-workbench" aria-hidden="true"><div className="fake-header"><span>3DPLAZA</span><span>产品研发数据工作台</span></div><div className="fake-sidebar"><span /><span /><span /><span /><span /></div><div className="fake-content"><div className="fake-content-title" /><div className="fake-content-lines"><span /><span /><span /><span /><span /></div></div></div>
    {open ? (activePage === 'where-used-workbench' ? <div className="workbench-layer"><ActiveDialog page={activePage} onSwitch={switchPage} onToast={setToast} onClose={() => setOpen(false)} /></div> : <div className="modal-layer"><ActiveDialog page={activePage} onSwitch={switchPage} onToast={setToast} onClose={() => setOpen(false)} /></div>) : <div className="closed-state"><p>当前页面已关闭</p><button type="button" className="button primary" onClick={() => setOpen(true)}>重新打开{pageTitle(activePage)}</button></div>}
    {toast ? <div className="toast" role="status">{toast}</div> : null}
    <AnnotationViewer source={annotationSourceDocument as AnnotationSourceDocument} defaultVisible options={annotationOptions} />
  </main>;
}
