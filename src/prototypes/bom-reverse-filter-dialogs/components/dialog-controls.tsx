import React, { useState } from 'react';
import type { DepthMode } from '../filter-utils';
import { pageFromScheme, pageScheme, pageDialog, type PrototypePageId } from '../prototype-pages';

export function Icon({ name, size = 16 }: { name: 'close' | 'expand' | 'chevron' | 'stack' | 'clear' | 'filter' | 'home' | 'structure' | 'document' | 'change' | 'search' | 'bell' | 'help' | 'refresh' | 'menu' | 'user'; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
  if (name === 'close') return <svg {...common}><path d="m6 6 12 12M18 6 6 18" /></svg>;
  if (name === 'expand') return <svg {...common}><path d="M8 4H4v4M16 4h4v4M20 16v4h-4M4 16v4h4" /><path d="m4 8 5-5M20 8l-5-5M20 16l-5 5M4 16l5 5" /></svg>;
  if (name === 'stack') return <svg {...common}><path d="m4 8 8-4 8 4-8 4-8-4Z" /><path d="m4 12 8 4 8-4M4 16l8 4 8-4" /></svg>;
  if (name === 'clear') return <svg {...common}><circle cx="12" cy="12" r="8" fill="currentColor" stroke="none" /><path d="m9 9 6 6M15 9l-6 6" stroke="#fff" /></svg>;
  if (name === 'filter') return <svg {...common}><path d="M4 5h16M7 12h10M10 19h4" /></svg>;
  if (name === 'home') return <svg {...common}><path d="m3 11 9-7 9 7" /><path d="M5 10v10h14V10M9 20v-6h6v6" /></svg>;
  if (name === 'structure') return <svg {...common}><rect x="9" y="3" width="6" height="5" rx="1" /><rect x="3" y="16" width="6" height="5" rx="1" /><rect x="15" y="16" width="6" height="5" rx="1" /><path d="M12 8v4M6 16v-4h12v4" /></svg>;
  if (name === 'document') return <svg {...common}><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v5h5M9 12h6M9 16h6" /></svg>;
  if (name === 'change') return <svg {...common}><path d="M4 7h12M13 4l3 3-3 3M20 17H8M11 14l-3 3 3 3" /></svg>;
  if (name === 'search') return <svg {...common}><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>;
  if (name === 'bell') return <svg {...common}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg>;
  if (name === 'help') return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M9.8 9a2.4 2.4 0 1 1 3.2 2.3c-.8.4-1 1-1 1.7M12 17h.01" /></svg>;
  if (name === 'refresh') return <svg {...common}><path d="M20 6v5h-5M4 18v-5h5" /><path d="M18 11a7 7 0 0 0-12-4L4 9M6 13a7 7 0 0 0 12 4l2-2" /></svg>;
  if (name === 'menu') return <svg {...common}><path d="M4 6h16M4 12h16M4 18h16" /></svg>;
  if (name === 'user') return <svg {...common}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>;
  return <svg {...common}><path d="m7 9 5 5 5-5" /></svg>;
}

export function SelectField({ label, value, options, onChange, disabled = false }: { label?: string; value: string; options: Array<{ label: string; value: string }>; onChange: (value: string) => void; disabled?: boolean }) {
  return <label className="field select-field">
    {label ? <span className="field-label">{label}</span> : null}
    <span className={`select-control${disabled ? ' is-disabled' : ''}`}>
      <select value={value} onChange={(event) => onChange(event.target.value)} disabled={disabled} aria-label={label}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      <Icon name="chevron" size={14} />
    </span>
  </label>;
}

export function DepthFilterField({ depthMode, directLabel, specifiedDepthText, onModeChange, onSpecifiedDepthChange }: { depthMode: DepthMode; directLabel: '直接上级' | '直接下级'; specifiedDepthText: string; onModeChange: (mode: DepthMode) => void; onSpecifiedDepthChange: (value: string) => void }) {
  return <div className="depth-filter-group">
    <SelectField label="层次" value={depthMode} onChange={(value) => onModeChange(value as DepthMode)} options={[{ label: '全部层级', value: 'all' }, { label: directLabel, value: 'direct' }, { label: '指定层级', value: 'specified' }]} />
    {depthMode === 'specified' ? <label className="field depth-input-field">
      <span className="field-label">截止层级</span>
      <span className="number-control">
        <input type="number" min="1" step="1" inputMode="numeric" value={specifiedDepthText} onChange={(event) => onSpecifiedDepthChange(event.target.value)} placeholder="请输入" aria-label="截止层级" />
        <span className="number-unit">层</span>
      </span>
    </label> : null}
  </div>;
}

export function MultiSelectField({ label, values, options, onChange }: { label: string; values: string[]; options: string[]; onChange: (values: string[]) => void }) {
  const [open, setOpen] = useState(false);
  return <div className="field multi-select-field">
    <span className="field-label">{label}</span>
    <div className="multi-select-wrap">
      <button type="button" className="multi-select-control" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((current) => !current)}>
        <span className="multi-tags">{values.map((value) => <span className="tag" key={value}>{value}<span className="tag-close" onClick={(event) => { event.stopPropagation(); onChange(values.filter((item) => item !== value)); }}><Icon name="close" size={11} /></span></span>)}</span>
        <Icon name="chevron" size={14} />
      </button>
      {open ? <div className="multi-menu" role="listbox">
        {options.map((option) => <label className="multi-option" key={option}><input type="checkbox" checked={values.includes(option)} onChange={(event) => onChange(event.target.checked ? [...values, option] : values.filter((item) => item !== option))} />{option}</label>)}
      </div> : null}
    </div>
  </div>;
}

export function QueryField({ label, value, onChange, onReplace, disabled = false, required = false }: { label: string; value: string; onChange?: (value: string) => void; onReplace?: () => void; disabled?: boolean; required?: boolean }) {
  return <label className="field">
    <span className="field-label">{required ? <em>*</em> : null}{label}</span>
    <span className={`text-control${disabled ? ' is-disabled' : ''}`}>
      <input value={value} disabled={disabled} onChange={(event) => onChange?.(event.target.value)} />
      {label === '编号' ? <>
        <button type="button" className="input-icon clear-condition-button" aria-label="清除已有条件" title="清除已有条件" onClick={() => onChange?.('')}><Icon name="clear" size={14} /></button>
        <button type="button" className="input-icon" aria-label="更换零组件" title="更换零组件" onClick={onReplace}><Icon name="stack" size={15} /></button>
      </> : null}
    </span>
  </label>;
}

export function PanelTitle({ children, annotationId }: { children: React.ReactNode; annotationId?: string }) {
  return <h2 className="panel-title" data-annotation-id={annotationId}><span className="accent-bar" />{children}</h2>;
}

export function PrototypeSwitcher({ page, onSwitch }: { page: PrototypePageId; onSwitch: (page: PrototypePageId) => void }) {
  const scheme = pageScheme(page);
  const dialog = pageDialog(page);
  const isWorkbench = page === 'where-used-workbench';
  return <div className="dialog-switcher" aria-label="原型状态切换，仅用于切换预览，不代表已实现功能" title="仅用于原型状态切换，不代表已实现功能">
    <span className="switcher-note">仅原型切换</span>
    <div className="switcher-group">
      <button type="button" className={scheme === 'flat' ? 'active' : ''} onClick={() => onSwitch(pageFromScheme('flat', dialog))}>方案一</button>
      <button type="button" className={scheme === 'where-used' ? 'active' : ''} onClick={() => onSwitch(pageFromScheme('where-used', dialog))}>方案二</button>
    </div>
    {!isWorkbench ? <div className="switcher-group">
      <button type="button" className={dialog === 'summary' ? 'active' : ''} onClick={() => onSwitch(pageFromScheme(scheme, 'summary'))}>综合BOM汇总</button>
      <button type="button" className={dialog === 'batch' ? 'active' : ''} onClick={() => onSwitch(pageFromScheme(scheme, 'batch'))}>批量修改BOM</button>
    </div> : null}
  </div>;
}
