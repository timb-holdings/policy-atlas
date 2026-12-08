// Sheet S, the Policy Atlas's settings: the title block, how long each frequency's evidence
// holds, the default review cycle, the frameworks the forms offer, and starting over.
import { useRef, useState } from 'react';
import { Fld, Modal } from '../app/Forms';
import { emptyRegister } from './engine';
import sample from './sample.json';
import { Tab, useAA } from './ui';

const LC: [string, string, number, number][] = [['attestTarget', 'Attestation target (%)', 1, 100], ['attestMonths', 'Attest every (months)', 1, 60], ['exceptionMaxMonths', 'Longest exception (months)', 1, 120],
  ['exceptionWarnDays', 'Flag exceptions ending within (days)', 0, 365], ['waiverReviewMonths', 'Review waivers every (months)', 1, 60]];

export function SettingsSheet() {
  const { A, st, changed, flash } = useAA();
  const m = A.DB.meta;
  const form = useRef<HTMLFormElement>(null);
  const [gen, setGen] = useState(0), [err, setErr] = useState('');
  const [ask, setAsk] = useState<{ title: string; body: string; ok: string; run(): void } | null>(null);
  const reset = () => { setGen(g => g + 1); setErr(''); };
  const apply = (e: React.FormEvent) => {
    e.preventDefault();
    const f = new FormData(form.current!), months = Number(f.get('reviewMonths'));
    const w: Record<string, number> = {};
    for (const q of A.FREQS) { const n = Number(f.get('w_' + q)); if (!Number.isFinite(n) || n < 1 || n % 1) { setErr('Each evidence window is a whole number of days, one or more.'); return; } w[q] = n; }
    if (!Number.isFinite(months) || months < 1 || months % 1) { setErr('The review cycle is a whole number of months, one or more.'); return; }
    const lc: Record<string, number> = {};
    for (const [k, label, lo, hi] of LC) { const n = Number(f.get(k)); if (!Number.isFinite(n) || n < lo || n > hi || n % 1) { setErr(label + ' is a whole number from ' + lo + ' to ' + hi + '.'); return; } lc[k] = n; }
    Object.assign(A.DB.meta, lc);
    Object.assign(A.DB.meta, { title: String(f.get('title') || '').trim() || 'Policy Atlas', org: String(f.get('org') || '').trim(), preparedBy: String(f.get('preparedBy') || '').trim(), note: String(f.get('note') || '').trim() });
    A.DB.windows = w; A.DB.reviewMonths = months;
    A.DB.frameworks = A.uniq(String(f.get('frameworks') || '').split(/\s*[;\n]\s*/).map((x: string) => x.trim()).filter(Boolean));
    A.commit(); changed(); reset(); flash('Settings applied. Save a revision to keep them.');
  };
  return (
    <div className="page">
      <div className="sheethd"><div className="sn">SHEET S</div><h1>Settings</h1><p>Register-wide settings. Apply writes them as unsaved changes, so they show on Sheet 13 and are kept when you save a revision.</p></div>
      <form id="setf" noValidate ref={form} onSubmit={apply} key={gen}>
        <div className="fig"><Tab n="S.1" title="Identification" cap="Printed in the title block and on every report." /><div className="fg sfg">
          <Fld label="Register title"><input name="title" type="text" defaultValue={m.title} /></Fld><Fld label="Organisation or client"><input name="org" type="text" defaultValue={m.org} /></Fld>
          <Fld label="Prepared by"><input name="preparedBy" type="text" defaultValue={m.preparedBy} /></Fld><Fld label="Note" wide={4}><input name="note" type="text" defaultValue={m.note} /></Fld></div></div>
        <div className="fig"><Tab n="S.2" title="Evidence windows" cap="How many days a control's latest evidence holds, by how often the control runs: one cycle and some grace. An evidence item can name its own." /><div className="fg sfg">
          {A.FREQS.map((q: string) => <Fld key={q} label={q + ' (days)'}><input name={'w_' + q} id={'sw-' + q} type="number" min={1} step={1} defaultValue={A.DB.windows[q]} /></Fld>)}</div></div>
        <div className="fig"><Tab n="S.3" title="Reviews" cap="The cycle for a policy or standard that does not set its own." /><div className="fg sfg">
          <Fld label="Default review cycle (months)"><input name="reviewMonths" id="srev" type="number" min={1} step={1} defaultValue={A.DB.reviewMonths} /></Fld></div></div>
        <div className="fig"><Tab n="S.4" title="Lifecycle and exceptions" cap="How often staff attest to a policy and the share that must, how long an exception may run and when it is flagged, and how often a waiver is reviewed." /><div className="fg sfg">
          {LC.map(([k, label]) => <Fld key={k} label={label}><input name={k} type="number" min={0} step={1} defaultValue={m[k]} /></Fld>)}</div></div>
        <div className="fig"><Tab n="S.5" title="Frameworks" cap={'The forms always offer ' + A.FRAMEWORKS.join(', ') + ', and any framework in use. Add others here, one per line.'} /><div className="fg sfg">
          <Fld label="More frameworks" wide={4}><textarea name="frameworks" rows={3} defaultValue={A.DB.frameworks.join('\n')} /></Fld></div></div>
        <div className="ferr">{err}</div><div className="acts"><button className="btn pri" type="submit">Apply settings</button><button className="btn" type="button" onClick={reset}>Reset form</button></div>
      </form>
      <div className="fig" style={{ marginTop: 22 }}><Tab n="S.6" title="Start over" cap="Replace the register contents as unsaved changes. Nothing is lost until you save, and every saved revision stays in the history." />
        <div className="acts"><button className="btn danger" type="button" id="goBlank" onClick={() => setAsk({ title: 'Start a new register?', body: 'Every record and risk acceptance is removed, as unsaved changes. Settings stay.', ok: 'Create empty register', run: () => {
          A.DB = A.normalise({ ...emptyRegister(), meta: A.clone(A.DB.meta), windows: A.DB.windows, reviewMonths: A.DB.reviewMonths, frameworks: A.DB.frameworks }); A.bust(); st.sel = null; changed(); reset(); flash('New register created. Save a revision to keep it.'); } })}>Start a new register</button>
          <button className="btn" type="button" id="goSample" onClick={() => setAsk({ title: 'Load the example register?', body: 'The current contents are replaced by the illustrative example, as unsaved changes.', ok: 'Load example', run: () => {
            A.DB = A.normalise({ ...A.clone(sample), meta: A.clone(A.DB.meta) }); A.bust(); st.sel = null; changed(); reset(); flash('Example register loaded as unsaved changes.'); } })}>Load the example register</button></div></div>
      {ask ? <Modal sm><div className="mhd"><h3>{ask.title}</h3></div><p>{ask.body}</p><div className="macts"><span className="tabsp" /><button className="btn" type="button" onClick={() => setAsk(null)}>Cancel</button><button className="btn pri" type="button" id="cbOk" onClick={() => { const r = ask.run; setAsk(null); r(); }}>{ask.ok}</button></div></Modal> : null}
    </div>);
}
