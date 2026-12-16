import { useState } from 'react';
import { useT } from '../i18n';
import type { Profile } from '../data/types';
import { STATES, type Question } from '../engine/questions';
import { inrShort } from '../lib/format';

type Stake = { cash: number; schemes: number };

export function QuestionCard({
  q, stake, step, onAnswer, onSkip, onBack,
}: {
  q: Question;
  stake?: Stake;
  step: number;
  onAnswer: (v: Profile[keyof Profile]) => void;
  onSkip?: () => void;
  onBack?: () => void;
}) {
  const t = useT();
  return (
    <div key={q.fact} className="card rise p-5 sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <span className="chip bg-ink-soft text-ink">{t('Question {n}', step)}</span>
        {stake && stake.schemes > 0 && (
          <span className="chip bg-saffron-soft text-saffron-deep">
            {stake.cash > 0 ? t('Decides up to {n}', inrShort(stake.cash)) : `Affects ${stake.schemes} scheme${stake.schemes > 1 ? 's' : ''}`}
          </span>
        )}
      </div>
      <h1 className="mt-4 text-2xl font-bold leading-tight sm:text-[1.7rem]">{t(q.text)}</h1>
      {q.help && <p className="mt-1 text-sm text-muted">{t(q.help)}</p>}
      <div className="mt-5">
        {q.kind === 'state' && <StatePicker onPick={onAnswer} />}
        {q.kind === 'yesno' && (
          <div className="grid grid-cols-2 gap-3">
            <button className="option justify-center py-4 text-lg font-bold" onClick={() => onAnswer(true)}>{t('Yes')}</button>
            <button className="option justify-center py-4 text-lg font-bold" onClick={() => onAnswer(false)}>{t('No')}</button>
          </div>
        )}
        {q.kind === 'single' && (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {q.options!.map((o) => (
              <button key={o.value} className="option" onClick={() => onAnswer(o.value)}>
                <span>
                  <span className="block font-semibold">{t(o.label)}</span>
                  {o.hint && <span className="block text-xs text-muted">{t(o.hint)}</span>}
                </span>
              </button>
            ))}
          </div>
        )}
        {q.kind === 'multi' && <Multi q={q} onDone={(v) => onAnswer(v as Profile['occupations'])} />}
        {q.kind === 'number' && <NumberPick q={q} onDone={onAnswer} />}
      </div>
      <div className="mt-5 flex items-center justify-between text-sm">
        {onBack ? <button className="font-semibold text-muted hover:text-ink" onClick={onBack}>{t('← Back')}</button> : <span />}
        {onSkip && q.kind !== 'state' && (
          <button className="font-semibold text-muted underline-offset-4 hover:text-ink hover:underline" onClick={onSkip}>
            {t('Not sure, skip')}
          </button>
        )}
      </div>
    </div>
  );
}

function StatePicker({ onPick }: { onPick: (s: string) => void }) {
  const t = useT();
  const [q, setQ] = useState('');
  const list = STATES.filter((s) => s.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div>
      <input
        autoFocus
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={t('Type your state…')}
        aria-label="Search state"
        className="w-full rounded-xl border-[1.5px] border-line bg-white px-4 py-3 text-lg outline-none focus:border-ink"
      />
      <div className="mt-3 grid max-h-72 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
        {list.map((s) => (
          <button key={s} className="option py-2.5 text-sm font-semibold" onClick={() => onPick(s)}>{s}</button>
        ))}
      </div>
    </div>
  );
}

function Multi({ q, onDone }: { q: Question; onDone: (v: string[]) => void }) {
  const t = useT();
  const [sel, setSel] = useState<string[]>([]);
  const toggle = (v: string) =>
    setSel((s) => (v === 'none' ? ['none'] : s.includes(v) ? s.filter((x) => x !== v) : [...s.filter((x) => x !== 'none'), v]));
  return (
    <div>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {q.options!.map((o) => (
          <button key={o.value} className="option" aria-pressed={sel.includes(o.value)} onClick={() => toggle(o.value)}>
            <span className={`grid size-5 shrink-0 place-items-center rounded-md border-2 ${sel.includes(o.value) ? 'border-ink bg-ink text-white' : 'border-line'}`}>
              {sel.includes(o.value) && <svg viewBox="0 0 12 12" className="size-3"><path d="M2 6.5 5 9l5-6" stroke="currentColor" strokeWidth="2" fill="none" /></svg>}
            </span>
            <span>
              <span className="block font-semibold">{t(o.label)}</span>
              {o.hint && <span className="block text-xs text-muted">{t(o.hint)}</span>}
            </span>
          </button>
        ))}
      </div>
      <button className="btn btn-primary mt-4 w-full sm:w-auto" disabled={!sel.length} onClick={() => onDone(sel)}>
        {t('Continue')}
      </button>
    </div>
  );
}

function NumberPick({ q, onDone }: { q: Question; onDone: (v: number) => void }) {
  const acres = q.fact === 'landAcres';
  const quick = acres ? [0, 1, 2, 3, 5] : [0, 1, 2, 3, 4];
  const [v, setV] = useState('');
  return (
    <div>
      <div className="grid grid-cols-5 gap-2">
        {quick.map((n) => (
          <button key={n} className="option justify-center py-4 text-xl font-bold" onClick={() => onDone(n)}>
            {n}{!acres && n === 4 ? '+' : ''}
          </button>
        ))}
      </div>
      {acres && (
        <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); const n = parseFloat(v); if (n >= 0) onDone(n); }}>
          <input
            inputMode="decimal" value={v} onChange={(e) => setV(e.target.value)} placeholder="Other, e.g. 1.5"
            aria-label="Acres" className="w-full rounded-xl border-[1.5px] border-line bg-white px-4 py-3 outline-none focus:border-ink"
          />
          <button className="btn btn-primary">OK</button>
        </form>
      )}
    </div>
  );
}
