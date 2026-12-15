import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import type { Lang, Profile, Scheme } from '../data/types';
import { offlineReply, type Reply } from '../assistant/tools';
import { useProfile } from '../state/profile';

const LANGS: { code: Lang; label: string; bcp: string }[] = [
  { code: 'en', label: 'English', bcp: 'en-IN' }, { code: 'hi', label: 'हिन्दी', bcp: 'hi-IN' },
  { code: 'te', label: 'తెలుగు', bcp: 'te-IN' }, { code: 'ta', label: 'தமிழ்', bcp: 'ta-IN' },
  { code: 'kn', label: 'ಕನ್ನಡ', bcp: 'kn-IN' }, { code: 'ml', label: 'മലയാളം', bcp: 'ml-IN' },
  { code: 'mr', label: 'मराठी', bcp: 'mr-IN' }, { code: 'bn', label: 'বাংলা', bcp: 'bn-IN' },
  { code: 'gu', label: 'ગુજરાતી', bcp: 'gu-IN' }, { code: 'pa', label: 'ਪੰਜਾਬੀ', bcp: 'pa-IN' },
  { code: 'or', label: 'ଓଡ଼ିଆ', bcp: 'or-IN' },
];

const HELLO: Partial<Record<Lang, string>> = {
  en: 'Namaste! I am Sahayak. Ask me about any government scheme, or tell me about your family and I will find what you can claim.',
  hi: 'नमस्ते! मैं सहायक हूँ। किसी भी सरकारी योजना के बारे में पूछिए, या अपने परिवार के बारे में बताइए।',
  te: 'నమస్తే! నేను సహాయక్. ఏ ప్రభుత్వ పథకం గురించైనా అడగండి, లేదా మీ కుటుంబం గురించి చెప్పండి.',
};

const SUGGEST = [
  'I am a farmer in Andhra Pradesh with 2 acres',
  'Pension for my 72 year old mother',
  'Scholarships for an SC student in Class 10',
  'Someone is asking ₹500 to apply. Is that okay?',
];

interface Msg { who: 'me' | 'bot'; text: string; schemes?: Scheme[]; offline?: boolean; saved?: string[] }


const FACT_LABEL: Partial<Record<keyof Profile, string>> = {
  state: 'state', occupations: 'work', landAcres: 'land', oldestAge: 'age', widow: 'widow', pregnant: 'pregnancy',
  rationCard: 'ration card', schoolChildren: 'children', caste: 'category', incomeBand: 'income', disabled: 'disability',
  womanAdult: 'woman in family', area: 'village / town', collegeStudent: 'college', secondaryChild: 'Class 9–12',
  incomeTaxPayer: 'income tax', govtEmployee: 'govt job', noPuccaHouse: 'house', girlUnder10: 'young girl',
};

// ── tiny, safe markdown: [text](/internal) or (https://…), **bold**, line breaks ──
function Rich({ text }: { text: string }) {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    out.push(text.slice(last, m.index));
    if (m[1]) {
      const href = m[2];
      out.push(href.startsWith('/')
        ? <Link key={k++} to={href} className="font-semibold text-ink-2 underline underline-offset-2">{m[1]}</Link>
        : /^https:\/\//.test(href)
          ? <a key={k++} href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink-2 underline underline-offset-2">{m[1]} ↗</a>
          : m[1]);
    } else out.push(<strong key={k++}>{m[3]}</strong>);
    last = m.index + m[0].length;
  }
  out.push(text.slice(last));
  return <>{out.map((n, i) => typeof n === 'string'
    ? n.split('\n').map((line, j, arr) => <Fragment key={`${i}-${j}`}>{line.replace(/^\s*[-*]\s+/, '• ')}{j < arr.length - 1 && <br />}</Fragment>)
    : n)}</>;
}

const plain = (t: string) => t.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_#`]/g, '').replace(/₹/g, 'rupees ');

type SR = { lang: string; interimResults: boolean; start(): void; stop(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null };
const SpeechRec = (typeof window !== 'undefined' ? (window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: new () => SR }).webkitSpeechRecognition : undefined);

export default function Sahayak() {
  const { profile, merge } = useProfile();
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('aarambh.lang') as Lang) || 'en');
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [speak, setSpeak] = useState(false);
  const [aiDownUntil, setAiDownUntil] = useState(0);
  const pendingRef = useRef<Reply['pending']>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const recRef = useRef<SR | null>(null);
  const profileRef = useRef(profile);
  profileRef.current = profile;

  useEffect(() => { localStorage.setItem('aarambh.lang', lang); }, [lang]);
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }); }, [msgs, busy]);

  const say = useCallback((text: string) => {
    if (!speak || !('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(plain(text));
    const bcp = LANGS.find((l) => l.code === lang)!.bcp;
    u.lang = bcp;
    const v = speechSynthesis.getVoices().find((x) => x.lang === bcp) ?? speechSynthesis.getVoices().find((x) => x.lang.startsWith(lang));
    if (v) u.voice = v;
    u.rate = 0.95;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }, [speak, lang]);

  const send = useCallback(async (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    setInput('');
    setMsgs((m) => [...m, { who: 'me', text }]);
    setBusy(true);
    const saved: string[] = [];
    const onFacts = (f: Partial<Profile>) => {
      const fresh = Object.fromEntries(Object.entries(f).filter(([k, v]) => v !== null && profileRef.current[k as keyof Profile] === null));
      if (Object.keys(fresh).length) {
        merge(fresh as Partial<Profile>);
        Object.keys(fresh).forEach((k) => saved.push(FACT_LABEL[k as keyof Profile] ?? k));
      }
    };
    let reply: Reply;
    const useAi = navigator.onLine && Date.now() > aiDownUntil;
    try {
      if (!useAi) throw new Error('offline');
      const { askGemini } = await import('../assistant/gemini');
      reply = await Promise.race([
        askGemini(text, lang, profileRef.current, onFacts),
        new Promise<never>((_, rej) => setTimeout(() => rej(new Error('timeout')), 25000)),
      ]);
    } catch (e) {
      if (useAi) { console.warn('[Sahayak] AI unavailable, using offline search:', e); setAiDownUntil(Date.now() + 60_000); }
      reply = { ...offlineReply(text, profileRef.current, pendingRef.current), offline: true };
      onFacts(reply.facts);
    }
    pendingRef.current = reply.pending ?? null;
    setMsgs((m) => [...m, { who: 'bot', text: reply.text, schemes: reply.schemes, offline: reply.offline, saved: [...new Set(saved)] }]);
    setBusy(false);
    say(reply.text);
  }, [busy, lang, aiDownUntil, merge, say]);

  useEffect(() => {
    const h = (e: Event) => {
      setOpen(true);
      const q = (e as CustomEvent<string | undefined>).detail;
      if (q) setTimeout(() => send(q), 50);
    };
    window.addEventListener('sahayak:open', h);
    return () => window.removeEventListener('sahayak:open', h);
  }, [send]);

  const mic = () => {
    if (!SpeechRec) return;
    if (listening) { recRef.current?.stop(); return; }
    const r = new SpeechRec();
    r.lang = LANGS.find((l) => l.code === lang)!.bcp;
    r.interimResults = true;
    r.onresult = (e) => {
      const t = Array.from(e.results).map((x) => x[0].transcript).join('');
      setInput(t);
    };
    r.onend = () => {
      setListening(false);
      setInput((t) => { if (t.trim()) setTimeout(() => send(t), 0); return t; });
    };
    r.onerror = () => setListening(false);
    recRef.current = r;
    setListening(true);
    r.start();
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-3 z-40 flex items-center gap-2 rounded-full bg-ink p-1.5 font-bold text-white shadow-lg shadow-ink/30 ring-4 ring-white/90 transition hover:-translate-y-0.5 md:bottom-6 md:right-4 md:py-2 md:pl-2 md:pr-4"
          aria-label="Ask Sahayak, the scheme helper"
        >
          <img src="/brand/sahayak.svg" alt="" className="h-11 w-11 md:h-9 md:w-9" />
          <span className="hidden md:inline">Ask Sahayak</span>
        </button>
      )}

      {open && (
        <section
          role="dialog" aria-label="Sahayak scheme helper"
          className="fixed inset-x-0 bottom-0 z-50 flex h-[85dvh] flex-col overflow-hidden rounded-t-3xl border border-line bg-paper shadow-2xl md:inset-x-auto md:bottom-6 md:right-6 md:h-[min(640px,80vh)] md:w-[400px] md:rounded-3xl"
        >
          <header className="flex items-center gap-3 bg-ink px-4 py-3 text-white">
            <img src="/brand/sahayak.svg" alt="" className="h-10 w-10 rounded-full bg-white/10" />
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-bold leading-tight">Sahayak</p>
              <p className="text-xs text-white/70">Answers only from Aarambh's checked scheme list</p>
            </div>
            <select
              value={lang} onChange={(e) => setLang(e.target.value as Lang)} aria-label="Reply language"
              className="rounded-lg border border-white/20 bg-white/10 px-2 py-1 text-sm text-white [&>option]:text-ink"
            >
              {LANGS.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
            <button
              onClick={() => { setSpeak((s) => !s); window.speechSynthesis?.cancel(); }}
              aria-pressed={speak} aria-label={speak ? 'Stop reading answers aloud' : 'Read answers aloud'}
              className={`grid h-9 w-9 place-items-center rounded-full ${speak ? 'bg-sun text-ink' : 'bg-white/10'}`}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 5 6 9H3v6h3l5 4V5z" />{speak && <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />}</svg>
            </button>
            <button onClick={() => { setOpen(false); window.speechSynthesis?.cancel(); }} aria-label="Close Sahayak" className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-xl">×</button>
          </header>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            <Bubble who="bot"><p>{HELLO[lang] ?? HELLO.en}</p></Bubble>
            {msgs.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGEST.map((s) => (
                  <button key={s} onClick={() => send(s)} className="rounded-full border border-line bg-white px-3 py-1.5 text-left text-sm text-ink hover:border-ink-2">{s}</button>
                ))}
              </div>
            )}
            {msgs.map((m, i) => (
              <Bubble key={i} who={m.who}>
                <p className="leading-relaxed"><Rich text={m.text} /></p>
                {m.schemes && m.schemes.length > 0 && (
                  <ul className="mt-3 space-y-2">
                    {m.schemes.map((s) => (
                      <li key={s.id}>
                        <Link to={`/schemes/${s.slug}`} onClick={() => window.innerWidth < 768 && setOpen(false)} className="block rounded-xl border border-line bg-paper px-3 py-2 hover:border-ink-2">
                          <span className="block text-sm font-bold text-ink">{s.name.en}</span>
                          <span className="block text-xs text-muted">{s.level === 'central' ? 'All India' : s.state} · {s.amountLabel}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                {m.saved && m.saved.length > 0 && (
                  <p className="mt-2 rounded-lg bg-leaf/10 px-2 py-1 text-xs font-semibold text-leaf">
                    ✓ Saved to your checker: {m.saved.join(', ')} · <Link to="/check" className="underline">see results</Link>
                  </p>
                )}
                {m.offline && <p className="mt-2 text-[11px] text-muted">Answered by offline search (AI not reachable right now).</p>}
              </Bubble>
            ))}
            {busy && <Bubble who="bot"><span className="inline-flex gap-1" aria-label="Sahayak is typing"><Dot /><Dot d="150ms" /><Dot d="300ms" /></span></Bubble>}
          </div>

          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-end gap-2 border-t border-line bg-white p-3 pb-[max(12px,env(safe-area-inset-bottom))]">
            {SpeechRec && (
              <button
                type="button" onClick={mic} aria-pressed={listening} aria-label={listening ? 'Stop listening' : 'Speak your question'}
                className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${listening ? 'animate-pulse bg-saffron text-white' : 'bg-ink-soft text-ink'}`}
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
              </button>
            )}
            <label className="sr-only" htmlFor="sahayak-input">Your question</label>
            <textarea
              id="sahayak-input" rows={1} value={input} onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); } }}
              placeholder={listening ? 'Listening…' : 'Ask in any language…'}
              className="max-h-28 min-h-11 flex-1 resize-none rounded-2xl border border-line bg-paper px-4 py-2.5 text-[15px] outline-none focus:border-ink-2"
            />
            <button type="submit" disabled={!input.trim() || busy} aria-label="Send" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-saffron text-white disabled:opacity-40">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
            </button>
          </form>
          <p className="bg-white px-4 pb-2 text-center text-[11px] text-muted">Not a government service. Never share Aadhaar, bank or OTP details here.</p>
        </section>
      )}
    </>
  );
}

function Bubble({ who, children }: { who: 'me' | 'bot'; children: ReactNode }) {
  return (
    <div className={`flex ${who === 'me' ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-[15px] ${who === 'me' ? 'rounded-br-md bg-ink text-white' : 'rounded-bl-md border border-line bg-white text-ink'}`}>
        {children}
      </div>
    </div>
  );
}

const Dot = ({ d = '0ms' }: { d?: string }) => <span className="h-2 w-2 animate-bounce rounded-full bg-muted" style={{ animationDelay: d }} />;
