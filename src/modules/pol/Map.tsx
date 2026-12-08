// Fig. 1.1, the string diagram the Policy Atlas opens on: every obligation, by framework, on
// the left; the policies that answer to them, the standards and procedures under those, the
// controls that put them into effect and the systems the controls cover, left to right. Each
// obligation shows its status and each control its evidence. A pick lights the whole chain.
import { FitText } from '../kit/FitText';
import { Fragment, useEffect } from 'react';
import { MapFind } from '../kit/MapFind';
import { Btn, Page, SHEET_NO, useAA, type Any } from './ui';

const P = 36, NW = 204, NH = 40, GAP = 86, ROW = 50, TOP = 76, FWGAP = 22;
const HEAD = ['OBLIGATIONS', 'POLICIES', 'STANDARDS AND PROCEDURES', 'CONTROLS', 'SYSTEMS'];
const COL: Record<string, number> = { obligation: 0, policy: 1, standard: 2, control: 3, system: 4 };
const OB_FLAG: Record<string, [string, string]> = { met: ['MET', 'ok'], partly: ['PARTLY', 'warn'], gap: ['GAP', 'bad'], na: ['N/A', 'na'] };
const EV_FLAG: Record<string, [string, string]> = { fresh: ['CURRENT', 'ok'], due: ['DUE SOON', 'warn'], exceptions: ['EXCEPTIONS', 'warn'], stale: ['STALE', 'bad'], missing: ['NO EVIDENCE', 'bad'], failed: ['FAILED', 'bad'] };
const refCmp = (a: Any, b: Any) => (a.framework || '~').localeCompare(b.framework || '~') || String(a.reference).localeCompare(String(b.reference), 'en', { numeric: true }) || a.id.localeCompare(b.id);

/** where every record sits, and the lines between them; only limits it to a set of IDs */
export function mapLayout(A: Any, only?: Set<string> | null) {
  const fw = A.st.mfw ? new Set<string>(A.fwSet(A.st.mfw)) : null;
  const keep = (r: Any) => COL[r.kind] != null && (!only || only.has(r.id)) && (!fw || fw.has(r.id));
  const recs = A.DB.records.filter(keep);
  const cols: Any[][] = [[], [], [], [], []];
  recs.forEach((r: Any) => cols[COL[r.kind]].push(r));
  const at: Record<string, { x: number; y: number }> = {}, fwHeads: { fw: string; y: number }[] = [];
  let H = TOP;
  cols.forEach((list, c) => {
    const x = P + c * (NW + GAP);
    if (c === 0) {
      list.sort(refCmp);
      let y = TOP, last: string | null = null;
      list.forEach(r => { if (r.framework !== last) { if (last !== null) y += FWGAP; fwHeads.push({ fw: r.framework || 'No framework', y: y + 10 }); y += 16; last = r.framework; } at[r.id] = { x, y }; y += ROW; });
      H = Math.max(H, y);
      return;
    }
    // under what they answer to, to keep the lines short
    const bary = (r: Any) => { const ys = A.up(r.id).filter((u: Any) => u && at[u.id]).map((u: Any) => at[u.id].y); return ys.length ? ys.reduce((a: number, b: number) => a + b, 0) / ys.length : 1e6; };
    list.sort((a, b) => bary(a) - bary(b) || a.id.localeCompare(b.id, 'en', { numeric: true }));
    let y = TOP + 16;
    list.forEach(r => { const want = bary(r); if (want < 1e6 && want > y) y = Math.min(want, y + ROW * 2); at[r.id] = { x, y }; y += ROW; });
    H = Math.max(H, y);
  });
  const edges: { a: string; b: string; xw: boolean }[] = [];
  recs.forEach((r: Any) => A.down(r.id).forEach((d: Any) => { if (d && at[d.id]) edges.push({ a: r.id, b: d.id, xw: r.kind === 'obligation' && d.kind === 'control' }); }));
  return { recs, cols, at, edges, fwHeads, W: P * 2 + 5 * NW + 4 * GAP, H: H + 60 };
}

/** the zoom a map opens at, and Fit returns to: 100%, so its text stays at the 10px standard; a
 *  map wider than the sheet scrolls rather than shrinks (you can still zoom out by hand) */
export function fitZoom(_A?: Any) { return 1; }
export const zoomOf = (A: Any) => A.st.gz == null ? fitZoom(A) : A.st.gz;

function flagOf(A: Any, r: Any): [string, string] | null {
  if (r.kind === 'obligation') return OB_FLAG[A.obStatus(r.id).status];
  if (r.kind === 'control') return EV_FLAG[A.ev(r.id).status];
  const rv = A.an().review[r.id];
  if (r.kind === 'policy' && r.status === 'Draft') return ['DRAFT', 'warn'];
  if (r.kind === 'policy' && r.status === 'Retired') return ['RETIRED', 'na'];
  if (rv && rv.overdue) return [rv.never ? 'NEVER REVIEWED' : 'OVERDUE', 'bad'];
  if (r.kind === 'system' && !A.up(r.id).length) return ['UNCOVERED', 'warn'];
  return null;
}
const orphan = (r: Any) => (r.kind === 'policy' && !r.obligations.length) || (r.kind === 'standard' && !r.policies.length) || (r.kind === 'control' && !r.obligations.length && !r.standards.length && !r.policies.length);
function topLine(r: Any) {
  if (r.kind === 'obligation') return r.reference || r.id;
  if (r.kind === 'policy') return r.id + ' · V' + (r.version || '?');
  if (r.kind === 'standard') return r.id + ' · ' + String(r.type).toUpperCase();
  if (r.kind === 'control') return r.id + ' · ' + String(r.frequency).toUpperCase() + (r.gregRule ? ' · AS CODE' : '');
  return r.id + (r.type ? ' · ' + String(r.type).toUpperCase() : '');
}

export function StringMap({ only, hi, caption }: { only?: Set<string> | null; hi?: string; caption?: string }) {
  const { A, st, select, print } = useAA();
  const L = mapLayout(A, only);
  if (!L.recs.length) return <p className="mono-muted">No records yet. Add an obligation with + Add, or load the example register from Settings.</p>;
  const z = print ? 1 : only ? 1 : zoomOf(A);
  const focus = hi || (st.sel && L.at[st.sel] ? st.sel : '');
  const lit = new Set<string>();
  if (focus && A.obj(focus)) { lit.add(focus); A.closure(focus, 'up').forEach((x: string) => lit.add(x)); A.closure(focus, 'down').forEach((x: string) => lit.add(x)); }
  const showXw = st.xw || !!only;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" id="plmap" className={'pmap' + (lit.size ? ' focus' : '')} viewBox={`0 0 ${L.W} ${L.H}`} width={L.W * z} height={L.H * z} style={print || only ? { maxWidth: '100%', height: 'auto' } : undefined}
      onClick={() => { if (!print && !only && st.sel) select(null); }}>
      <rect className="bg" x={0} y={0} width={L.W} height={L.H} />
      <text className="figcap" x={P} y={22}>{caption || 'FIG. 1.1 · OBLIGATIONS TO SYSTEMS · ' + String(A.DB.meta.org || '').toUpperCase() + (A.st.mfw ? ' · ' + A.st.mfw.toUpperCase() : '') + ' · REV. ' + A.DB.meta.revision}</text>
      <text className="figcap t" x={L.W - P} y={22} textAnchor="end">Each line runs from what is asked to what answers it; {showXw ? 'dashed lines map a control straight to an obligation' : 'turn on direct mappings to see each control\'s crosswalk'}</text>
      {L.cols.map((l, c) => <Fragment key={c}><text className="ghd" x={P + c * (NW + GAP)} y={TOP - 20}>{HEAD[c]} · {l.length}</text><line className="colrule" x1={P + c * (NW + GAP)} y1={TOP - 14} x2={P + c * (NW + GAP) + NW} y2={TOP - 14} /></Fragment>)}
      {L.fwHeads.map(h => <text key={h.fw} className="fwhd" x={P} y={h.y}>{h.fw.toUpperCase()}</text>)}
      {L.edges.map((e, i) => {
        const on = lit.has(e.a) && lit.has(e.b);
        if (e.xw && !showXw && !on) return null;
        const a = L.at[e.a], b = L.at[e.b], sx = a.x + NW, sy = a.y + NH / 2, tx = b.x, ty = b.y + NH / 2, mx = (sx + tx) / 2 + ((i % 5) - 2) * 4;
        return <path key={i} className={'pedge' + (e.xw ? ' xw' : '') + (on ? ' on' : '')} d={`M${sx} ${sy}C${mx} ${sy} ${mx} ${ty} ${tx} ${ty}`} />;
      })}
      {L.recs.map((r: Any) => {
        const p = L.at[r.id], fl = flagOf(A, r), orph = orphan(r);
        const tip = '<b>' + A.esc(r.id + ' ' + r.name) + '</b><br>' + A.esc(r.kind === 'obligation' ? r.framework + ' ' + r.reference : A.singular[r.kind]) + (r.owner ? ' · ' + A.esc(A.ownerName(r.owner)) : '')
          + (r.kind === 'obligation' ? '<br>' + A.esc(A.STATUS_NAME[A.obStatus(r.id).status]) + (A.obStatus(r.id).why.length ? ': ' + A.esc(A.obStatus(r.id).why.join(' ')) : '') : '')
          + (r.kind === 'control' ? '<br>Evidence: ' + A.esc(A.EV_NAME[A.ev(r.id).status]) + (A.ev(r.id).latest ? ', ' + A.esc(A.fmtD(A.ev(r.id).latest.collected)) : '') : '') + (orph ? '<br>Orphan' : '');
        return <g key={r.id} className={'pnode k-' + r.kind + (orph ? ' orph' : '') + (focus === r.id ? ' sel' : '') + (lit.has(r.id) ? ' lit' : '')} data-sel={r.id} data-tip={A.esc(tip)}
          onClick={print ? undefined : e => { e.stopPropagation(); select(r.id); }} style={print ? undefined : { cursor: 'pointer' }}>
          <rect className="nb" x={p.x} y={p.y} width={NW} height={NH} />
          {fl ? <rect className={'sbar sb-' + fl[1]} x={p.x} y={p.y} width={4} height={NH} /> : null}
          <FitText className="nid" x={p.x + 10} y={p.y + 15} w={NW - 18 - (fl && fl[0] ? fl[0].length * 6.7 + 8 : 0)} text={String(topLine(r))} />
          <FitText className="nname" x={p.x + 10} y={p.y + 31} w={NW - 18} text={r.name} />
          {fl && fl[0] ? <text className={'nflag f-' + fl[1]} x={p.x + NW - 8} y={p.y + 15} textAnchor="end">{fl[0]}</text> : null}
        </g>;
      })}
      <g className="mlegend" transform={`translate(${P} ${L.H - 30})`}>
        <rect className="sbar sb-ok" x={0} y={0} width={4} height={12} /><text x={10} y={10}>met, or evidence current</text>
        <rect className="sbar sb-warn" x={190} y={0} width={4} height={12} /><text x={200} y={10}>partly met, due soon, exceptions or draft</text>
        <rect className="sbar sb-bad" x={470} y={0} width={4} height={12} /><text x={480} y={10}>gap, stale, missing, failed or overdue</text>
        <rect className="nb orphk" x={740} y={0} width={22} height={12} /><text x={770} y={10}>orphan</text>
        <path className="pedge xw" d="M840 6h28" /><text x={876} y={10}>control mapped straight to an obligation</text>
      </g>
    </svg>);
}

export function MapSheet() {
  const { A, st, redraw, openForm, print } = useAA();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- fits once, when the sheet first has a size
  useEffect(() => { if (st.gz == null) redraw(); }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the framework view changes; A and redraw are the same throughout
  useEffect(() => { if (st.mfw && !A.frameworks().includes(st.mfw)) { st.mfw = ''; redraw(); } }, [st.mfw]);
  const zoom = (f: number | null) => { st.gz = f == null ? null : Math.max(0.4, Math.min(1.7, Math.round(zoomOf(A) * f * 100) / 100)); redraw(); };
  const K = A.kpiData();
  return (
    <Page n={SHEET_NO.map} title="Obligations to systems" wide lede={<>Every obligation the client answers to, the policies that commit to it, the standards and procedures under them, the controls that do the work and the systems they cover. {K.met} of {K.app} applicable obligations are met; {A.plural(K.gap, 'gap')}. Pick any record to light up everything it answers to and everything that rests on it.</>}>
      {print ? null : <div className="mapbar bar">
        <label className="fl inl"><span>View</span><select id="pmview" value={st.mfw || ''} onChange={e => { st.mfw = e.target.value; st.gz = null; redraw(); }}><option value="">Every framework</option>{A.frameworks().map((f: string) => <option key={f} value={f}>{f}</option>)}</select></label>
        <label className="ck"><input type="checkbox" id="pmxw" checked={!!st.xw} onChange={e => { st.xw = e.target.checked; redraw(); }} /> <span>Direct mappings</span></label>
        <MapFind records={A.DB.records.filter((r: Any) => r.kind !== 'evidence')} /><span className="tabsp" /><Btn cls="sm" tip="Zoom out" onClick={() => zoom(1 / 1.15)}>−</Btn><span className="mono-muted" id="pmzoom">{Math.round(zoomOf(A) * 100)}%</span><Btn cls="sm" tip="Zoom in" onClick={() => zoom(1.15)}>+</Btn><Btn cls="sm" tip="Back to 100%, where text is at its standard size" onClick={() => zoom(null)}>100%</Btn>
        <Btn cls="sm" onClick={() => openForm('obligation', null)}>+ Obligation</Btn><Btn cls="sm pri" onClick={() => openForm('control', null)}>+ Control</Btn></div>}
      <div className="fig"><div className="ndwrap"><StringMap /></div></div>
    </Page>);
}
