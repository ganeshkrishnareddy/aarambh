import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { GuideHead } from '../components/Guide';
import { cutoffFor, type Cat } from '../data/guides/cutoffs';
import {
  JEE_CANDIDATES_YEAR, JEE_MAIN_CANDIDATES, JOSAA_SOURCES, JOSAA_YEAR, NIT_CSE, rankFromPercentile,
} from '../data/guides/josaa';

const CATS: [Cat, string][] = [['GEN', 'General'], ['EWS', 'EWS'], ['OBC', 'OBC-NCL'], ['SC', 'SC'], ['ST', 'ST']];
const fmt = (n: number) => n.toLocaleString('en-IN');

export default function RankPredictor() {
  const [params, setParams] = useSearchParams();
  const [raw, setRaw] = useState(params.get('p') ?? '');
  const [cat, setCat] = useState<Cat>((params.get('c') as Cat) ?? 'GEN');
  const p = Number(raw);
  const valid = raw.trim() !== '' && Number.isFinite(p) && p >= 0 && p <= 100;

  const adv = cutoffFor('jee-main')!.years.find((y) => typeof y.values.GEN === 'number')!;
  const advCut = adv.values[cat] as number | undefined;

  const result = useMemo(() => {
    if (!valid) return null;
    const rank = rankFromPercentile(p);
    const sure = NIT_CSE.filter((n) => rank <= n.r1).sort((a, b) => a.r1 - b.r1);
    // Later rounds have closed 15–20% higher than round 1 where we could check (Trichy, Warangal).
    const later = NIT_CSE.filter((n) => rank > n.r1 && rank <= Math.round(n.r1 * 1.2)).sort((a, b) => a.r1 - b.r1);
    return { rank, sure, later };
  }, [p, valid]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (valid) setParams({ p: String(p), c: cat }, { replace: true });
  };

  return (
    <>
      <GuideHead
        kicker="Free tool · JEE Main"
        title="Predict your rank, and where it could take you"
        intro={<>Enter your JEE Main percentile. Aarambh turns it into an approximate rank using NTA's own percentile rule, checks it against the JEE Advanced cut-off, and shows which NITs' CSE seats closed at or above that rank in JoSAA {JOSAA_YEAR}.</>}
      />
      <div className="mx-auto max-w-4xl px-4 pt-6">
        <form onSubmit={submit} className="card grid gap-4 p-5 sm:grid-cols-[1fr_180px_auto] sm:items-end">
          <label className="block">
            <span className="text-sm font-bold">Your JEE Main percentile (NTA score)</span>
            <input
              inputMode="decimal" value={raw} onChange={(e) => setRaw(e.target.value)} placeholder="e.g. 98.45"
              className="mt-1 w-full rounded-full border-[1.5px] border-line bg-white px-5 py-3 text-lg font-semibold outline-none focus:border-ink"
              aria-invalid={raw !== '' && !valid}
            />
          </label>
          <label className="block">
            <span className="text-sm font-bold">Category</span>
            <select value={cat} onChange={(e) => setCat(e.target.value as Cat)} className="mt-1 w-full rounded-full border-[1.5px] border-line bg-white px-4 py-3">
              {CATS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <button className="btn btn-primary min-h-12">Predict</button>
          {raw !== '' && !valid && <p className="text-sm font-semibold text-no sm:col-span-3">Enter a percentile between 0 and 100.</p>}
        </form>

        {result && (
          <div className="rise mt-6 space-y-5">
            <section className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
              <div className="bg-white p-5">
                <p className="text-xs font-bold uppercase tracking-wide text-muted">Approximate all-India rank (CRL)</p>
                <p className="money mt-1 text-4xl font-extrabold text-ink">≈ {fmt(result.rank)}</p>
                <p className="mt-1 text-sm text-muted">
                  ({fmt(100 - p < 0 ? 0 : +(100 - p).toFixed(4))}% of {fmt(JEE_MAIN_CANDIDATES)} candidates in {JEE_CANDIDATES_YEAR} scored above you.)
                  {cat !== 'GEN' && ' Your category rank will be much lower (better); JoSAA uses it for reserved seats.'}
                </p>
              </div>
              <div className="bg-white p-5">
                <p className="text-xs font-bold uppercase tracking-wide text-muted">JEE Advanced (IIT) eligibility</p>
                {advCut != null ? (
                  p >= advCut ? (
                    <p className="mt-1 text-2xl font-extrabold text-leaf">✓ Above the {adv.year} cut-off</p>
                  ) : (
                    <p className="mt-1 text-2xl font-extrabold text-no">Below the {adv.year} cut-off</p>
                  )
                ) : <p className="mt-1 text-lg font-bold">Cut-off not published</p>}
                <p className="mt-1 text-sm text-muted">{CATS.find((c) => c[0] === cat)![1]} cut-off in {adv.year}: {advCut ?? 'n/a'} percentile. <Link to="/exams/jee-main" className="font-semibold text-ink-2 underline">10-year trend</Link></p>
              </div>
            </section>

            <NitList
              title={`NIT CSE seats your rank would have got in JoSAA ${JOSAA_YEAR} round 1`}
              empty="No NIT's CSE closed at this rank in round 1. Look at the next list, other branches, IIITs and state counselling."
              items={result.sure} rank={result.rank} tone="leaf"
            />
            {result.later.length > 0 && (
              <NitList
                title="Possible in later rounds (within 20% of the round 1 closing rank)"
                empty="" items={result.later} rank={result.rank} tone="saffron"
              />
            )}

            <div className="rounded-2xl border-2 border-dashed border-saffron/60 bg-saffron-soft p-4 text-sm">
              <strong>Read this before you decide.</strong> This is an estimate. NTA normalises each session separately, so the real
              rank can differ by a few thousand. The list uses OPEN, gender-neutral, Other State quota seats in B.Tech CSE.
              Home State quota, female-only seats, reserved categories and other branches close at different ranks.
              Always check the official JoSAA opening and closing ranks before you fill choices.
            </div>
          </div>
        )}

        <section className="mt-8 text-sm text-muted">
          <p className="font-semibold text-ink">Sources</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {JOSAA_SOURCES.map((s) => <li key={s.url}><a className="underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}
            <li><a className="underline" href="https://josaa.nic.in" target="_blank" rel="noopener noreferrer">Official: JoSAA opening & closing ranks (josaa.nic.in)</a></li>
          </ul>
        </section>
      </div>
    </>
  );
}

function NitList({ title, empty, items, rank, tone }: { title: string; empty: string; items: typeof NIT_CSE; rank: number; tone: 'leaf' | 'saffron' }) {
  return (
    <section className="card p-5">
      <h2 className="text-lg font-bold">{title} <span className="text-muted">({items.length})</span></h2>
      {items.length === 0 ? <p className="mt-2 text-sm text-muted">{empty}</p> : (
        <ul className="mt-3 divide-y divide-line">
          {items.map((n) => (
            <li key={n.nit} className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <p className="font-semibold leading-snug">{n.nit}</p>
                <p className="text-xs text-muted">{n.state}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className={`money text-sm font-bold ${tone === 'leaf' ? 'text-leaf' : 'text-saffron-deep'}`}>closed at {fmt(n.r1)}</p>
                <p className="text-[11px] text-muted">{n.final ? `final round: ${fmt(n.final)}` : rank <= n.r1 ? `${fmt(n.r1 - rank)} ranks to spare` : `${fmt(rank - n.r1)} past round 1`}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
