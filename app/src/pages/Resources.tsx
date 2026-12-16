import { GuideHead } from '../components/Guide';
import { Icon, type IconName } from '../components/Icons';
import { RESOURCES } from '../data/guides/resources';

const ICON: Record<string, IconName> = { study: 'resources', money: 'scholarship', jobs: 'services', papers: 'documents' };

export default function Resources() {
  return (
    <>
      <GuideHead
        kicker="Free official resources"
        title="Everything here is free, and run by the government or the IITs"
        intro="No coaching ads, no paid apps. Just the official places to study, pay for college, learn a skill and keep your papers safe."
      />
      <div className="mx-auto max-w-6xl px-4 pt-4">
        <nav aria-label="Sections" className="flex flex-wrap gap-2">
          {RESOURCES.map((g) => <a key={g.id} href={`#${g.id}`} className="chip min-h-11 bg-white px-4">{g.title}</a>)}
        </nav>
        {RESOURCES.map((g) => (
          <section key={g.id} id={g.id} className="scroll-mt-24 pt-10">
            <div className="flex items-center gap-3">
              <span aria-hidden className="grid h-12 w-12 place-items-center rounded-2xl bg-saffron-soft text-ink"><Icon name={ICON[g.id]} size={30} /></span>
              <div>
                <h2 className="text-2xl font-bold">{g.title}</h2>
                <p className="text-sm text-muted">{g.intro}</p>
              </div>
            </div>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((r) => (
                <li key={r.url}>
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="card group flex h-full flex-col p-5 transition hover:-translate-y-0.5 hover:border-ink-2">
                    <span className="text-xs font-bold uppercase tracking-wide text-muted">{r.by}</span>
                    <span className="mt-1 text-lg font-bold leading-snug group-hover:text-ink-2">{r.name} ↗</span>
                    <span className="mt-1 flex-1 text-sm text-muted">{r.what}</span>
                    <span className="mt-3 text-sm"><span className="chip bg-leaf-soft text-leaf">Best for: {r.best}</span></span>
                    <span className="mt-2 text-xs text-muted">{r.url.replace(/^https:\/\/(www\.)?/, '')}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p className="mt-10 rounded-2xl bg-paper-2 p-4 text-sm text-muted">Aarambh is not linked to any of these sites and earns nothing from them. Links checked on 16 Dec 2026.</p>
      </div>
    </>
  );
}
