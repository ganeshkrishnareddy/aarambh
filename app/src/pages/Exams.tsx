import { Link, useParams } from 'react-router';
import { Fact, GuideHead, Official, Steps } from '../components/Guide';
import { CUTOFFS, PHOTO_SPECS, cutoffFor, type Cat, type CutoffSeries } from '../data/guides/cutoffs';
import { EXAMS, examById } from '../data/guides';
import NotFound from './NotFound';

const CATS: Cat[] = ['GEN', 'EWS', 'OBC', 'SC', 'ST'];
const CAT_LABEL: Record<Cat, string> = { GEN: 'General', EWS: 'EWS', OBC: 'OBC-NCL', SC: 'SC', ST: 'ST' };

export function ExamsList() {
  return (
    <>
      <GuideHead
        kicker="Exams"
        title="Exams, cutoffs and up to 10 years of trends"
        intro="Eligibility, pattern, dates, fees and the official qualifying cutoffs year by year, with free official prep resources. Plus a free tool to resize your photo and signature to each exam's rules."
      />
      <div className="mx-auto mt-6 grid max-w-6xl gap-3 px-4 sm:grid-cols-2">
        <Link to="/tools/rank-predictor" className="card flex items-center gap-4 border-ink/20 bg-ink p-5 text-white transition hover:-translate-y-0.5">
          <span className="font-display text-4xl font-extrabold text-sun">#</span>
          <span><span className="block text-lg font-bold">JEE Main rank predictor</span><span className="text-sm text-white/75">Percentile → rank, JEE Advanced eligibility and NIT CSE chances</span></span>
        </Link>
        <Link to="/tools/photo-resizer" className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:border-ink-2">
          <span className="font-display text-4xl font-extrabold text-saffron">◱</span>
          <span><span className="block text-lg font-bold">Photo & signature resizer</span><span className="text-sm text-muted">Exact pixels and KB for JEE, NEET, UPSC, SSC and bank forms</span></span>
        </Link>
      </div>
      <ul className="mx-auto mt-3 grid max-w-6xl gap-3 px-4 sm:grid-cols-2 lg:grid-cols-3">
        {EXAMS.map((e) => {
          const c = cutoffFor(e.id);
          return (
            <li key={e.id}>
              <Link to={`/exams/${e.id}`} className="card block h-full p-4 transition hover:-translate-y-0.5 hover:border-ink-2">
                <div className="flex flex-wrap gap-1.5">
                  <span className="chip bg-ink-soft text-ink">{e.category}</span>
                  {c && <span className="chip bg-leaf-soft text-leaf">{c.years.length} years of cutoffs</span>}
                </div>
                <h2 className="mt-2 text-lg font-bold leading-snug">{e.name}</h2>
                <p className="text-sm text-muted">{e.conducting_body}</p>
                <p className="mt-2 text-sm"><strong>Exam:</strong> {e.dates_calendar.exam_date}</p>
                {c && <Spark series={c} className="mt-3 h-10 w-full" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** Lower bound of a cutoff value as a number, for the trend line. */
const num = (v: number | string | null | undefined) => (typeof v === 'number' ? v : typeof v === 'string' && /–/.test(v) ? Number(v.split('–')[1]) : null);

function points(series: CutoffSeries) {
  // Only years on the same scale as the latest year (JEE switched from marks to percentile in 2019).
  const latestIsNum = typeof series.years[0].values.GEN === 'number';
  return series.years
    .filter((y) => (latestIsNum ? typeof y.values.GEN === 'number' : num(y.values.GEN) !== null))
    .map((y) => ({ year: y.year, v: num(y.values.GEN)! }))
    .reverse();
}

function Spark({ series, className }: { series: CutoffSeries; className?: string }) {
  const pts = points(series);
  if (pts.length < 2) return null;
  const min = Math.min(...pts.map((p) => p.v)), max = Math.max(...pts.map((p) => p.v));
  const x = (i: number) => (i / (pts.length - 1)) * 100;
  const y = (v: number) => 36 - ((v - min) / (max - min || 1)) * 32;
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" className={className} aria-hidden>
      <polyline points={pts.map((p, i) => `${x(i)},${y(p.v)}`).join(' ')} fill="none" stroke="var(--color-ink-2)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function TrendChart({ series }: { series: CutoffSeries }) {
  const pts = points(series);
  if (pts.length < 2) return null;
  const W = 640, H = 220, L = 44, R = 12, T = 16, B = 30;
  const min = Math.min(...pts.map((p) => p.v)), max = Math.max(...pts.map((p) => p.v));
  const pad = (max - min) * 0.15 || 1;
  const lo = min - pad, hi = max + pad;
  const x = (i: number) => L + (i / (pts.length - 1)) * (W - L - R);
  const y = (v: number) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const ticks = [lo, (lo + hi) / 2, hi];
  return (
    <figure className="card mt-4 p-4">
      <figcaption className="text-sm font-bold">General-category cutoff, year by year</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full" role="img" aria-label={`General cutoff from ${pts[0].year} (${pts[0].v}) to ${pts.at(-1)!.year} (${pts.at(-1)!.v})`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="var(--color-line)" />
            <text x={L - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--color-muted)">{Math.round(t * 10) / 10}</text>
          </g>
        ))}
        <polyline points={pts.map((p, i) => `${x(i)},${y(p.v)}`).join(' ')} fill="none" stroke="var(--color-ink-2)" strokeWidth="2.5" />
        {pts.map((p, i) => (
          <g key={p.year}>
            <circle cx={x(i)} cy={y(p.v)} r="4" fill="#fff" stroke="var(--color-ink-2)" strokeWidth="2" />
            <text x={x(i)} y={H - 10} textAnchor="middle" fontSize="11" fill="var(--color-muted)">{String(p.year).slice(2).padStart(4, "'")}</text>
          </g>
        ))}
      </svg>
    </figure>
  );
}

function CutoffTable({ series }: { series: CutoffSeries }) {
  const cats = CATS.filter((c) => series.years.some((y) => y.values[c] !== undefined));
  return (
    <section className="mt-8">
      <h2 className="text-2xl font-bold">{series.title}: cutoffs</h2>
      <p className="mt-1 text-sm text-muted">{series.measure}</p>
      <TrendChart series={series} />
      <div className="card mt-4 overflow-x-auto">
        <table className="w-full min-w-[480px] text-sm">
          <caption className="sr-only">{series.title} cutoffs by year and category ({series.unit})</caption>
          <thead className="bg-paper text-left">
            <tr><th scope="col" className="px-3 py-2">Year</th>{cats.map((c) => <th key={c} scope="col" className="px-3 py-2">{CAT_LABEL[c]}</th>)}</tr>
          </thead>
          <tbody>
            {series.years.map((y) => (
              <tr key={y.year} className="border-t border-line">
                <th scope="row" className="px-3 py-2 text-left">{y.year}</th>
                {cats.map((c) => <td key={c} className="money px-3 py-2">{y.values[c] ?? <span className="text-muted" title={y.note}>–</span>}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {series.years.some((y) => y.note) && (
        <ul className="mt-2 space-y-1 text-xs text-muted">{series.years.filter((y) => y.note).map((y) => <li key={y.year}>{y.year}: {y.note}</li>)}</ul>
      )}
      <p className="mt-3 text-xs text-muted">
        “–” means not published for that category, or sources disagree, so we do not guess. Cross-checked with{' '}
        {series.sources.map((s, i) => <span key={s.url}>{i > 0 && ', '}<a href={s.url} target="_blank" rel="noopener noreferrer" className="underline">{s.label}</a></span>)}.
        The <a href={series.official} target="_blank" rel="noopener noreferrer" className="underline">official notice</a> is final.
      </p>
    </section>
  );
}

const PHOTO_FOR: Record<string, string[]> = {
  'jee-main': ['nta-photo', 'nta-sign'], 'neet-ug': ['nta-photo', 'nta-sign'], 'upsc-cse': ['upsc-photo', 'upsc-sign'], 'upsc-nda-na': ['upsc-photo', 'upsc-sign'],
  'ssc-cgl': ['ssc-sign'], 'ssc-gd-constable': ['ssc-sign'], 'ibps-crp-po-clerk': ['ibps-photo', 'ibps-sign'],
};

export function ExamDetail() {
  const { id } = useParams();
  const e = examById(id ?? '');
  if (!e) return <NotFound />;
  const c = cutoffFor(e.id);
  const specs = (PHOTO_FOR[e.id] ?? []).map((pid) => PHOTO_SPECS.find((p) => p.id === pid)!);
  return (
    <article className="mx-auto max-w-4xl px-4 pt-6">
      <Link to="/exams" className="-ml-1 inline-flex min-h-11 items-center px-1 text-sm font-semibold text-muted hover:text-ink">← All exams</Link>
      <p className="mt-4 text-sm font-semibold text-muted">{e.category} · {e.conducting_body}</p>
      <h1 className="mt-1 text-3xl font-extrabold leading-tight sm:text-4xl">{e.name}</h1>

      <dl className="mt-5 grid gap-2 sm:grid-cols-2">
        {Object.entries(e.dates_calendar).map(([k, v]) => <Fact key={k} label={k.replace(/_/g, ' ')}>{v}</Fact>)}
        <Fact label="Application fee">{e.application_fee}</Fact>
      </dl>

      {e.id === 'jee-main' && (
        <Link to="/tools/rank-predictor" className="mt-6 flex items-center justify-between gap-3 rounded-2xl bg-ink p-4 text-white">
          <span><strong className="block">Predict your rank</strong><span className="text-sm text-white/75">Percentile → approximate rank and the NITs it could get you</span></span>
          <span className="btn btn-sun shrink-0">Open →</span>
        </Link>
      )}
      {c && <CutoffTable series={c} />}
      {!c && (
        <p className="mt-8 rounded-xl bg-check-soft p-4 text-sm text-check">
          We have not yet added year-wise cutoffs for this exam, because we only publish figures we can cross-check. See the official site for past cutoffs.
        </p>
      )}

      <section className="card mt-8 p-5">
        <h2 className="text-xl font-bold">Who can apply</h2>
        <dl className="mt-3 space-y-2">
          {Object.entries(e.eligibility).map(([k, v]) => <div key={k}><dt className="text-xs font-bold uppercase text-muted">{k.replace(/_/g, ' ')}</dt><dd>{v}</dd></div>)}
        </dl>
      </section>

      <section className="card mt-4 p-5">
        <h2 className="text-xl font-bold">Exam pattern</h2>
        <p className="mt-2">{e.pattern_and_syllabus}</p>
      </section>

      <section className="card mt-4 p-5">
        <h2 className="mb-3 text-xl font-bold">How to apply</h2>
        <Steps items={e.how_to_apply_steps} />
        {specs.length > 0 && (
          <div className="mt-4 rounded-xl bg-paper p-3">
            <p className="text-sm font-bold">Photo & signature rules</p>
            <ul className="mt-1 space-y-1 text-sm">
              {specs.map((s) => <li key={s.id}>{s.label.split(': ')[1]}: {s.w}×{s.h} px, {s.minKB}–{s.maxKB} KB. {s.note}</li>)}
            </ul>
            <Link to={`/tools/photo-resizer?preset=${specs[0].id}`} className="btn btn-sun mt-3 w-full sm:w-auto">Resize my photo for {e.name.split(' (')[0]}</Link>
          </div>
        )}
        <Official href={e.official_url} label="official site" />
      </section>

      <section className="card mt-4 p-5">
        <h2 className="text-xl font-bold">After the result</h2>
        <p className="mt-2">{e.counselling_process}</p>
        <h3 className="mt-4 font-bold">Free official preparation</h3>
        <ul className="mt-2 space-y-1">
          {e.official_free_prep_resources.map((r) => <li key={r.url}><a href={r.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink-2 underline">{r.title} ↗</a></li>)}
        </ul>
        <p className="mt-4 text-sm"><strong>Helpline:</strong> {e.helpline}</p>
      </section>
      <p className="mt-6 text-xs text-muted">Last checked {e.last_verified}. Dates move every year; the official notice is final.</p>
    </article>
  );
}

export const CUTOFF_EXAM_COUNT = CUTOFFS.length;
