import { useState } from 'react';
import { Link } from 'react-router';
import { Ribbon } from '../components/Brand';
import { DOCS, EXAMS, SCHOLARSHIPS, SERVICES } from '../data/guides';
import { CUTOFFS } from '../data/guides/cutoffs';
import { RANK_EXAMS } from '../data/guides/ranks';
import { SCHEMES } from '../data/schemes';
import { useProfile } from '../state/profile';

const states = new Set(SCHEMES.filter((s) => s.state).map((s) => s.state)).size;

export default function About() {
  const { reset, answered } = useProfile();
  const [cleared, setCleared] = useState(false);
  const clearAll = () => {
    reset();
    try { Object.keys(localStorage).filter((k) => k.startsWith('aarambh.')).forEach((k) => localStorage.removeItem(k)); } catch { /* ignore */ }
    setCleared(true);
  };

  return (
    <>
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-5xl px-4 pb-14 pt-12">
          <p className="text-sm font-bold uppercase tracking-widest text-sun">About Aarambh</p>
          <h1 className="mt-2 max-w-3xl text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            Aarambh means <span className="text-sun">“a beginning”.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-white/80">
            For many Indian families, the beginning of a better year is a scheme they already qualify for but have never heard of. Aarambh exists
            to close that gap: which schemes, how much money, which papers, and where to apply. It's free, and it works in your language.
          </p>
        </div>
        <Ribbon className="h-4 w-full" />
      </section>

      <div className="mx-auto max-w-5xl px-4">
        <section className="grid gap-8 py-14 md:grid-cols-[1fr_1.2fr]">
          <h2 className="text-3xl font-bold leading-tight">Why we built it</h2>
          <div className="space-y-4 text-lg text-muted">
            <p>
              Government help in India is generous but scattered across hundreds of portals, each with its own rules, PDFs and jargon. Families
              often pay agents to find out what they could have claimed for free, or give up after one rejected form.
            </p>
            <p>
              Most scheme websites list everything and leave you to work it out. We wanted the opposite: ask a family a few plain questions, then
              tell them <strong className="text-ink">exactly</strong> what they qualify for and <strong className="text-ink">why</strong>, without
              inflating the total with loans and insurance.
            </p>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Honest totals', 'Cash, one-time grants, free goods, insurance and loans are counted separately. A loan is never shown as money you get.'],
            ['Nothing to hand over', 'No login, no Aadhaar, no phone number. Your answers stay on your own phone.'],
            ['Every rupee sourced', 'Each amount links to its official source and shows the date we last checked it.'],
            ['Built for every phone', 'Fast on a basic smartphone, with voice help in 11 Indian languages through Sahayak.'],
          ].map(([t, d], i) => (
            <div key={t} className="card p-5">
              <p className="font-display text-3xl font-extrabold text-sun">0{i + 1}</p>
              <h3 className="mt-2 text-lg font-bold">{t}</h3>
              <p className="mt-1 text-sm text-muted">{d}</p>
            </div>
          ))}
        </section>

        <section className="mt-14 rounded-[1.75rem] bg-paper-2 p-6 sm:p-10">
          <h2 className="text-2xl font-bold">What's inside today</h2>
          <dl className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-4">
            {[
              [SCHEMES.length, 'government schemes'],
              [states, 'states & UTs covered'],
              [DOCS.length + SERVICES.length, 'document & service guides'],
              [SCHOLARSHIPS.length, 'scholarships'],
              [EXAMS.length, 'exam guides'],
              [CUTOFFS.length, 'exams with year-wise cutoffs'],
              [RANK_EXAMS.length, 'exams in the rank predictor'],
              [11, 'languages in Sahayak'],
            ].map(([n, l]) => (
              <div key={l}>
                <dt className="money text-4xl font-extrabold text-ink">{n}</dt>
                <dd className="mt-1 text-sm text-muted">{l}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="grid gap-8 py-14 md:grid-cols-2">
          <div>
            <h2 id="developer" className="scroll-mt-24 text-2xl font-bold">Who built it</h2>
            <div className="card mt-4 flex items-start gap-4 p-5">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-ink font-display text-xl font-extrabold text-sun" aria-hidden>GK</span>
              <div className="min-w-0">
                <p className="text-lg font-bold leading-tight">P. Ganesh Krishna Reddy</p>
                <p className="text-sm text-muted">Solo developer and founder, ProgVision</p>
                <p className="mt-2 text-sm">Designed, researched and built every part of Aarambh alone: the scheme data and its checks, the rule engine, the 11-language interface, Sahayak and this website.</p>
                <p className="mt-3 flex flex-wrap gap-2">
                  <a className="btn btn-ghost min-h-11 px-4 py-2 text-sm" href="https://www.linkedin.com/in/pganeshkrishnareddy" target="_blank" rel="noopener noreferrer me">LinkedIn ↗</a>
                  <a className="btn btn-ghost min-h-11 px-4 py-2 text-sm" href="https://github.com/ganeshkrishnareddy" target="_blank" rel="noopener noreferrer me">GitHub ↗</a>
                  <a className="btn btn-ghost min-h-11 px-4 py-2 text-sm" href="https://progvision.online" target="_blank" rel="noopener noreferrer me">Portfolio ↗</a>
                </p>
              </div>
            </div>
            <p className="mt-4 text-muted">
              <strong className="text-ink">Aarambh is not a government website</strong> and is not linked to any ministry or department. We link only to
              official portals, so the money always goes straight from the government to you.
            </p>
            <p className="mt-3 text-muted">The core tool is free and will stay free. The optional, paid <Link to="/services#seva-desk" className="font-semibold text-ink-2 underline">Seva Desk</Link> is clearly labelled, for families who want someone to fill forms for them.</p>
          </div>
          <div className="card border-no/20 p-6">
            <h2 className="text-2xl font-bold">What we will never do</h2>
            <ul className="mt-3 space-y-2">
              {['Ask for Aadhaar, bank, OTP or passwords', 'Charge you to check eligibility', 'Show ads or sell your data', 'Promise approval: only the department decides', 'Count a loan or insurance as cash in hand'].map((x) => (
                <li key={x} className="flex gap-2"><span className="font-bold text-no" aria-hidden>✕</span>{x}</li>
              ))}
            </ul>
          </div>
        </section>

        <div className="grid gap-4 md:grid-cols-2">
          <section id="privacy" className="card scroll-mt-24 p-6">
            <h2 className="text-xl font-bold">Privacy, in plain words</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
              <li><strong>Your answers stay on this device</strong> (in your browser's storage). They are not sent to us.</li>
              <li><strong>Sahayak:</strong> when online, your question is sent to Google's Gemini service to write the answer. Do not type personal numbers into it. Offline answers never leave the phone.</li>
              <li><strong>Photo resizer:</strong> your photo is processed inside your browser and never uploaded.</li>
              <li>No advertising, no tracking cookies, no third-party analytics.</li>
            </ul>
          </section>
          <section id="my-data" className="card scroll-mt-24 p-6">
            <h2 className="text-xl font-bold">Delete my answers</h2>
            <p className="mt-2 text-sm">Removes everything Aarambh saved on this device: your family answers ({answered} saved now), language and chat settings.</p>
            <button onClick={clearAll} className="btn btn-ghost mt-4">{cleared ? '✓ Deleted from this device' : 'Delete everything on this device'}</button>
          </section>
          <section id="disclaimer" className="card scroll-mt-24 p-6 md:col-span-2">
            <h2 className="text-xl font-bold">Disclaimer</h2>
            <p className="mt-2 text-sm">
              Scheme rules, amounts and dates change. We check every scheme against an official or well-sourced public page and show the date we last
              checked it, but the department's own portal and notice are always final. Results here are guidance, not a decision. Exam ranks and cutoffs
              are estimates from published data. Applying for any government scheme is free; if anyone asks for money to “approve” or “speed up” an
              application, do not pay.
            </p>
          </section>
        </div>

        <section id="contact" className="mt-10 flex scroll-mt-24 flex-col gap-4 rounded-[1.75rem] border-2 border-dashed border-saffron/60 bg-saffron-soft p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold">Found a mistake? Want to partner?</h2>
            <p className="mt-1 text-muted">Read <Link to="/how-we-verify" className="font-semibold text-ink-2 underline">how we verify</Link>, then tell us. We usually fix corrections within a day.</p>
          </div>
          <Link to="/contact" className="btn btn-primary shrink-0">Contact us</Link>
        </section>
      </div>
    </>
  );
}
