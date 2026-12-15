import { useEffect, useRef, useState } from 'react';
import type { Match } from '../engine/eligibility';
import { totals } from '../engine/eligibility';
import { inr, inrShort } from '../lib/format';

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

function Line({ label, sure, possible, note, tone }: { label: string; sure: number; possible: number; note?: string; tone: 'cash' | 'plain' }) {
  const shown = useCountUp(sure);
  return (
    <div className="flex items-baseline justify-between gap-3 py-2.5">
      <div>
        <p className="text-sm font-semibold text-ink">{label}</p>
        {possible > 0 && <p className="text-xs text-check">+ up to {inrShort(possible)} more after a few answers</p>}
        {note && <p className="text-xs text-muted">{note}</p>}
      </div>
      <p className={`money shrink-0 text-right ${tone === 'cash' ? 'text-2xl font-extrabold text-leaf' : 'text-lg font-bold text-ink'}`}>
        {sure > 0 ? (tone === 'cash' ? inr(shown) : inrShort(shown)) : <span className="text-muted/60">—</span>}
      </p>
    </div>
  );
}

export function Passbook({ matches, state, compact = false }: { matches: Match[]; state: string | null; compact?: boolean }) {
  const t = totals(matches);
  const sureCount = matches.filter((m) => m.status === 'eligible' && !m.coveredBy).length;
  const likelyCount = matches.filter((m) => m.status === 'likely' && !m.coveredBy).length;

  return (
    <section aria-label="Your family benefit passbook" className="relative mt-2">
      <div className="rounded-t-[var(--radius-card)] bg-ink px-5 pb-3 pt-4 text-white">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-sun">Family benefit passbook</p>
          <p className="text-xs text-white/70">{state ?? 'State not chosen'}</p>
        </div>
        <p className="mt-2 text-xs text-white/70">Cash into your bank account, every year</p>
        <YearlyBig value={t.yearly.sure.min} max={t.yearly.sure.max} />
        {t.yearly.possible > 0 && (
          <p className="text-sm text-sun">+ up to {inr(t.yearly.possible)} more once you answer a few questions</p>
        )}
      </div>
      <div className="passbook px-5 pb-4 pt-1">
        {!compact && (
          <>
            <Line label="One-time grants" sure={t.once.sure.min} possible={t.once.possible} tone="cash" />
            <Line label="Free goods & services" sure={t.kind.sure.min} possible={t.kind.possible} tone="plain" note="Gas cylinders, bus travel, kits" />
            <Line label="Health & life cover" sure={t.cover.sure.max} possible={t.cover.possible} tone="plain" note="Insurance, not cash in hand" />
          </>
        )}
        <p className="mt-2 border-t border-dashed border-line pt-3 text-xs text-muted">
          <strong className="text-leaf">{sureCount} confirmed</strong> · <strong className="text-check">{likelyCount} to check</strong>.
          Only confirmed schemes are added to the totals. Loans and insurance are never counted as cash.
        </p>
      </div>
    </section>
  );
}

/** Thin sticky version for phones, so the total stays in view while answering. */
export function PassbookBar({ matches }: { matches: Match[] }) {
  const t = totals(matches);
  const v = useCountUp(t.yearly.sure.min);
  return (
    <div className="sticky top-[61px] z-20 -mx-4 mb-4 flex items-center justify-between gap-3 bg-ink px-4 py-2.5 text-white shadow-lg lg:hidden" aria-live="polite">
      <span className="text-[11px] font-bold uppercase tracking-widest text-sun">Yearly cash</span>
      <span className="money text-2xl font-extrabold">{inr(v)}</span>
      <span className="text-right text-[11px] leading-tight text-white/70">
        {t.yearly.possible > 0 ? <>+{inrShort(t.yearly.possible)}<br />to check</> : 'confirmed'}
      </span>
    </div>
  );
}

function YearlyBig({ value, max }: { value: number; max: number }) {
  const v = useCountUp(value);
  return (
    <p className="money mt-0.5 text-5xl font-extrabold leading-none tracking-tight text-white" aria-live="polite">
      {inr(v)}
      {max > value && <span className="ml-2 align-middle text-lg font-bold text-white/70">– {inr(max)}</span>}
      <span className="ml-1 text-base font-semibold text-white/60">/year</span>
    </p>
  );
}
