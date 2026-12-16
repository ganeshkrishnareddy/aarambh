import { useMemo, useState } from 'react';
import { useT } from '../i18n';
import { Link } from 'react-router';
import { MatchCard } from '../components/MatchCard';
import { Passbook, PassbookBar } from '../components/Passbook';
import { QuestionCard } from '../components/QuestionCard';
import { ShareCard } from '../components/ShareCard';
import { BUCKET_LABEL, SCHEMES } from '../data/schemes';
import type { Fact, Profile } from '../data/types';
import { matchAll, rank } from '../engine/eligibility';
import { nextQuestions, questionFor } from '../engine/questions';
import { useProfile } from '../state/profile';

export default function Check() {
  const t = useT();
  const { profile, set, reset, answered } = useProfile();
  const [skipped, setSkipped] = useState<Fact[]>([]);
  const [history, setHistory] = useState<Fact[]>([]);

  const matches = useMemo(() => rank(matchAll(SCHEMES, profile)), [profile]);
  const queue = useMemo(() => nextQuestions(profile, SCHEMES).filter((q) => !skipped.includes(q.fact)), [profile, skipped]);
  const current = queue[0];
  const done = !current;

  const answer = (v: Profile[keyof Profile]) => {
    if (!current) return;
    set(current.fact, v as never);
    setHistory((h) => [...h, current.fact]);
  };
  const back = () => {
    const last = history[history.length - 1];
    if (!last) return;
    set(last, null as never);
    setHistory((h) => h.slice(0, -1));
    setSkipped((s) => s.filter((f) => f !== last));
  };
  const startOver = () => { reset(); setSkipped([]); setHistory([]); };

  const live = matches.filter((m) => m.status !== 'no');
  const ruledOut = matches.filter((m) => m.status === 'no');
  const groups = (['yearly', 'once', 'kind', 'cover', 'savings', 'subsidy', 'loan'] as const)
    .map((b) => ({ b, items: live.filter((m) => m.scheme.bucket === b) }))
    .filter((g) => g.items.length);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      {profile.state && <PassbookBar matches={matches} />}
      <div className="grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start [&>*]:min-w-0">
        <div>
          {done ? (
            <div className="card rise p-6 sm:p-8">
              <span className="chip bg-leaf-soft text-leaf">{t('All done')}</span>
              <h1 className="mt-3 text-3xl font-bold">{t('Here is what your family can claim')}</h1>
              <p className="mt-2 text-muted">
                {skipped.length
                  ? `You skipped ${skipped.length} question${skipped.length > 1 ? 's' : ''}; schemes that depend on them are marked "Likely, check below".`
                  : t('Every scheme below was checked against your answers.')}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                {skipped.length > 0 && <button className="btn btn-primary" onClick={() => setSkipped([])}>{t('Answer skipped questions')}</button>}
                <Link to="/passport" className="btn btn-sun">{t('Get my Benefit Passport')}</Link>
                <button className="btn btn-ghost" onClick={startOver}>{t('Start over')}</button>
              </div>
              <ShareCard matches={matches} state={profile.state} />
            </div>
          ) : (
            <QuestionCard
              q={current}
              stake={current.stake}
              step={answered + skipped.length + 1}
              onAnswer={answer}
              onSkip={() => setSkipped((s) => [...s, current.fact])}
              onBack={history.length ? back : undefined}
            />
          )}

          {answered > 0 && (
            <Answers profile={profile} onEdit={(f) => { set(f, null as never); setSkipped((s) => s.filter((x) => x !== f)); }} />
          )}
        </div>

        <aside className="lg:sticky lg:top-20">
          <Passbook matches={matches} state={profile.state} />
        </aside>
      </div>

      {profile.state && (
        <section className="mt-12" aria-labelledby="list">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="list" className="text-3xl font-bold">{t('Your schemes')} <span className="text-muted">({live.length})</span></h2>
            <p className="text-sm text-muted">{t('✓ matched · ? not yet checked · ✕ not met')}</p>
          </div>
          {groups.map(({ b, items }) => (
            <div key={b} className="mt-8">
              <h3 className="mb-3 flex items-center gap-2 text-lg font-bold">
                <span className="h-5 w-1.5 rounded-full bg-saffron" aria-hidden />
                {t(BUCKET_LABEL[b].title)}
              </h3>
              <div className="grid gap-4 md:grid-cols-2">
                {items.map((m) => <MatchCard key={m.scheme.id} m={m} />)}
              </div>
            </div>
          ))}
          {ruledOut.length > 0 && (
            <details className="mt-10 rounded-2xl border border-line bg-white/60 p-5">
              <summary className="cursor-pointer font-semibold">Why {ruledOut.length} other schemes don't apply to you</summary>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {ruledOut.map((m) => <MatchCard key={m.scheme.id} m={m} />)}
              </div>
            </details>
          )}
          <p className="mt-8 text-sm text-muted">
            Estimates from official scheme rules; the department decides final eligibility. <Link className="underline" to="/how-we-verify">How we verify</Link>.
          </p>
        </section>
      )}
    </div>
  );
}

function Answers({ profile, onEdit }: { profile: Profile; onEdit: (f: Fact) => void }) {
  const tr = useT();
  const entries = (Object.entries(profile) as [Fact, Profile[Fact]][]).filter(([, v]) => v !== null);
  const show = (f: Fact, v: Profile[Fact]) => {
    const q = questionFor(f);
    if (typeof v === 'boolean') return v ? 'Yes' : 'No';
    if (Array.isArray(v)) return v.map((x) => q.options?.find((o) => o.value === x)?.label ?? x).join(', ');
    return q.options?.find((o) => o.value === String(v))?.label ?? String(v);
  };
  return (
    <details className="mt-4 rounded-2xl border border-line bg-white/60 px-5 py-3">
      <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold">{tr('Your answers ({n}), tap to change', entries.length)}</summary>
      <ul className="mt-3 divide-y divide-line text-sm">
        {entries.map(([f, v]) => (
          <li key={f} className="flex items-center justify-between gap-3 py-2">
            <span className="text-muted">{questionFor(f).text}</span>
            <span className="flex shrink-0 items-center gap-3 font-semibold">
              {show(f, v)}
              <button className="text-xs text-ink-2 underline" onClick={() => onEdit(f)}>Change</button>
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}
