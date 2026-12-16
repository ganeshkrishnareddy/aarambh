import { useState } from 'react';
import { GuideHead } from '../components/Guide';
import { INSTANT, INSTANT_GROUPS, type Instant } from '../data/guides/instant';

function Card({ s }: { s: Instant }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="card flex flex-col p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="chip bg-leaf-soft text-leaf">Free</span>
        <span className="chip bg-ink-soft text-ink">⏱ {s.time}</span>
      </div>
      <h3 className="mt-2 text-lg font-bold leading-snug">{s.name}</h3>
      <p className="mt-1 flex-1 text-sm text-muted">{s.get}</p>
      {s.note && <p className="mt-2 rounded-xl bg-saffron-soft px-3 py-2 text-xs font-semibold text-saffron-deep">{s.note}</p>}
      <p className="mt-2 text-xs"><strong>You need:</strong> {s.need}</p>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-2 inline-flex min-h-11 items-center self-start text-sm font-bold text-ink-2 underline underline-offset-4">
        {open ? 'Hide steps' : 'Show the 3 steps'}
      </button>
      {open && <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">{s.steps.map((x) => <li key={x}>{x}</li>)}</ol>}
      <div className="mt-4 flex flex-wrap gap-2">
        {s.call && <a href={`tel:${s.call}`} className="btn btn-sun min-h-11 px-4 py-2 text-sm">📞 {s.call}</a>}
        <a href={s.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost min-h-11 px-4 py-2 text-sm">Open official site ↗</a>
      </div>
    </li>
  );
}

export default function FreeServices() {
  return (
    <>
      <GuideHead
        kicker="Free in minutes"
        title="Government services you can get today, free, from your phone"
        intro={<>No agent, no fee, no office visit. {INSTANT.length} official services that work in minutes. <strong>If anyone asks you to pay for these, it's a scam.</strong></>}
      />
      <div className="mx-auto max-w-6xl px-4 pt-4">
        <nav aria-label="Sections" className="flex flex-wrap gap-2">
          {INSTANT_GROUPS.map((g) => <a key={g.id} href={`#${g.id}`} className="chip min-h-11 bg-white px-4">{g.title}</a>)}
        </nav>
        {INSTANT_GROUPS.map((g) => (
          <section key={g.id} id={g.id} className="scroll-mt-24 pt-10">
            <h2 className="text-2xl font-bold">{g.title}</h2>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {INSTANT.filter((s) => s.group === g.id).map((s) => <Card key={s.id} s={s} />)}
            </ul>
          </section>
        ))}
        <p className="mt-10 rounded-2xl bg-paper-2 p-4 text-sm text-muted">Every link goes to the government's own site. Aarambh is not linked to them. Checked 16 Dec 2026.</p>
      </div>
    </>
  );
}
