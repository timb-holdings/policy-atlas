// Sheet A, register data, and Sheet 13, revisions: the kit's, with this atlas's schema.
import { DataSheet as KitData, RevisionsSheet as KitRevisions } from '../app/Store';
import { useAA } from './ui';

function Schema() {
  const { A } = useAA();
  return (
    <dl>
      <dt>meta</dt><dd><code>title</code>, <code>org</code>, <code>preparedBy</code>, <code>note</code>, <code>revision</code>, and the lifecycle settings <code>attestTarget</code> (%), <code>attestMonths</code>, <code>exceptionMaxMonths</code>, <code>exceptionWarnDays</code>, <code>waiverReviewMonths</code>.</dd>
      <dt>schemaVersion</dt><dd>Always <code>1</code>.</dd>
      <dt>records[]</dt><dd><code>id</code> (a kind's prefix and a number: {A.kinds.map((k: string) => A.PREFIX[k] + '-001').join(', ')}), <code>kind</code> ({A.kinds.join(', ')}), <code>name</code>, and the kind's own fields.</dd>
      <dt className="sub">Obligations</dt><dd><code>framework</code>, <code>reference</code>, <code>owner</code>, <code>applicable</code> (true or false), <code>justification</code>, <code>summary</code>.</dd>
      <dt className="sub">Policies</dt><dd><code>version</code>, <code>status</code> (Draft, In review, Approved, Retired), <code>owner</code>, <code>approver</code>, <code>approved</code>, <code>effective</code>, <code>published</code> and <code>reviewed</code> (YYYY-MM-DD), <code>reviewMonths</code>, <code>attest</code> (Not required, Required), <code>audience</code>, <code>attested</code>, <code>attestedOn</code>, <code>supersededBy</code>, <code>retired</code>, <code>obligations[]</code>.</dd>
      <dt className="sub">Standards</dt><dd><code>type</code> (Standard, Procedure, Guideline), <code>owner</code>, <code>reviewed</code>, <code>reviewMonths</code>, <code>policies[]</code>.</dd>
      <dt className="sub">Controls</dt><dd><code>type</code>, <code>nature</code> (Automated, Manual, Hybrid), <code>frequency</code> ({A.FREQS.join(', ')}), <code>owner</code>, <code>gregRule</code>, <code>standards[]</code>, <code>policies[]</code>, <code>obligations[]</code>, <code>systems[]</code>.</dd>
      <dt className="sub">Evidence</dt><dd><code>control</code>, <code>collected</code>, <code>result</code> (Effective, Exceptions, Ineffective), <code>validDays</code> (or null), <code>source</code>, <code>ref</code>.</dd>
      <dt className="sub">Systems and owners</dt><dd>A system's <code>type</code> and <code>owner</code>; an owner's <code>role</code>, <code>team</code> and <code>email</code>. Both are shared with the other atlases.</dd>
      <dt className="sub">Exceptions and waivers</dt><dd><code>type</code> (Exception, Waiver), <code>status</code> (Requested, Approved, Rejected, Closed), <code>risk</code>, <code>requester</code>, <code>approver</code>, <code>requested</code>, <code>approved</code>, <code>expires</code>, <code>reviewed</code>, <code>policies[]</code>, <code>standards[]</code>, <code>controls[]</code>, <code>systems[]</code>, <code>compensating</code>, <code>reason</code>, <code>remediation</code>.</dd>
      <dt className="sub">Versions</dt><dd><code>policy</code>, <code>version</code>, <code>change</code> (Major, Minor, Editorial), <code>approver</code>, <code>approved</code>, <code>effective</code>, <code>summary</code>.</dd>
      <dt>windows, reviewMonths, frameworks</dt><dd>Days each frequency's evidence holds, the default review cycle, and the frameworks the forms offer beyond the built-in list.</dd>
      <dt>acceptances[]</dt><dd>Risk acceptances: <code>key</code>, <code>owner</code>, <code>reason</code>, <code>expires</code>.</dd>
      <dt>Links</dt><dd>Every owner, approver, control and list entry must name a record of the right kind.</dd>
    </dl>);
}

export function DataSheet() {
  const { A } = useAA();
  const decode = async (t: string) => { const o = JSON.parse(t); if (o && typeof o === 'object' && !o.meta) o.meta = A.clone(A.DB.meta); return JSON.stringify(o); };
  return <KitData schema={<Schema />} title="Choose a Policy Atlas register" decode={decode}
    summary={D => A.plural(D.records.filter((r: { kind: string }) => r.kind === 'obligation').length, 'obligation') + ', ' + A.plural(D.records.filter((r: { kind: string }) => r.kind === 'control').length, 'control') + ', ' + A.plural(D.records.length, 'record') + ' in all'} />;
}
export const RevisionsSheet = () => <KitRevisions n="13" />;
