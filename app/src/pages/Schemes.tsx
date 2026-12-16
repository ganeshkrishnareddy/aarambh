import { useMemo, useState } from 'react';
import { useName } from '../i18n';
import { Link } from 'react-router';
import { BUCKET_LABEL, SCHEMES } from '../data/schemes';
import type { Bucket } from '../data/types';

export default function Schemes() {
  const nm = useName();
  const [q, setQ] = useState('');
  const [state, setState] = useState('');
  const [bucket, setBucket] = useState<Bucket | ''>('');

  const states = useMemo(() => [...new Set(SCHEMES.map((s) => s.state).filter(Boolean))].sort() as string[], []);
  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return SCHEMES.filter((s) =>
      (!state || s.level === 'central' || s.state === state) &&
      (!bucket || s.bucket === bucket) &&
      (!term || Object.values(s.name).some((n) => n?.toLowerCase().includes(term)) || s.category.toLowerCase().includes(term)),
    );
  }, [q, state, bucket]);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8">
      <h1 className="text-4xl font-extrabold">All schemes</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Central schemes apply everywhere; state schemes only to families living in that state.
        Every entry links to its official source.
      </p>

      <div className="mt-6 grid gap-3 md:grid-cols-[1fr_220px_220px]">
        <input
          value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search in any language: kisan, पेंशन, పింఛన్…"
          aria-label="Search schemes" className="w-full min-w-0 rounded-full border-[1.5px] border-line bg-white px-5 py-3 outline-none focus:border-ink"
        />
        <select value={state} onChange={(e) => setState(e.target.value)} aria-label="State" className="w-full min-w-0 rounded-full border-[1.5px] border-line bg-white px-4 py-3">
          <option value="">All states</option>
          {states.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={bucket} onChange={(e) => setBucket(e.target.value as Bucket | '')} aria-label="Benefit type" className="w-full min-w-0 rounded-full border-[1.5px] border-line bg-white px-4 py-3">
          <option value="">All benefit types</option>
          {(Object.keys(BUCKET_LABEL) as Bucket[]).map((b) => <option key={b} value={b}>{BUCKET_LABEL[b].title}</option>)}
        </select>
      </div>

      <p className="mt-6 text-sm text-muted">{list.length} schemes</p>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((s) => (
          <li key={s.id}>
            <Link to={`/schemes/${s.slug}`} className="card flex h-full flex-col gap-2 p-5 transition hover:-translate-y-0.5 hover:border-ink">
              <span className="flex flex-wrap gap-1.5">
                <span className="chip bg-ink-soft text-ink">{s.level === 'central' ? 'Central' : s.state}</span>
                <span className="chip border border-line text-muted">{s.category}</span>
              </span>
              <span className="font-display text-lg font-bold leading-snug">{nm(s.name)}</span>
              <span className="mt-auto text-sm font-semibold text-leaf">{s.amountLabel}</span>
            </Link>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="mt-6 text-muted">No scheme matches. Try another word or clear the filters.</p>}
    </div>
  );
}
