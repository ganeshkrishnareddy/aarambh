import { Link, NavLink } from 'react-router';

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
  { to: '/check', label: 'Check my family' },
  { to: '/schemes', label: 'All schemes' },
  { to: '/how-we-verify', label: 'How we verify' },
];

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/90 backdrop-blur">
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
                `rounded-full px-4 py-2 text-sm font-semibold transition ${isActive ? 'bg-ink text-white' : 'text-ink hover:bg-ink-soft'}`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
        <Link to="/check" className="btn btn-sun px-4 py-2 text-sm md:hidden">Check now</Link>
      </div>
    </header>
  );
}

export function MobileNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" aria-label="Quick">
      {nav.map((n) => (
        <NavLink key={n.to} to={n.to} className={({ isActive }) => `py-3 text-center text-xs font-bold ${isActive ? 'text-ink' : 'text-muted'}`}>
          {n.label}
        </NavLink>
      ))}
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="mt-20 bg-ink pb-24 text-white/80 md:pb-0">
      <Ribbon className="-mt-px h-4 w-full" />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <p className="font-display text-2xl font-bold text-white">Aarambh</p>
          <p className="mt-1 text-sm">by ProgVision. An independent citizen help tool. <strong className="text-white">Not a government website.</strong></p>
        </div>
        <div className="text-sm leading-relaxed">
          <p className="font-semibold text-sun">Applying for a government scheme is always free.</p>
          <p className="mt-1">Never pay an agent and never share an OTP. Aarambh links only to official .gov.in / .nic.in portals.</p>
        </div>
        <div className="text-sm leading-relaxed">
          <p>Your answers stay on this device. We count page visits to improve the site; we never ask for Aadhaar, phone or bank details.</p>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
            <Link className="underline underline-offset-4 hover:text-white" to="/how-we-verify">How we verify</Link>
            <Link className="underline underline-offset-4 hover:text-white" to="/schemes">All schemes</Link>
          </p>
        </div>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-xs text-white/50">© 2026 Aarambh by ProgVision</p>
    </footer>
  );
}
