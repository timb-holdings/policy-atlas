// Sheets 02 to 10: the overview, the register, coverage, the crosswalk, evidence, reviews,
// findings, the blast radius and owners.
import { Fragment, type ReactNode } from 'react';
import { StringMap } from './Map';
import { ExceptionsSheet, LifecycleSheet } from './Lifecycle';
import { AccLine, Btn, EvTag, Go, Left, Lnk, ObTag, Owner, Page, Progress, Rec, Recs, RevTag, SevTag, SHEET_NO, SortTable, Tab, Tone, useAA, type Any, type Col } from './ui';

const s = (v: Any) => String(v ?? '').toLowerCase();
const SEVN: Record<string, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };

export function OverviewSheet() {
  const { A, go, openForm, print } = useAA();
  const K = A.kpiData(), F = A.activeFindings(), fws = A.frameworks();
  const a = A.an();
  const soon = A.recs('control').map((c: Any) => ({ c, e: a.ev[c.id] })).filter((x: Any) => x.e.latest && x.e.left != null && x.e.left <= 30).sort((x: Any, y: Any) => x.e.left - y.e.left).slice(0, 6);
  const revs = Object.values(a.review).filter((r: Any) => r.overdue || r.soon).sort((x: Any, y: Any) => (x.left ?? -1e6) - (y.left ?? -1e6)).slice(0, 6) as Any[];
  return (
    <Page n={SHEET_NO.overview} title="Compliance overview" wide lede="Where each framework stands, what the evidence shows and what needs doing next.">
      {print ? null : <div className="abar"><span className="tabsp" /><Btn cls="sm" onClick={() => go('findings')}>Findings</Btn><Btn cls="sm" onClick={() => go('crosswalk')}>Crosswalk</Btn><Btn cls="sm pri" onClick={() => openForm('obligation', null)}>+ Add obligation</Btn></div>}
      <div className="metrics">{([
        ['Obligations met', K.metPct + '%', K.met + ' of ' + K.app + ' applicable', K.gap ? A.plural(K.gap, 'gap') : 'No gaps', K.gap ? 'danger' : 'success', 'coverage'],
        ['Evidence current', K.evPct + '%', K.evOk + ' of ' + K.ctl + ' controls', K.evBad ? K.evBad + ' stale, missing or failed' : 'All current', K.evBad ? 'danger' : 'success', 'evidence'],
        ['Reviews overdue', K.overdue, K.soon + ' due in 30 days', K.overdue ? 'Action required' : 'Up to date', K.overdue ? 'warning' : 'success', 'reviews'],
        ['Open findings', K.open, K.high + ' high', K.orphans ? A.plural(K.orphans, 'orphan') : 'No orphans', K.high ? 'danger' : K.open ? 'warning' : 'success', 'findings']] as Any[]).map(m =>
        { const inner = <><span className="lbl">{m[0]}</span><span className="mval">{m[1]}</span><span className="mfoot"><span className="mono-muted">{m[2]}</span><Tone tone={m[4]} text={m[3]} /></span></>;
          return print ? <div key={m[0]} className="metric">{inner}</div> : <button key={m[0]} type="button" className="metric" onClick={() => go(m[5])}>{inner}</button>; })}</div>
      <div className="fig"><Tab n="2.1" title="Coverage by framework" cap={<>Applicable obligations met, partly met and open. <Go view="coverage">Every obligation</Go></>} />
        <table className="t fwt"><thead><tr><th>Framework</th><th className="r">Applicable</th><th className="r">Met</th><th className="r">Partly</th><th className="r">Gap</th><th className="r">N/A</th><th style={{ width: '28%' }}>Met</th></tr></thead>
          <tbody>{fws.map((f: string) => { const c = A.fwCoverage(f); return <tr key={f} className="row" onClick={print ? undefined : () => { A.st.fw = f; go('coverage'); }}>
            <td>{f}</td><td className="r">{c.app}</td><td className="r good">{c.met}</td><td className="r">{c.partly || <span className="mono-muted">0</span>}</td><td className="r">{c.gap ? <span className="bad">{c.gap}</span> : <span className="mono-muted">0</span>}</td><td className="r mono-muted">{c.na}</td>
            <td><span className="cellp"><Progress value={c.pct} /><span className="mono-muted">{c.pct}%</span></span></td></tr>; })}
            {!fws.length ? <tr><td colSpan={7} className="mono-muted">No obligations yet.</td></tr> : null}</tbody></table></div>
      <div className="ovgrid">
        <div className="fig"><Tab n="2.2" title="Highest findings" cap={<>Open findings, most severe first. <Go view="findings">All {F.length}</Go></>} />
          {F.length ? <div className="lst">{F.slice(0, 7).map((f: Any) => <div key={f.key} className="frow"><SevTag s={f.sev} /> <Lnk id={f.id} text={f.title} /> <span className="mono-muted">{A.label(f.id)}</span></div>)}</div> : <p className="good">Nothing open.</p>}</div>
        <div className="fig"><Tab n="2.3" title="Evidence due or lapsed" cap={<>Controls whose latest evidence lapses within 30 days or already has. <Go view="evidence">Every control</Go></>} />
          {soon.length ? <table className="t"><tbody>{soon.map((x: Any) => <tr key={x.c.id}><td><Rec id={x.c.id} /></td><td className="nw">{x.c.frequency}</td><td className="r nw"><Left n={x.e.left} /></td></tr>)}</tbody></table> : <p className="good">No evidence lapses in the next 30 days.</p>}</div>
        <div className="fig"><Tab n="2.4" title="Reviews due" cap={<>Policies and standards overdue or due within 30 days. <Go view="reviews">Every review</Go></>} />
          {revs.length ? <table className="t"><tbody>{revs.map((r: Any) => <tr key={r.p.id}><td><Rec id={r.p.id} /></td><td className="nw">{r.due ? A.fmtD(r.due) : '·'}</td><td className="nw"><RevTag r={r} /></td></tr>)}</tbody></table> : <p className="good">Every review is current.</p>}</div>
        <div className="fig"><Tab n="2.5" title="Test once, comply many" cap={<>Controls that answer to more than one framework. <Go view="crosswalk">The crosswalk</Go></>} />
          {(() => { const l = A.crosswalk().filter((x: Any) => x.fws > 1).sort((x: Any, y: Any) => y.fws - x.fws || y.n - x.n).slice(0, 6);
            return l.length ? <table className="t"><tbody>{l.map((x: Any) => <tr key={x.c.id}><td><Rec id={x.c.id} /></td><td className="r nw">{x.fws} frameworks</td><td className="r nw">{x.n} obligations</td><td className="nw"><EvTag id={x.c.id} /></td></tr>)}</tbody></table> : <p className="mono-muted">No control answers to more than one framework yet.</p>; })()}</div>
      </div>
    </Page>);
}

/** the register: one kind at a time */
export function RegisterSheet() {
  const { A, st, redraw, openForm, importCSV, exportDialog, print } = useAA();
  const kind = st.kind || 'control', rows = A.visible(kind), all = A.recs(kind), a = A.an();
  const C: Record<string, Col> = {
    id: ['id', 'ID', 'nw mono-muted', r => r.id, r => r.id], name: ['name', A.FIELDS[kind][0][1], '', r => s(r.name), r => <Lnk id={r.id} text={r.name} />],
    owner: ['owner', 'Owner', 'nw', r => s(A.ownerName(r.owner)), r => <Owner id={r.owner} />],
    fw: ['fw', 'Framework', 'nw', r => s(r.framework) + ' ' + r.reference, r => <>{r.framework} <span className="mono-muted">{r.reference}</span></>],
    obst: ['obst', 'Status', 'nw', r => ['gap', 'partly', 'met', 'na'].indexOf(a.ob[r.id].status), r => <ObTag id={r.id} />],
    nctl: ['nctl', 'Controls', 'r', r => a.ob[r.id].controls.length, r => a.ob[r.id].controls.length || <span className="bad">0</span>],
    ver: ['ver', 'Version', 'nw', r => r.version, r => r.version || '·'], status: ['status', 'Status', 'nw', r => r.status, r => <Tone tone={r.status === 'Approved' ? 'success' : r.status === 'Draft' ? 'warning' : ''} text={r.status} />],
    rev: ['rev', 'Review', 'nw', r => a.review[r.id].left ?? -1e6, r => <RevTag r={a.review[r.id]} />],
    obls: ['obls', 'Answers to', '', r => r.obligations.length, r => <Recs ids={r.obligations} refs none={<span className="bad">None</span>} />],
    type: ['type', 'Type', 'nw', r => r.type, r => r.type || '·'], pols: ['pols', 'Under', '', r => r.policies.length, r => <Recs ids={r.policies} none={<span className="bad">No policy</span>} />],
    freq: ['freq', 'Frequency', 'nw', r => A.FREQS.indexOf(r.frequency), r => r.frequency], nature: ['nature', 'Operation', 'nw', r => r.nature, r => r.nature + (r.gregRule ? ' · as code' : '')],
    sat: ['sat', 'Satisfies', '', r => r.obligations.length, r => <Recs ids={r.obligations} refs none={<span className="bad">None</span>} />],
    ev: ['ev', 'Evidence', 'nw', r => ['missing', 'failed', 'stale', 'exceptions', 'due', 'fresh'].indexOf(a.ev[r.id].status), r => <EvTag id={r.id} />],
    ctl: ['ctl', 'Control', '', r => s(A.label(r.control)), r => r.control ? <Lnk id={r.control} text={A.label(r.control)} /> : <span className="bad">None</span>],
    coll: ['coll', 'Collected', 'nw', r => r.collected, r => A.fmtD(r.collected)], res: ['res', 'Result', 'nw', r => r.result, r => <Tone tone={r.result === 'Effective' ? 'success' : r.result === 'Exceptions' ? 'warning' : 'danger'} text={r.result} />],
    src: ['src', 'Source', '', r => s(r.source), r => r.source || '·'], ncov: ['ncov', 'Controls', 'r', r => A.up(r.id).length, r => A.up(r.id).length || <span className="bad">0</span>],
    role: ['role', 'Role', '', r => s(r.role), r => r.role || '·'], team: ['team', 'Team', '', r => s(r.team), r => r.team || '·'],
    owns: ['owns', 'Owns', 'r', r => A.DB.records.filter((x: Any) => x.owner === r.id).length, r => A.DB.records.filter((x: Any) => x.owner === r.id).length]
  };
  const COLS: Record<string, string[]> = { obligation: ['id', 'fw', 'name', 'obst', 'nctl', 'owner'], policy: ['id', 'name', 'ver', 'status', 'obls', 'rev', 'owner'], standard: ['id', 'name', 'type', 'pols', 'rev', 'owner'],
    control: ['id', 'name', 'freq', 'nature', 'sat', 'ev', 'owner'], evidence: ['id', 'name', 'ctl', 'coll', 'res', 'src'], system: ['id', 'name', 'type', 'ncov', 'owner'], owner: ['id', 'name', 'role', 'team', 'owns'] };
  return (
    <Page n={SHEET_NO.register} title="Register" wide lede="Every record, one kind at a time. Pick a row to open its file.">
      <div className="subtabs abar" id="pkinds">{A.kinds.map((k: string) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => { st.kind = k; redraw(); }}>{A.labels[k]} <span className="mono-muted">{A.recs(k).length}</span></button>)}
        {print ? null : <><span className="tabsp" /><Btn cls="sm" onClick={importCSV}>Import</Btn><Btn cls="sm" onClick={() => exportDialog('csv:' + kind)}>CSV</Btn><Btn cls="sm pri" onClick={() => openForm(kind, null)}>+ {A.singular[kind]}</Btn></>}</div>
      {rows.length !== all.length ? <p className="mono-muted">{rows.length} of {all.length} shown by the filters.</p> : null}
      <SortTable k={'reg-' + kind} cols={COLS[kind].map(c => C[c])} rows={rows} rowAttrs={r => ({ id: r.id })} def={{ k: 'id', d: 1 }} />
    </Page>);
}

/** Sheet 04: every obligation, framework by framework */
export function CoverageSheet() {
  const { A, print } = useAA();
  const a = A.an(), rows = A.visible('obligation'), fws: string[] = A.uniq(rows.map((o: Any) => o.framework || 'No framework')).sort();
  return (
    <Page n={SHEET_NO.coverage} title="Coverage" wide lede="Each obligation, whether it applies, and what answers to it. Met needs a mapped control with current, effective evidence and an approved policy that commits to the obligation.">
      {fws.map(fw => { const l = rows.filter((o: Any) => (o.framework || 'No framework') === fw), c = A.fwCoverage(fw);
        return <div key={fw} className="fig"><Tab n={'4.' + (fws.indexOf(fw) + 1)} title={fw} cap={<>{c.met} of {c.app} applicable met ({c.pct}%){c.gap ? <>; <span className="bad">{A.plural(c.gap, 'gap')}</span></> : null}{c.na ? '; ' + c.na + ' not applicable' : ''}.</>} />
          <SortTable k={'cov-' + fw} rows={l} rowAttrs={r => ({ id: r.id, cls: a.ob[r.id].status === 'na' ? 'dim' : '' })} def={{ k: 'ref', d: 1 }} cols={[
            ['ref', 'Ref.', 'nw', r => r.reference, r => <Lnk id={r.id} text={r.reference || r.id} />], ['name', 'Requirement', '', r => s(r.name), r => r.name],
            ['st', 'Status', 'nw', r => ['gap', 'partly', 'met', 'na'].indexOf(a.ob[r.id].status), r => <ObTag id={r.id} />],
            ['pol', 'Policies', '', r => a.ob[r.id].policies.length, r => <Recs ids={a.ob[r.id].policies.map((p: Any) => p.id)} none={r.applicable ? <span className="bad">None</span> : '·'} />],
            ['ctl', 'Controls', '', r => a.ob[r.id].controls.length, r => a.ob[r.id].controls.length ? <span className="recs">{a.ob[r.id].controls.map((c: Any, k: number) => <span key={c.id}>{k ? ', ' : ''}<Lnk id={c.id} text={c.id} /> <EvTag id={c.id} /></span>)}</span> : <span className={r.applicable ? 'bad' : 'mono-muted'}>None</span>],
            ['why', print ? 'Notes' : 'Why', '', r => a.ob[r.id].why.join(' '), r => r.applicable ? <span className="mono-muted">{a.ob[r.id].why.join(' ')}</span> : <span className="mono-muted">{r.justification || 'No justification recorded.'}</span>]]} />
        </div>; })}
      {!rows.length ? <p className="mono-muted">No obligations match.</p> : null}
    </Page>);
}

/** Sheet 05: frameworks across, controls down */
export function CrosswalkSheet() {
  const { A, select, st, print } = useAA();
  const fws: string[] = A.frameworks(), X = A.crosswalk().sort((x: Any, y: Any) => y.fws - x.fws || y.n - x.n || x.c.id.localeCompare(y.c.id, 'en', { numeric: true }));
  const many = X.filter((x: Any) => x.fws > 1);
  const unmapped = A.recs('obligation').filter((o: Any) => o.applicable && !A.obStatus(o.id).controls.length);
  return (
    <Page n={SHEET_NO.crosswalk} title="Framework crosswalk" wide lede={<>Each control against the clauses it answers to in every framework. Test a control once and its evidence counts everywhere it is mapped: {A.plural(many.length, 'control')} here answer to more than one framework.</>}>
      <div className="fig"><Tab n="5.1" title="Controls by framework" cap="A cell lists the clauses the control is mapped to. The evidence column is the control's latest evidence, which serves every cell in its row." />
        <div className="ndwrap"><table className="t xwt"><thead><tr><th>Control</th>{fws.map(f => <th key={f}>{f}</th>)}<th className="r">Frameworks</th><th>Evidence</th></tr></thead>
          <tbody>{X.map((x: Any) => <tr key={x.c.id} className={'row' + (st.sel === x.c.id ? ' sel' : '')} onClick={print ? undefined : () => select(x.c.id)}>
            <td><Rec id={x.c.id} /></td>{fws.map(f => <td key={f} className={x.by[f] ? 'hit' : ''}>{(x.by[f] || []).map((o: Any, k: number) => <Fragment key={o.id}>{k ? ' ' : ''}<Lnk id={o.id} text={o.reference || o.id} /></Fragment>)}</td>)}
            <td className="r">{x.fws || <span className="bad">0</span>}</td><td className="nw"><EvTag id={x.c.id} /></td></tr>)}
            <tr className="tot"><td><b>Applicable obligations with no control</b></td>{fws.map(f => { const l = unmapped.filter((o: Any) => o.framework === f); return <td key={f}>{l.map((o: Any, k: number) => <Fragment key={o.id}>{k ? ' ' : ''}<Lnk id={o.id} text={<span className="bad">{o.reference || o.id}</span>} /></Fragment>)}</td>; })}<td className="r">{unmapped.length}</td><td /></tr>
          </tbody></table></div></div>
    </Page>);
}

/** Sheet 06: every control's evidence against its frequency */
export function EvidenceSheet() {
  const { A } = useAA();
  const a = A.an(), rows = A.visible('control');
  return (
    <Page n={SHEET_NO.evidence} title="Evidence freshness" wide lede={<>A control's evidence holds for one cycle of its frequency and some grace ({A.FREQS.map((f: string) => f.toLowerCase() + ' ' + A.DB.windows[f]).join(', ')} days; set them in Settings), unless an item names its own window. It is due soon in the last fifth of that, or the last 14 days.</>}>
      <div className="fig"><Tab n="6.1" title="Controls" cap="Latest evidence for each control, soonest to lapse first." />
        <SortTable k="ev" rows={rows} rowAttrs={r => ({ id: r.id })} def={{ k: 'left', d: 1 }} cols={[
          ['name', 'Control', '', r => s(r.name), r => <Rec id={r.id} />], ['freq', 'Frequency', 'nw', r => A.FREQS.indexOf(r.frequency), r => r.frequency],
          ['nat', 'Operation', 'nw', r => r.nature, r => <>{r.nature}{r.gregRule ? <><br /><span className="mono-muted">{r.gregRule}</span></> : null}</>],
          ['last', 'Latest evidence', '', r => a.ev[r.id].latest?.collected || '', r => a.ev[r.id].latest ? <><Lnk id={a.ev[r.id].latest.id} text={a.ev[r.id].latest.name} /><br /><span className="mono-muted">{A.fmtD(a.ev[r.id].latest.collected)} · {a.ev[r.id].latest.result}</span></> : <span className="bad">None</span>],
          ['win', 'Holds', 'r nw', r => a.ev[r.id].window, r => a.ev[r.id].window + ' days'], ['exp', 'Lapses', 'nw', r => a.ev[r.id].expires || '', r => a.ev[r.id].expires ? A.fmtD(a.ev[r.id].expires) : '·'],
          ['left', 'Left', 'r nw', r => a.ev[r.id].left ?? -1e6, r => <Left n={a.ev[r.id].left} />], ['st', 'State', 'nw', r => ['missing', 'failed', 'stale', 'exceptions', 'due', 'fresh'].indexOf(a.ev[r.id].status), r => <EvTag id={r.id} />]]} /></div>
      <div className="fig"><Tab n="6.2" title="Evidence log" cap="Every item, newest first." />
        <SortTable k="evlog" rows={A.visible('evidence')} rowAttrs={r => ({ id: r.id })} def={{ k: 'coll', d: -1 }} cols={[
          ['id', 'ID', 'nw mono-muted', r => r.id, r => r.id], ['name', 'Evidence', '', r => s(r.name), r => <Lnk id={r.id} text={r.name} />], ['ctl', 'Control', '', r => r.control, r => r.control ? <Lnk id={r.control} text={r.control} /> : <span className="bad">None</span>],
          ['coll', 'Collected', 'nw', r => r.collected, r => A.fmtD(r.collected)], ['res', 'Result', 'nw', r => r.result, r => <Tone tone={r.result === 'Effective' ? 'success' : r.result === 'Exceptions' ? 'warning' : 'danger'} text={r.result} />],
          ['src', 'Source', '', r => s(r.source), r => <>{r.source || '·'}{r.ref ? <><br /><span className="mono-muted">{r.ref}</span></> : null}</>], ['note', 'Notes', '', r => s(r.summary), r => <span className="mono-muted">{r.summary}</span>]]} /></div>
    </Page>);
}

/** Sheet 07: policy and standard reviews */
export function ReviewsSheet() {
  const { A } = useAA();
  const a = A.an(), rows = [...A.visible('policy'), ...A.visible('standard')];
  return (
    <Page n={SHEET_NO.reviews} title="Reviews" wide lede={<>When each policy, standard and procedure was last reviewed and when it is due, on its own cycle or the default of {A.DB.reviewMonths} months. A draft or retired policy is not on a cycle.</>}>
      <SortTable k="rev" rows={rows} rowAttrs={r => ({ id: r.id })} def={{ k: 'left', d: 1 }} cols={[
        ['name', 'Document', '', r => s(r.name), r => <Rec id={r.id} />], ['kind', 'Kind', 'nw', r => r.kind === 'policy' ? 'Policy' : r.type, r => r.kind === 'policy' ? 'Policy ' + (r.version ? 'v' + r.version : '') : r.type],
        ['st', 'Status', 'nw', r => r.status || 'In force', r => r.kind === 'policy' ? <Tone tone={r.status === 'Approved' ? 'success' : r.status === 'Draft' ? 'warning' : ''} text={r.status} /> : <span className="mono-muted">·</span>],
        ['own', 'Owner', 'nw', r => s(A.ownerName(r.owner)), r => <Owner id={r.owner} />], ['last', 'Last reviewed', 'nw', r => r.reviewed, r => r.reviewed ? A.fmtD(r.reviewed) : <span className="bad">Never</span>],
        ['cyc', 'Cycle', 'r nw', r => a.review[r.id].months, r => a.review[r.id].months + ' mo.'], ['due', 'Due', 'nw', r => a.review[r.id].due || '', r => a.review[r.id].due ? A.fmtD(a.review[r.id].due) : '·'],
        ['left', 'Left', 'r nw', r => a.review[r.id].inForce ? a.review[r.id].left ?? -1e6 : 1e6, r => a.review[r.id].inForce ? <Left n={a.review[r.id].left} /> : <span className="mono-muted">·</span>],
        ['rs', 'State', 'nw', r => a.review[r.id].overdue ? 0 : a.review[r.id].soon ? 1 : 2, r => <RevTag r={a.review[r.id]} />], ['under', 'Rests on it', 'r', r => A.down(r.id).length, r => A.down(r.id).length]]} />
    </Page>);
}

/** Sheet 10: every finding, by area, with risk acceptance */
export function FindingsSheet() {
  const { A, st, print } = useAA();
  const all = A.findings(), q = s(st.q), inFw = st.fw ? new Set(A.fwSet(st.fw)) : null;
  const F = all.filter((f: Any) => (!st.flag || SEVN[f.sev] <= 1) && (!q || s(f.title + ' ' + f.detail + ' ' + f.id + ' ' + A.label(f.id)).includes(q)) && (!inFw || inFw.has(f.id)));
  const cats = Object.keys(A.CAT_NAME).filter(c => F.some((f: Any) => f.cat === c));
  const n = (sev: string) => all.filter((f: Any) => f.sev === sev && !f.accLive).length;
  return (
    <Page n={SHEET_NO.findings} title="Findings" wide lede={<>{A.plural(all.filter((f: Any) => !f.accLive).length, 'open finding')}: {n('High')} high, {n('Medium')} medium, {n('Low')} low; {all.filter((f: Any) => f.accLive).length} accepted. Orphans are a policy with no obligation, a standard under no policy and a control tied to nothing.</>}>
      {cats.map((c, i) => <div key={c} className="fig"><Tab n={SHEET_NO.findings.replace(/^0/, '') + '.' + (i + 1)} title={A.CAT_NAME[c]} />
        {F.filter((f: Any) => f.cat === c).map((f: Any) => <div key={f.key} className={'fnd' + (f.accLive ? ' acc' : '')} data-key={f.key}>
          <div className="fhd"><SevTag s={f.sev} /> <b>{f.title}</b> <span className="mono-muted">{f.ref}</span></div>
          <div><Lnk id={f.id} text={A.obj(f.id)?.kind === 'obligation' ? (A.obj(f.id).framework + ' ' + A.obj(f.id).reference + ' ' + A.label(f.id)) : A.label(f.id)} /> <span className="mono-muted">{f.id}</span>. {f.detail}</div>
          {print ? (f.accLive ? <div className="good">Accepted by {f.acc.owner} until {A.fmtD(f.acc.expires)}: {f.acc.reason}</div> : null) : <AccLine f={f} />}
        </div>)}</div>)}
      {!F.length ? <p className="good">{all.length ? 'No findings match the filters.' : 'No findings.'}</p> : null}
    </Page>);
}

/** Sheet 11: what a change to one record reaches */
export function BlastSheet() {
  const { A, st, redraw, print } = useAA();
  const pickable = A.DB.records.filter((r: Any) => r.kind !== 'evidence');
  const id = (st.blast && A.obj(st.blast)) ? st.blast : (st.sel && A.obj(st.sel) && A.kindOf(st.sel) !== 'evidence' ? st.sel : (A.recs('policy')[0] || pickable[0] || {}).id);
  const b = id ? A.blast(id) : null;
  if (!b) return <Page n={SHEET_NO.blast} title="Blast radius"><p className="mono-muted">Nothing in the register yet.</p></Page>;
  const by = (l: Any[], k: string) => l.filter(x => x.kind === k).map(x => x.id);
  const set = new Set<string>([b.r.id, ...b.up.map((x: Any) => x.id), ...b.down.map((x: Any) => x.id), ...b.atStake.map((x: Any) => x.id)]);
  const fws: string[] = A.uniq(b.atStake.map((o: Any) => o.framework)).sort();
  const Box = ({ title, children }: { title: string; children: ReactNode }) => <div className="bbox"><h5>{title}</h5>{children}</div>;
  return (
    <Page n={SHEET_NO.blast} title="Blast radius" wide lede="Pick a record to see what a change to it reaches: what it answers to, what rests on it, every obligation those touch and who should hear about it before it changes.">
      {print ? null : <div className="mapbar bar"><label className="fl inl"><span>Record</span><select id="pbpick" value={id} onChange={e => { st.blast = e.target.value; redraw(); }}>
        {A.kinds.filter((k: string) => k !== 'evidence' && k !== 'version').map((k: string) => <optgroup key={k} label={A.labels[k]}>{A.recs(k).map((r: Any) => <option key={r.id} value={r.id}>{r.id} · {A.trunc(r.kind === 'obligation' ? r.reference + ' ' + r.name : r.name, 60)}</option>)}</optgroup>)}</select></label></div>}
      <div className="asum"><b>{b.r.kind === 'owner' ? b.owned.length : set.size - 1}</b><div><p><Lnk id={b.r.id} text={b.r.name} /> <span className="mono-muted">{A.singular[b.r.kind]} · {b.r.id}</span></p>
        <p className="mono-muted">{b.r.kind === 'owner' ? 'records this person owns or approved.' : <>records reached · {A.plural(b.atStake.length, 'applicable obligation')} across {A.plural(fws.length, 'framework')} · {A.plural(b.systems.length, 'system')} · {A.plural(b.owners.length, 'person', 'people')} to tell · {A.plural(b.findings.length, 'open finding')}</>}</p></div></div>
      {b.r.kind === 'owner' ? <div className="bgrid">{A.kinds.filter((k: string) => k !== 'owner').map((k: string) => by(b.owned, k).length ? <Box key={k} title={A.labels[k]}><Recs ids={by(b.owned, k)} /></Box> : null)}</div> : <>
        <div className="fig"><Tab n="11.1" title="The chain" cap="The map, cut down to what this record reaches." /><div className="ndwrap"><StringMap only={set} hi={b.r.id} caption={'FIG. 11.1 · BLAST RADIUS · ' + b.r.id + ' ' + String(b.r.name).toUpperCase()} /></div></div>
        <div className="bgrid">
          <Box title="It answers to">{b.up.length ? A.kinds.map((k: string) => by(b.up, k).length ? <p key={k}><span className="mono-muted">{A.labels[k]}</span><br /><Recs ids={by(b.up, k)} /></p> : null) : <p className="mono-muted">Nothing above it.</p>}</Box>
          <Box title="Rests on it">{b.down.length ? A.kinds.map((k: string) => by(b.down, k).length ? <p key={k}><span className="mono-muted">{A.labels[k]}</span><br /><Recs ids={by(b.down, k)} /></p> : null) : <p className="mono-muted">Nothing below it.</p>}</Box>
          <Box title="Obligations at stake">{fws.length ? fws.map(f => <p key={f}><span className="mono-muted">{f}</span><br /><Recs ids={b.atStake.filter((o: Any) => o.framework === f).map((o: Any) => o.id)} refs /></p>) : <p className="mono-muted">None.</p>}</Box>
          {b.exceptions.length ? <Box title="Exceptions in force"><Recs ids={b.exceptions.map((x: Any) => x.id)} /></Box> : null}
          <Box title="People to tell">{b.owners.length ? <Recs ids={b.owners.map((o: Any) => o.id)} /> : <p className="bad">No owners named.</p>}</Box>
        </div></>}
      {b.findings.length ? <div className="fig"><Tab n="11.2" title="Open findings in reach" />{b.findings.map((f: Any) => <div key={f.key} className="frow"><SevTag s={f.sev} /> <Lnk id={f.id} text={f.title} /> <span className="mono-muted">{A.label(f.id)}</span></div>)}</div> : null}
    </Page>);
}

/** Sheet 12: who owns what */
export function OwnersSheet() {
  const { A } = useAA();
  const F = A.activeFindings(), owned = (o: string, k: string) => A.recs(k).filter((r: Any) => r.owner === o).length;
  const less = A.DB.records.filter((r: Any) => r.kind !== 'owner' && r.kind !== 'evidence' && (!r.owner || !A.obj(r.owner)) && !(r.kind === 'obligation' && !r.applicable) && !(r.kind === 'policy' && r.status === 'Retired'));
  return (
    <Page n={SHEET_NO.owners} title="Owners" wide lede="What each person is accountable for, and the open findings on it. Owners are shared with the other atlases as people.">
      <div className="fig"><Tab n="12.1" title="Accountability" />
        <SortTable k="own" rows={A.visible('owner')} rowAttrs={r => ({ id: r.id })} def={{ k: 'f', d: -1 }} cols={[
          ['name', 'Owner', '', r => s(r.name), r => <><Lnk id={r.id} text={r.name} /><br /><span className="mono-muted">{[r.role, r.team].filter(Boolean).join(' · ')}</span></>],
          ...(['obligation', 'policy', 'standard', 'control', 'system'].map(k => [k, A.labels[k], 'r', (r: Any) => owned(r.id, k), (r: Any) => owned(r.id, k) || <span className="mono-muted">0</span>] as Col)),
          ['ap', 'Approves', 'r', r => A.recs('policy').filter((p: Any) => p.approver === r.id).length, r => A.recs('policy').filter((p: Any) => p.approver === r.id).length || <span className="mono-muted">0</span>],
          ['f', 'Open findings', 'r', r => F.filter((f: Any) => A.obj(f.id)?.owner === r.id).length, r => { const n = F.filter((f: Any) => A.obj(f.id)?.owner === r.id); return n.length ? <span className={n.some((f: Any) => f.sev === 'High') ? 'bad' : ''}>{n.length}</span> : <span className="mono-muted">0</span>; }]]} /></div>
      <div className="fig"><Tab n="12.2" title="Records with no owner" cap="Applicable obligations, policies in force, standards, controls and systems with no one named." />
        {less.length ? <table className="t"><tbody>{less.map((r: Any) => <tr key={r.id}><td className="nw mono-muted">{A.singular[r.kind]}</td><td><Rec id={r.id} /></td></tr>)}</tbody></table> : <p className="good">Every record has an owner.</p>}</div>
    </Page>);
}

export const analysisSheets = { coverage: CoverageSheet, crosswalk: CrosswalkSheet, evidence: EvidenceSheet, reviews: ReviewsSheet, lifecycle: LifecycleSheet, exceptions: ExceptionsSheet, findings: FindingsSheet, blast: BlastSheet, owners: OwnersSheet };
