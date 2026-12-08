// The Policy Atlas inside The Atlas Series: a client's obligations mapped to the policies,
// standards and procedures, controls, systems, evidence and owners that answer to them, with
// coverage, the framework crosswalk, evidence freshness, reviews, orphans and the blast radius
// of a change, and the obligations-to-systems map up front. Systems and owners are shared with
// the other atlases through the spine.
import { createPolAtlas } from './engine';
import './atlas.generated.css';
import { MapSheet } from './Map';
import { Dossier } from './Dossier';
import { AcceptForm, RecordForm } from './Forms';
import { ImportDialog } from './Import';
import { ExportDialog } from './Report';
import { SettingsSheet } from './Settings';
import { analysisSheets, OverviewSheet, RegisterSheet } from './Sheets';
import { DataSheet, RevisionsSheet } from './Store';
import { Shell, type AtlasConfig, type ShellProps } from '../kit/Shell';
import { SHEET_NO, TAB_NAME, useAA, type Any } from './ui';

function Filters({ set }: { set(k: string, v: Any): void }) {
  const { A, st } = useAA();
  return <>
    <label>Kind <select id="fkind" value={st.kind || 'control'} onChange={e => set('kind', e.target.value)}>{A.kinds.map((k: string) => <option key={k} value={k}>{A.labels[k]}</option>)}</select></label>
    <label>Framework <select id="ffw" value={st.fw || ''} onChange={e => set('fw', e.target.value)}><option value="">All frameworks</option>{A.frameworks().map((f: string) => <option key={f} value={f}>{f}</option>)}</select></label>
  </>;
}

export const polAtlas: AtlasConfig = {
  id: 'pol', dom: 'pol', create: (reg: unknown) => createPolAtlas(reg), plateKey: 'polatlas.plate',
  views: ([['map', 'Map'], ['overview', 'Overview'], ['register', 'Register'], ...Object.keys(TAB_NAME).map(k => [k, TAB_NAME[k]]), ['revisions', 'Revisions']] as [string, string][])
    .map(v => [v[0], SHEET_NO[v[0]], v[1]] as [string, string, string]).concat([['settings', 'S', 'Settings'], ['data', 'A', 'Data']]),
  lbl: 'Client', sub: 'obligations, policies and controls',
  kpis: A => {
    const K = A.kpiData();
    return [
      ['obl', 'Obligations met', K.metPct, '% of ' + K.app, K.metPct < 100, K.met + ' of ' + K.app + ' applicable obligations met; ' + K.partly + ' partly met'],
      ['gap', 'Gaps', K.gap, 'no control', K.gap > 0, 'Applicable obligations with no control mapped to them'],
      ['ev', 'Evidence current', K.evPct, '%', K.evPct < 100, K.evOk + ' of ' + K.ctl + ' controls have current, effective evidence'],
      ['stale', 'Stale or missing', K.evBad, 'controls', K.evBad > 0, 'Controls whose evidence is out of date, missing or shows them ineffective'],
      ['rev', 'Reviews overdue', K.overdue, 'documents', K.overdue > 0, 'Policies and standards past their review date, or never reviewed'],
      ['orph', 'Orphans', K.orphans, 'records', K.orphans > 0, 'Policies with no obligation, standards under no policy, controls tied to nothing'],
      ['exc', 'Exceptions', K.excActive, K.excExpired ? K.excExpired + ' expired' : 'active', K.excExpired > 0, 'Approved exceptions and waivers in force; expired ones still open count against it'],
      ['open', 'Open findings', K.open, K.high + ' high', K.high > 0, 'Findings not covered by a live risk acceptance']];
  },
  kpi: (A, k) => { if (k === 'gap') A.st.flag = false; return ({ obl: 'coverage', gap: 'coverage', ev: 'evidence', stale: 'evidence', rev: 'reviews', exc: 'exceptions', orph: 'findings', open: 'findings' } as Record<string, string>)[k] || 'overview'; },
  clearFilters: st => { st.q = ''; st.fw = ''; st.flag = false; },
  Filters,
  count: A => { const k = A.st.kind || 'control', n = A.recs(k).length, v = A.visible(k).length; return (v === n ? n : v + ' of ' + n) + ' ' + A.labels[k].toLowerCase(); },
  addKinds: [['obligation', 'Obligation'], ['policy', 'Policy'], ['standard', 'Standard or procedure'], ['control', 'Control'], ['evidence', 'Evidence'], ['system', 'System'], ['owner', 'Owner'], ['exception', 'Exception or waiver'], ['version', 'Policy version']],
  importLabel: 'Import', findHint: 'name, ID, reference, owner or Greg rule', flag: ['flag', 'High findings only'],
  noFilter: ['map', 'overview', 'crosswalk', 'blast'],
  sheets: { map: MapSheet, overview: OverviewSheet, register: RegisterSheet, ...analysisSheets, revisions: RevisionsSheet, settings: SettingsSheet, data: DataSheet },
  Dossier, RecordForm, AcceptForm, ImportDialog, ExportDialog
};

export function PolModule(p: ShellProps) { return <Shell cfg={polAtlas} {...p} />; }
