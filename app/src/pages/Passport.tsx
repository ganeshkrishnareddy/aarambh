import QRCode from 'qrcode';
import { useName } from '../i18n';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { DOC_LABEL } from '../data/docLabels';
import { SCHEMES } from '../data/schemes';
import { emptyProfile, type Profile } from '../data/types';
import { matchAll, rank, totals, type Match } from '../engine/eligibility';
import { describeRule } from '../engine/describe';
import { inr, inrRange, inrShort } from '../lib/format';
import { useProfile } from '../state/profile';

const SITE = 'https://aarambh.sbs';

// Facts travel in the QR / link as compact base64url JSON. No names, numbers or IDs are ever in it.
const encode = (p: Profile) => {
  const facts = Object.fromEntries(Object.entries(p).filter(([, v]) => v !== null));
  return btoa(unescape(encodeURIComponent(JSON.stringify(facts)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const decode = (s: string): Profile | null => {
  try {
    const json = decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
    return { ...emptyProfile(), ...JSON.parse(json) };
  } catch { return null; }
};

function useQR(text: string, size = 96) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let live = true;
    QRCode.toDataURL(text, { margin: 1, width: size * 2, errorCorrectionLevel: 'M', color: { dark: '#1f1c5c', light: '#ffffff' } })
      .then((u) => { if (live) setSrc(u); });
    return () => { live = false; };
  }, [text, size]);
  return src;
}

function QR({ text, label, size = 88 }: { text: string; label: string; size?: number }) {
  const src = useQR(text, size);
  return (
    <figure className="flex shrink-0 flex-col items-center">
      {src ? <img src={src} width={size} height={size} alt={`QR code: ${label}`} className="rounded-md border border-line" /> : <div style={{ width: size, height: size }} className="rounded-md bg-paper-2" />}
      <figcaption className="mt-1 max-w-[96px] text-center text-[10px] leading-tight text-muted">{label}</figcaption>
    </figure>
  );
}

export default function Passport() {
  const nm = useName();
  const { profile: mine, merge, answered } = useProfile();
  const [params] = useSearchParams();
  const shared = useMemo(() => (params.get('f') ? decode(params.get('f')!) : null), [params]);
  const profile = shared ?? mine;
  const [saved, setSaved] = useState(false);

  const matches = useMemo(() => rank(matchAll(SCHEMES, profile)).filter((m) => m.status !== 'no' && !m.coveredBy), [profile]);
  const t = useMemo(() => totals(matches), [matches]);
  const sure = matches.filter((m) => m.status === 'eligible');
  const likely = matches.filter((m) => m.status === 'likely');

  // Papers to collect, most useful first.
  const papers = useMemo(() => {
    const count = new Map<string, number>();
    for (const m of sure) for (const d of m.scheme.documents) count.set(d, (count.get(d) ?? 0) + 1);
    return [...count.entries()].sort((a, b) => b[1] - a[1]);
  }, [sure]);

  const link = `${SITE}/passport?f=${encode(profile)}`;
  const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  if (!shared && answered === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 pt-12 text-center">
        <h1 className="text-3xl font-extrabold">Your Benefit Passport</h1>
        <p className="mt-3 text-muted">Answer a few questions first, and Aarambh will make a one-page passport you can print or show at the CSC / village secretariat.</p>
        <Link to="/check" className="btn btn-primary mt-6">Check my family</Link>
      </div>
    );
  }

  return (
    <div className="passport-page mx-auto max-w-4xl px-4 pt-6">
      <div data-noprint className="mb-4 flex flex-wrap items-center gap-2">
        <button onClick={() => window.print()} className="btn btn-primary">Print or save as PDF</button>
        {navigator.share && (
          <button onClick={() => navigator.share({ title: 'My Aarambh Benefit Passport', url: link }).catch(() => {})} className="btn btn-ghost">Share link</button>
        )}
        {shared && (
          <button onClick={() => { merge(shared); setSaved(true); }} className="btn btn-sun">{saved ? '✓ Saved to this phone' : 'Save these answers to this phone'}</button>
        )}
        <Link to="/check" className="btn btn-ghost">Edit answers</Link>
      </div>

      <article className="card overflow-hidden print:shadow-none">
        <header className="flex items-start justify-between gap-4 bg-ink px-5 py-4 text-white print:bg-white print:text-ink">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-sun print:text-saffron-deep">Aarambh · Benefit Passport</p>
            <h1 className="font-display text-2xl font-bold leading-tight sm:text-3xl">{profile.state ?? 'India'} family</h1>
            <p className="text-sm text-white/70 print:text-muted">Made on {today} · {SCHEMES.length} schemes checked</p>
          </div>
          <div className="rounded-lg bg-white p-1"><QR text={link} label="Scan to open on any phone" size={76} /></div>
        </header>

        <section className="grid grid-cols-2 gap-px bg-line sm:grid-cols-4">
          {[
            ['Cash every year', t.yearly.sure.max ? inrRange(t.yearly.sure.min, t.yearly.sure.max) : '–'],
            ['One-time grants', t.once.sure.max ? inrShort(t.once.sure.max) : '–'],
            ['Free goods & services', t.kind.count ? `${t.kind.count} scheme${t.kind.count > 1 ? 's' : ''}` : '–'],
            ['Health & life cover', t.cover.sure.max ? inrShort(t.cover.sure.max) : '–'],
          ].map(([k, v]) => (
            <div key={k} className="bg-white px-4 py-3">
              <p className="text-[11px] font-bold uppercase tracking-wide text-muted">{k}</p>
              <p className="money text-xl font-extrabold text-ink">{v}</p>
            </div>
          ))}
        </section>

        <section className="border-t border-line px-5 py-4">
          <h2 className="font-bold">Papers to keep ready</h2>
          <ul className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
            {papers.map(([d, n]) => (
              <li key={d} className="flex items-center gap-2"><span className="inline-block h-4 w-4 shrink-0 rounded border-2 border-ink/40" aria-hidden />{DOC_LABEL[d] ?? d}<span className="text-xs text-muted">· {n} scheme{n > 1 ? 's' : ''}</span></li>
            ))}
          </ul>
        </section>

        <section className="border-t border-line px-5 py-4">
          <h2 className="font-bold">Confirmed for your family ({sure.length})</h2>
          <ol className="mt-3 space-y-3">{sure.map((m, i) => <Row key={m.scheme.id} m={m} n={i + 1} />)}</ol>
        </section>

        {likely.length > 0 && (
          <section className="border-t border-line px-5 py-4">
            <h2 className="font-bold">Likely: confirm one more thing ({likely.length})</h2>
            <ul className="mt-2 space-y-1.5 text-sm">
              {likely.map((m) => {
                const open = m.checks.filter((c) => c.result === 'unknown').map((c) => describeRule(c.rule));
                return <li key={m.scheme.id}><strong>{nm(m.scheme.name)}</strong> ({m.scheme.amountLabel}): check {open.join('; ').toLowerCase()}</li>;
              })}
            </ul>
          </section>
        )}

        <footer className="border-t border-line bg-paper px-5 py-3 text-xs text-muted">
          Applying is free: never pay an agent or share an OTP. Aarambh is an independent tool, not a government website; the department's decision is final.
          Amounts are from official sources checked on the date shown for each scheme at aarambh.sbs.
        </footer>
      </article>
    </div>
  );
}

function Row({ m, n }: { m: Match; n: number }) {
  const nm = useName();
  const s = m.scheme;
  const value = s.bucket === 'yearly' ? `${inrRange(m.value.min, m.value.max)} / year` : s.bucket === 'once' ? `${inr(m.value.max)} once` : s.amountLabel;
  return (
    <li className="passport-row flex gap-3 rounded-xl border border-line p-3">
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink text-xs font-bold text-white print:border print:border-ink print:bg-white print:text-ink">{n}</span>
      <div className="min-w-0 flex-1">
        <p className="font-bold leading-snug">{nm(s.name)}</p>
        <p className="money text-sm font-semibold text-leaf">{value}</p>
        <p className="mt-1 text-sm"><strong>Apply:</strong> {s.steps[0]}</p>
        <p className="text-xs text-muted">{s.portalName}{s.helpline ? ` · Helpline ${s.helpline}` : ''}</p>
      </div>
      <QR text={s.officialUrl} label="Official portal" size={64} />
    </li>
  );
}
