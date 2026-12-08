// Sheets 08 and 09 of the Policy Atlas: each policy's lifecycle (stage, versions, publication,
// attestation, replacement) and the register of exceptions and waivers, with what they put at
// stake. The file panel's sections for both are here too.
import type { ReactNode } from 'react';
import { Btn, Go, Kv, Lnk, Owner, Page, Progress, Rec, Recs, SevTag, SHEET_NO, SortTable, Tab, Tiles, Tone, useAA, type Any } from './ui';

const muted = (t: ReactNode) => <span className="mono-muted">{t}</span>;
const STAGE_TONE: Record<string, string> = { draft: 'warning', review: 'warning', pending: '', unpublished: 'warning', force: 'success', due: 'danger', retired: '' };
const EXC_TONE: Record<string, string> = { requested: 'warning', active: 'success', expiring: 'warning', expired: 'danger', rejected: '', closed: '' };
const RISK_TONE: Record<string, string> = { Low: '', Medium: 'warning', High: 'danger', Critical: 'danger' };
export function StageTag({ id }: { id: string }) { const { A } = useAA(); const L = A.life(id); return L ? <Tone tone={STAGE_TONE[L.stage]} text={A.STAGE_NAME[L.stage]} /> : null; }
export function ExcTag({ id }: { id: string }) { const { A } = useAA(); const E = A.exc(id); return E ? <Tone tone={EXC_TONE[E.state]} text={A.EXC_STATE[E.state]} /> : null; }
const worst = (A: Any, id: string) => { const f = A.findingsOf(id).filter((x: Any) => !x.accLive); return f.length ? f.sort((a: Any, b: Any) => A.SEV.indexOf(a.sev) - A.SEV.indexOf(b.sev))[0].sev : null; };
const Worst = ({ id }: { id: string }) => { const { A } = useAA(); const s = worst(A, id); return s ? <SevTag s={s} /> : muted('·'); };
const sevV = (A: Any, id: string) => { const s = worst(A, id); return s ? A.SEV.indexOf(s) : 9; };

/* sheet 08: the policy lifecycle */
export function LifecycleSheet() {
  const { A, openForm, print } = useAA();
  const P = A.recs('policy').slice(), L = (p: Any) => A.life(p.id), M = A.DB.meta;
  const n = (s: string) => P.filter((p: Any) => L(p).stage === s).length;
  const att = P.filter((p: Any) => L(p).att && p.status === 'Approved');
  const attBad = att.filter((p: Any) => L(p).att.overdue || L(p).att.short);
  const V = A.recs('version').slice().sort((a: Any, b: Any) => (b.approved || '~').localeCompare(a.approved || '~'));
  return (
    <Page n={SHEET_NO.lifecycle} title="Policy lifecycle" wide lede={<>Where each policy is in its life: drafted, in review, approved, in effect, published to staff, attested to, reviewed on its cycle, revised through versions and retired or replaced. A policy is in force once it is approved, its effective date has come, it has been published and its review is current. Review dates and cycles are on <Go view="reviews">Sheet {SHEET_NO.reviews}</Go>; exceptions to each policy on <Go view="exceptions">Sheet {SHEET_NO.exceptions}</Go>.</>}>
      <div className="fig"><Tab n="8.1" title="Pipeline" cap="Policies at each stage, left to right." />
        <div className="pipe">{A.STAGES.map((s: string) => <div key={s} className={'pst t-' + (STAGE_TONE[s] || 'none')}><b>{n(s)}</b><span>{A.STAGE_NAME[s]}</span></div>)}</div></div>
      <Tiles list={[['In force', n('force'), false, 'of ' + P.filter((p: Any) => p.status !== 'Retired').length + ' current'], ['Not yet in force', n('draft') + n('review') + n('pending') + n('unpublished'), false, 'draft, review or unpublished'],
        ['Review overdue', n('due'), n('due') > 0, 'approved policies'], ['Attestation short', attBad.length, attBad.length > 0, 'of ' + att.length + ' requiring it'], ['Versions on record', V.length, false, A.plural(P.filter((p: Any) => L(p).versions.length).length, 'policy', 'policies')]]} />
      <div className="fig"><Tab n="8.2" title="Policies" cap={<>Earliest stage first. {print ? null : <Btn cls="sm" onClick={() => openForm('policy', null)}>+ Policy</Btn>}</>} />
        <SortTable k="plc" cols={[
          ['n', 'Policy', '', p => p.name, p => <Rec id={p.id} sub={p.id + (p.version ? ' · v' + p.version : '')} />],
          ['s', 'Stage', 'nw', p => A.STAGES.indexOf(L(p).stage), p => <><StageTag id={p.id} />{p.supersededBy ? <div className="mono-muted">replaced by {p.supersededBy}</div> : null}</>],
          ['a', 'Approved', 'nw', p => p.approved || '~', p => <>{p.approved ? A.fmtD(p.approved) : muted('Not approved')}<div className="mono-muted">{p.approver ? A.ownerName(p.approver) : ''}</div></>],
          ['e', 'In effect', 'nw', p => p.effective || p.approved || '~', p => p.effective ? A.fmtD(p.effective) : p.approved ? muted('From approval') : muted('·')],
          ['pb', 'Published', 'nw', p => p.published || '~', p => p.published ? A.fmtD(p.published) : p.status === 'Approved' ? <span className="bad">Not recorded</span> : muted('·')],
          ['at', 'Attested', 'nw', p => L(p).att ? (L(p).att.pct ?? -1) : 200, p => { const T = L(p).att; if (!T) return muted('Not required'); return <>{T.pct != null ? <><Progress value={T.pct} tip={p.attested + ' of ' + p.audience} /> {T.pct}%</> : muted('No numbers')}<div className={T.overdue ? 'bad' : 'mono-muted'}>{p.attestedOn ? (T.overdue ? 'due ' : 'next ') + A.fmtD(T.due) : 'Never run'}</div></>; }],
          ['v', 'Versions', 'r', p => L(p).versions.length, p => L(p).versions.length || muted('0')],
          ['x', 'Exceptions', 'r', p => L(p).active.length, p => L(p).active.length ? <span className={L(p).active.length >= 3 ? 'bad' : ''}>{L(p).active.length}</span> : muted('0')],
          ['f', 'Findings', 'nw', p => sevV(A, p.id), p => <Worst id={p.id} />]]}
          rows={P} rowAttrs={p => ({ id: p.id, cls: L(p).stage === 'due' ? 'hot' : '' })} def={{ k: 's', d: 1 }} /></div>
      <div className="fig"><Tab n="8.3" title="Version history" cap={<>Every recorded version, newest first. A policy's own version should match its latest approved one. {print ? null : <Btn cls="sm" onClick={() => openForm('version', null)}>+ Version</Btn>}</>} />
        {V.length ? <SortTable k="pver" cols={[
          ['d', 'Approved', 'nw', v => v.approved || '', v => v.approved ? A.fmtD(v.approved) : muted('Not approved')],
          ['p', 'Policy', '', v => v.policy, v => v.policy && A.obj(v.policy) ? <Rec id={v.policy} /> : <span className="bad">None</span>],
          ['v', 'Version', 'nw', v => v.version, v => <><b>{v.version || '·'}</b><div className="mono-muted">{v.change}</div></>],
          ['c', 'Change', '', v => v.name, v => <><Lnk id={v.id} text={v.name} />{v.summary ? <div className="mono-muted">{A.trunc(v.summary, 110)}</div> : null}</>],
          ['ap', 'Approved by', '', v => A.ownerName(v.approver), v => v.approver ? <Owner id={v.approver} /> : muted('·')],
          ['e', 'In effect', 'nw', v => v.effective || '', v => v.effective ? A.fmtD(v.effective) : muted('·')]]}
          rows={V} rowAttrs={v => ({ id: v.id })} def={{ k: 'd', d: -1 }} /> : <p className="mono-muted">No versions recorded yet.</p>}</div>
      <p className="rule-note">Attestation is due every {A.plural(A.num(M.attestMonths) || 12, 'month')} with a target of {A.num(M.attestTarget) ?? 95}%; set both in Settings.</p>
    </Page>);
}

/* sheet 09: exceptions and waivers */
export function ExceptionsSheet() {
  const { A, openForm, print } = useAA();
  const X = A.recs('exception').slice(), E = (x: Any) => A.exc(x.id), M = A.DB.meta;
  const open = X.filter((x: Any) => ['active', 'expiring', 'expired'].includes(E(x).state)), pend = X.filter((x: Any) => E(x).state === 'requested'), done = X.filter((x: Any) => ['rejected', 'closed'].includes(E(x).state));
  const ctl = A.uniq(open.flatMap((x: Any) => x.controls)).filter((c: string) => A.obj(c));
  const obs = A.uniq(ctl.flatMap((c: string) => A.obj(c).obligations)).filter((o: string) => A.obj(o) && A.obj(o).applicable);
  const hiNoComp = open.filter((x: Any) => E(x).active && (x.risk === 'High' || x.risk === 'Critical') && !x.compensating.trim());
  const cols = (k: string, rows: Any[], def: { k: string; d: number }) => <SortTable k={k} cols={[
    ['n', 'Exception', '', x => x.name, x => <Rec id={x.id} sub={x.id + ' · ' + x.type} />],
    ['s', 'State', 'nw', x => ['expired', 'expiring', 'requested', 'active', 'rejected', 'closed'].indexOf(E(x).state), x => <><ExcTag id={x.id} />{E(x).reviewOverdue ? <div className="bad">review overdue</div> : null}</>],
    ['r', 'Risk', 'nw', x => A.RISKS.indexOf(x.risk), x => <Tone tone={RISK_TONE[x.risk]} text={x.risk} />],
    ['sc', 'Deviates from', '', x => E(x).scope.length, x => <Recs ids={E(x).scope} none="Nothing named" />],
    ['ex', 'Expires', 'nw', x => x.expires || (x.type === 'Waiver' ? '9' : '0'), x => x.expires ? <>{A.fmtD(x.expires)}{E(x).left != null && E(x).state !== 'closed' && E(x).state !== 'rejected' ? <div className={E(x).left < 0 ? 'bad' : E(x).state === 'expiring' ? 'warnc' : 'mono-muted'}>{E(x).left < 0 ? A.plural(-E(x).left, 'day') + ' ago' : 'in ' + A.plural(E(x).left, 'day')}</div> : null}</> : x.type === 'Waiver' ? <>{muted('No end')}{E(x).reviewDue ? <div className="mono-muted">review {A.fmtD(E(x).reviewDue)}</div> : null}</> : <span className="bad">None set</span>],
    ['p', 'People', '', x => A.ownerName(x.requester), x => <>{x.requester ? <Owner id={x.requester} /> : muted('No requester')}<div className="mono-muted">{x.approver ? 'approved by ' + A.ownerName(x.approver) : x.status === 'Approved' ? 'no approver' : ''}</div></>],
    ['c', 'Compensating', '', x => x.compensating ? 1 : 0, x => x.compensating ? <span className="ev">{A.trunc(x.compensating, 80)}</span> : <span className={x.risk === 'High' || x.risk === 'Critical' ? 'bad' : 'mono-muted'}>None recorded</span>],
    ['f', 'Findings', 'nw', x => sevV(A, x.id), x => <Worst id={x.id} />]]}
    rows={rows} rowAttrs={x => ({ id: x.id, cls: E(x).state === 'expired' ? 'hot' : '' })} def={def} />;
  return (
    <Page n={SHEET_NO.exceptions} title="Exceptions and waivers" wide lede={<>Every approved deviation from a policy, standard or control, and every request for one. An exception is temporary: it must have an end date no more than {A.plural(A.num(M.exceptionMaxMonths) || 12, 'month')} after approval, and is flagged {A.plural(A.num(M.exceptionWarnDays) ?? 30, 'day')} before it ends. A waiver has no end date and is reviewed every {A.plural(A.num(M.waiverReviewMonths) || 12, 'month')} instead. A control under an approved exception or waiver does not count toward meeting its obligations until the exception is closed, even after it expires, on <Go view="coverage">Sheet {SHEET_NO.coverage}</Go>.</>}>
      <Tiles list={[['Active', open.filter((x: Any) => E(x).active).length, false, A.plural(X.filter((x: Any) => x.type === 'Waiver' && E(x).active).length, 'waiver')], ['Expired, still open', open.filter((x: Any) => E(x).expired).length, open.some((x: Any) => E(x).expired), 'renew or close'],
        ['Expiring', open.filter((x: Any) => E(x).state === 'expiring').length, false, 'within ' + A.plural(A.num(M.exceptionWarnDays) ?? 30, 'day')], ['Awaiting decision', pend.length, false, 'requested'],
        ['High risk, no compensation', hiNoComp.length, hiNoComp.length > 0, 'active'], ['Obligations affected', obs.length, obs.length > 0, A.plural(ctl.length, 'control') + ' excepted']]} />
      <div className="fig"><Tab n="9.1" title="Open exceptions and waivers" cap={<>Expired first, then soonest to end. {print ? null : <Btn cls="sm" onClick={() => openForm('exception', null)}>+ Exception or waiver</Btn>}</>} />
        {open.length ? cols('xo', open, { k: 's', d: 1 }) : <p className="mono-muted">None open.</p>}</div>
      {pend.length ? <div className="fig"><Tab n="9.2" title="Awaiting a decision" />{cols('xp', pend, { k: 'ex', d: 1 })}</div> : null}
      <div className="fig"><Tab n="9.3" title="What they put at stake" cap="Applicable obligations whose controls run under an open exception or waiver, expired ones included." />
        {obs.length ? <table className="t narrow"><thead><tr><th>Obligation</th><th>Status</th><th>Controls excepted</th><th>Under</th></tr></thead><tbody>
          {obs.map((o: string) => { const cs = ctl.filter((c: string) => A.obj(c).obligations.includes(o)); return <tr key={o} data-sel={o}><td><Rec id={o} /></td><td>{A.STATUS_NAME[A.obStatus(o).status]}</td><td><Recs ids={cs} /></td><td><Recs ids={A.uniq(cs.flatMap((c: string) => A.excOn(c).map((x: Any) => x.id)))} refs /></td></tr>; })}</tbody></table>
          : <p className="mono-muted">No applicable obligation rests on an excepted control.</p>}</div>
      {done.length ? <div className="fig"><Tab n="9.4" title="Closed and rejected" />{cols('xd', done, { k: 'ex', d: -1 })}</div> : null}
    </Page>);
}

/* the file panel: what a policy, control, standard or system carries in exceptions; and an exception's own detail */
export function LifeSections({ r, Sec }: { r: Any; Sec: (p: { n: string; title: string; children: ReactNode }) => ReactNode }) {
  const { A, openForm, print } = useAA();
  const out: ReactNode[] = [];
  if (r.kind === 'policy') {
    const L = A.life(r.id);
    out.push(<Sec key="lc" n="4" title="Lifecycle"><Kv rows={[['Stage', <StageTag id={r.id} />], ['In effect from', r.effective ? A.fmtD(r.effective) : r.approved ? 'Approval, ' + A.fmtD(r.approved) : muted('Not approved')],
      ['Published', r.published ? A.fmtD(r.published) : muted('Not recorded')],
      ['Attestation', L.att ? (L.att.pct != null ? L.att.pct + '% (' + r.attested + ' of ' + r.audience + ')' : 'Required, no numbers') + (r.attestedOn ? ' · ' + A.fmtD(r.attestedOn) : ' · never run') : muted('Not required')],
      r.supersededBy ? ['Replaced by', <Recs ids={[r.supersededBy]} />] : null, A.recs('policy').some((p: Any) => p.supersededBy === r.id) ? ['Replaces', <Recs ids={A.recs('policy').filter((p: Any) => p.supersededBy === r.id).map((p: Any) => p.id)} />] : null]} />
      {L.versions.length ? <div className="lst">{L.versions.slice(0, 8).map((v: Any) => <div key={v.id} className="evi"><Lnk id={v.id} text={'v' + (v.version || '?') + ' · ' + v.name} /> <span className="mono-muted">{v.approved ? A.fmtD(v.approved) : 'not approved'} · {v.change}</span></div>)}</div> : <p className="mono-muted">No versions recorded.</p>}
      {print ? null : <p><a className="lnk" onClick={() => openForm('version', null, r.id)}>+ Add a version</a></p>}</Sec>);
  }
  if (['policy', 'standard', 'control', 'system'].includes(r.kind)) {
    const all = A.recs('exception').filter((x: Any) => A.exc(x.id).scope.includes(r.id));
    if (all.length || r.kind === 'policy' || r.kind === 'control') out.push(<Sec key="ex" n="5" title="Exceptions and waivers">{all.length ? <div className="lst">{all.map((x: Any) => <div key={x.id} className="evi"><Lnk id={x.id} text={x.name} /> <ExcTag id={x.id} /> <span className="mono-muted">{x.type}{x.expires ? ' · to ' + A.fmtD(x.expires) : ''}</span></div>)}</div> : <p className="mono-muted">None.</p>}
      {print ? null : <p><a className="lnk" onClick={() => openForm('exception', null, r.id)}>+ Request an exception</a></p>}</Sec>);
  }
  if (r.kind === 'exception') {
    const E = A.exc(r.id);
    const obs = A.uniq(r.controls.filter((c: string) => A.obj(c)).flatMap((c: string) => A.obj(c).obligations)).filter((o: string) => A.obj(o) && A.obj(o).applicable);
    out.push(<Sec key="x" n="2" title="Deviates from"><Kv rows={(['policies', 'standards', 'controls', 'systems'] as string[]).filter(k => r[k].length).map(k => [A.FIELDS.exception.find((f: Any) => f[0] === k)[1], <Recs ids={r[k]} />] as [string, ReactNode])} />
      {!E.scope.length ? <p className="bad">Names nothing.</p> : null}</Sec>);
    out.push(<Sec key="t" n="3" title="Term"><Kv rows={[['State', <ExcTag id={r.id} />], ['Expires', r.expires ? A.fmtD(r.expires) + (E.left != null ? (E.left < 0 ? ', ' + A.plural(-E.left, 'day') + ' ago' : ', in ' + A.plural(E.left, 'day')) : '') : r.type === 'Waiver' ? 'No end; reviewed instead' : <span className="bad">No end date</span>],
      E.reviewDue ? ['Review due', <span className={E.reviewOverdue ? 'bad' : ''}>{A.fmtD(E.reviewDue)}</span>] : null, ['Obligations at stake', <Recs ids={obs} none="None" refs />]]} /></Sec>);
    out.push(<Sec key="c" n="4" title="Justification and controls"><Kv rows={[['Business justification', r.reason || muted('Not recorded')], ['Compensating controls', r.compensating || <span className={r.risk === 'High' || r.risk === 'Critical' ? 'bad' : 'mono-muted'}>None recorded</span>], ['Plan to comply', r.remediation || muted(r.type === 'Exception' ? 'None recorded' : 'Not needed for a waiver')]]} /></Sec>);
  }
  if (r.kind === 'version' && r.policy && A.obj(r.policy)) out.push(<Sec key="v" n="2" title="Of"><p><Rec id={r.policy} /> <StageTag id={r.policy} /></p></Sec>);
  if (r.kind === 'control' && A.excOn(r.id).length) out.push(<p key="xn" className="bad">Runs under {A.excOn(r.id).map((x: Any) => x.id + (A.exc(x.id).expired ? ' (expired)' : '')).join(', ')}, so it does not count toward its obligations until that is closed.</p>);
  return <>{out}</>;
}
