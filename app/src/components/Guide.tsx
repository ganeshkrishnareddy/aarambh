import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icons';
import { NavLink } from 'react-router';

const TABS: { to: string; label: string; icon: IconName }[] = [
  { to: '/free-services', label: 'Free in minutes', icon: 'instant' },
  { to: '/complaints', label: 'Complaints', icon: 'complaint' },
  { to: '/documents', label: 'Documents', icon: 'documents' },
  { to: '/services', label: 'Citizen services', icon: 'services' },
  { to: '/scholarships', label: 'Scholarships', icon: 'scholarship' },
  { to: '/exams', label: 'Exams & cutoffs', icon: 'cutoffs' },
  { to: '/tools/rank-predictor', label: 'Rank predictor', icon: 'rank' },
  { to: '/tools/photo-resizer', label: 'Photo resizer', icon: 'photo' },
  { to: '/deadlines', label: 'Deadlines', icon: 'deadlines' },
  { to: '/resources', label: 'Resources', icon: 'resources' },
];

/** Shared header for the guide pages, with tabs between them. */
export function GuideHead({ kicker, title, intro, children }: { kicker: string; title: string; intro: ReactNode; children?: ReactNode }) {
  return (
    <header className="mx-auto max-w-6xl px-4 pt-6">
      <nav aria-label="Guides" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
        {TABS.map((t) => (
          <NavLink
            key={t.to} to={t.to}
            className={({ isActive }) => `inline-flex shrink-0 items-center gap-1.5 rounded-full border py-2 pl-2.5 pr-4 text-sm font-semibold ${isActive ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-ink-2'}`}
          >
            <Icon name={t.icon} size={22} />{t.label}
          </NavLink>
        ))}
      </nav>
      <p className="mt-6 text-sm font-bold uppercase tracking-wider text-saffron-deep">{kicker}</p>
      <h1 className="mt-1 text-3xl font-extrabold leading-tight sm:text-4xl">{title}</h1>
      <div className="mt-2 max-w-2xl text-muted">{intro}</div>
      {children}
    </header>
  );
}

export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl bg-paper px-3 py-2">
      <dt className="text-[11px] font-bold uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold text-ink">{children}</dd>
    </div>
  );
}

export function Steps({ items }: { items: string[] }) {
  return (
    <ol className="space-y-2">
      {items.map((s, i) => (
        <li key={i} className="flex gap-3">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink text-xs font-bold text-white">{i + 1}</span>
          <span className="text-[15px] leading-relaxed">{s}</span>
        </li>
      ))}
    </ol>
  );
}

export function Official({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-4 w-full sm:w-auto">
      Open {label} ↗
    </a>
  );
}

export const FreeNote = () => (
  <p className="mt-3 rounded-xl bg-leaf-soft px-3 py-2 text-sm text-leaf">
    <strong>Do it yourself for free.</strong> Every step here works on the official portal or at a government office. You never need to pay an agent.
  </p>
);
