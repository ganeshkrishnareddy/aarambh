import { useMemo, useState } from 'react';
import { useName } from '../i18n';
import { GuideHead, Steps } from '../components/Guide';
import { SCHOLARSHIPS, type Scholarship } from '../data/guides';
import { inrShort } from '../lib/format';

const PROVIDERS: Record<Scholarship['provider'], string> = {
  central: 'Central govt', state: 'State govt', private: 'Private', foundation: 'Foundation', international: 'Study abroad',
};
const LEVELS: Record<string, string> = { school: 'School', UG: 'Degree (UG)', PG: 'Postgraduate', diploma: 'Diploma', ITI: 'ITI', PhD: 'PhD' };
const STATUS: Record<Scholarship['deadline_status'], string> = { open: 'Open', closed: 'Closed', upcoming: 'Opens soon' };

export default function Scholarships() {
  const nm = useName();
  const [level, setLevel] = useState('');
  const [prov, setProv] = useState('');
  const [openOnly, setOpenOnly] = useState(false);
  const list = useMemo(() => SCHOLARSHIPS.filter((s) =>
    (!level || s.levels.includes(level)) && (!prov || s.provider === prov) && (!openOnly || s.deadline_status === 'open'),
  ), [level, prov, openOnly]);

  return (
    <>
      <GuideHead
        kicker="Scholarships"
        title={`${SCHOLARSHIPS.length} scholarships, with the real rules`}
        intro="Government, state, foundation and study-abroad scholarships: who can apply, the income and marks limits, the deadline and the exact way to apply."
      >
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Course level" className="rounded-xl border border-line bg-white px-3 py-2 text-sm">
            <option value="">All levels</option>
            {Object.entries(LEVELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select value={prov} onChange={(e) => setProv(e.target.value)} aria-label="Given by" className="rounded-xl border border-line bg-white px-3 py-2 text-sm">
            <option value="">All providers</option>
            {Object.entries(PROVIDERS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <label className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-sm">
            <input type="checkbox" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} /> Open now
          </label>
          <span className="text-sm text-muted">{list.length} shown</span>
        </div>
      </GuideHead>

      <ul className="mx-auto mt-6 grid max-w-6xl gap-3 px-4 lg:grid-cols-2">
        {list.map((s) => (
          <li key={s.id} id={s.id} className="card scroll-mt-24 p-4">
            <div className="flex flex-wrap gap-1.5">
              <span className="chip bg-ink-soft text-ink">{PROVIDERS[s.provider]}</span>
              <span className={`chip ${s.deadline_status === 'open' ? 'bg-leaf-soft text-leaf' : s.deadline_status === 'upcoming' ? 'bg-check-soft text-check' : 'bg-paper-2 text-muted'}`}>
                {STATUS[s.deadline_status]} · {new Date(s.deadline_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
              {s.levels.map((l) => <span key={l} className="chip border border-line text-muted">{LEVELS[l] ?? l}</span>)}
            </div>
            <h2 className="mt-2 text-lg font-bold leading-snug">{nm(s.name)}</h2>
            <p className="text-sm text-muted">{s.provider_name}</p>
            <p className="money mt-2 text-lg font-extrabold text-leaf">{s.amount_label}</p>
            <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {s.eligibility.annual_income_cap ? <div><dt className="inline text-muted">Income up to </dt><dd className="inline font-semibold">{inrShort(s.eligibility.annual_income_cap)}</dd></div> : null}
              {s.eligibility.min_marks_percent ? <div><dt className="inline text-muted">Marks </dt><dd className="inline font-semibold">{s.eligibility.min_marks_percent}%+</dd></div> : null}
              {s.eligibility.categories?.length ? <div><dt className="inline text-muted">For </dt><dd className="inline font-semibold">{s.eligibility.categories.join(', ')}</dd></div> : null}
              {s.eligibility.states?.length ? <div><dt className="inline text-muted">State </dt><dd className="inline font-semibold">{s.eligibility.states.join(', ')}</dd></div> : null}
            </dl>
            <details className="mt-3">
              <summary className="flex min-h-11 cursor-pointer items-center text-sm font-bold text-ink-2">How to apply and rules</summary>
              <div className="mt-3 space-y-3">
                <Steps items={s.how_to_apply} />
                {s.restrictions.length > 0 && <ul className="list-disc space-y-1 pl-5 text-sm">{s.restrictions.map((r) => <li key={r}>{r}</li>)}</ul>}
                <p className="text-sm"><strong>Renewal:</strong> {s.renewal_rules}</p>
                <a href={s.official_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full sm:w-auto">Open {s.official_portal_name} ↗</a>
                <p className="text-xs text-muted">Last checked {s.last_verified}.</p>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
