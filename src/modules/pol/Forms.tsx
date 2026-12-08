// The Policy Atlas's add and edit forms: the kit's generic form, with how a new record starts
// here. New evidence opened from a control's file starts on that control; a new obligation
// takes the framework the view is filtered to.
import { RecordForm as Generic, type RecordFormOpts } from '../kit/RecordForm';
import type { Any } from './ui';
export { AcceptForm } from '../app/Forms';

const opts: RecordFormOpts = {
  seed(A, x, kind, pre) {
    if (pre && kind === 'evidence') { x.control = pre; x.collected = A.isoToday(); x.result = 'Effective'; }
    if (kind === 'obligation' && A.st.fw) x.framework = A.st.fw;
    if (kind === 'exception') { x.requested = A.isoToday(); const k = pre ? A.kindOf(pre) : null; if (k === 'policy' || k === 'standard' || k === 'control' || k === 'system') x[k === 'policy' ? 'policies' : k + 's'] = [pre]; }
    if (kind === 'version' && pre && A.kindOf(pre) === 'policy') { x.policy = pre; x.approver = A.obj(pre).approver || ''; }
  },
  optLabel: (A, k, x: Any) => k === 'obligation' ? x.id + ' ' + (x.framework ? x.framework + ' ' : '') + x.reference + ' <em>' + A.esc(A.trunc(x.name, 60)) + '</em>' : x.id + ' <em>' + A.esc(x.name) + '</em>',
  refFields: ['owner', 'approver', 'requester', 'policy', 'supersededBy'],
};

export function RecordForm(p: { kind: string; id: string | null; pre?: string; close(): void }) { return <Generic {...p} opts={opts} />; }
