import { useState } from 'react';
import { Link } from 'react-router';
import { useProfile } from '../state/profile';

export default function About() {
  const { reset, answered } = useProfile();
  const [cleared, setCleared] = useState(false);
  const clearAll = () => {
    reset();
    try { Object.keys(localStorage).filter((k) => k.startsWith('aarambh.')).forEach((k) => localStorage.removeItem(k)); } catch { /* ignore */ }
    setCleared(true);
  };
  return (
    <article className="mx-auto max-w-3xl px-4 pt-8">
      <h1 className="text-4xl font-extrabold leading-tight">About Aarambh</h1>
      <p className="mt-3 text-lg">
        Aarambh (“a beginning”) helps Indian families find the government money and help they can claim, counted honestly, explained simply and in their own
        language. It is built by <strong>ProgVision</strong>, an independent team. <strong>It is not a government website</strong>, and it is not linked to any
        ministry or department.
      </p>

      <section id="privacy" className="card mt-8 scroll-mt-24 p-5">
        <h2 className="text-2xl font-bold">Privacy, in plain words</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li><strong>No account, no login, no Aadhaar.</strong> We never ask for Aadhaar, phone, bank or OTP details.</li>
          <li><strong>Your answers stay on this device</strong> (in your browser's storage). They are not sent to us.</li>
          <li><strong>Sahayak:</strong> if you chat with Sahayak while online, your question is sent to Google's Gemini service to write the answer. Do not type personal numbers into it. Offline answers never leave the phone.</li>
          <li><strong>Photo resizer:</strong> your photo is processed inside your browser and never uploaded.</li>
          <li>We use no advertising, no tracking cookies and no third-party analytics.</li>
        </ul>
      </section>

      <section id="my-data" className="card mt-4 scroll-mt-24 p-5">
        <h2 className="text-2xl font-bold">Delete my answers</h2>
        <p className="mt-2">This removes everything Aarambh saved on this device: your family answers ({answered} saved now), language and chat settings.</p>
        <button onClick={clearAll} className="btn btn-ghost mt-4">{cleared ? '✓ Deleted from this device' : 'Delete everything on this device'}</button>
      </section>

      <section id="disclaimer" className="card mt-4 scroll-mt-24 p-5">
        <h2 className="text-2xl font-bold">Disclaimer</h2>
        <p className="mt-2">
          Scheme rules, amounts and dates change. We check every scheme against an official or well-sourced public page and show the date we last checked it,
          but the department's own portal and notice are always final. Results here are guidance, not a decision. Only the department can approve an application.
        </p>
        <p className="mt-2">Applying for any government scheme is free. If anyone asks for money to “approve” or “speed up” an application, do not pay; report it to the department's helpline.</p>
      </section>

      <section id="contact" className="card mt-4 scroll-mt-24 p-5">
        <h2 className="text-2xl font-bold">Found a mistake?</h2>
        <p className="mt-2">
          Tell us and we fix it, usually within a day: send the scheme name and the official link to our WhatsApp at{' '}
          <a className="font-semibold text-ink-2 underline" href="https://wa.me/917814201332" target="_blank" rel="noopener noreferrer">+91 78142 01332</a>.
          See <Link to="/how-we-verify" className="font-semibold text-ink-2 underline">how we verify</Link>.
        </p>
      </section>
    </article>
  );
}
