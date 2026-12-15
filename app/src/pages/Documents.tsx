import { Link, useParams } from 'react-router';
import { Fact, FreeNote, GuideHead, Official, Steps } from '../components/Guide';
import { DOCS, docById } from '../data/guides';
import { SCHEMES } from '../data/schemes';
import NotFound from './NotFound';

export function DocumentsList() {
  return (
    <>
      <GuideHead
        kicker="Papers first"
        title="The 12 documents that unlock most schemes"
        intro="Most applications are rejected for a paper problem, not for eligibility: a name spelled differently, a bank account not linked to Aadhaar, an old income certificate. Fix these once and every scheme gets easier."
      />
      <ul className="mx-auto mt-6 grid max-w-6xl gap-3 px-4 sm:grid-cols-2 lg:grid-cols-3">
        {DOCS.map((d) => (
          <li key={d.id}>
            <Link to={`/documents/${d.id}`} className="card block h-full p-4 transition hover:-translate-y-0.5 hover:border-ink-2">
              <p className="text-xs font-semibold text-muted">{d.category}</p>
              <h2 className="mt-1 text-lg font-bold leading-snug">{d.name.en}</h2>
              {(d.name.hi || d.name.te) && <p className="text-sm text-muted">{[d.name.hi, d.name.te].filter(Boolean).join(' · ')}</p>}
              <p className="mt-2 line-clamp-2 text-sm">{d.summary.en}</p>
              <p className="mt-3 text-xs font-semibold text-ink-2">Fee: {d.fees.split(';')[0]}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export function DocumentDetail() {
  const { id } = useParams();
  const d = docById(id ?? '');
  if (!d) return <NotFound />;
  const unlocked = d.schemes_unlocked.map((sid) => SCHEMES.find((s) => s.id === sid)).filter((s): s is NonNullable<typeof s> => !!s);
  return (
    <article className="mx-auto max-w-3xl px-4 pt-6">
      <Link to="/documents" className="-ml-1 inline-flex min-h-11 items-center px-1 text-sm font-semibold text-muted hover:text-ink">← All documents</Link>
      <p className="mt-4 text-sm font-semibold text-muted">{d.category}</p>
      <h1 className="mt-1 text-3xl font-extrabold leading-tight sm:text-4xl">{d.name.en}</h1>
      {(d.name.hi || d.name.te) && <p className="mt-1 text-muted">{[d.name.hi, d.name.te].filter(Boolean).join(' · ')}</p>}
      <p className="mt-3 text-lg">{d.summary.en}</p>

      <dl className="mt-5 grid gap-2 sm:grid-cols-3">
        <Fact label="Official fee">{d.fees}</Fact>
        <Fact label="Time">{d.estimated_time}</Fact>
        <Fact label="Where">{d.portal_name}</Fact>
      </dl>
      <FreeNote />

      <section className="card mt-6 p-5">
        <h2 className="text-xl font-bold">Why it matters</h2>
        <p className="mt-2">{d.why_it_matters}</p>
      </section>

      <section className="card mt-4 p-5">
        <h2 className="mb-3 text-xl font-bold">How to get or fix it</h2>
        <Steps items={d.steps} />
        <p className="mt-4 text-sm"><strong>Offline:</strong> {d.where_to_go_offline}</p>
        <Official href={d.official_link} label={d.portal_name} />
      </section>

      <section className="card mt-4 border-no/20 p-5">
        <h2 className="text-xl font-bold">Common mistakes that get applications rejected</h2>
        <ul className="mt-3 space-y-2">
          {d.common_mistakes.map((m) => <li key={m} className="flex gap-2"><span className="text-no">✕</span><span>{m}</span></li>)}
        </ul>
      </section>

      {unlocked.length > 0 && (
        <section className="mt-6">
          <h2 className="text-xl font-bold">Schemes that need it</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {unlocked.map((s) => <li key={s.id}><Link to={`/schemes/${s.slug}`} className="chip border border-line bg-white py-1.5 text-sm text-ink hover:border-ink-2">{s.name.en}</Link></li>)}
          </ul>
        </section>
      )}
      <p className="mt-6 text-xs text-muted">Last checked {d.last_verified}. Fees and steps can change; the official portal is final.</p>
    </article>
  );
}
