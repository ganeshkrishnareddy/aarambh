import { useMemo } from 'react';
import { useName } from '../i18n';
import { useT } from '../i18n';
import { Icon, type IconName } from '../components/Icons';
import { Link, useNavigate } from 'react-router';
import { openSahayak } from '../assistant/open';
import { Ribbon } from '../components/Brand';
import { Passbook } from '../components/Passbook';
import { SCHEMES } from '../data/schemes';
import { emptyProfile, type Profile } from '../data/types';
import { matchAll } from '../engine/eligibility';
import { STATES } from '../engine/questions';
import { useProfile } from '../state/profile';

// A fully answered example family, so the sample numbers are real engine output, not marketing copy.
const EXAMPLE: Profile = {
  ...emptyProfile(),
  state: 'Andhra Pradesh', area: 'rural', occupations: ['farmer'], landAcres: 2, rationCard: 'priority',
  incomeBand: '1l_2.5l', womanAdult: true, oldestAge: 'under60', widow: false, disabled: false,
  schoolChildren: 2, secondaryChild: false, collegeStudent: false, girlUnder10: false, pregnant: false, youth21to24: false,
  incomeTaxPayer: false, govtEmployee: false, noPuccaHouse: false, caste: 'OBC', daughterMarriage: false,
};

export default function Home() {
  const nm = useName();
  const example = useMemo(() => matchAll(SCHEMES, EXAMPLE), []);
  const { profile, merge } = useProfile();
  const go = useNavigate();
  const t = useT();
  const tr = t;
  const states = new Set(SCHEMES.filter((s) => s.state).map((s) => s.state)).size;

  const pickState = (state: string) => { merge({ state }); go('/check'); };

  return (
    <>
      <section className="relative overflow-hidden">
        <Sunrise />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 pb-14 pt-10 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
          <div>
            <p className="chip bg-white text-leaf ring-1 ring-line">{t('Free · No Aadhaar · No signup')}</p>
            <h1 className="mt-5 text-[2.6rem] font-extrabold leading-[1.02] sm:text-6xl">
              {t('Every rupee your family is owed.')}
              <span className="block text-saffron-deep">{t('Counted honestly.')}</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              {t('Answer a few simple questions. Aarambh checks {n} central and state schemes, shows exactly why you qualify, and never mixes loans or insurance into your cash total.', SCHEMES.length)}
            </p>

            <div className="mt-7 max-w-xl">
              <label htmlFor="state" className="text-sm font-bold">{t('Start with your state')}</label>
              <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                <select
                  id="state"
                  defaultValue={profile.state ?? ''}
                  onChange={(e) => e.target.value && pickState(e.target.value)}
                  className="w-full rounded-full border-[1.5px] border-line bg-white px-5 py-3.5 text-base font-semibold outline-none focus:border-ink"
                >
                  <option value="" disabled>{t('Choose state / UT…')}</option>
                  {STATES.map((s) => <option key={s}>{s}</option>)}
                </select>
                <Link to="/check" className="btn btn-primary shrink-0 px-6">{t('Check my family →')}</Link>
              </div>
              <p className="mt-2 text-xs text-muted">{t('About 2 minutes. Your answers stay on this phone.')}</p>
              <button
                type="button" onClick={() => openSahayak()}
                className="mt-4 inline-flex items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-4 text-sm font-semibold text-ink hover:border-ink-2"
              >
                <img src="/brand/sahayak.svg" alt="" className="h-7 w-7" />
                Rather talk? Ask Sahayak by voice, in 11 languages
              </button>
            </div>
          </div>

          <div className="lg:pt-4">
            <p className="mb-1 text-xs font-bold uppercase tracking-widest text-muted">
              Example: farming family of 4, Andhra Pradesh
            </p>
            <Passbook matches={example} state="Andhra Pradesh" />
          </div>
        </div>
      </section>

      <Ribbon className="h-5 w-full" />

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="max-w-2xl text-3xl font-bold sm:text-4xl">Why families trust the number Aarambh shows</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            { k: '01', t: 'Asks only what matters', d: 'Each question shows how much money it decides. Questions that cannot change your result are never asked.' },
            { k: '02', t: 'A reason for every rupee', d: 'Every scheme lists the rules you meet ✓, the ones still to check ?, and the source it came from.' },
            { k: '03', t: 'Cash is cash. Cover is cover.', d: 'Health insurance, loans and savings plans are shown separately and never inflate your yearly money.' },
          ].map((x) => (
            <div key={x.k} className="card p-6">
              <p className="font-display text-4xl font-extrabold text-sun">{x.k}</p>
              <h3 className="mt-2 text-xl font-bold">{x.t}</h3>
              <p className="mt-2 text-muted">{x.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl font-bold sm:text-3xl">Most searched schemes</h2>
          <Link to="/schemes" className="inline-flex min-h-11 items-center text-sm font-semibold text-ink-2 underline">All {SCHEMES.length} schemes →</Link>
        </div>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {POPULAR.map((s) => (
            <li key={s.slug}>
              <Link to={`/schemes/${s.slug}`} className="card flex h-full items-center justify-between gap-3 p-4 transition hover:-translate-y-0.5 hover:border-ink-2">
                <span className="min-w-0"><span className="block font-bold leading-snug">{nm(s.name)}</span><span className="text-xs text-muted">{s.level === 'central' ? 'All India' : s.state}</span></span>
                <span className="money shrink-0 text-right text-sm font-bold text-leaf">{s.amountLabel.split(' (')[0]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="max-w-2xl text-3xl font-bold sm:text-4xl">{t('More than schemes')}</h2>
        <p className="mt-2 max-w-2xl text-muted">{t('Free tools for the papers, exams and forms that families deal with every year.')}</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((t) => (
            <Link key={t.to} to={t.to} className="card group flex gap-4 p-5 transition hover:-translate-y-0.5 hover:border-ink-2">
              <span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-saffron-soft text-ink transition group-hover:-rotate-3 group-hover:bg-paper-2"><Icon name={t.icon} size={34} /></span>
              <span>
                <span className="block text-lg font-bold leading-snug group-hover:text-ink-2">{tr(t.title)}</span>
                <span className="mt-0.5 block text-sm text-muted">{t.desc}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4">
        <div className="grid gap-6 rounded-[1.75rem] bg-ink p-8 text-white sm:p-10 md:grid-cols-3">
          <Stat n={String(SCHEMES.length)} l="schemes checked for you" />
          <Stat n={String(states)} l="states and UTs with their own schemes, plus all central schemes" />
          <Stat n="100%" l="amounts linked to an official source" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex flex-col gap-6 rounded-[1.75rem] border-2 border-dashed border-saffron/60 bg-saffron-soft p-7 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold">Applying is always free.</h2>
            <p className="mt-1 max-w-2xl text-muted">
              No genuine scheme asks you to pay to register or to share an OTP over the phone.
              If someone does, it is a scam. Aarambh only links to official government portals.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link to="/contact" className="btn btn-ghost bg-white">Official helplines</Link>
            <Link to="/schemes" className="btn btn-primary">Browse all schemes</Link>
          </div>
        </div>
      </section>
    </>
  );
}

const POPULAR = ['pm-kisan-samman-nidhi', 'ayushman-bharat-pm-jay', 'pm-awas-yojana-gramin', 'pm-ujjwala-yojana', 'sukanya-samriddhi-yojana', 'central-sector-scholarship-nsp']
  .map((slug) => SCHEMES.find((s) => s.slug === slug)).filter((s): s is NonNullable<typeof s> => !!s);

const TOOLS: { to: string; icon: IconName; title: string; desc: string }[] = [
  { to: '/passport', icon: 'passport', title: 'Benefit Passport', desc: 'One printable page with your total, papers to carry and QR codes to each official portal.' },
  { to: '/free-services', icon: 'instant', title: 'Free in minutes', desc: 'e-PAN, voter ID, Ayushman card, ABHA, PF balance, lost-phone block: official, free, on your phone.' },
  { to: '/complaints', icon: 'complaint', title: 'File a complaint', desc: 'CPGRAMS, cyber fraud 1930, RBI Ombudsman, consumer 1915, ration 1967: straight to the department that must act.' },
  { to: '/deadlines', icon: 'deadlines', title: 'Deadline reminders', desc: 'Scholarship last dates, PM-KISAN checks and exam windows, added to your phone calendar.' },
  { to: '/tools/rank-predictor', icon: 'rank', title: 'Rank predictor', desc: 'JEE Main & Advanced, NEET, MHT CET, CAT, CLAT, GATE, AP & TG EAPCET, every source shown.' },
  { to: '/exams', icon: 'cutoffs', title: 'Exam cutoffs, 10 years', desc: 'UPSC, JEE Main, NEET and GATE cutoffs by category, with trend charts.' },
  { to: '/tools/photo-resizer', icon: 'photo', title: 'Photo & signature resizer', desc: 'Exact size and KB for exam forms. Works on your phone; nothing is uploaded.' },
  { to: '/scholarships', icon: 'scholarship', title: 'Scholarships', desc: 'Central, state and private scholarships with the real income and marks rules.' },
  { to: '/documents', icon: 'documents', title: 'Get your documents right', desc: 'Aadhaar, ration card, income and caste certificates: fees, steps and common mistakes.' },
  { to: '/services', icon: 'services', title: 'Citizen services', desc: 'Aadhaar, PAN, passport, DigiLocker and more: the official steps, real fees and why forms get rejected.' },
  { to: '/contact', icon: 'helpline', title: 'Helplines', desc: 'The right official number for fraud, health, pensions, women and children, and how to reach us.' },
  { to: '/resources', icon: 'resources', title: 'Free official resources', desc: 'NCERT, NPTEL, SWAYAM, DigiLocker, loans and skills: only government and IIT links.' },
];

function Stat({ n, l }: { n: string; l: string }) {
  return (
    <div>
      <p className="money text-5xl font-extrabold text-sun">{n}</p>
      <p className="mt-1 text-white/75">{l}</p>
    </div>
  );
}

/** Soft sunrise from the logo behind the hero. */
function Sunrise() {
  return (
    <svg className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] opacity-70" viewBox="0 0 200 200" aria-hidden>
      <defs>
        <radialGradient id="sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fdb515" stopOpacity=".55" />
          <stop offset="60%" stopColor="#ef8a17" stopOpacity=".18" />
          <stop offset="100%" stopColor="#ef8a17" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="100" fill="url(#sun)" />
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x="98" y="2" width="4" height="12" rx="2" fill="#fdb515" opacity=".3" transform={`rotate(${i * 30} 100 100)`} />
      ))}
    </svg>
  );
}
