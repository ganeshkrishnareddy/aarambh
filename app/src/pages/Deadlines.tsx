import { useMemo, useState } from 'react';
import { GuideHead } from '../components/Guide';
import { daysUntil, DEADLINES, toIcs, type Audience, type Certainty, type Deadline } from '../data/guides/deadlines';

const FILTERS: [Audience | 'all', string][] = [['all', 'All'], ['farmers', 'Farmers'], ['students', 'Scholarships'], ['exams', 'Exams']];
const CERT: Record<Certainty, [string, string]> = {
  announced: ['Announced', 'bg-leaf-soft text-leaf'],
  reported: ['Reported – confirm on portal', 'bg-check-soft text-check'],
  expected: ['Expected – not announced', 'bg-ink-soft text-ink'],
};
const fmt = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

function download(items: Deadline[], name: string) {
  const blob = new Blob([toIcs(items)], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export default function Deadlines() {
  const [f, setF] = useState<Audience | 'all'>('all');
  const items = useMemo(
    () => DEADLINES.filter((d) => f === 'all' || d.audience === f)
      .map((d) => ({ d, days: daysUntil(d.date), left: daysUntil(d.end ?? d.date) }))
      .filter((x) => x.left >= 0)
      .sort((a, b) => a.d.date.localeCompare(b.d.date)),
    [f],
  );

  return (
    <>
      <GuideHead
        kicker="Deadlines & reminders"
        title="Never miss a last date again"
        intro="Scholarship last dates, PM-KISAN checks and exam windows in one list. Tap “Remind me” to add any of them to your phone's calendar, with alerts 3 days and 1 day before. No login, no app."
      />
      <div className="mx-auto max-w-4xl px-4 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label="Show" className="flex flex-wrap gap-2">
            {FILTERS.map(([v, l]) => (
              <button key={v} role="tab" aria-selected={f === v} onClick={() => setF(v)}
                className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${f === v ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-ink-2'}`}>{l}</button>
            ))}
          </div>
          {items.length > 1 && (
            <button onClick={() => download(items.map((x) => x.d), 'aarambh-deadlines.ics')} className="btn btn-sun min-h-11">Remind me of all {items.length}</button>
          )}
        </div>

        <ol className="mt-6 space-y-3">
          {items.map(({ d, days }) => (
            <li key={d.id} className="card grid gap-4 p-5 sm:grid-cols-[96px_1fr_auto] sm:items-start">
              <div className="flex items-center gap-3 sm:block sm:text-center">
                <p className="money font-display text-3xl font-extrabold leading-none text-ink">{new Date(d.date + 'T00:00:00').getDate()}</p>
                <p className="text-xs font-bold uppercase tracking-wide text-muted">{new Date(d.date + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</p>
                <p className={`mt-1 text-xs font-bold ${days <= 7 ? 'text-no' : 'text-saffron-deep'}`}>{days < 0 ? 'On now' : days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `in ${days} days`}</p>
              </div>
              <div className="min-w-0">
                <span className={`chip ${CERT[d.certainty][1]}`}>{CERT[d.certainty][0]}</span>
                <h2 className="mt-2 text-lg font-bold leading-snug">{d.title}</h2>
                {d.end && <p className="text-sm font-semibold text-ink-2">{fmt(d.date)} – {fmt(d.end)}</p>}
                <p className="mt-1 text-sm text-muted">{d.what}</p>
                <p className="mt-2 text-sm"><strong>What to do:</strong> {d.action}</p>
                <p className="mt-2 text-xs text-muted">
                  <a className="font-semibold text-ink-2 underline" href={d.url} target="_blank" rel="noopener noreferrer">{d.url.replace('https://', '')}</a>
                  {d.source && <> · Source: <a className="underline" href={d.source.url} target="_blank" rel="noopener noreferrer">{d.source.label}</a></>}
                </p>
              </div>
              <button onClick={() => download([d], `${d.id}.ics`)} className="btn btn-ghost min-h-11 w-full sm:w-auto">🔔 Remind me</button>
            </li>
          ))}
        </ol>
        {items.length === 0 && <p className="mt-6 text-muted">No upcoming dates in this list right now.</p>}

        <p className="mt-8 rounded-2xl bg-paper-2 p-4 text-sm text-muted">
          Dates change: governments extend deadlines often. “Expected” dates follow last year's pattern and are only reminders to go and check.
          The official portal linked on each item is always final. Know a date we're missing? <a className="font-semibold text-ink-2 underline" href="/contact">Tell us</a>.
        </p>
      </div>
    </>
  );
}
