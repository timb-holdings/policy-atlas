// The Policy Atlas's small renderers, with the kit's shared ones.
import type { ReactNode } from 'react';
import { Lnk, useAA, type Any } from '../kit/ui';
export * from '../kit/ui';

/** sheet numbers: the map first, as every atlas opens on its map */
export const SHEET_NO: Record<string, string> = { map: '01', overview: '02', register: '03', coverage: '04', crosswalk: '05', evidence: '06', reviews: '07', lifecycle: '08', exceptions: '09', findings: '10', blast: '11', owners: '12', revisions: '13' };
export const TAB_NAME: Record<string, string> = { coverage: 'Coverage', crosswalk: 'Crosswalk', evidence: 'Evidence', reviews: 'Reviews', lifecycle: 'Lifecycle', exceptions: 'Exceptions', findings: 'Findings', blast: 'Blast radius', owners: 'Owners' };

export function Page({ n, title, lede, wide, children }: { n: string; title: string; lede?: ReactNode; wide?: boolean; children: ReactNode }) {
  return <div className="page" style={wide ? { maxWidth: 'none' } : undefined}><div className="sheethd"><div className="sn">SHEET {n}</div><h1>{title}</h1>{lede ? <p>{lede}</p> : null}</div>{children}</div>;
}
export function Tone({ text, tone, tip }: { text: ReactNode; tone?: string; tip?: string }) {
  return <span className={'tone' + (tone ? ' t-' + tone : '')} data-tip={tip}>{text}</span>;
}
const OB_TONE: Record<string, string> = { met: 'success', partly: 'warning', gap: 'danger', na: '' };
const EV_TONE: Record<string, string> = { fresh: 'success', due: 'warning', exceptions: 'warning', stale: 'danger', missing: 'danger', failed: 'danger' };
/** an obligation's status */
export function ObTag({ id }: { id: string }) {
  const { A } = useAA();
  const s = A.obStatus(id); if (!s) return null;
  return <Tone tone={OB_TONE[s.status]} text={A.STATUS_NAME[s.status]} tip={s.why.join(' ') || undefined} />;
}
/** a control's evidence state */
export function EvTag({ id }: { id: string }) {
  const { A } = useAA();
  const e = A.ev(id); if (!e) return null;
  return <Tone tone={EV_TONE[e.status]} text={A.EV_NAME[e.status]} />;
}
export const obTone = (s: string) => OB_TONE[s];
export const evTone = (s: string) => EV_TONE[s];
/** a review's state */
export function RevTag({ r }: { r: Any }) {
  if (!r.inForce) return <Tone text="Not in force" />;
  if (r.never) return <Tone tone="danger" text="Never reviewed" />;
  if (r.overdue) return <Tone tone="danger" text="Overdue" />;
  if (r.soon) return <Tone tone="warning" text="Due soon" />;
  return <Tone tone="success" text="Current" />;
}
/** a record by name, its ID muted below */
export function Rec({ id, sub }: { id: string; sub?: ReactNode }) {
  const { A } = useAA();
  const r = A.obj(id);
  if (!r) return <span className="bad">{id} (missing)</span>;
  return <span className="reccell"><Lnk id={id} text={r.kind === 'obligation' ? (r.reference || r.id) + ' ' + r.name : r.name} /><span className="mono-muted">{sub ?? (r.kind === 'obligation' ? r.framework : id)}</span></span>;
}
export function Recs({ ids, none, refs }: { ids: string[]; none?: ReactNode; refs?: boolean }) {
  const { A } = useAA();
  const l = ids.filter(id => A.obj(id));
  if (!l.length) return <span className="mono-muted">{none ?? '·'}</span>;
  return <span className="recs">{l.map((id, k) => { const r = A.obj(id); return <span key={id}>{k ? ', ' : ''}<Lnk id={id} text={refs ? (r.kind === 'obligation' ? r.reference || id : id) : r.kind === 'obligation' ? (r.reference || id) + ' ' + r.name : r.name} /></span>; })}</span>;
}
export function Owner({ id }: { id: string }) {
  const { A } = useAA();
  const o = id ? A.obj(id) : null;
  return o ? <Lnk id={id} text={o.name} /> : <span className="bad">No owner</span>;
}
export function Progress({ value, tip }: { value: number; tip?: string }) {
  const v = Math.max(0, Math.min(100, value || 0));
  return <span className="prog" data-tip={tip}><i style={{ width: v + '%' }} /></span>;
}
/** days left, or over */
export function Left({ n }: { n: number | null }) {
  if (n == null) return <span className="mono-muted">·</span>;
  return n < 0 ? <span className="bad">{-n} over</span> : <span>{n} left</span>;
}
export type { Any };
