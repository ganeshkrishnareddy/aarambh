import { Link, NavLink, useLocation } from 'react-router';
import { LanguagePicker, useT } from '../i18n';

/** The tricolour ribbon from the logo, used as a divider. */
export function Ribbon({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 600 24" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 14 C 150 2, 300 2, 600 10 L600 16 C 300 8, 150 8, 0 20 Z" fill="var(--color-saffron)" />
      <path d="M0 20 C 150 8, 300 8, 600 16 L600 22 C 300 14, 150 14, 0 24 Z" fill="var(--color-leaf)" />
    </svg>
  );
}

const nav = [
  { to: '/check', label: 'Check my family', short: 'Check' },
  { to: '/schemes', label: 'All schemes', short: 'Schemes' },
  { to: '/documents', label: 'Guides', short: 'Guides', also: ['/services', '/scholarships'] },
  { to: '/exams', label: 'Exams', short: 'Exams', also: ['/tools'] },
  { to: '/how-we-verify', label: 'How we verify', short: '' },
];

export function Header() {
  const location = useLocation();
  const t = useT();
  return (
    <header data-noprint className="sticky top-0 z-30 border-b border-line/70 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5">
        <Link to="/" aria-label="Aarambh by ProgVision, home" className="shrink-0">
          <img src="/brand/aarambh-logo.png" alt="Aarambh by ProgVision" className="h-10 w-auto sm:h-11" width={132} height={44} />
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                `rounded-full px-3.5 py-2 text-sm font-semibold transition lg:px-4 ${isActive || n.also?.some((p) => location.pathname.startsWith(p)) ? 'bg-ink text-white' : 'text-ink hover:bg-ink-soft'}`
              }
            >
              {t(n.label)}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2"><LanguagePicker /><Link to="/check" className="btn btn-sun hidden min-h-11 whitespace-nowrap px-4 py-2 text-sm sm:inline-flex md:hidden">{t('Check now')}</Link></div>
      </div>
    </header>
  );
}

export function MobileNav() {
  const location = useLocation();
  const t = useT();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" aria-label="Quick">
      {nav.filter((n) => n.short).map((n) => (
        <NavLink key={n.to} to={n.to} className={({ isActive }) => `relative py-3.5 text-center text-xs font-bold ${isActive || n.also?.some((p) => location.pathname.startsWith(p)) ? 'text-ink after:absolute after:inset-x-6 after:top-0 after:h-0.5 after:rounded-full after:bg-saffron' : 'text-muted'}`}>
          {t(n.short)}
        </NavLink>
      ))}
    </nav>
  );
}

export function Footer() {
  const t = useT();
  const col = 'text-sm leading-relaxed';
  const head = 'mb-2 text-xs font-bold uppercase tracking-widest text-sun';
  const link = 'block py-1 underline-offset-4 hover:text-white hover:underline';
  return (
    <footer data-noprint className="mt-20 bg-ink pb-24 text-white/80 md:pb-0">
      <Ribbon className="-mt-px h-4 w-full" />
      <div className="mx-auto grid max-w-6xl gap-x-6 gap-y-8 px-4 py-10 grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.3fr]">
        <div className={`${col} col-span-2 lg:col-span-1`}>
          <img src="/brand/aarambh-logo.png" alt="Aarambh by ProgVision" width="150" height="50" className="h-12 w-auto rounded-lg bg-white p-1.5" loading="lazy" />
          <p className="mt-3">An independent, free citizen help tool built by <Link className="font-semibold text-white underline" to="/about#developer">P. Ganesh Krishna Reddy</Link> (ProgVision). <strong className="text-white">Not a government website.</strong></p>
          <p className="mt-2">Your answers stay on this device. No login, no trackers, and we never ask for Aadhaar, phone or bank details.</p>
        </div>
        <nav aria-label="Families" className={col}>
          <p className={head}>For families</p>
          {[['/check', 'Check my family'], ['/schemes', 'All schemes'], ['/free-services', 'Free in minutes'], ['/complaints', 'File a complaint'], ['/passport', 'Benefit Passport'], ['/documents', 'Documents'], ['/services', 'Citizen services']].map(([to, l]) => <Link key={to} className={link} to={to}>{t(l)}</Link>)}
        </nav>
        <nav aria-label="Students" className={col}>
          <p className={head}>For students</p>
          {[['/scholarships', 'Scholarships'], ['/exams', 'Exam cutoffs'], ['/tools/rank-predictor', 'Rank predictor'], ['/tools/photo-resizer', 'Photo resizer'], ['/deadlines', 'Deadline reminders'], ['/resources', 'Free resources']].map(([to, l]) => <Link key={to} className={link} to={to}>{t(l)}</Link>)}
        </nav>
        <div className={`${col} col-span-2 lg:col-span-1`}>
          <p className={head}>Stay safe</p>
          <p><strong className="text-white">Applying is always free.</strong> Never pay an agent or share an OTP.</p>
          <p className="mt-2">Cheated online? Call the national cyber-fraud helpline <a className="font-bold text-sun underline" href="tel:1930">1930</a> or report at <a className="underline" href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer">cybercrime.gov.in</a>.</p>
          <p className="mt-2">Need help in person? Your nearest <a className="underline" href="https://locator.csccloud.in" target="_blank" rel="noopener noreferrer">Common Service Centre</a> can file applications.</p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Aarambh by ProgVision · Designed &amp; built by <Link className="font-semibold text-white/80 underline hover:text-white" to="/about#developer">P. Ganesh Krishna Reddy</Link> · Amounts checked against official sources.</p>
          <p className="flex flex-wrap gap-x-4 gap-y-1">
            <Link className="hover:text-white" to="/how-we-verify">How we verify</Link>
            <Link className="hover:text-white" to="/contact">Contact & corrections</Link>
            <Link className="hover:text-white" to="/about">About</Link>
            <Link className="hover:text-white" to="/about#privacy">Privacy</Link>
            <Link className="hover:text-white" to="/about#my-data">Delete my answers</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
