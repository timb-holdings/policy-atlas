// The Policy Atlas's file panel. With nothing picked, what needs attention; otherwise the
// record: its fields, what it answers to and what rests on it, its status, its evidence or
// review, and the findings on it with their risk acceptances.
import type { ReactNode } from 'react';
import { LifeSections } from './Lifecycle';
import { AccLine, Btn, EvTag, Go, Kv, Lnk, ObTag, Owner, Recs, RevTag, SevTag, Tone, useAA, type Any } from './ui';

const Sec = ({ n, title, children }: { n: string; title: string; children: ReactNode }) => <section><h4><i>{n}</i>{title}</h4>{children}</section>;
const muted = (t: ReactNode) => <span className="mono-muted">{t}</span>;

export function Dossier() {
  const { A, st } = useAA();
  const r = st.sel ? A.obj(st.sel) : null;
  return <div className="dz">{r ? <RecordFile r={r} /> : <Overview />}</div>;
}

function Overview() {
  const { A } = useAA();
  const K = A.kpiData(), F = A.activeFindings().slice(0, 7);
  return <>
    <div className="hd"><div className="kind"><span>FILE</span></div><h3>Nothing picked</h3></div>
    <p className="mono-muted">Pick a record on any sheet to open its file, or add one with + Add. On the map, a pick lights up everything it answers to and everything that rests on it.</p>
    <Sec n="§" title="Where things stand"><Kv rows={[['Obligations met', K.met + ' of ' + K.app + ' applicable (' + K.metPct + '%)'], ['Partly met', String(K.partly)], ['Gaps', String(K.gap)], ['Not applicable', String(K.na)],
      ['Evidence current', K.evOk + ' of ' + K.ctl + ' controls'], ['Reviews overdue', String(K.overdue)], ['Controls run as code', K.asCode + ' of ' + K.ctl]]} /></Sec>
    <Sec n="§" title="Highest findings">{F.length ? <div>{F.map((f: Any) => <div key={f.key} className="fx"><SevTag s={f.sev} /> <Lnk id={f.id} text={f.title} /><div className="mono-muted">{A.label(f.id)}</div></div>)}<p><Go view="findings">Every finding</Go></p></div> : <p className="good">Nothing open.</p>}</Sec>
    <Sec n="§" title="Register"><p className="mono-muted">{A.plural(A.DB.records.length, 'record')} · {A.plural(A.frameworks().length, 'framework')} · {A.DB.sample ? 'Example register' : 'Single-client register'}.</p></Sec>
  </>;
}

function RecordFile({ r }: { r: Any }) {
  const { A, openForm, go, print, spine, openSpine, st } = useAA();
  const a = A.an(), sp = spine(r.id), F = A.findingsOf(r.id);
  const val = (f: Any) => {
    const [k, , t] = f, v = r[k];
    if (t === 'ref') return k === 'owner' || k === 'approver' ? <Owner id={v} /> : v ? <Lnk id={v} text={A.label(v)} /> : muted('None');
    if (t === 'refs') return null;
    if (t === 'bool') return v ? 'Yes' : 'No';
    if (t === 'date') return v ? A.fmtD(v) : muted('Not recorded');
    if (t === 'num') return v == null ? muted(k === 'validDays' ? 'The control frequency window' : 'Default') : String(v);
    return v ? String(v) : muted('Not recorded');
  };
  const fields = A.FIELDS[r.kind].filter((f: Any) => f[0] !== 'name' && f[2] !== 'refs' && f[0] !== 'summary' && f[0] !== 'justification' && !['compensating', 'reason', 'remediation'].includes(f[0]));
  const up = A.up(r.id), down = A.down(r.id);
  const byKind = (l: Any[]) => A.kinds.filter((k: string) => l.some(x => x.kind === k)).map((k: string) => [A.labels[k], <Recs key={k} ids={l.filter(x => x.kind === k).map(x => x.id)} refs={k === 'obligation'} />] as [string, ReactNode]);
  const ob = r.kind === 'obligation' ? a.ob[r.id] : null, ev = r.kind === 'control' ? a.ev[r.id] : null, rv = a.review[r.id];
  return <>
    <div className="hd"><div className="kind"><span>{A.singular[r.kind].toUpperCase()} · {r.id}</span><span>
      {print ? null : <>{sp ? <Btn cls="sm" tip="Open the record this maps to in the spine" onClick={() => openSpine(sp)}>Spine</Btn> : null}{' '}<Btn cls="sm" onClick={() => openForm(r.kind, r.id)}>Edit</Btn></>}</span></div>
      <h3>{r.kind === 'obligation' ? (r.reference ? r.reference + ' ' : '') + r.name : r.name}</h3>
      <div className="pills">{ob ? <ObTag id={r.id} /> : null}{ev ? <EvTag id={r.id} /> : null}{rv ? <RevTag r={rv} /> : null}
        {r.kind === 'policy' ? <Tone tone={r.status === 'Approved' ? 'success' : r.status === 'Draft' || r.status === 'In review' ? 'warning' : ''} text={r.status} /> : null}
        {r.kind === 'control' && r.gregRule ? <Tone tone="success" text={'As code · ' + r.gregRule} /> : null}
        {!['owner', 'evidence', 'exception', 'version'].includes(r.kind) ? <span className="pill">Owner: {A.ownerName(r.owner) || 'none'}</span> : null}</div></div>
    {r.summary ? <p>{r.summary}</p> : null}
    <Sec n="1" title="Record"><Kv rows={fields.map((f: Any) => [f[1], val(f)] as [string, ReactNode]).concat(r.kind === 'obligation' && !r.applicable ? [['Justification', r.justification || muted('None recorded')]] : [])} /></Sec>
    {r.kind === 'owner' ? <Sec n="2" title="Accountable for">{(() => { const l = A.DB.records.filter((x: Any) => x.owner === r.id), ap = A.recs('policy').filter((p: Any) => p.approver === r.id);
      return <Kv rows={[...byKind(l), ap.length ? ['Approves', <Recs ids={ap.map((p: Any) => p.id)} />] : null]} />; })()}</Sec>
      : r.kind === 'exception' || r.kind === 'version' ? null : <Sec n="2" title="Links">{up.length ? <><h5>Answers to</h5><Kv rows={byKind(up)} /></> : null}{down.length ? <><h5>Rests on it</h5><Kv rows={byKind(down)} /></> : null}
        {!up.length && !down.length ? <p className="bad">Linked to nothing.</p> : null}</Sec>}
    {ob && r.applicable ? <Sec n="3" title="Status"><p><ObTag id={r.id} /> {ob.why.length ? ob.why.join(' ') : 'A mapped control has current, effective evidence and an approved policy commits to it.'}</p>
      <Kv rows={[['Controls', <Recs ids={ob.controls.map((c: Any) => c.id)} none={<span className="bad">None</span>} />], ['Current evidence', <Recs ids={ob.effective.map((c: Any) => c.id)} none={<span className="bad">None</span>} />],
        ['Policies', <Recs ids={ob.policies.map((p: Any) => p.id)} none={<span className="bad">None</span>} />]]} /></Sec> : null}
    {ev ? <Sec n="3" title="Evidence">{ev.latest ? <p>Latest: <Lnk id={ev.latest.id} text={ev.latest.name} />, {A.fmtD(ev.latest.collected)}, {ev.latest.result.toLowerCase()}. It holds {ev.window} days, to {A.fmtD(ev.expires)} ({ev.left < 0 ? <span className="bad">{-ev.left} days over</span> : ev.left + ' days left'}).</p> : <p className="bad">No evidence recorded.</p>}
      {ev.items.length > 1 ? <div className="lst">{ev.items.slice(1, 6).map((e: Any) => <div key={e.id} className="evi"><Lnk id={e.id} text={e.name} /> <span className="mono-muted">{A.fmtD(e.collected)} · {e.result}</span></div>)}</div> : null}
      {print ? null : <p><a className="lnk" onClick={() => openForm('evidence', null, r.id)}>+ Add evidence</a></p>}</Sec> : null}
    {rv && rv.inForce ? <Sec n="3" title="Review"><p>{rv.never ? <span className="bad">Never reviewed.</span> : <>Last reviewed {A.fmtD(r.reviewed)} on a {rv.months}-month cycle; due {A.fmtD(rv.due)}{rv.left < 0 ? <span className="bad">, {-rv.left} days ago</span> : ', in ' + rv.left + ' days'}.</>}</p></Sec> : null}
    {r.kind === 'evidence' && r.control ? <Sec n="3" title="For"><p><Lnk id={r.control} text={A.label(r.control)} /> <EvTag id={r.control} /></p>{r.ref ? <p className="mono-muted">Reference: {r.ref}</p> : null}</Sec> : null}
    <LifeSections r={r} Sec={Sec} />
    {F.length ? <Sec n="!" title="Findings">{F.map((f: Any) => <div key={f.key} className="fnd"><div><SevTag s={f.sev} /> <b>{f.title}</b></div><div className="mono-muted">{f.detail}</div>{print ? null : <AccLine f={f} />}</div>)}</Sec> : null}
    {print ? null : <p className="mono-muted"><a className="lnk" onClick={() => { st.blast = r.id; go('blast'); }}>Blast radius</a>{r.kind !== 'evidence' && r.kind !== 'owner' ? <> · <a className="lnk" onClick={() => { st.mfw = ''; go('map'); }}>Show on the map</a></> : null}</p>}
  </>;
}
