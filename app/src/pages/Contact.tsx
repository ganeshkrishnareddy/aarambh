import { useState } from 'react';
import { Link } from 'react-router';
import { SEVA_WHATSAPP } from '../data/guides';

const TOPICS = [
  ['correction', 'A wrong amount, rule or date'],
  ['link', 'A broken or wrong link'],
  ['missing', 'A scheme or exam that is missing'],
  ['help', 'I need help applying'],
  ['other', 'Something else / feedback'],
] as const;

// National helplines, all free. Grouped so a family can find the right one quickly.
const HELPLINES: { need: string; who: string; number: string; web?: string }[] = [
  { need: 'Online fraud or UPI scam', who: 'National Cyber Crime Helpline', number: '1930', web: 'https://cybercrime.gov.in' },
  { need: 'PM-KISAN payment problem', who: 'PM-KISAN helpline', number: '155261', web: 'https://pmkisan.gov.in' },
  { need: 'Ayushman card / hospital treatment', who: 'Ayushman Bharat (NHA)', number: '14555', web: 'https://beneficiary.nha.gov.in' },
  { need: 'Aadhaar update or problem', who: 'UIDAI', number: '1947', web: 'https://uidai.gov.in' },
  { need: 'Scholarship (NSP) issue', who: 'National Scholarship Portal', number: '0120-6619540', web: 'https://scholarships.gov.in' },
  { need: 'Woman in distress', who: 'Women Helpline', number: '181' },
  { need: 'Child in danger', who: 'Childline', number: '1098' },
  { need: 'Senior citizen help', who: 'Elderline', number: '14567' },
  { need: 'Complaint against any govt office', who: 'CPGRAMS (Public Grievances)', number: '', web: 'https://pgportal.gov.in' },
];

export default function Contact() {
  const [topic, setTopic] = useState<string>('correction');
  const [page, setPage] = useState('');
  const [link, setLink] = useState('');
  const [msg, setMsg] = useState('');
  const label = TOPICS.find(([v]) => v === topic)![1];
  const text = [
    `Hi Aarambh team. Topic: ${label}.`,
    page && `Page / scheme: ${page}`,
    link && `Official link: ${link}`,
    msg && `Details: ${msg}`,
  ].filter(Boolean).join('\n');
  const wa = `https://wa.me/${SEVA_WHATSAPP}?text=${encodeURIComponent(text)}`;
  const ready = msg.trim().length > 3 || page.trim().length > 2;

  return (
    <article className="mx-auto max-w-5xl px-4 pt-8">
      <p className="text-sm font-bold uppercase tracking-wider text-saffron-deep">Contact us</p>
      <h1 className="mt-1 text-4xl font-extrabold leading-tight sm:text-5xl">Tell us what's wrong.<span className="block text-ink-2">We fix it, usually within a day.</span></h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">
        Aarambh is only as good as its numbers. If you spot a wrong amount or a broken link, or need help, write to us. Your message goes
        straight to our WhatsApp; nothing is stored on this site.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-start">
        <form className="card p-5 sm:p-6" onSubmit={(e) => { e.preventDefault(); if (ready) window.open(wa, '_blank', 'noopener'); }}>
          <h2 className="text-xl font-bold">Report a correction or ask for help</h2>
          <fieldset className="mt-4">
            <legend className="text-sm font-bold">What is it about?</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {TOPICS.map(([v, l]) => (
                <label key={v} className={`option flex min-h-11 cursor-pointer items-center gap-2 text-sm ${topic === v ? 'border-ink bg-ink-soft' : ''}`}>
                  <input type="radio" name="topic" value={v} checked={topic === v} onChange={() => setTopic(v)} className="accent-[#1f1c5c]" />
                  {l}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="mt-4 block">
            <span className="text-sm font-bold">Which page or scheme?</span>
            <input value={page} onChange={(e) => setPage(e.target.value)} placeholder="e.g. PM-KISAN, or the page address" className="mt-1 w-full rounded-xl border-[1.5px] border-line bg-white px-4 py-3 outline-none focus:border-ink" />
          </label>
          {topic === 'correction' || topic === 'link' ? (
            <label className="mt-4 block">
              <span className="text-sm font-bold">Official link that shows the right information <span className="font-normal text-muted">(optional)</span></span>
              <input value={link} onChange={(e) => setLink(e.target.value)} inputMode="url" placeholder="https://…gov.in/…" className="mt-1 w-full rounded-xl border-[1.5px] border-line bg-white px-4 py-3 outline-none focus:border-ink" />
            </label>
          ) : null}
          <label className="mt-4 block">
            <span className="text-sm font-bold">Your message</span>
            <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={4} placeholder="What should it say instead? Any language is fine." className="mt-1 w-full rounded-xl border-[1.5px] border-line bg-white px-4 py-3 outline-none focus:border-ink" />
          </label>
          <p className="mt-2 text-xs text-muted">Please don't share Aadhaar, bank or OTP numbers. We never need them.</p>
          <button disabled={!ready} className="btn btn-primary mt-4 w-full disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">Send on WhatsApp →</button>
        </form>

        <aside className="space-y-4">
          <div className="card p-5">
            <h2 className="font-bold">WhatsApp</h2>
            <a className="money mt-1 block text-2xl font-extrabold text-ink-2 underline-offset-4 hover:underline" href={`https://wa.me/${SEVA_WHATSAPP}`} target="_blank" rel="noopener noreferrer">+91 78142 01332</a>
            <p className="mt-1 text-sm text-muted">Corrections, feedback and partnership requests. We reply in English, Hindi or Telugu.</p>
          </div>
          <div className="card p-5">
            <h2 className="font-bold">Want someone to apply for you?</h2>
            <p className="mt-1 text-sm text-muted">Our optional, paid <Link to="/services#seva-desk" className="font-semibold text-ink-2 underline">Seva Desk</Link> can fill forms for you. Doing it yourself is always free, and every page shows you how.</p>
          </div>
          <div className="card p-5">
            <h2 className="font-bold">Help in person, free</h2>
            <p className="mt-1 text-sm text-muted">Your village secretariat or nearest <a className="font-semibold text-ink-2 underline" href="https://locator.csccloud.in" target="_blank" rel="noopener noreferrer">Common Service Centre (CSC)</a> can file applications for a small official fee.</p>
          </div>
        </aside>
      </div>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">Official helplines</h2>
        <p className="mt-1 text-muted">For problems only the government can solve. All are free to call.</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {HELPLINES.map((h) => (
            <li key={h.need} className="card flex items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="font-semibold leading-snug">{h.need}</p>
                <p className="text-xs text-muted">{h.who}{h.web && <> · <a className="underline" href={h.web} target="_blank" rel="noopener noreferrer">{h.web.replace('https://', '')}</a></>}</p>
              </div>
              {h.number
                ? <a href={`tel:${h.number.replace(/-/g, '')}`} className="btn btn-sun min-h-11 shrink-0 px-4 py-2 text-sm">{h.number}</a>
                : <a href={h.web} target="_blank" rel="noopener noreferrer" className="btn btn-ghost min-h-11 shrink-0 px-4 py-2 text-sm">Open</a>}
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
