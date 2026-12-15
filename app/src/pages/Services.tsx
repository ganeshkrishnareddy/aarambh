import { FreeNote, GuideHead, Steps } from '../components/Guide';
import { SERVICES, SEVA, SEVA_WHATSAPP } from '../data/guides';

const labelOf = (k: string) => k.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

export default function Services() {
  return (
    <>
      <GuideHead
        kicker="Citizen services"
        title="Aadhaar, PAN, passport, DigiLocker: done right the first time"
        intro="The official way to apply, update or fix the services every family needs, with the real fee, the papers to carry and why forms get rejected."
      />
      <div className="mx-auto mt-6 max-w-6xl space-y-3 px-4">
        {SERVICES.map((s) => (
          <details key={s.id} id={s.id} className="card group scroll-mt-24 p-0 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-start gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-muted">{s.category}</p>
                <h2 className="text-lg font-bold leading-snug">{s.name.en}</h2>
                <p className="mt-1 text-sm text-muted">{s.summary.en}</p>
              </div>
              <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink-soft text-ink transition group-open:rotate-45" aria-hidden>+</span>
            </summary>
            <div className="space-y-4 border-t border-line p-4">
              <dl className="grid gap-2 sm:grid-cols-3">
                <div className="rounded-xl bg-paper px-3 py-2"><dt className="text-[11px] font-bold uppercase text-muted">Official fee</dt><dd className="text-sm font-semibold">{s.official_fee}</dd></div>
                <div className="rounded-xl bg-paper px-3 py-2"><dt className="text-[11px] font-bold uppercase text-muted">Time</dt><dd className="text-sm font-semibold">{s.processing_time}</dd></div>
                <div className="rounded-xl bg-paper px-3 py-2"><dt className="text-[11px] font-bold uppercase text-muted">Helpline</dt><dd className="text-sm font-semibold">{s.helpline}</dd></div>
              </dl>
              <div>
                <h3 className="mb-2 font-bold">Apply online</h3>
                <Steps items={s.online_steps} />
              </div>
              <p className="text-sm"><strong>Offline:</strong> {s.offline_route.office_name}. {s.offline_route.counter_details}</p>
              <div>
                <h3 className="mb-1 font-bold">Papers to carry</h3>
                <ul className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                  {Object.entries(s.documents_required).map(([k, v]) => (
                    <li key={k}><strong>{labelOf(k)}:</strong> {v.join(', ')}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="mb-1 font-bold">Why forms get rejected, and the fix</h3>
                <ul className="space-y-2 text-sm">
                  {s.common_rejection_reasons_and_fixes.map((r) => (
                    <li key={r.reason} className="rounded-xl border border-line p-3"><span className="text-no">✕ {r.reason}</span><br /><span className="text-leaf">✓ {r.fix}</span></li>
                  ))}
                </ul>
              </div>
              <p className="text-sm"><strong>Track status:</strong> {s.status_tracking_steps}</p>
              <a href={s.official_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full sm:w-auto">Open {s.official_portal_name} ↗</a>
            </div>
          </details>
        ))}
      </div>

      <section id="seva-desk" className="mx-auto mt-12 max-w-6xl scroll-mt-24 px-4">
        <div className="card overflow-hidden">
          <div className="bg-paper-2 p-5">
            <p className="chip bg-saffron-soft text-saffron-deep">Optional · paid · by ProgVision</p>
            <h2 className="mt-2 text-2xl font-extrabold">Seva Desk: help with paperwork if you want it</h2>
            <p className="mt-1 max-w-2xl text-sm text-muted">
              Aarambh itself is free and always will be. If you would rather have someone fill a form for you, ProgVision offers paid help for the
              services below. The charge is for our time only; it is <strong>not</strong> a government fee, and you can do every one of these yourself for free.
            </p>
            <FreeNote />
          </div>
          <ul className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
            {SEVA.map((s) => (
              <li key={s.id} className="bg-white p-4">
                <h3 className="font-bold">{s.title}</h3>
                <p className="mt-1 text-sm text-muted">{s.description}</p>
                <p className="mt-2 text-xs"><strong>Takes:</strong> {s.turnaroundTime}</p>
                <p className="text-xs"><strong>Our charge:</strong> {s.nominalFee} (told to you before any work starts)</p>
              </li>
            ))}
          </ul>
          <div className="p-5">
            <a
              href={`https://wa.me/${SEVA_WHATSAPP}?text=${encodeURIComponent('Hi, I need help with a service from Aarambh Seva Desk.')}`}
              target="_blank" rel="noopener noreferrer" className="btn btn-sun w-full sm:w-auto"
            >
              Ask on WhatsApp
            </a>
            <p className="mt-2 text-xs text-muted">Never share OTPs. We will never ask for your bank PIN or password.</p>
          </div>
        </div>
      </section>
    </>
  );
}
