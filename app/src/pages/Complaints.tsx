import { useState } from 'react';
import { GuideHead } from '../components/Guide';
import { COMPLAINTS, COMPLAINT_GROUPS, type Complaint } from '../data/guides/complaints';

function Card({ c }: { c: Complaint }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="card flex flex-col p-5">
      <h3 className="text-lg font-bold leading-snug">{c.problem}</h3>
      <p className="mt-1 text-sm text-muted">Goes to: <strong className="text-ink">{c.where}</strong></p>
      {c.time && <p className="mt-2 rounded-xl bg-saffron-soft px-3 py-2 text-xs font-semibold text-saffron-deep">{c.time}</p>}
      <p className="mt-2 flex-1 text-xs"><strong>Keep ready:</strong> {c.keep}</p>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-2 inline-flex min-h-11 items-center self-start text-sm font-bold text-ink-2 underline underline-offset-4">
        {open ? 'Hide steps' : 'How to complain'}
      </button>
      {open && (
        <>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">{c.steps.map((x) => <li key={x}>{x}</li>)}</ol>
          {c.escalate && <p className="mt-2 text-xs text-muted"><strong>If nothing happens:</strong> {c.escalate}</p>}
        </>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {c.call && <a href={`tel:${c.call.replace(/-/g, '')}`} className="btn btn-sun min-h-11 px-4 py-2 text-sm">📞 {c.call}</a>}
        <a href={c.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost min-h-11 px-4 py-2 text-sm">File complaint ↗</a>
      </div>
    </li>
  );
}

export default function Complaints() {
  return (
    <>
      <GuideHead
        kicker="Complaints & grievances"
        title="Complain directly to the department that must fix it"
        intro={<>{COMPLAINTS.length} official complaint channels, with the right helpline and what to keep ready. Filing is free everywhere. <strong>In danger now? Call 112.</strong></>}
      />
      <div className="mx-auto max-w-6xl px-4 pt-4">
        <nav aria-label="Sections" className="flex flex-wrap gap-2">
          {COMPLAINT_GROUPS.map((g) => <a key={g.id} href={`#${g.id}`} className="chip min-h-11 bg-white px-4">{g.title}</a>)}
        </nav>
        {COMPLAINT_GROUPS.map((g) => (
          <section key={g.id} id={g.id} className="scroll-mt-24 pt-10">
            <h2 className="text-2xl font-bold">{g.title}</h2>
            <p className="mt-1 text-muted">{g.blurb}</p>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {COMPLAINTS.filter((c) => c.group === g.id).map((c) => <Card key={c.id} c={c} />)}
            </ul>
          </section>
        ))}
        <section className="mt-10 rounded-2xl bg-white p-5 ring-1 ring-line">
          <h2 className="text-xl font-bold">Make your complaint count</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
            <li>Write one problem per complaint, with dates and the application or reference number.</li>
            <li>Attach a photo of the receipt, letter or screenshot.</li>
            <li>Save the complaint number: every escalation asks for it.</li>
            <li>No reply in the stated time? Use the appeal or the next level shown on the card.</li>
          </ul>
        </section>
        <p className="mt-6 rounded-2xl bg-paper-2 p-4 text-sm text-muted">Every link goes to the government's or regulator's own site. Aarambh is not linked to them and never sees your complaint. Checked 16 Dec 2026.</p>
      </div>
    </>
  );
}
