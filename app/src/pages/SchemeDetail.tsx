import { useMemo } from 'react';
import { Link, useParams } from 'react-router';
import { BUCKET_LABEL, schemeBySlug } from '../data/schemes';
import { describeRule } from '../engine/describe';
import { evaluateScheme, inScope } from '../engine/eligibility';
import { useProfile } from '../state/profile';
import NotFound from './NotFound';

const DOC_LABEL: Record<string, string> = {
  aadhaar: 'Aadhaar card', land_records: 'Land records (pattadar passbook / RoR)', bank_account: 'Bank account linked to Aadhaar',
  ration_card: 'Ration card', caste_certificate: 'Caste certificate', income_certificate: 'Income certificate',
  voter_id: 'Voter ID', birth_certificate: 'Birth certificate', disability_certificate: 'Disability certificate / UDID',
  pan_card: 'PAN card', ayushman_card: 'Ayushman card', mother_child_card: 'Mother & child protection card',
  electricity_bill: 'Electricity bill', marksheet: 'Marksheet', bonafide_certificate: 'Study certificate from school / college',
  vending_certificate: 'Vending certificate / letter from the municipality', swasthya_sathi: 'Swasthya Sathi card',
  death_certificate: "Husband's death certificate",
};

export default function SchemeDetail() {
  const { slug } = useParams();
  const s = schemeBySlug(slug ?? '');
  const { profile, answered } = useProfile();
  const m = useMemo(() => (s ? evaluateScheme(s, profile) : null), [s, profile]);
  if (!s || !m) return <NotFound />;

  const mine = answered > 0 && inScope(s, profile);

  return (
    <article className="mx-auto max-w-4xl px-4 pt-8">
      <Link to="/schemes" className="text-sm font-semibold text-muted hover:text-ink">← All schemes</Link>
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="chip bg-ink-soft text-ink">{s.level === 'central' ? 'Central government' : `${s.state} government`}</span>
        <span className="chip border border-line text-muted">{s.category}</span>
        <span className="chip border border-line text-muted">{BUCKET_LABEL[s.bucket].title}</span>
      </div>
      <h1 className="mt-3 text-4xl font-extrabold leading-tight sm:text-5xl">{s.name.en}</h1>
      {s.name.hi && <p className="mt-1 text-lg text-muted">{s.name.hi}{s.name.te ? ` · ${s.name.te}` : ''}</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-[1.3fr_1fr]">
        <div className="card p-6">
          <p className="text-xs font-bold uppercase tracking-widest text-muted">What it gives</p>
          <p className="money mt-1 text-3xl font-extrabold text-leaf">{s.amountLabel}</p>
          {s.paymentNote && <p className="mt-2 text-sm text-muted">{s.paymentNote}</p>}
          <p className="mt-4 leading-relaxed">{s.summary.en}</p>
        </div>
        {mine ? (
          <div className={`card p-6 ${m.status === 'eligible' ? 'ring-2 ring-leaf' : m.status === 'no' ? '' : 'ring-2 ring-sun'}`}>
            <p className="text-xs font-bold uppercase tracking-widest text-muted">For your family</p>
            <p className={`mt-1 text-2xl font-bold ${m.status === 'eligible' ? 'text-leaf' : m.status === 'no' ? 'text-no' : 'text-check'}`}>
              {m.status === 'eligible' ? 'You qualify' : m.status === 'no' ? 'Not for you' : 'Likely, check these'}
            </p>
            <Rules m={m} />
            <Link to="/check" className="mt-4 inline-block text-sm font-semibold text-ink-2 underline">Update my answers</Link>
          </div>
        ) : (
          <div className="card p-6">
            <p className="text-xs font-bold uppercase tracking-widest text-muted">Who can get it</p>
            <ul className="mt-2 space-y-1.5 text-sm">
              {s.rules.map((r, i) => <li key={i}>• {describeRule(r)}</li>)}
              {s.rules.length === 0 && <li>Any adult with a bank account</li>}
            </ul>
            <Link to="/check" className="btn btn-sun mt-4 w-full">Check for my family</Link>
          </div>
        )}
      </div>

      {s.notEligibleIf.length > 0 && (
        <Section title="Who does not qualify">
          <ul className="list-disc space-y-1 pl-5">{s.notEligibleIf.map((x) => <li key={x}>{x}</li>)}</ul>
        </Section>
      )}

      <Section title="Papers to keep ready">
        <ul className="grid gap-2 sm:grid-cols-2">
          {s.documents.map((d) => (
            <li key={d} className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2">
              <span className="grid size-6 place-items-center rounded-md bg-saffron-soft text-xs">📄</span>
              {DOC_LABEL[d] ?? d.replace(/_/g, ' ')}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="How to apply">
        <ol className="space-y-3">
          {s.steps.map((st, i) => (
            <li key={i} className="flex gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink font-display text-sm font-bold text-white">{i + 1}</span>
              <span className="pt-0.5">{st}</span>
            </li>
          ))}
        </ol>
        <a href={s.officialUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-6">
          Open {s.portalName} ↗
        </a>
      </Section>

      {s.failurePoints.length > 0 && (
        <Section title="Why applications get rejected">
          <ul className="space-y-2">
            {s.failurePoints.map((f) => (
              <li key={f} className="rounded-xl bg-check-soft px-4 py-2.5 text-sm">{f}</li>
            ))}
          </ul>
        </Section>
      )}

      <div className="mt-10 rounded-2xl border border-line bg-white/60 p-5 text-sm text-muted">
        {s.helpline && <p><strong className="text-ink">Official helpline:</strong> {s.helpline}</p>}
        <p className="mt-1">
          <strong className="text-ink">Source:</strong>{' '}
          <a href={s.sourceUrl} target="_blank" rel="noopener noreferrer" className="break-all underline">{s.sourceUrl}</a>
          {' '}· Last checked {s.lastVerified}
          {s.confidence === 'listed' && ' · amounts being re-verified'}
        </p>
      </div>
    </article>
  );
}

function Rules({ m }: { m: ReturnType<typeof evaluateScheme> }) {
  return (
    <ul className="mt-3 space-y-1.5 text-sm">
      {m.checks.map((c, i) => (
        <li key={i} className={c.result === 'pass' ? 'text-leaf' : c.result === 'fail' ? 'text-no' : 'text-check'}>
          {c.result === 'pass' ? '✓' : c.result === 'fail' ? '✕' : '?'} {describeRule(c.rule)}
        </li>
      ))}
    </ul>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-2xl font-bold">{title}</h2>
      {children}
    </section>
  );
}
