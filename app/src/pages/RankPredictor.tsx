import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { GuideHead } from '../components/Guide';
import { cutoffFor, type Cat } from '../data/guides/cutoffs';
import { JOSAA_SOURCES, JOSAA_YEAR, NIT_CSE } from '../data/guides/josaa';
import {
  estimateTable, NOT_YET, RANK_EXAMS, rankFromPercentile, type PercentileExam, type QualifyExam, type RankExam, type TableExam,
} from '../data/guides/ranks';

const CATS: [Cat, string][] = [['GEN', 'General'], ['EWS', 'EWS'], ['OBC', 'OBC-NCL'], ['SC', 'SC'], ['ST', 'ST']];
const fmt = (n: number) => n.toLocaleString('en-IN');

export default function RankPredictor() {
  const [params, setParams] = useSearchParams();
  const exam = RANK_EXAMS.find((e) => e.id === params.get('exam')) ?? RANK_EXAMS[0];
  const [raw, setRaw] = useState(params.get('v') ?? params.get('p') ?? '');
  const [cat, setCat] = useState<Cat>((params.get('c') as Cat) ?? 'GEN');
  const [shown, setShown] = useState(raw !== '');
  const [subj, setSubj] = useState<string[]>(['', '', '']);
  const [qcat, setQcat] = useState('Common Rank List (General)');

  const max = exam.method === 'percentile' ? 100 : exam.maxMarks;
  const v = Number(raw);
  const subjNums = subj.map(Number);
  const valid = exam.method === 'qualify'
    ? subj.every((s, i) => s.trim() !== '' && Number.isFinite(subjNums[i]) && subjNums[i] >= -60 && subjNums[i] <= exam.subjectMax)
    : raw.trim() !== '' && Number.isFinite(v) && v >= 0 && v <= max;

  const pick = (id: string) => { setRaw(''); setSubj(['', '', '']); setShown(false); setParams({ exam: id }, { replace: true }); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    setShown(true);
    if (exam.method !== 'qualify') setParams({ exam: exam.id, v: String(v), ...(exam.id === 'jee-main' ? { c: cat } : {}) }, { replace: true });
  };

  return (
    <>
      <GuideHead
        kicker="Free tool · rank predictor"
        title="Predict your rank, honestly"
        intro={<>Pick your exam and enter your score. Where sources disagree, Aarambh shows every source side by side instead of inventing one exact number.</>}
      />
      <div className="mx-auto max-w-4xl px-4 pt-6">
        <div role="tablist" aria-label="Exam" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
          {RANK_EXAMS.map((e) => (
            <button
              key={e.id} role="tab" aria-selected={e.id === exam.id} onClick={() => pick(e.id)}
              className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-semibold ${e.id === exam.id ? 'border-saffron bg-saffron text-white' : 'border-line bg-white text-ink hover:border-ink-2'}`}
            >{e.short}</button>
          ))}
        </div>

        <form onSubmit={submit} className="card mt-3 grid gap-4 p-5 sm:grid-cols-[1fr_auto_auto] sm:items-end">
          {exam.method === 'qualify' ? (
            <div className="grid gap-3 sm:col-span-2 sm:grid-cols-4">
              {exam.subjects.map((s, i) => (
                <label key={s} className="block">
                  <span className="text-sm font-bold">{s}</span>
                  <input inputMode="decimal" value={subj[i]} placeholder={`of ${exam.subjectMax}`}
                    onChange={(e) => { const n = [...subj]; n[i] = e.target.value; setSubj(n); setShown(false); }}
                    className="mt-1 w-full rounded-full border-[1.5px] border-line bg-white px-4 py-3 text-lg font-semibold outline-none focus:border-ink" />
                </label>
              ))}
              <label className="block">
                <span className="text-sm font-bold">Rank list</span>
                <select value={qcat} onChange={(e) => { setQcat(e.target.value); setShown(false); }} className="mt-1 w-full rounded-full border-[1.5px] border-line bg-white px-4 py-3">
                  {Object.keys(exam.cutoffs).map((k) => <option key={k}>{k}</option>)}
                </select>
              </label>
            </div>
          ) : (
          <label className="block">
            <span className="text-sm font-bold">{exam.method === 'percentile' ? `Your ${exam.short} percentile` : `Your ${exam.short} score (${exam.marksLabel})`}</span>
            <input
              inputMode="decimal" value={raw} onChange={(e) => { setRaw(e.target.value); setShown(false); }}
              placeholder={exam.method === 'percentile' ? 'e.g. 98.45' : `0 – ${max}`}
              className="mt-1 w-full rounded-full border-[1.5px] border-line bg-white px-5 py-3 text-lg font-semibold outline-none focus:border-ink"
              aria-invalid={raw !== '' && !valid}
            />
          </label>
          )}
          {exam.id === 'jee-main' && (
            <label className="block">
              <span className="text-sm font-bold">Category</span>
              <select value={cat} onChange={(e) => { setCat(e.target.value as Cat); setShown(false); }} className="mt-1 w-full rounded-full border-[1.5px] border-line bg-white px-4 py-3">
                {CATS.map(([c, l]) => <option key={c} value={c}>{l}</option>)}
              </select>
            </label>
          )}
          <button className="btn btn-primary min-h-12">Predict</button>
          {exam.method !== 'qualify' && raw !== '' && !valid && <p className="text-sm font-semibold text-no sm:col-span-3">Enter a number between 0 and {max}.</p>}
          <p className="text-xs text-muted sm:col-span-3">{exam.name} · conducted by {exam.body}{exam.note ? `. ${exam.note}` : ''}</p>
        </form>

        {shown && valid && (exam.method === 'percentile'
          ? <PercentileResult exam={exam} p={v} cat={cat} />
          : exam.method === 'qualify'
            ? <QualifyResult exam={exam} marks={subjNums} list={qcat} />
            : <TableResult exam={exam} marks={v} />)}

        <section className="mt-10">
          <h2 className="text-lg font-bold">Not added yet, and why</h2>
          <p className="mt-1 text-sm text-muted">We only add an exam when we find score-to-rank data we can check. A wrong rank can make a student skip a college they could have got.</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {NOT_YET.map((n) => <li key={n.name} className="rounded-xl border border-line bg-white p-3 text-sm"><strong>{n.name}</strong><span className="block text-muted">{n.why}</span></li>)}
          </ul>
        </section>
      </div>
    </>
  );
}

function Shell({ exam, children }: { exam: RankExam; children: React.ReactNode }) {
  return (
    <div className="rise mt-6 space-y-5">
      {children}
      <div className="rounded-2xl border-2 border-dashed border-saffron/60 bg-saffron-soft p-4 text-sm">
        <strong>Read this before you decide.</strong> This is an estimate from past data. Your real rank comes only from the official result on{' '}
        <a className="font-semibold underline" href={exam.official} target="_blank" rel="noopener noreferrer">{exam.official.replace(/^https?:\/\//, '')}</a>.
        {exam.examPage && <> See the <Link className="font-semibold underline" to={exam.examPage}>{exam.short} cutoffs and dates</Link>.</>}
      </div>
    </div>
  );
}

function PercentileResult({ exam, p, cat }: { exam: PercentileExam; p: number; cat: Cat }) {
  const rank = rankFromPercentile(p, exam.candidates);
  const isJee = exam.id === 'jee-main';
  const adv = isJee ? cutoffFor('jee-main')!.years.find((y) => typeof y.values.GEN === 'number')! : null;
  const advCut = adv?.values[cat] as number | undefined;
  const nits = useMemo(() => {
    if (!isJee) return null;
    return {
      sure: NIT_CSE.filter((n) => rank <= n.r1).sort((a, b) => a.r1 - b.r1),
      later: NIT_CSE.filter((n) => rank > n.r1 && rank <= Math.round(n.r1 * 1.2)).sort((a, b) => a.r1 - b.r1),
    };
  }, [isJee, rank]);
  return (
    <Shell exam={exam}>
      <section className={`grid gap-px overflow-hidden rounded-2xl border border-line bg-line ${isJee ? 'sm:grid-cols-2' : ''}`}>
        <div className="bg-white p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">{isJee ? 'Approximate all-India rank (CRL)' : 'Approximate position'}</p>
          <p className="money mt-1 text-4xl font-extrabold text-ink">≈ {fmt(rank)}</p>
          <p className="mt-1 text-sm text-muted">
            {+(100 - p).toFixed(4)}% of about {fmt(exam.candidates)} candidates ({exam.candidatesYear}) scored above you.
            {' '}<span className="chip bg-leaf-soft text-leaf">Exact formula</span>
            {isJee && cat !== 'GEN' && ' Your category rank will be much lower (better); JoSAA uses it for reserved seats.'}
          </p>
          <p className="mt-1 text-xs text-muted">Count: <a className="underline" href={exam.candidatesSource.url} target="_blank" rel="noopener noreferrer">{exam.candidatesSource.label}</a></p>
        </div>
        {isJee && adv && (
          <div className="bg-white p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">JEE Advanced (IIT) eligibility</p>
            {advCut != null
              ? <p className={`mt-1 text-2xl font-extrabold ${p >= advCut ? 'text-leaf' : 'text-no'}`}>{p >= advCut ? '✓ Above' : 'Below'} the {adv.year} cut-off</p>
              : <p className="mt-1 text-lg font-bold">Cut-off not published</p>}
            <p className="mt-1 text-sm text-muted">{CATS.find((c) => c[0] === cat)![1]} cut-off in {adv.year}: {advCut ?? 'n/a'} percentile.</p>
          </div>
        )}
      </section>
      {nits && (
        <>
          <NitList title={`NIT CSE seats this rank would have got in JoSAA ${JOSAA_YEAR} round 1`} items={nits.sure} rank={rank} tone="leaf"
            empty="No NIT's CSE closed at this rank in round 1. Look at other branches, IIITs and state counselling." />
          {nits.later.length > 0 && <NitList title="Possible in later rounds (within 20% of the round 1 closing rank)" items={nits.later} rank={rank} tone="saffron" empty="" />}
          <p className="text-xs text-muted">NIT list: B.Tech CSE, OPEN, gender-neutral, Other State quota. Sources: {JOSAA_SOURCES.map((s, i) => <span key={s.url}>{i ? ' · ' : ''}<a className="underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></span>)}</p>
        </>
      )}
    </Shell>
  );
}

function TableResult({ exam, marks }: { exam: TableExam; marks: number }) {
  const r = estimateTable(exam, marks);
  const headline = r.lo == null
    ? (r.per[0].bound === 'worse-than' ? `Beyond ${fmt(Math.max(...r.per.map((p) => p.edge ?? 0)))}` : `Within the top ${fmt(Math.min(...r.per.map((p) => p.edge ?? Infinity)))}`)
    : r.lo === r.hi ? `≈ ${fmt(r.lo)}` : `${fmt(r.lo)} – ${fmt(r.hi!)}`;
  const anyEstimate = exam.sources.some((s) => s.kind === 'estimate');
  return (
    <Shell exam={exam}>
      <section className="card p-5">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">Expected rank for {marks} {exam.marksLabel}</p>
        <p className="money mt-1 text-4xl font-extrabold text-ink">{headline}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {r.agree === true && <span className="chip bg-leaf-soft text-leaf">Sources agree</span>}
          {r.agree === false && <span className="chip bg-saffron-soft text-saffron-deep">Sources disagree ({r.spread.toFixed(1)}× apart): plan for the higher rank</span>}
          {anyEstimate && <span className="chip bg-check-soft text-check">Includes pre-result estimates</span>}
        </div>
        <h2 className="mt-5 text-sm font-bold">What each source says</h2>
        <ul className="mt-2 divide-y divide-line">
          {r.per.map(({ source: s, rank, bound, edge }) => (
            <li key={s.label} className="flex items-start justify-between gap-3 py-2.5">
              <div className="min-w-0 text-sm">
                <a className="font-semibold underline-offset-2 hover:underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>
                <span className="block text-xs text-muted">{s.year} · {s.kind === 'result' ? 'from published result data' : s.kind === 'trend' ? 'approximate past-year data' : 'estimate made before results'}</span>
              </div>
              <p className="money shrink-0 text-right font-bold">
                {rank != null ? `≈ ${fmt(rank)}` : bound === 'better-than' ? `better than ${fmt(edge!)}` : `beyond ${fmt(edge!)}`}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </Shell>
  );
}

function QualifyResult({ exam, marks, list }: { exam: QualifyExam; marks: number[]; list: string }) {
  const [each, agg] = exam.cutoffs[list];
  const total = marks.reduce((a, b) => a + b, 0);
  const subjOk = marks.map((m) => m >= each);
  const ok = subjOk.every(Boolean) && total >= agg;
  return (
    <Shell exam={exam}>
      <section className="card p-5">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">{list} · official {exam.year} qualifying marks</p>
        <p className={`mt-1 text-3xl font-extrabold ${ok ? 'text-leaf' : 'text-no'}`}>{ok ? '✓ You would have qualified' : 'Not enough to qualify'}</p>
        <ul className="mt-4 divide-y divide-line text-sm">
          {exam.subjects.map((s, i) => (
            <li key={s} className="flex justify-between py-2"><span>{s}: {marks[i]} / {exam.subjectMax}</span><span className={`font-bold ${subjOk[i] ? 'text-leaf' : 'text-no'}`}>{subjOk[i] ? '✓' : '✕'} needs {each}</span></li>
          ))}
          <li className="flex justify-between py-2 font-semibold"><span>Total: {total} / {exam.maxMarks}</span><span className={total >= agg ? 'text-leaf' : 'text-no'}>{total >= agg ? '✓' : '✕'} needs {agg}</span></li>
        </ul>
        <p className="mt-3 text-sm text-muted">{exam.stats} Source: <a className="underline" href={exam.source.url} target="_blank" rel="noopener noreferrer">{exam.source.label}</a>.</p>
      </section>
    </Shell>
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
              <div className="min-w-0"><p className="font-semibold leading-snug">{n.nit}</p><p className="text-xs text-muted">{n.state}</p></div>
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
