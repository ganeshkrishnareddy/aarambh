import { SCHEMES } from '../data/schemes';

export default function HowWeVerify() {
  const verified = SCHEMES.filter((s) => s.confidence === 'verified').length;
  return (
    <article className="mx-auto max-w-3xl px-4 pt-10">
      <h1 className="text-4xl font-extrabold">How we verify</h1>
      <p className="mt-3 text-lg text-muted">
        Aarambh is only useful if its numbers are right. This is how each scheme gets onto the site.
      </p>
      <ol className="mt-8 space-y-5">
        {[
          ['Official source first', 'Amounts and rules come from the scheme\'s own .gov.in / .nic.in portal, guidelines or government order. myScheme.gov.in is used as a cross-check.'],
          ['Rules, not guesses', 'Each eligibility rule is stored as a checkable condition (state, income, land, age…). If you have not told us something, the scheme is marked "Likely, check" and is not added to your total.'],
          ['Dated and linked', 'Every scheme page shows the source link and the date it was last checked.'],
          ['Cash kept separate', 'Insurance cover, loans and savings plans are shown apart from money paid into your account.'],
          ['You can correct us', 'Found a wrong amount? Tell us and we re-check it against the official source.'],
        ].map(([t, d], i) => (
          <li key={t} className="card flex gap-4 p-5">
            <span className="font-display text-3xl font-extrabold text-sun">{i + 1}</span>
            <div><h2 className="text-xl font-bold">{t}</h2><p className="mt-1 text-muted">{d}</p></div>
          </li>
        ))}
      </ol>
      <p className="mt-8 rounded-2xl bg-ink-soft p-5 text-sm">
        Right now {verified} of {SCHEMES.length} schemes are fully re-verified for Aarambh 2.0; the rest carry their
        official source link and are being re-checked.
      </p>
    </article>
  );
}
