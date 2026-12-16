import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Ribbon } from '../components/Brand';
import { SCHEMES, schemeBySlug } from '../data/schemes';
import { emptyProfile, type Profile } from '../data/types';
import { describeRule } from '../engine/describe';
import { evaluateScheme } from '../engine/eligibility';

const STORY = schemeBySlug('pm-kisan-samman-nidhi')!;
// A scheme where public sources disagree on the amount, to show what "listed" means.
const DISPUTED = SCHEMES.find((s) => s.confidence === 'listed' && s.amount && 'min' in s.amount && s.amount.min !== s.amount.max) ?? SCHEMES.find((s) => s.confidence === 'listed');

const FAMILY_A: Profile = { ...emptyProfile(), state: 'Andhra Pradesh', occupations: ['farmer'], landAcres: 2, incomeTaxPayer: false, govtEmployee: false };
const FAMILY_B: Profile = { ...emptyProfile(), state: 'Andhra Pradesh', occupations: ['farmer'] };

const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };

const CHAPTERS = [
  { id: 'source', title: 'Find the official source' },
  { id: 'cross', title: 'Cross-check it' },
  { id: 'rules', title: 'Turn rules into checks' },
  { id: 'family', title: 'Test on real families' },
  { id: 'count', title: 'Count it honestly' },
  { id: 'date', title: 'Date it, link it, re-check it' },
  { id: 'you', title: 'You can correct us' },
];

export default function HowWeVerify() {
  const [active, setActive] = useState(CHAPTERS[0].id);
  const refs = useRef<Record<string, HTMLElement | null>>({});
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.filter((e) => e.isIntersecting).forEach((e) => setActive(e.target.id)),
      { rootMargin: '-40% 0px -55% 0px' },
    );
    Object.values(refs.current).forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const verified = SCHEMES.filter((s) => s.confidence === 'verified').length;
  const govLinks = SCHEMES.filter((s) => /\.(gov|nic)\.in$/.test(host(s.officialUrl))).length;
  const a = evaluateScheme(STORY, FAMILY_A), b = evaluateScheme(STORY, FAMILY_B);
  const idx = CHAPTERS.findIndex((c) => c.id === active);

  const ch = (id: string) => ({ id, ref: (el: HTMLElement | null) => { refs.current[id] = el; }, className: 'scroll-mt-28 py-12 first:pt-4' });

  return (
    <>
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-5xl px-4 pb-12 pt-12">
          <p className="text-sm font-bold uppercase tracking-widest text-sun">How we verify · a true story</p>
          <h1 className="mt-2 max-w-3xl text-4xl font-extrabold leading-[1.05] sm:text-6xl">How ₹6,000 gets onto Aarambh.</h1>
          <p className="mt-5 max-w-2xl text-lg text-white/80">
            Follow one real scheme, <strong className="text-white">{STORY.name.en}</strong>, from a government web page to the number a farmer sees on their
            phone. Every scheme on Aarambh goes through the same {CHAPTERS.length} steps.
          </p>
        </div>
        <Ribbon className="h-4 w-full" />
      </section>

      {/* Progress: sticky bar on phones, side rail on large screens */}
      <div className="sticky top-16 z-20 border-b border-line bg-paper/95 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-2 text-sm">
          <span className="font-bold text-saffron-deep">Step {idx + 1}/{CHAPTERS.length}</span>
          <span className="truncate font-semibold">{CHAPTERS[idx].title}</span>
          <span className="ml-auto h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-line"><span className="block h-full bg-saffron transition-all" style={{ width: `${((idx + 1) / CHAPTERS.length) * 100}%` }} /></span>
        </div>
      </div>

      <div className="mx-auto grid max-w-5xl gap-10 px-4 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Story steps" className="hidden lg:block">
          <ol className="sticky top-24 mt-12 space-y-1 border-l-2 border-line">
            {CHAPTERS.map((c, i) => (
              <li key={c.id}>
                <a href={`#${c.id}`} className={`-ml-0.5 block border-l-2 py-1.5 pl-4 text-sm transition ${active === c.id ? 'border-saffron font-bold text-ink' : 'border-transparent text-muted hover:text-ink'}`}>
                  <span className="mr-1 text-xs">{i + 1}.</span>{c.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="divide-y divide-line">
          <section {...ch('source')}>
            <Step n={1} title="Find the official source" />
            <p className="mt-3 text-lg text-muted">We start from the scheme's own government page, not a news article or a blog.</p>
            <Browser url={STORY.sourceUrl}>
              <p className="text-xs font-bold uppercase tracking-wide text-muted">{STORY.portalName}</p>
              <p className="mt-1 text-xl font-bold">{STORY.name.en}</p>
              <p className="mt-2 text-sm">{STORY.summary.en}</p>
            </Browser>
            <p className="mt-4 text-sm text-muted">Today, <strong className="text-ink">{govLinks} of {SCHEMES.length}</strong> schemes link to an official .gov.in or .nic.in portal for applying.</p>
          </section>

          <section {...ch('cross')}>
            <Step n={2} title="Cross-check it" />
            <p className="mt-3 text-lg text-muted">
              A second public source must agree on the amount. When they agree, the scheme is marked <Badge tone="leaf">Verified</Badge>. When they disagree,
              it is marked <Badge tone="check">Listed</Badge> and we use the <strong className="text-ink">lower</strong> amount, so we never over-promise.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="card p-4">
                <Badge tone="leaf">Verified</Badge>
                <p className="mt-2 font-bold">{STORY.name.en}</p>
                <p className="money text-leaf">{STORY.amountLabel}</p>
                <p className="mt-1 text-xs text-muted">Sources agree.</p>
              </div>
              {DISPUTED && (
                <div className="card p-4">
                  <Badge tone="check">Listed</Badge>
                  <p className="mt-2 font-bold">{DISPUTED.name.en}</p>
                  <p className="money text-check">{DISPUTED.amountLabel}</p>
                  <p className="mt-1 text-xs text-muted">Sources differ, so only the lower figure counts in your total.</p>
                </div>
              )}
            </div>
            <p className="mt-4 text-sm text-muted">Right now <strong className="text-ink">{verified}</strong> schemes are fully verified and <strong className="text-ink">{SCHEMES.length - verified}</strong> are listed with their official link while we re-check them.</p>
          </section>

          <section {...ch('rules')}>
            <Step n={3} title="Turn rules into checks" />
            <p className="mt-3 text-lg text-muted">Eligibility text becomes a list of plain conditions a computer can test, one by one:</p>
            <ol className="card mt-5 divide-y divide-line p-0">
              {STORY.rules.map((r, i) => (
                <li key={i} className="flex gap-3 px-4 py-3"><span className="font-display font-extrabold text-sun">{i + 1}</span><span>{describeRule(r)}</span></li>
              ))}
              {STORY.notEligibleIf.slice(0, 3).map((x) => (
                <li key={x} className="flex gap-3 px-4 py-3 text-muted"><span className="font-bold text-no" aria-hidden>✕</span><span>Not eligible if: {x}</span></li>
              ))}
            </ol>
          </section>

          <section {...ch('family')}>
            <Step n={4} title="Test on real families" />
            <p className="mt-3 text-lg text-muted">
              Each check returns <Badge tone="leaf">✓ yes</Badge>, <Badge tone="no">✕ no</Badge> or <Badge tone="check">? not told yet</Badge>. We never guess a
              missing answer. Here is the same scheme run for two families, live, by the engine this site uses:
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <FamilyCard title="Family A: told us everything" m={a} />
              <FamilyCard title="Family B: hasn't said how much land" m={b} />
            </div>
          </section>

          <section {...ch('count')}>
            <Step n={5} title="Count it honestly" />
            <p className="mt-3 text-lg text-muted">
              Only <strong className="text-ink">confirmed</strong> schemes go into your yearly total. Health cover, loans and savings plans are shown in
              their own boxes, never added to “cash every year”. If two schemes pay the same money (like a state top-up that already includes the central
              share), it is counted once.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[['Cash every year', 'counted', 'text-leaf'], ['One-time grants', 'separate', 'text-ink'], ['Insurance cover', 'never cash', 'text-check'], ['Loans', 'never cash', 'text-no']].map(([t, d, tone]) => (
                <div key={t} className="card p-4 text-center"><p className="text-sm font-bold">{t}</p><p className={`mt-1 text-xs font-semibold ${tone}`}>{d}</p></div>
              ))}
            </div>
          </section>

          <section {...ch('date')}>
            <Step n={6} title="Date it, link it, re-check it" />
            <p className="mt-3 text-lg text-muted">Every scheme page shows when it was last checked and links to the source, so you can check us.</p>
            <div className="card mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 p-4 text-sm">
              <span><strong>Last checked:</strong> {STORY.lastVerified}</span>
              <span><strong>Source:</strong> <a className="underline" href={STORY.sourceUrl} target="_blank" rel="noopener noreferrer">{host(STORY.sourceUrl)}</a></span>
              <span><strong>Apply at:</strong> <a className="underline" href={STORY.officialUrl} target="_blank" rel="noopener noreferrer">{host(STORY.officialUrl)}</a></span>
            </div>
            <p className="mt-4 text-sm text-muted">Exam cutoffs and rank estimates follow the same rule: if two sources disagree, we leave the cell blank or show both, never a guess.</p>
          </section>

          <section {...ch('you')}>
            <Step n={7} title="You can correct us" />
            <p className="mt-3 text-lg text-muted">Rules change. If you see a wrong amount or a broken link, send us the official page and we re-check it, usually within a day.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/contact" className="btn btn-primary">Report a correction</Link>
              <Link to={`/schemes/${STORY.slug}`} className="btn btn-ghost">See the {STORY.name.en} page</Link>
              <Link to="/check" className="btn btn-sun">Check my family</Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

function Step({ n, title }: { n: number; title: string }) {
  return (
    <div className="flex items-baseline gap-3">
      <span className="font-display text-5xl font-extrabold text-sun">{String(n).padStart(2, '0')}</span>
      <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
    </div>
  );
}

function Badge({ tone, children }: { tone: 'leaf' | 'check' | 'no'; children: React.ReactNode }) {
  const c = { leaf: 'bg-leaf-soft text-leaf', check: 'bg-check-soft text-check', no: 'bg-[#fbe9ed] text-no' }[tone];
  return <span className={`chip ${c}`}>{children}</span>;
}

function Browser({ url, children }: { url: string; children: React.ReactNode }) {
  return (
    <figure className="mt-5 overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
      <div className="flex items-center gap-2 border-b border-line bg-paper-2 px-3 py-2">
        <span className="flex gap-1" aria-hidden>{[0, 1, 2].map((i) => <span key={i} className="h-2.5 w-2.5 rounded-full bg-line" />)}</span>
        <a href={url} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate rounded-full bg-white px-3 py-1 text-xs text-muted">🔒 {url.replace(/^https?:\/\//, '')}</a>
      </div>
      <div className="p-4">{children}</div>
    </figure>
  );
}

function FamilyCard({ title, m }: { title: string; m: ReturnType<typeof evaluateScheme> }) {
  const status = { eligible: ['Confirmed', 'bg-leaf-soft text-leaf'], likely: ['Likely: one thing to check', 'bg-check-soft text-check'], no: ['Not eligible', 'bg-[#fbe9ed] text-no'] }[m.status];
  return (
    <div className="card p-4">
      <p className="font-bold">{title}</p>
      <ul className="mt-2 space-y-1 text-sm">
        {m.checks.map((c, i) => (
          <li key={i} className="flex gap-2">
            <span className={`w-4 shrink-0 font-bold ${c.result === 'pass' ? 'text-leaf' : c.result === 'fail' ? 'text-no' : 'text-check'}`}>{c.result === 'pass' ? '✓' : c.result === 'fail' ? '✕' : '?'}</span>
            <span>{describeRule(c.rule)}</span>
          </li>
        ))}
      </ul>
      <p className={`chip mt-3 ${status[1]}`}>{status[0]}</p>
      <p className="mt-2 text-xs text-muted">{m.status === 'eligible' ? 'Added to the yearly cash total.' : m.status === 'likely' ? 'Shown, but NOT added to the total until answered.' : 'Not shown in the total.'}</p>
    </div>
  );
}
