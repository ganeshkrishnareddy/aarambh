import { useEffect, useRef, useState } from 'react';
import type { Match } from '../engine/eligibility';
import { totals } from '../engine/eligibility';
import { inr, inrShort } from '../lib/format';
import { useT } from '../i18n';

function useCountUp(target: number, ms = 600) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    if (a === target || matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(target); from.current = target; return; }
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / ms);
      const eased = 1 - Math.pow(1 - k, 3);
      setV(a + (target - a) * eased);
      if (k < 1) raf = requestAnimationFrame(tick);
      else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

type Icon = 'grant' | 'gift' | 'shield';

const ICONS: Record<Icon, React.ReactNode> = {
  grant: <path d="M4 10h16M6 10V18M10 10v8M14 10v8M18 10v8M3 20h18M12 3l9 5H3z" />,
  gift: <path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0" />,
  shield: <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6zM9 12l2 2 4-4" />,
};

function Row({ icon, label, note, value, count, possible, tone }: {
  icon: Icon; label: string; note: string; value: number; count: number; possible: number; tone: 'cash' | 'plain';
}) {
  const shown = useCountUp(value);
  const empty = value === 0;
  const tr = useT();
  return (
    <div className="flex items-center gap-3.5 py-3.5">
      <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${empty ? 'bg-paper-2 text-muted/70' : tone === 'cash' ? 'bg-leaf-soft text-leaf' : 'bg-ink-soft text-ink'}`}>
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          {ICONS[icon]}
        </svg>
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold leading-tight text-ink">{tr(label)}</p>
        <p className="mt-0.5 truncate text-xs text-muted">
          {possible > 0 ? <span className="text-check">{tr('Up to {n} more to confirm', inrShort(possible))}</span> : tr(note)}
        </p>
      </div>
      <div className="shrink-0 text-right">
        {empty ? (
          <p className="text-sm font-medium text-muted/70">{tr('None yet')}</p>
        ) : (
          <>
            <p className={`money text-lg font-bold leading-tight ${tone === 'cash' ? 'text-leaf' : 'text-ink'}`}>
              {tone === 'cash' ? inr(shown) : inrShort(shown)}
            </p>
            <p className="text-[11px] text-muted">{count === 1 ? tr('1 scheme') : tr('{n} schemes', count)}</p>
          </>
        )}
      </div>
    </div>
  );
}

export function Passbook({ matches, state, compact = false }: { matches: Match[]; state: string | null; compact?: boolean }) {
  const t = totals(matches);
  const tr = useT();
  const live = matches.filter((m) => !m.coveredBy);
  const sureCount = live.filter((m) => m.status === 'eligible').length;
  const likelyCount = live.filter((m) => m.status === 'likely').length;
  const sureIn = (b: 'yearly' | 'once' | 'kind' | 'cover') => live.filter((m) => m.status === 'eligible' && m.scheme.bucket === b).length;

  return (
    <section aria-label="Your family benefit passbook" className="overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-card)] ring-1 ring-line">
      {/* Header */}
      <div className="relative bg-ink px-6 pb-6 pt-5 text-white">
        <div className="pointer-events-none absolute -right-10 -top-16 size-44 rounded-full bg-sun/15 blur-2xl" aria-hidden />
        <div className="relative flex items-center justify-between gap-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sun">{tr('Family benefit passbook')}</p>
          <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/85 ring-1 ring-white/15">
            {state ?? tr('State not chosen')}
          </span>
        </div>
        <p className="relative mt-4 text-sm text-white/70">{tr('Cash into your bank account, every year')}</p>
        <YearlyBig value={t.yearly.sure.min} max={t.yearly.sure.max} />
        <p className="relative mt-2 text-xs text-white/60">
          {t.yearly.possible > 0
            ? <span className="text-sun">{tr('Up to {n} more once you answer a few questions', inr(t.yearly.possible))}</span>
            : tr('From {n} confirmed schemes', sureIn('yearly'))}
        </p>
      </div>

      {/* Tear line with side notches, like a passbook / ticket stub */}
      <div className="relative h-0" aria-hidden>
        <span className="absolute -left-3 -top-3 size-6 rounded-full bg-paper ring-1 ring-line" />
        <span className="absolute -right-3 -top-3 size-6 rounded-full bg-paper ring-1 ring-line" />
        <span className="absolute inset-x-5 top-0 border-t-2 border-dashed border-line" />
      </div>

      {/* Rows */}
      {!compact && (
        <div className="divide-y divide-line/70 px-6 pt-1">
          <Row icon="grant" label="One-time grants" note="Housing, marriage, maternity" value={t.once.sure.min} count={sureIn('once')} possible={t.once.possible} tone="cash" />
          <Row icon="gift" label="Free goods & services" note="Gas cylinders, bus travel, kits" value={t.kind.sure.min} count={sureIn('kind')} possible={t.kind.possible} tone="plain" />
          <Row icon="shield" label="Health & life cover" note="Insurance, not cash in hand" value={t.cover.sure.max} count={sureIn('cover')} possible={t.cover.possible} tone="plain" />
        </div>
      )}

      {/* Footer */}
      <div className="mt-1 border-t border-line/70 bg-paper/60 px-6 py-4">
        <div className="flex flex-wrap gap-2">
          <span className="chip bg-leaf-soft text-leaf"><span className="size-1.5 rounded-full bg-leaf" />{tr('{n} confirmed', sureCount)}</span>
          <span className={`chip ${likelyCount ? 'bg-check-soft text-check' : 'bg-paper-2 text-muted'}`}>
            <span className={`size-1.5 rounded-full ${likelyCount ? 'bg-check' : 'bg-muted/50'}`} />{tr('{n} to check', likelyCount)}
          </span>
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-muted">
          {tr('Totals include confirmed schemes only. Loans and insurance are never counted as cash.')}
        </p>
      </div>
    </section>
  );
}

/** Thin sticky version for phones, so the total stays in view while answering. */
export function PassbookBar({ matches }: { matches: Match[] }) {
  const t = totals(matches);
  const v = useCountUp(t.yearly.sure.min);
  const tr = useT();
  return (
    <div className="sticky top-[61px] z-20 -mx-4 mb-4 flex items-center justify-between gap-3 bg-ink px-4 py-2.5 text-white shadow-lg lg:hidden" aria-live="polite">
      <span className="text-[11px] font-bold uppercase tracking-widest text-sun">{tr('Yearly cash')}</span>
      <span className="money text-2xl font-extrabold">{inr(v)}</span>
      <span className="text-right text-[11px] leading-tight text-white/70">
        {t.yearly.possible > 0 ? <>+{inrShort(t.yearly.possible)}<br />{tr('to check')}</> : tr('confirmed')}
      </span>
    </div>
  );
}

function YearlyBig({ value, max }: { value: number; max: number }) {
  const v = useCountUp(value);
  const tr = useT();
  return (
    <p className="relative mt-1 flex flex-wrap items-baseline gap-x-2 text-white" aria-live="polite">
      <span className="money text-[2.75rem] font-extrabold leading-[1.1] tracking-tight sm:text-5xl">{inr(v)}</span>
      {max > value && <span className="money text-xl font-bold text-white/70">{tr('to {n}', inr(max))}</span>}
      <span className="font-sans text-sm font-medium text-white/60">{tr('per year')}</span>
    </p>
  );
}
