import { Link } from 'react-router';
import { useName, useT } from '../i18n';
import { BUCKET_LABEL, schemeById } from '../data/schemes';
import type { Match } from '../engine/eligibility';
import { describeRule } from '../engine/describe';
import { inrRange } from '../lib/format';

const STATUS = {
  eligible: { label: 'You qualify', cls: 'bg-leaf-soft text-leaf' },
  likely: { label: 'Likely, check below', cls: 'bg-check-soft text-check' },
  no: { label: 'Not for you', cls: 'bg-paper-2 text-muted' },
} as const;

export function MatchCard({ m }: { m: Match }) {
  const nm = useName();
  const t = useT();
  const s = m.scheme;
  const st = STATUS[m.status];
  const host = m.coveredBy ? schemeById(m.coveredBy) : undefined;
  const money = s.bucket === 'yearly' || s.bucket === 'once';
  return (
    <article className="card rise flex flex-col gap-3 p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`chip ${st.cls}`}>{t(st.label)}</span>
        <span className="chip bg-ink-soft text-ink">{s.level === 'central' ? t('Central') : s.state}</span>
        <span className="chip border border-line text-muted">{t(BUCKET_LABEL[s.bucket].short)}</span>
      </div>
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-lg font-bold leading-snug">
          <Link to={`/schemes/${s.slug}`} className="hover:underline">{nm(s.name)}</Link>{nm(s.name) !== s.name.en && <span className="block text-xs font-normal text-muted">{s.name.en}</span>}
        </h3>
        <p className={`money shrink-0 text-right text-lg font-extrabold ${money ? 'text-leaf' : 'text-ink'}`}>
          {inrRange(m.value.min, m.value.max, !money)}
          <span className="block text-xs font-semibold text-muted">{s.bucket === 'yearly' ? t('per year') : s.bucket === 'cover' ? t('cover') : s.bucket === 'once' ? t('one-time') : ''}</span>
        </p>
      </div>
      {host && <p className="rounded-lg bg-paper-2 px-3 py-2 text-xs text-muted">{t('Already included in {n}; not counted twice.', nm(host.name))}</p>}
      <ul className="space-y-1 text-sm">
        {m.checks.map((c, i) => (
          <li key={i} className="flex gap-2">
            <span aria-hidden className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white ${c.result === 'pass' ? 'bg-leaf' : c.result === 'fail' ? 'bg-no' : 'bg-check'}`}>
              {c.result === 'pass' ? '✓' : c.result === 'fail' ? '✕' : '?'}
            </span>
            <span className={c.result === 'unknown' ? 'text-check' : c.result === 'fail' ? 'text-muted line-through' : ''}>
              <span className="sr-only">{c.result === 'pass' ? 'Matched: ' : c.result === 'fail' ? 'Not met: ' : 'Not yet checked: '}</span>
              {describeRule(c.rule)}
            </span>
          </li>
        ))}
        {m.checks.length === 0 && <li className="text-muted">{t('Open to any adult with a bank account.')}</li>}
      </ul>
      <div className="mt-auto flex flex-wrap gap-2 pt-1">
        <Link to={`/schemes/${s.slug}`} className="btn btn-ghost min-h-11 px-4 py-2 text-sm">{t('How to apply')}</Link>
        <a href={s.officialUrl} target="_blank" rel="noopener noreferrer" className="btn px-4 py-2 text-sm text-ink-2 hover:underline">
          {t('Official portal ↗')}
        </a>
      </div>
    </article>
  );
}
