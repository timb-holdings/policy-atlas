// The Policy Atlas engine. A client's obligations (the clauses of HITRUST, PCI DSS, SOC 2,
// HIPAA and privacy law that apply to it) mapped to the policies that answer to them, the
// standards and procedures under those, the controls that put them into effect, the systems
// the controls cover, the evidence that each control works and the people who own it all.
//
// It works out, from the register alone: each obligation's status (met, partly met, a gap or
// not applicable), each control's evidence freshness against its frequency, which policies
// and standards are overdue a review, the orphans at every level, what a change to any one
// record reaches (its blast radius), and the framework crosswalk, where one control tested
// once answers to several frameworks. Findings carry the family's risk acceptances.
//
// Policies have a lifecycle: drafted, reviewed, approved, in effect from a date, published to
// staff and attested to by them, reviewed on a cycle, revised through versions, and retired or
// replaced. Exceptions and waivers record where the organisation knowingly does not follow a
// policy, standard or control: an exception is temporary and must end; a waiver stands until it
// is withdrawn and is reviewed on a cycle instead. A control under an active exception does not
// count toward meeting an obligation.
/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any;
import { formVals, parseCSV, toCSV } from '../kit/register';
export { jsonGrid, parseCSV } from '../kit/register';
export type PolAtlas = Record<string, Any>;

export const KINDS = ['obligation', 'policy', 'standard', 'control', 'evidence', 'system', 'owner', 'exception', 'version'] as const;
export type Kind = typeof KINDS[number];
export const PREFIX: Record<string, string> = { obligation: 'OBL', policy: 'POL', standard: 'STD', control: 'CTL', evidence: 'EVD', system: 'SYS', owner: 'OWN', exception: 'EXC', version: 'VER' };
export const KIND_NAME: Record<string, [string, string]> = {
  obligation: ['Obligation', 'obligations'], policy: ['Policy', 'policies'], standard: ['Standard or procedure', 'standards and procedures'], control: ['Control', 'controls'],
  evidence: ['Evidence', 'evidence items'], system: ['System', 'systems'], owner: ['Owner', 'owners'], exception: ['Exception or waiver', 'exceptions and waivers'], version: ['Policy version', 'policy versions'] };
export const LABELS: Record<string, string> = { obligation: 'Obligations', policy: 'Policies', standard: 'Standards', control: 'Controls', evidence: 'Evidence', system: 'Systems', owner: 'Owners', exception: 'Exceptions', version: 'Versions' };
/** where each kind sits, top to bottom: what a record answers to sits above it */
export const LAYER: Record<string, number> = { obligation: 0, policy: 1, standard: 2, control: 3, system: 4, evidence: 4 };

export const FREQS = ['Continuous', 'Daily', 'Weekly', 'Monthly', 'Quarterly', 'Semi-annual', 'Annual'];
/** how long a control's evidence holds, by how often the control runs: a cycle and some grace */
export const WINDOWS: Record<string, number> = { Continuous: 31, Daily: 3, Weekly: 10, Monthly: 35, Quarterly: 100, 'Semi-annual': 190, Annual: 380 };
export const FRAMEWORKS = ['PCI DSS 4.0.1', 'HIPAA Security Rule', 'HITRUST CSF', 'SOC 2', 'GDPR', 'ISO/IEC 27001:2022', 'NIST CSF 2.0', 'CCPA/CPRA'];
export const SEV = ['Critical', 'High', 'Medium', 'Low'];
export const CAT_NAME: Record<string, string> = { coverage: 'Coverage', evidence: 'Evidence', review: 'Reviews', lifecycle: 'Lifecycle', exception: 'Exceptions', orphan: 'Orphans', owner: 'Ownership' };
export const POL_STATUS = ['Draft', 'In review', 'Approved', 'Retired'];
export const EXC_STATUS = ['Requested', 'Approved', 'Rejected', 'Closed'];
export const RISKS = ['Low', 'Medium', 'High', 'Critical'];
/** where a policy is in its life, in order */
export const STAGES = ['draft', 'review', 'pending', 'unpublished', 'force', 'due', 'retired'];
export const STAGE_NAME: Record<string, string> = { draft: 'Draft', review: 'In review', pending: 'Approved, not yet in effect', unpublished: 'Approved, not published', force: 'In force', due: 'Review overdue', retired: 'Retired' };
/** an exception's state, worked out from its status and dates */
export const EXC_STATE: Record<string, string> = { requested: 'Requested', active: 'Active', expiring: 'Expiring', expired: 'Expired', rejected: 'Rejected', closed: 'Closed' };
export const STATUS_NAME: Record<string, string> = { met: 'Met', partly: 'Partly met', gap: 'Gap', na: 'Not applicable' };
export const EV_NAME: Record<string, string> = { fresh: 'Current', due: 'Due soon', stale: 'Out of date', missing: 'No evidence', failed: 'Ineffective', exceptions: 'Exceptions' };

/** [key, label, type, extra, hint]: types text, area, sel, combo, ref, refs, date, num, bool */
export type Field = [string, string, string, Any?, string?];
export const FIELDS: Record<string, Field[]> = {
  obligation: [['name', 'Requirement', 'text'], ['framework', 'Framework', 'combo', FRAMEWORKS], ['reference', 'Reference', 'text', null, 'the clause, such as 8.4.2 or CC6.1'],
    ['owner', 'Owner', 'ref', 'owner'], ['applicable', 'Applicable', 'bool'], ['justification', 'Justification', 'area', null, 'why it does or does not apply, for the statement of applicability'],
    ['summary', 'What it asks', 'area']],
  policy: [['name', 'Policy', 'text'], ['version', 'Version', 'text'], ['status', 'Status', 'sel', POL_STATUS], ['owner', 'Owner', 'ref', 'owner'],
    ['approver', 'Approved by', 'ref', 'owner'], ['approved', 'Approved on', 'date'], ['effective', 'In effect from', 'date', null, 'blank: from approval'], ['published', 'Published to staff', 'date'],
    ['reviewed', 'Last reviewed', 'date'], ['reviewMonths', 'Review cycle (months)', 'num'],
    ['attest', 'Staff attestation', 'sel', ['Not required', 'Required']], ['audience', 'Staff in scope', 'num'], ['attested', 'Staff attested', 'num', null, 'in the latest campaign'], ['attestedOn', 'Latest attestation campaign', 'date'],
    ['supersededBy', 'Replaced by', 'ref', 'policy'], ['retired', 'Retired on', 'date'],
    ['obligations', 'Answers to', 'refs', 'obligation'], ['summary', 'Scope and intent', 'area']],
  standard: [['name', 'Standard or procedure', 'text'], ['type', 'Type', 'sel', ['Standard', 'Procedure', 'Guideline']], ['owner', 'Owner', 'ref', 'owner'],
    ['reviewed', 'Last reviewed', 'date'], ['reviewMonths', 'Review cycle (months)', 'num'], ['policies', 'Under policies', 'refs', 'policy'], ['summary', 'What it sets out', 'area']],
  control: [['name', 'Control', 'text'], ['type', 'Type', 'sel', ['Preventive', 'Detective', 'Corrective']], ['nature', 'Operation', 'sel', ['Automated', 'Manual', 'Hybrid']],
    ['frequency', 'Frequency', 'sel', FREQS], ['owner', 'Owner', 'ref', 'owner'], ['gregRule', 'Greg rule', 'text', null, 'the policy-as-code rule that enforces it, if it runs as code'],
    ['standards', 'Under standards', 'refs', 'standard'], ['policies', 'Under policies', 'refs', 'policy', 'directly, when no standard sits between'],
    ['obligations', 'Satisfies', 'refs', 'obligation'], ['systems', 'Covers systems', 'refs', 'system'], ['summary', 'How it works', 'area']],
  evidence: [['name', 'Evidence', 'text'], ['control', 'Control', 'ref', 'control'], ['collected', 'Collected', 'date'], ['result', 'Result', 'sel', ['Effective', 'Exceptions', 'Ineffective']],
    ['validDays', 'Holds for (days)', 'num', null, 'leave empty to use the control frequency window'], ['source', 'Source', 'combo', ['Greg export', 'Screenshot', 'System report', 'Ticket', 'Attestation', 'Auditor sample']],
    ['ref', 'Reference', 'text', null, 'ticket, file or link'], ['summary', 'Notes', 'area']],
  system: [['name', 'System', 'text'], ['type', 'Type', 'combo', ['SaaS', 'Cloud', 'On premises', 'Endpoint fleet', 'Network']], ['owner', 'Owner', 'ref', 'owner'], ['summary', 'Description', 'area']],
  owner: [['name', 'Name', 'text'], ['role', 'Role', 'combo', []], ['team', 'Team', 'combo', []], ['email', 'Email', 'text']],
  exception: [['name', 'Exception', 'text'], ['type', 'Type', 'sel', ['Exception', 'Waiver'], 'an exception ends; a waiver is reviewed'], ['status', 'Status', 'sel', EXC_STATUS], ['risk', 'Residual risk', 'sel', RISKS],
    ['requester', 'Requested by', 'ref', 'owner'], ['approver', 'Approved by', 'ref', 'owner'], ['requested', 'Requested on', 'date'], ['approved', 'Approved on', 'date'],
    ['expires', 'Expires', 'date', null, 'required for an exception'], ['reviewed', 'Last reviewed', 'date', null, 'for a waiver'],
    ['policies', 'Deviates from policies', 'refs', 'policy'], ['standards', 'Deviates from standards', 'refs', 'standard'], ['controls', 'Controls not operating as designed', 'refs', 'control'], ['systems', 'Systems in scope', 'refs', 'system'],
    ['compensating', 'Compensating controls', 'area'], ['reason', 'Business justification', 'area'], ['remediation', 'Plan to comply', 'area'], ['summary', 'Notes', 'area']],
  version: [['name', 'Change', 'text', null, 'a line on what this version changed'], ['policy', 'Policy', 'ref', 'policy'], ['version', 'Version', 'text'], ['change', 'Kind of change', 'sel', ['Major', 'Minor', 'Editorial']],
    ['approver', 'Approved by', 'ref', 'owner'], ['approved', 'Approved on', 'date'], ['effective', 'In effect from', 'date'], ['summary', 'What changed', 'area']]
};
const REFS: [string, string, string][] = []; // [kind, field, target kind]
Object.keys(FIELDS).forEach(k => FIELDS[k].forEach(f => { if (f[2] === 'ref' || f[2] === 'refs') REFS.push([k, f[0], f[3]]); }));
export const LINK_FIELDS = REFS;

export const DEFAULT_META = { title: 'Policy Atlas', org: '', preparedBy: '', updated: '', revision: 1, note: '',
  attestTarget: 95, attestMonths: 12, exceptionMaxMonths: 12, exceptionWarnDays: 30, waiverReviewMonths: 12 };
const MON = ['Jan.', 'Feb.', 'March', 'April', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];

export function emptyRegister() { return { schemaVersion: 1, records: [], windows: { ...WINDOWS }, reviewMonths: 12, frameworks: [], updatedAt: '', sample: false, acceptances: [] }; }

const EMPTY: any[] = Object.freeze([]) as any; // shared and frozen: a caller that tries to change it fails loudly

export function createPolAtlas(register: unknown, today?: string): PolAtlas {
  const A: PolAtlas = {};
  const NOW = today ? new Date(today + 'T12:00:00Z') : new Date();
  const clone = <T,>(o: T): T => JSON.parse(JSON.stringify(o));
  const uniq = <T,>(l: T[]): T[] => Array.from(new Set(l));
  const plural = (n: number, w: string, p?: string) => n + ' ' + (n === 1 ? w : (p || w + 's'));
  const esc = (s: Any) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[c]);
  const pad = (n: number) => String(n).padStart(2, '0');
  const isoToday = () => NOW.getUTCFullYear() + '-' + pad(NOW.getUTCMonth() + 1) + '-' + pad(NOW.getUTCDate());
  const parseD = (s: Any) => { if (!s) return null; const m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!m) return null; const d = new Date(+m[1], +m[2] - 1, +m[3]); return d.getMonth() === +m[2] - 1 ? d : null; };
  const iso = (d: Date) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const TODAY = parseD(isoToday()) as Date;
  const fmtDate = (d: Date | null) => d ? MON[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear() : 'Not recorded';
  const fmtD = (s: Any) => fmtDate(parseD(s));
  const daysTo = (s: Any) => { const d = parseD(s); return d ? Math.round((+d - +TODAY) / 864e5) : null; };
  const addMonths = (s: string, n: number) => { const d = parseD(s); if (!d) return null; const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return iso(d); };
  const trunc = (s: Any, n: number) => { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, Math.max(1, n - 1)) + '…' : s; };
  const num = (v: Any) => { if (v === '' || v == null) return null; const n = Number(v); return Number.isFinite(n) ? n : null; };
  Object.assign(A, { clone, uniq, plural, esc, parseD, iso, fmtDate, fmtD, daysTo, addMonths, isoToday, trunc, num, NOW, TODAY, KIND_NAME, FIELDS, LABELS, PREFIX, KINDS, FREQS, FRAMEWORKS,
    SEV, CAT_NAME, STATUS_NAME, EV_NAME, LAYER, STAGES, STAGE_NAME, EXC_STATE, RISKS, APP_NAME: 'Policy Atlas' });
  A.kinds = KINDS.slice();
  A.labels = LABELS;
  A.singular = Object.fromEntries(KINDS.map(k => [k, KIND_NAME[k][0]]));

  A.st = { view: 'map', sel: null, q: '', kind: 'control', fw: '', flag: false, plate: 'paper', draft: null, msg: null, sort: {}, gz: null, xw: false, blast: '', mfw: '' };

  /* the register */
  const blank = (kind: string, id: string): Any => {
    const r: Any = { id, kind, name: '' };
    FIELDS[kind].forEach(f => { if (f[0] === 'name') return; r[f[0]] = f[2] === 'refs' ? [] : f[2] === 'bool' ? true : f[2] === 'num' ? null : f[2] === 'sel' ? f[3][0] : ''; });
    if (kind === 'policy' || kind === 'standard') r.reviewMonths = 12;
    if (kind === 'control') r.frequency = 'Annual';
    if (kind === 'policy') r.status = 'Draft';
    if (kind === 'exception') r.risk = 'Medium';
    if (kind === 'version') r.change = 'Minor';
    return r;
  };
  A.blank = blank;
  A.normalise = (o: Any) => {
    o = o && typeof o === 'object' && !Array.isArray(o) ? o : {};
    o.meta = Object.assign(clone(DEFAULT_META), o.meta && typeof o.meta === 'object' ? o.meta : {});
    o.schemaVersion = 1;
    if (!Array.isArray(o.records)) o.records = [];
    o.records = o.records.filter((r: Any) => r && typeof r === 'object' && (KINDS as readonly string[]).includes(r.kind) && r.id).map((r: Any) => {
      const m: Any = { ...blank(r.kind, String(r.id)), ...r, id: String(r.id) };
      FIELDS[r.kind].forEach(([k, , t]) => {
        if (t === 'refs') m[k] = Array.isArray(m[k]) ? uniq(m[k].map(String).filter(Boolean)) : [];
        else if (t === 'bool') m[k] = m[k] !== false;
        else if (t === 'num') m[k] = num(m[k]);
        else m[k] = m[k] == null ? '' : String(m[k]);
      });
      return m;
    });
    const w = o.windows && typeof o.windows === 'object' ? o.windows : {};
    o.windows = Object.fromEntries(FREQS.map(f => [f, Number(w[f]) > 0 ? Number(w[f]) : WINDOWS[f]]));
    o.reviewMonths = Number(o.reviewMonths) > 0 ? Number(o.reviewMonths) : 12;
    o.frameworks = Array.isArray(o.frameworks) ? uniq(o.frameworks.map(String).filter(Boolean)) : [];
    if (typeof o.updatedAt !== 'string') o.updatedAt = '';
    o.sample = o.sample === true;
    if (!Array.isArray(o.acceptances)) o.acceptances = [];
    return o;
  };
  A.DB = A.normalise(clone(register));
  A.BASE = A.normalise(clone(register));
  const sig = (o: Any) => JSON.stringify(Object.assign({}, o, { history: [], updatedAt: '' }));
  A.isDirty = () => sig(A.BASE) !== sig(A.DB);

  let C: Any = null;
  A.bust = () => { C = null; };
  const cache = () => {
    // rebuilt after any edit (bust), and if the record list was swapped or grown behind the engine's back
    if (C && C.src === A.DB.records && C.n === A.DB.records.length) return C;
    const ix: Record<string, Any> = {}, byKind: Record<string, Any[]> = {};
    A.DB.records.forEach((r: Any) => { ix[r.id] = r; (byKind[r.kind] = byKind[r.kind] || []).push(r); });
    // the links, both ways: up is what a record answers to, down is what rests on it
    const up: Record<string, string[]> = {}, down: Record<string, string[]> = {};
    A.DB.records.forEach((r: Any) => { up[r.id] = []; down[r.id] = []; });
    const join = (a: string, b: string) => { // a and b are linked; the lower layer is up
      if (!ix[a] || !ix[b] || a === b || LAYER[ix[a].kind] == null || LAYER[ix[b].kind] == null) return;
      const [hi, lo] = LAYER[ix[a].kind] < LAYER[ix[b].kind] ? [a, b] : [b, a];
      if (!down[hi].includes(lo)) down[hi].push(lo);
      if (!up[lo].includes(hi)) up[lo].push(hi);
    };
    A.DB.records.forEach((r: Any) => {
      if (r.kind === 'policy') r.obligations.forEach((x: string) => join(r.id, x));
      if (r.kind === 'standard') r.policies.forEach((x: string) => join(r.id, x));
      if (r.kind === 'control') ['standards', 'policies', 'obligations', 'systems'].forEach(f => r[f].forEach((x: string) => join(r.id, x)));
      if (r.kind === 'evidence' && r.control) join(r.id, r.control);
    });
    C = { ix, up, down, byKind, by: {}, an: null, src: A.DB.records, n: A.DB.records.length };
    return C;
  };
  A.kindOf = (id: string) => { const r = cache().ix[id]; return r ? r.kind : null; };
  A.obj = (id: string) => cache().ix[id] || null;
  A.anyObj = A.obj; A.item = A.obj;
  A.label = (id: string) => { const r = cache().ix[id]; return r ? r.name : id; };
  A.nameOf = A.label;
  A.ownerName = (id: string) => { const o = id ? cache().ix[id] : null; return o ? o.name : ''; };
  /** the records of a kind, from the index: read-only, so copy before sorting */
  A.recs = (kind?: string) => kind ? (cache().byKind[kind] || EMPTY) : A.DB.records;
  /** the records of a kind whose field (a single ID or a list of them) names a value, indexed on first use */
  A.where = (kind: string, field: string, value: string): Any[] => {
    const c = cache(), key = kind + '.' + field;
    let m: Map<string, Any[]> = c.by[key];
    if (!m) {
      m = new Map();
      for (const r of c.byKind[kind] || EMPTY) for (const v of Array.isArray(r[field]) ? r[field] : [r[field]]) if (v != null && v !== '') { const l = m.get(v); if (l) l.push(r); else m.set(v, [r]); }
      c.by[key] = m;
    }
    return m.get(value) || EMPTY;
  };
  A.up = (id: string) => (cache().up[id] || []).map((x: string) => cache().ix[x]);
  A.down = (id: string) => (cache().down[id] || []).map((x: string) => cache().ix[x]);
  const closure = (id: string, dir: 'up' | 'down') => {
    const seen = new Set<string>(), L = cache()[dir], stack = [...(L[id] || [])];
    while (stack.length) { const x = stack.pop() as string; if (seen.has(x) || x === id) continue; seen.add(x); (L[x] || []).forEach((y: string) => stack.push(y)); }
    return Array.from(seen);
  };
  A.closure = closure;
  A.nextId = (kind: string) => { const p = PREFIX[kind]; let n = 0; A.DB.records.forEach((r: Any) => { const m = String(r.id).match(new RegExp('^' + p + '-(\\d+)$')); if (m) n = Math.max(n, +m[1]); }); return p + '-' + String(n + 1).padStart(3, '0'); };
  A.frameworks = () => uniq([...A.recs('obligation').map((o: Any) => o.framework).filter(Boolean)]).sort();
  A.usedValues = (kind: string, k: string) => uniq([...(k === 'framework' ? A.DB.frameworks : []), ...A.recs(kind).map((r: Any) => r[k]).filter(Boolean)]);
  A.optName = (x: string) => x;
  A.window = (c: Any) => A.DB.windows[c.frequency] || WINDOWS[c.frequency] || 380;

  /* the analysis */
  const analyse = () => {
    const ix = (y: string) => cache().ix[y];
    const ev: Record<string, Any> = {};
    A.recs('control').forEach((c: Any) => {
      const items = A.where('evidence', 'control', c.id).filter((e: Any) => parseD(e.collected)).sort((a: Any, b: Any) => b.collected.localeCompare(a.collected));
      const latest = items[0] || null, window = latest && latest.validDays > 0 ? latest.validDays : A.window(c);
      const age = latest ? -(daysTo(latest.collected) as number) : null, left = latest ? window - (age as number) : null;
      let status = 'missing';
      if (latest) {
        if (latest.result === 'Ineffective') status = 'failed';
        else if ((left as number) < 0) status = 'stale';
        else if (latest.result === 'Exceptions') status = 'exceptions';
        else if ((left as number) <= Math.min(14, window * 0.2)) status = 'due';
        else status = 'fresh';
      }
      ev[c.id] = { status, latest, items, window, age, left, effective: status === 'fresh' || status === 'due', expires: latest ? iso(new Date(+(parseD(latest.collected) as Date) + window * 864e5)) : null };
    });
    // exceptions and waivers: an approved one is active until it expires; a waiver has no end but a review
    const t0 = isoToday(), M = A.DB.meta, warn = num(M.exceptionWarnDays) ?? 30;
    const exc: Record<string, Any> = {}, excOf: Record<string, string[]> = {};
    A.recs('exception').forEach((x: Any) => {
      const ok = x.status === 'Approved', left = x.expires ? daysTo(x.expires) : null;
      const expired = ok && x.expires !== '' && (left as number) < 0, active = ok && !expired;
      const waiver = x.type === 'Waiver', from = x.reviewed || x.approved || x.requested;
      const reviewDue = waiver && ok && from ? addMonths(from, num(M.waiverReviewMonths) || 12) : null;
      const state = x.status === 'Requested' ? 'requested' : x.status === 'Rejected' ? 'rejected' : x.status === 'Closed' ? 'closed' : expired ? 'expired' : left != null && left <= warn ? 'expiring' : 'active';
      const scope = uniq([...x.policies, ...x.standards, ...x.controls, ...x.systems]).filter((y: string) => ix(y));
      exc[x.id] = { x, active, expired, left, state, scope, reviewDue, reviewOverdue: !!reviewDue && reviewDue < t0 };
      // an approved deviation counts against what it names until it is closed: one that has
      // expired still stands, now without cover, so it never makes coverage look better
      if (ok) scope.forEach(y => { (excOf[y] = excOf[y] || []).push(x.id); });
    });
    // each obligation: the controls mapped to it directly, and the policies that answer to it
    const ob: Record<string, Any> = {};
    const live = (p: Any) => p && p.kind === 'policy' && p.status !== 'Retired';
    const polsOfControl = (c: Any) => uniq([...c.policies, ...c.standards.flatMap((s: string) => (A.obj(s)?.policies) || [])]).map(A.obj).filter(live);
    A.recs('obligation').forEach((o: Any) => {
      const controls = A.where('control', 'obligations', o.id).slice();
      const pols = uniq([...A.where('policy', 'obligations', o.id).filter((p: Any) => live(p)), ...controls.flatMap(polsOfControl)]);
      const approved = pols.filter((p: Any) => p.status === 'Approved'), effective = controls.filter((c: Any) => ev[c.id].effective);
      const why: string[] = [];
      let status = 'met';
      if (!o.applicable) status = 'na';
      else if (!controls.length) { status = 'gap'; why.push('No control is mapped to it.'); }
      else {
        if (!effective.length) why.push(controls.length === 1 ? 'Its control has no current, effective evidence.' : 'None of its ' + controls.length + ' controls has current, effective evidence.');
        else if (!effective.some((c: Any) => !excOf[c.id])) { const xs: string[] = uniq(effective.flatMap((c: Any) => excOf[c.id] as string[])); why.push((effective.length === 1 ? 'Its effective control runs' : 'Its effective controls run') + ' under ' + xs.map((x: string) => x + (exc[x].expired ? ' (expired)' : '')).join(', ') + '.'); }
        if (!pols.length) why.push('No policy answers to it.'); else if (!approved.length) why.push(pols.every((p: Any) => p.status === 'Draft') ? 'Only a draft policy answers to it.' : 'Only a policy still in review answers to it.');
        if (why.length) status = 'partly';
      }
      ob[o.id] = { o, status, controls, policies: pols, approved, effective, why };
    });
    const review: Record<string, Any> = {};
    [...A.recs('policy'), ...A.recs('standard')].forEach((p: Any) => {
      const months = p.reviewMonths > 0 ? p.reviewMonths : A.DB.reviewMonths, due = p.reviewed ? addMonths(p.reviewed, months) : null, left = due ? daysTo(due) : null;
      const inForce = p.kind === 'standard' || p.status === 'Approved';
      review[p.id] = { p, months, due, left, never: !p.reviewed, overdue: inForce && (!p.reviewed || (left as number) < 0), soon: inForce && !!p.reviewed && (left as number) >= 0 && (left as number) <= 30, inForce };
    });
    // each policy's place in its life: versions, publication, attestation and the exceptions to it
    const life: Record<string, Any> = {};
    A.recs('policy').forEach((p: Any) => {
      const versions = A.where('version', 'policy', p.id).slice().sort((a: Any, b: Any) => (b.approved || '~').localeCompare(a.approved || '~') || String(b.version).localeCompare(String(a.version), 'en', { numeric: true }));
      const latest = versions.find((v: Any) => v.approved) || null, rv = review[p.id];
      const st = p.status === 'Retired' ? 'retired' : p.status === 'Draft' ? 'draft' : p.status === 'In review' ? 'review'
        : p.effective && p.effective > t0 ? 'pending' : rv.overdue ? 'due' : !p.published ? 'unpublished' : 'force';
      let att: Any = null;
      if (p.attest === 'Required') {
        const pct = p.audience > 0 && p.attested != null ? Math.min(100, Math.round(p.attested / p.audience * 100)) : null;
        const due = p.attestedOn ? addMonths(p.attestedOn, num(M.attestMonths) || 12) : null;
        att = { pct, due, overdue: !p.attestedOn || (due as string) < t0, short: pct != null && pct < (num(M.attestTarget) ?? 95) };
      }
      const exceptions = A.recs('exception').filter((x: Any) => x.policies.includes(p.id));
      life[p.id] = { p, stage: st, versions, latest, att, exceptions, active: exceptions.filter((x: Any) => exc[x.id].active) };
    });
    return { ev, ob, review, polsOfControl, exc, excOf, life };
  };
  A.an = () => { const c = cache(); return c.an || (c.an = analyse()); };
  A.ev = (id: string) => A.an().ev[id];
  A.exc = (id: string) => A.an().exc[id];
  A.life = (id: string) => A.an().life[id];
  /** the approved exceptions and waivers, expired or not, that name a record until they are closed */
  A.excOn = (id: string) => (A.an().excOf[id] || []).map(A.obj);
  A.obStatus = (id: string) => A.an().ob[id];

  /* the findings, with the family's risk acceptances */
  A.findings = () => {
    const c = cache();
    if (c.findings) return c.findings;
    const a = A.an(), out: Any[] = [];
    const add = (key: string, code: string, cat: string, sev: string, id: string, title: string, detail: string) => out.push({ key, code, cat, sev, id, title, detail });
    const ref = (o: Any) => (o.framework ? o.framework + ' ' : '') + (o.reference || o.id);
    A.recs('obligation').forEach((o: Any) => {
      const s = a.ob[o.id]; if (s.status === 'na') return;
      if (s.status === 'gap') add('gap:' + o.id, 'gap', 'coverage', 'High', o.id, 'Obligation with no control', ref(o) + ': nothing in the register puts it into effect.');
      else if (!s.policies.length) add('nopol:' + o.id, 'nopol', 'coverage', 'Medium', o.id, 'No policy answers to an obligation', ref(o) + ' has ' + plural(s.controls.length, 'control') + ' but no policy that commits to it.');
      else if (!s.approved.length) add('draft:' + o.id, 'draft', 'coverage', 'Medium', o.id, 'Only an unapproved policy answers to an obligation', ref(o) + ': ' + s.policies.map((p: Any) => p.name + ' (' + p.status.toLowerCase() + ')').join(', ') + ' is not approved.');
      if (!o.owner || !A.obj(o.owner)) add('owner:' + o.id, 'owner', 'owner', 'Low', o.id, 'Obligation with no owner', ref(o) + ' has no one accountable for it.');
    });
    A.recs('control').forEach((x: Any) => {
      const e = a.ev[x.id], serves = x.obligations.filter((o: string) => A.obj(o) && A.obj(o).applicable);
      const n = serves.length ? ' It answers to ' + plural(serves.length, 'applicable obligation') + '.' : '';
      if (e.status === 'missing') add('evmiss:' + x.id, 'evmiss', 'evidence', serves.length ? 'High' : 'Medium', x.id, 'Control with no evidence', 'No evidence shows it operating.' + n);
      if (e.status === 'failed') add('evfail:' + x.id, 'evfail', 'evidence', 'High', x.id, 'Latest evidence shows the control ineffective', e.latest.name + ', ' + fmtD(e.latest.collected) + (e.latest.summary ? ': ' + e.latest.summary : '.') + n);
      if (e.status === 'exceptions') add('evexc:' + x.id, 'evexc', 'evidence', 'Medium', x.id, 'Latest evidence has exceptions', e.latest.name + ', ' + fmtD(e.latest.collected) + (e.latest.summary ? ': ' + e.latest.summary : '.'));
      if (e.status === 'stale') add('evstale:' + x.id, 'evstale', 'evidence', 'Medium', x.id, 'Evidence out of date', 'Collected ' + fmtD(e.latest.collected) + '; a ' + x.frequency.toLowerCase() + ' control\'s evidence holds ' + e.window + ' days, so it lapsed ' + plural(-e.left, 'day') + ' ago.');
      const parents = x.standards.length + x.policies.length;
      if (!x.obligations.length && !parents) add('orphan:' + x.id, 'orphanctl', 'orphan', 'Low', x.id, 'Orphan control', 'It answers to no obligation and sits under no policy or standard.');
      else if (!x.obligations.length) add('unmapped:' + x.id, 'unmapped', 'orphan', 'Low', x.id, 'Control mapped to no obligation', 'It sits under ' + plural(parents, 'policy or standard', 'policies or standards') + ' but no obligation names it.');
      if (!x.owner || !A.obj(x.owner)) add('owner:' + x.id, 'owner', 'owner', 'Low', x.id, 'Control with no owner', 'No one is named to run it.');
    });
    A.recs('policy').forEach((p: Any) => {
      if (p.status === 'Retired') return;
      const r = a.review[p.id], under = A.down(p.id).length;
      if (r.overdue) add('review:' + p.id, 'review', 'review', 'Medium', p.id, r.never ? 'Policy never reviewed' : 'Policy review overdue', r.never ? 'No review is recorded.' : 'Last reviewed ' + fmtD(p.reviewed) + ' on a ' + r.months + '-month cycle; due ' + fmtD(r.due) + '.');
      if ((p.status === 'Draft' || p.status === 'In review') && under) add('unapproved:' + p.id, 'unapproved', 'review', 'Low', p.id, 'Policy in use but not approved', plural(under, 'standard or control', 'standards and controls') + ' rest on a ' + (p.status === 'Draft' ? 'draft' : 'policy still in review') + '.');
      if (p.status === 'Approved' && (!p.approver || !p.approved)) add('approval:' + p.id, 'approval', 'review', 'Low', p.id, 'Approved policy with no approval record', 'Name who approved it and when.');
      if (!p.obligations.length) add('orphan:' + p.id, 'orphanpol', 'orphan', 'Low', p.id, 'Orphan policy', 'It answers to no obligation.' + (under ? '' : ' Nothing rests on it either.'));
      if (!p.owner || !A.obj(p.owner)) add('owner:' + p.id, 'owner', 'owner', 'Low', p.id, 'Policy with no owner', 'No one is accountable for keeping it current.');
    });
    /* the policy lifecycle */
    const M = A.DB.meta, target = num(M.attestTarget) ?? 95;
    A.recs('policy').forEach((p: Any) => {
      const L = a.life[p.id], rests = A.down(p.id).filter((x: Any) => x.kind === 'standard' || x.kind === 'control');
      if (p.status === 'Retired') {
        if (rests.length) add('retiredinuse:' + p.id, 'retiredinuse', 'lifecycle', 'Medium', p.id, 'Retired policy still in use', rests.map((x: Any) => x.id).join(', ') + (rests.length === 1 ? ' still rests on it.' : ' still rest on it.') + (p.supersededBy ? ' Move them to ' + p.supersededBy + '.' : ' Move them to the policy that replaced it.'));
        const by = p.supersededBy ? A.obj(p.supersededBy) : null;
        if (by && by.status !== 'Approved') add('succdraft:' + p.id, 'succdraft', 'lifecycle', 'Low', p.id, 'Replaced by a policy that is not approved', by.id + ' ' + by.name + ' is ' + by.status.toLowerCase() + '.');
        return;
      }
      if (p.supersededBy) add('notretired:' + p.id, 'notretired', 'lifecycle', 'Low', p.id, 'Marked as replaced but not retired', 'It names ' + p.supersededBy + ' as its replacement and is still ' + p.status.toLowerCase() + '.');
      if (p.status !== 'Approved') return;
      if (L.stage === 'unpublished' && (!p.approved || (daysTo(p.approved) as number) < -14)) add('unpub:' + p.id, 'unpub', 'lifecycle', 'Low', p.id, 'Approved policy not published to staff', (p.approved ? 'Approved ' + fmtD(p.approved) + '; ' : '') + 'no publication date is recorded.');
      if (p.published && p.approved && p.published < p.approved) add('pubearly:' + p.id, 'pubearly', 'lifecycle', 'Low', p.id, 'Published before it was approved', 'Published ' + fmtD(p.published) + ', approved ' + fmtD(p.approved) + '.');
      if (L.latest && L.latest.version && p.version && L.latest.version !== p.version) add('version:' + p.id, 'version', 'lifecycle', 'Low', p.id, 'Version differs from the latest approved version', 'The policy says ' + p.version + '; the latest approved version on record is ' + L.latest.version + ' (' + fmtD(L.latest.approved) + ').');
      if (L.att) {
        if (!p.attestedOn) add('attest:' + p.id, 'attest', 'lifecycle', 'Medium', p.id, 'Staff attestation never run', 'Staff are required to attest to it; no campaign is recorded.');
        else if (L.att.overdue) add('attest:' + p.id, 'attest', 'lifecycle', 'Medium', p.id, 'Staff attestation overdue', 'Last campaign ' + fmtD(p.attestedOn) + '; due again ' + fmtD(L.att.due) + '.');
        if (p.attestedOn && L.att.pct == null) add('attestn:' + p.id, 'attestn', 'lifecycle', 'Low', p.id, 'Attestation numbers not recorded', 'Record how many staff are in scope and how many attested.');
        else if (L.att.short) add('attestn:' + p.id, 'attestn', 'lifecycle', L.att.pct < target - 20 ? 'Medium' : 'Low', p.id, 'Only ' + L.att.pct + '% of staff have attested', p.attested + ' of ' + p.audience + ' in the campaign of ' + fmtD(p.attestedOn) + '; the target is ' + target + '%.');
      }
      if (L.active.length >= 3) add('excmany:' + p.id, 'excmany', 'lifecycle', 'Low', p.id, plural(L.active.length, 'active exception') + ' to one policy', L.active.map((x: Any) => x.id).join(', ') + '. Exceptions this common suggest the policy needs revising.');
    });
    A.recs('version').forEach((v: Any) => {
      if (!v.policy || !A.obj(v.policy)) add('verorphan:' + v.id, 'verorphan', 'lifecycle', 'Low', v.id, 'Version of no policy', 'Link it to the policy it revised.');
      if (v.approved && (!v.approver || !A.obj(v.approver))) add('verappr:' + v.id, 'verappr', 'lifecycle', 'Low', v.id, 'Version approved by no one named', 'Record who approved ' + (v.version || 'it') + '.');
    });
    /* exceptions and waivers */
    const maxM = num(M.exceptionMaxMonths) || 12;
    A.recs('exception').forEach((x: Any) => {
      const E = a.exc[x.id], what = x.type.toLowerCase(), hi = x.risk === 'High' || x.risk === 'Critical';
      if (!E.scope.length) add('excscope:' + x.id, 'excscope', 'exception', 'Low', x.id, x.type + ' names nothing it deviates from', 'Link the policies, standards, controls or systems it covers.');
      if (x.status === 'Requested' && x.requested && (daysTo(x.requested) as number) < -30) add('excpend:' + x.id, 'excpend', 'exception', 'Low', x.id, 'Request waiting more than 30 days', 'Requested ' + fmtD(x.requested) + '; approve or reject it.');
      if (x.status !== 'Approved') return;
      if (E.expired) add('excexp:' + x.id, 'excexp', 'exception', hi ? 'High' : 'Medium', x.id, x.type + ' expired but still open', 'Expired ' + fmtD(x.expires) + '. Renew it through approval, or close it once the deviation has ended.');
      else if (E.state === 'expiring') add('excsoon:' + x.id, 'excsoon', 'exception', 'Low', x.id, x.type + ' expires ' + (E.left === 0 ? 'today' : 'in ' + plural(E.left, 'day')), 'On ' + fmtD(x.expires) + '. Renew it, or have the deviation closed by then.');
      if (x.type === 'Exception' && !x.expires) add('excnoend:' + x.id, 'excnoend', 'exception', 'Medium', x.id, 'Exception with no end date', 'An exception must end. Set an expiry, or record it as a waiver so it is reviewed.');
      if (x.type === 'Exception' && x.expires && x.approved && addMonths(x.approved, maxM)! < x.expires) add('exclong:' + x.id, 'exclong', 'exception', 'Low', x.id, 'Exception runs longer than ' + plural(maxM, 'month'), 'Approved ' + fmtD(x.approved) + ' to ' + fmtD(x.expires) + '. Shorten it, or record a waiver if the deviation is meant to last.');
      if (E.reviewOverdue) add('waivrev:' + x.id, 'waivrev', 'exception', 'Medium', x.id, 'Waiver review overdue', 'Last ' + (x.reviewed ? 'reviewed ' + fmtD(x.reviewed) : 'approved ' + fmtD(x.approved)) + '; due ' + fmtD(E.reviewDue) + '.');
      if (!x.approver || !A.obj(x.approver)) add('excappr:' + x.id, 'excappr', 'exception', 'Medium', x.id, 'Approved with no approver named', 'Record who accepted the deviation.');
      else if (x.approver === x.requester) add('excself:' + x.id, 'excself', 'exception', 'Medium', x.id, 'Approved by the person who asked for it', A.ownerName(x.approver) + ' requested and approved it. Have someone independent approve ' + what + 's.');
      if (!E.expired && hi && !x.compensating.trim()) add('exccomp:' + x.id, 'exccomp', 'exception', x.risk === 'Critical' ? 'High' : 'Medium', x.id, 'No compensating controls recorded', x.risk + ' residual risk with nothing recorded to reduce it while the ' + what + ' stands.');
      if (x.type === 'Exception' && !E.expired && !x.remediation.trim()) add('excplan:' + x.id, 'excplan', 'exception', 'Low', x.id, 'No plan to comply', 'Say how and when the deviation will end.');
    });
    A.recs('standard').forEach((s: Any) => {
      const r = a.review[s.id];
      if (r.overdue) add('review:' + s.id, 'review', 'review', 'Medium', s.id, r.never ? s.type + ' never reviewed' : s.type + ' review overdue', r.never ? 'No review is recorded.' : 'Last reviewed ' + fmtD(s.reviewed) + ' on a ' + r.months + '-month cycle; due ' + fmtD(r.due) + '.');
      if (!s.policies.filter((p: string) => A.obj(p)).length) add('orphan:' + s.id, 'orphanstd', 'orphan', 'Low', s.id, 'Orphan ' + s.type.toLowerCase(), 'It sits under no policy.');
      if (!s.owner || !A.obj(s.owner)) add('owner:' + s.id, 'owner', 'owner', 'Low', s.id, s.type + ' with no owner', 'No one is accountable for it.');
    });
    A.recs('system').forEach((s: Any) => {
      if (!A.up(s.id).length) add('uncovered:' + s.id, 'uncovered', 'coverage', 'Low', s.id, 'System no control covers', 'No control in the register names it.');
      if (!s.owner || !A.obj(s.owner)) add('owner:' + s.id, 'owner', 'owner', 'Low', s.id, 'System with no owner', 'No one is named for it.');
    });
    A.recs('evidence').forEach((e: Any) => { if (!e.control || !A.obj(e.control)) add('evorphan:' + e.id, 'evorphan', 'evidence', 'Low', e.id, 'Evidence for no control', 'It is linked to no control, so it proves nothing here.'); });
    const today = isoToday();
    out.forEach(f => { f.acc = (A.DB.acceptances || []).find((x: Any) => x.key === f.key) || null; f.accLive = !!f.acc && (!f.acc.expires || f.acc.expires >= today); f.ref = 'PLA-' + f.key.replace(/[^A-Za-z0-9]+/g, '-').toUpperCase(); });
    out.sort((x, y) => SEV.indexOf(x.sev) - SEV.indexOf(y.sev) || x.cat.localeCompare(y.cat) || x.id.localeCompare(y.id, 'en', { numeric: true }));
    return (c.findings = out);
  };
  A.activeFindings = () => A.findings().filter((f: Any) => !f.accLive);
  A.findingsOf = (id: string) => A.findings().filter((f: Any) => f.id === id);
  A.accepted = (key: string) => { const f = A.findings().find((x: Any) => x.key === key); return f && f.accLive ? f.acc : null; };

  /** what a change to a record reaches */
  A.blast = (id: string) => {
    const r = A.obj(id); if (!r) return null;
    if (r.kind === 'owner') {
      const owned = A.DB.records.filter((x: Any) => x.owner === id || x.approver === id || x.requester === id);
      return { r, up: [], down: [], owned, atStake: [], systems: [], owners: [r], exceptions: [], findings: A.activeFindings().filter((f: Any) => owned.some((x: Any) => x.id === f.id)) };
    }
    // an exception or version sits outside the chain: it reaches what it names, and what that answers to
    const named = r.kind === 'exception' ? A.exc(id).scope : r.kind === 'version' && A.obj(r.policy) ? [r.policy] : [];
    const up = (named.length ? uniq([...named, ...named.flatMap((x: string) => closure(x, 'up'))]) : closure(id, 'up')).map(A.obj), down = closure(id, 'down').map(A.obj);
    const reach = new Set<string>(r.kind === 'obligation' ? [id] : []);
    up.forEach((x: Any) => { if (x.kind === 'obligation') reach.add(x.id); });
    down.filter((x: Any) => x.kind === 'control' || x.kind === 'standard').forEach((x: Any) => closure(x.id, 'up').forEach(y => { if (A.kindOf(y) === 'obligation') reach.add(y); }));
    const atStake = Array.from(reach).map(A.obj).filter((o: Any) => o.applicable);
    const systems = r.kind === 'system' ? [r] : down.filter((x: Any) => x.kind === 'system');
    const all = [r, ...up, ...down, ...atStake];
    const owners = uniq(all.flatMap((x: Any) => [x.owner, x.approver]).filter((o: string) => o && A.obj(o))).map(A.obj);
    const ids = new Set(all.map((x: Any) => x.id));
    const exceptions = A.recs('exception').filter((x: Any) => x.id !== id && A.exc(x.id).active && A.exc(x.id).scope.some((y: string) => ids.has(y)));
    return { r, up, down, owned: [], atStake, systems, owners, exceptions, findings: A.activeFindings().filter((f: Any) => ids.has(f.id)) };
  };

  /** the counts in the title block and the overview */
  A.kpiData = () => {
    const a = A.an(), obs = A.recs('obligation'), app = obs.filter((o: Any) => o.applicable), ctl = A.recs('control');
    const by = (s: string) => app.filter((o: Any) => a.ob[o.id].status === s).length;
    const evOk = ctl.filter((c: Any) => a.ev[c.id].effective).length, evBad = ctl.filter((c: Any) => ['missing', 'stale', 'failed'].includes(a.ev[c.id].status)).length;
    const F = A.activeFindings();
    return { obs: obs.length, app: app.length, met: by('met'), partly: by('partly'), gap: by('gap'), na: obs.length - app.length, metPct: app.length ? Math.round(by('met') / app.length * 100) : 0,
      ctl: ctl.length, evOk, evBad, evPct: ctl.length ? Math.round(evOk / ctl.length * 100) : 0,
      overdue: Object.values(a.review).filter((r: Any) => r.overdue).length, soon: Object.values(a.review).filter((r: Any) => r.soon).length,
      orphans: F.filter((f: Any) => f.cat === 'orphan').length, ownerless: F.filter((f: Any) => f.cat === 'owner').length, open: F.length, high: F.filter((f: Any) => f.sev === 'High' || f.sev === 'Critical').length,
      asCode: ctl.filter((c: Any) => c.gregRule).length,
      excActive: Object.values(a.exc).filter((e: Any) => e.active).length, excExpired: Object.values(a.exc).filter((e: Any) => e.expired).length,
      excPending: Object.values(a.exc).filter((e: Any) => e.state === 'requested').length, inForce: Object.values(a.life).filter((l: Any) => l.stage === 'force').length };
  };
  /** coverage for one framework */
  A.fwCoverage = (fw: string) => {
    const a = A.an(), obs = A.where('obligation', 'framework', fw).slice(), app = obs.filter((o: Any) => o.applicable);
    const n = (s: string) => app.filter((o: Any) => a.ob[o.id].status === s).length;
    return { fw, total: obs.length, app: app.length, met: n('met'), partly: n('partly'), gap: n('gap'), na: obs.length - app.length, pct: app.length ? Math.round(n('met') / app.length * 100) : 0 };
  };
  /** the crosswalk: each control and the obligations it answers to, by framework */
  A.crosswalk = () => A.recs('control').map((c: Any) => {
    const by: Record<string, Any[]> = {};
    c.obligations.map(A.obj).filter(Boolean).forEach((o: Any) => { (by[o.framework || 'No framework'] = by[o.framework || 'No framework'] || []).push(o); });
    return { c, by, n: c.obligations.filter((o: string) => A.obj(o)).length, fws: Object.keys(by).length };
  });
  /** the register sheet's rows: the kind picked, the search, the framework filter */
  A.visible = (kind: string) => {
    const st = A.st, q = String(st.q || '').toLowerCase(), fw = st.fw;
    const inFw = fw ? new Set(A.fwSet(fw)) : null;
    return A.recs(kind).filter((r: Any) => (!q || [r.id, r.name, r.reference, r.framework, A.ownerName(r.owner), r.gregRule, r.summary].join(' ').toLowerCase().includes(q))
      && (!inFw || inFw.has(r.id) || kind === 'owner'));
  };
  /** every record one framework's obligations reach, down to the evidence */
  A.fwSet = (fw: string) => {
    const s = new Set<string>();
    A.where('obligation', 'framework', fw).forEach((o: Any) => { s.add(o.id); closure(o.id, 'down').forEach(x => s.add(x)); });
    return Array.from(s);
  };
  A.filtersOn = () => !!(A.st.q || A.st.fw || A.st.flag);

  /* editing */
  A.commit = () => { A.DB.updatedAt = new Date().toISOString(); A.DB.sample = false; A.bust(); };
  A.upsert = (kind: string, rec: Any, oldId: string | null) => {
    rec.kind = kind;
    if (oldId && oldId !== rec.id) { // a rename reaches every record that points at the old ID
      A.DB.records.forEach((r: Any) => FIELDS[r.kind].forEach(([k, , t]) => {
        if (t === 'refs') r[k] = r[k].map((x: string) => x === oldId ? rec.id : x);
        if (t === 'ref' && r[k] === oldId) r[k] = rec.id;
      }));
      A.DB.acceptances.forEach((a: Any) => { if (a.id === oldId) a.id = rec.id; });
    }
    const i = A.DB.records.findIndex((r: Any) => r.id === (oldId || rec.id));
    const m = A.normalise({ records: [rec] }).records[0];
    if (i >= 0) A.DB.records[i] = m; else A.DB.records.push(m);
    if (kind === 'obligation' && m.framework && !A.DB.frameworks.includes(m.framework) && !FRAMEWORKS.includes(m.framework)) A.DB.frameworks.push(m.framework);
    A.commit();
  };
  A.remove = (id: string) => {
    A.DB.records = A.DB.records.filter((r: Any) => r.id !== id);
    A.DB.records.forEach((r: Any) => FIELDS[r.kind].forEach(([k, , t]) => { if (t === 'refs') r[k] = r[k].filter((x: string) => x !== id); if (t === 'ref' && r[k] === id) r[k] = ''; }));
    if (A.st.sel === id) A.st.sel = null;
    A.commit();
  };

  /* validation, for the Data sheet */
  A.validate = (o: Any) => {
    const errs: string[] = [];
    if (!o || typeof o !== 'object' || Array.isArray(o)) return ['Top level must be an object.'];
    if (o.schemaVersion != null && o.schemaVersion !== 1) errs.push('schemaVersion must be 1.');
    if (!Array.isArray(o.records)) return errs.concat('records must be a list.');
    const ids = new Map<string, string>();
    o.records.forEach((r: Any, i: number) => {
      if (!r || typeof r !== 'object') { errs.push('Record ' + (i + 1) + ' is not an object.'); return; }
      if (!(KINDS as readonly string[]).includes(r.kind)) { errs.push((r.id || 'Record ' + (i + 1)) + ': kind must be one of ' + KINDS.join(', ') + '.'); return; }
      if (!r.id || !new RegExp('^' + PREFIX[r.kind] + '-\\d+$').test(r.id)) errs.push((r.id || 'Record ' + (i + 1)) + ': a ' + r.kind + ' ID is ' + PREFIX[r.kind] + '- and a number.');
      if (ids.has(r.id)) errs.push('Duplicate ID ' + r.id + '.'); ids.set(r.id, r.kind);
      if (!String(r.name || '').trim()) errs.push(r.id + ': a name is needed.');
    });
    o.records.forEach((r: Any) => {
      if (!r || !FIELDS[r.kind]) return;
      FIELDS[r.kind].forEach(([k, label, t, target]) => {
        const vals = t === 'refs' ? (Array.isArray(r[k]) ? r[k] : r[k] == null ? [] : null) : t === 'ref' ? (r[k] ? [r[k]] : []) : null;
        if (t === 'refs' && vals === null) errs.push(r.id + ': ' + label + ' must be a list of IDs.');
        (vals || []).forEach((x: string) => { if (ids.get(x) !== target) errs.push(r.id + ': ' + label + ' names ' + x + ', which is not ' + (target === 'owner' ? 'an owner' : 'a ' + KIND_NAME[target][0].toLowerCase()) + ' in the register.'); });
        if (t === 'date' && r[k] && !parseD(r[k])) errs.push(r.id + ': ' + label + ' must be a date (YYYY-MM-DD).');
        if (t === 'sel' && r[k] && !target.includes(r[k])) errs.push(r.id + ': ' + label + ' must be one of ' + target.join(', ') + '.');
        if (t === 'num' && r[k] != null && r[k] !== '' && !(Number(r[k]) >= 0)) errs.push(r.id + ': ' + label + ' must be a number, zero or more.');
      });
    });
    return errs;
  };

  /* the change list, for the save bar and the revisions */
  const short = (v: Any) => { let s = typeof v === 'string' ? v : JSON.stringify(v); if (s === undefined || s === '' || s === 'null') s = '(none)'; return s.length > 60 ? s.slice(0, 59) + '…' : s; };
  const flabel = (kind: string, f: string) => (FIELDS[kind]?.find(x => x[0] === f) || [f, f])[1];
  A.diffLines = (a: Any, b: Any) => {
    const out: Any[] = [], X: Record<string, Any> = {}, Y: Record<string, Any> = {};
    (a.records || []).forEach((x: Any) => { X[x.id] = x; }); (b.records || []).forEach((x: Any) => { Y[x.id] = x; });
    Object.keys(Y).forEach(id => {
      const y = Y[id], x = X[id];
      if (!x) { out.push({ t: 'add', text: (KIND_NAME[y.kind] || [y.kind])[0] + ' ' + id + ' added: ' + y.name }); return; }
      uniq(Object.keys(x).concat(Object.keys(y))).forEach(f => { if (JSON.stringify(x[f] ?? null) !== JSON.stringify(y[f] ?? null)) out.push({ t: 'chg', text: id + ' ' + flabel(y.kind, f) + ': ' + short(x[f]) + ' → ' + short(y[f]) }); });
    });
    Object.keys(X).forEach(id => { if (!Y[id]) out.push({ t: 'del', text: (KIND_NAME[X[id].kind] || [X[id].kind])[0] + ' ' + id + ' removed: ' + X[id].name }); });
    FREQS.forEach(f => { const p = (a.windows || {})[f], q = (b.windows || {})[f]; if (p !== q) out.push({ t: 'chg', text: 'Evidence window for ' + f.toLowerCase() + ' controls: ' + p + ' → ' + q + ' days' }); });
    if (a.reviewMonths !== b.reviewMonths) out.push({ t: 'chg', text: 'Default review cycle: ' + a.reviewMonths + ' → ' + b.reviewMonths + ' months' });
    if (JSON.stringify(a.frameworks || []) !== JSON.stringify(b.frameworks || [])) out.push({ t: 'chg', text: 'Framework list: ' + short((b.frameworks || []).join(', ')) });
    if (!!a.sample !== !!b.sample) out.push({ t: 'chg', text: b.sample ? 'Example register loaded' : 'Now a single-client register' });
    if (JSON.stringify(a.acceptances || []) !== JSON.stringify(b.acceptances || [])) out.push({ t: 'chg', text: 'Risk acceptances changed' });
    const ma = a.meta || {}, mb = b.meta || {};
    uniq(Object.keys(ma).concat(Object.keys(mb))).forEach(k => { if (k === 'revision' || k === 'updated') return; if (JSON.stringify(ma[k]) !== JSON.stringify(mb[k])) out.push({ t: 'chg', text: 'Settings ' + k + ': ' + short(ma[k]) + ' → ' + short(mb[k]) }); });
    return out;
  };
  A.fileStem = () => (String(A.DB.meta.org || 'policy').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'policy') + '-policy-atlas-rev' + A.DB.meta.revision + (A.isDirty() ? '-draft' : '') + '-' + isoToday();

  /* forms */
  A.formVals = formVals;
  /** a record from the form's values, with its problems */
  A.fromForm = (kind: string, v: Any, oldId: string | null) => {
    const errs: string[] = [], id = String(v.id || '').trim().toUpperCase();
    if (!new RegExp('^' + PREFIX[kind] + '-\\d+$').test(id)) errs.push('A ' + KIND_NAME[kind][0].toLowerCase() + ' ID is ' + PREFIX[kind] + '- and a number.');
    else if (id !== oldId && A.obj(id)) errs.push(id + ' is already used.');
    const rec: Any = { ...(oldId ? clone(A.obj(oldId)) : blank(kind, id)), id, kind };
    FIELDS[kind].forEach(([k, label, t]) => {
      let x = v[k];
      if (t === 'refs') x = x || [];
      else if (t === 'bool') x = !!x;
      else if (t === 'num') { x = String(x ?? '').trim(); if (x === '') x = null; else { const n = num(x); if (n == null || n < 0) errs.push(label + ' must be a number, zero or more.'); x = n; } }
      else if (t === 'date') { x = String(x || '').trim(); if (x && !parseD(x)) errs.push(label + ' must be a date.'); else if (x && k === 'collected' && x > isoToday()) errs.push('Evidence cannot be collected in the future.'); }
      else x = String(x ?? '').trim();
      rec[k] = x;
    });
    if (!rec.name) errs.push(FIELDS[kind][0][1] + ' is needed.');
    if (kind === 'evidence' && !rec.control) errs.push('Say which control it is evidence for.');
    if (kind === 'policy' && rec.status === 'Approved' && rec.approved && rec.approved > isoToday()) errs.push('The approval date is in the future.');
    if (kind === 'policy' && rec.supersededBy && rec.supersededBy === id) errs.push('A policy cannot replace itself.');
    if (kind === 'policy' && rec.attested != null && rec.audience != null && rec.attested > rec.audience) errs.push('More staff attested than are in scope.');
    if (kind === 'exception' && rec.status === 'Approved' && !rec.approved) errs.push('Add the date it was approved.');
    if (kind === 'exception' && rec.expires && rec.approved && rec.expires < rec.approved) errs.push('It cannot expire before it is approved.');
    if (kind === 'version' && !rec.policy) errs.push('Say which policy this is a version of.');
    return { rec, errs };
  };

  /* CSV */
  A.toCSV = toCSV;
  A.parseCSV = parseCSV;
  A.kindCSV = (kind: string) => A.toCSV([['id', ...FIELDS[kind].map(f => f[0])]].concat(A.recs(kind).map((r: Any) => [r.id, ...FIELDS[kind].map(([k, , t]) => t === 'refs' ? r[k].join('; ') : t === 'bool' ? (r[k] ? 'yes' : 'no') : r[k] ?? '')])));
  A.findingsCSV = () => A.toCSV([['Reference', 'Severity', 'Area', 'Record', 'Name', 'Finding', 'Detail', 'Accepted by', 'Review by']].concat(A.findings().map((f: Any) => [f.ref, f.sev, CAT_NAME[f.cat], f.id, A.label(f.id), f.title, f.detail, f.accLive ? f.acc.owner : '', f.accLive ? f.acc.expires : ''])));
  /** the statement of applicability: every obligation, whether it applies and why, and what answers to it */
  A.soaCSV = () => {
    const a = A.an();
    return A.toCSV([['Framework', 'Reference', 'Requirement', 'Applicable', 'Justification', 'Status', 'Policies', 'Controls', 'Evidence', 'Owner', 'Record']].concat(
      A.recs('obligation').slice().sort((x: Any, y: Any) => x.framework.localeCompare(y.framework) || x.reference.localeCompare(y.reference, 'en', { numeric: true })).map((o: Any) => {
        const s = a.ob[o.id];
        return [o.framework, o.reference, o.name, o.applicable ? 'Yes' : 'No', o.justification, STATUS_NAME[s.status] + (s.why.length ? ': ' + s.why.join(' ') : ''), s.policies.map((p: Any) => p.id + ' ' + p.name).join('; '),
          s.controls.map((c: Any) => c.id + ' ' + c.name).join('; '), s.controls.map((c: Any) => c.id + ' ' + EV_NAME[a.ev[c.id].status]).join('; '), A.ownerName(o.owner), o.id];
      })));
  };

  /* import: a CSV or JSON list for one kind, mapped field by field */
  A.importPreview = (kind: string, grid: string[][], mapping: Record<string, number>) => {
    const rows = grid.slice(1).filter(r => r.some(c => String(c).trim()));
    const batch = new Map<string, string>(), out: Any[] = [];
    let next = +(A.nextId(kind).split('-')[1]);
    const known = (target: string, x: string) => (A.obj(x) && A.obj(x).kind === target) || batch.get(x) === target;
    rows.forEach((row, i) => {
      const val = (k: string) => mapping[k] >= 0 ? String(row[mapping[k]] ?? '').trim() : '';
      let id = val('id').toUpperCase();
      if (!new RegExp('^' + PREFIX[kind] + '-\\d+$').test(id)) id = PREFIX[kind] + '-' + String(next++).padStart(3, '0');
      batch.set(id, kind);
      out.push({ row: i + 2, id, val });
    });
    return out.map(({ row, id, val }) => {
      const errs: string[] = [], rec: Any = { ...(A.obj(id) && A.obj(id).kind === kind ? clone(A.obj(id)) : blank(kind, id)), id, kind };
      FIELDS[kind].forEach(([k, label, t, target]) => {
        if (mapping[k] == null || mapping[k] < 0) return;
        let x: Any = val(k);
        if (t === 'refs') { x = x.split(/\s*[;|]\s*/).map((s: string) => s.trim().toUpperCase()).filter(Boolean); x.forEach((y: string) => { if (!known(target, y)) errs.push(label + ': ' + y + ' is not in the register'); }); }
        else if (t === 'ref') { x = x.toUpperCase(); if (x && !known(target, x)) { const byName = A.recs(target).find((r: Any) => r.name.toLowerCase() === x.toLowerCase()); if (byName) x = byName.id; else errs.push(label + ': ' + x + ' is not in the register'); } }
        else if (t === 'bool') x = !/^(no|n|false|0|not applicable|n\/a)$/i.test(x);
        else if (t === 'num') { if (x === '') x = null; else { const n = num(x); if (n == null || n < 0) errs.push(label + ' must be a number'); x = n; } }
        else if (t === 'date') { if (x && !parseD(x)) errs.push(label + ' must be YYYY-MM-DD'); }
        else if (t === 'sel') { const m = target.find((s: string) => s.toLowerCase() === x.toLowerCase()); if (x && !m) errs.push(label + ' must be one of ' + target.join(', ')); x = m || (x ? x : rec[k]); }
        rec[k] = x;
      });
      if (!String(rec.name || '').trim()) errs.push(FIELDS[kind][0][1] + ' is needed');
      return { row, rec, errors: errs, update: !!(A.obj(id) && A.obj(id).kind === kind) };
    });
  };
  A.applyImport = (preview: Any[]) => {
    const ok = preview.filter(p => !p.errors.length);
    const at = new Map<string, number>(A.DB.records.map((r: Any, i: number) => [r.id, i]));
    ok.forEach(p => { const m = A.normalise({ records: [p.rec] }).records[0]; const i = at.get(m.id); if (i != null) A.DB.records[i] = m; else { at.set(m.id, A.DB.records.length); A.DB.records.push(m); } });
    A.commit();
    return { saved: ok.length, skipped: preview.length - ok.length };
  };
  A.setWindows = (w: Record<string, number>) => { A.DB.windows = { ...A.DB.windows, ...w }; A.commit(); };
  return A;
}
