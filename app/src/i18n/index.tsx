import { useSyncExternalStore } from 'react';
import type { Lang, Localized } from '../data/types';
import { STRINGS } from './strings';

export const LANGS: { code: Lang; label: string; bcp: string }[] = [
  { code: 'en', label: 'English', bcp: 'en-IN' }, { code: 'hi', label: 'हिन्दी', bcp: 'hi-IN' },
  { code: 'te', label: 'తెలుగు', bcp: 'te-IN' }, { code: 'ta', label: 'தமிழ்', bcp: 'ta-IN' },
  { code: 'kn', label: 'ಕನ್ನಡ', bcp: 'kn-IN' }, { code: 'ml', label: 'മലയാളം', bcp: 'ml-IN' },
  { code: 'bn', label: 'বাংলা', bcp: 'bn-IN' }, { code: 'mr', label: 'मराठी', bcp: 'mr-IN' },
  { code: 'gu', label: 'ગુજરાતી', bcp: 'gu-IN' }, { code: 'pa', label: 'ਪੰਜਾਬੀ', bcp: 'pa-IN' },
  { code: 'or', label: 'ଓଡ଼ିଆ', bcp: 'or-IN' },
];
const ORDER: Lang[] = ['hi', 'te', 'ta', 'kn', 'ml', 'bn', 'mr', 'gu', 'pa', 'or'];
const KEY = 'aarambh.lang';

function initial(): Lang {
  if (typeof window === 'undefined') return 'en';
  const saved = localStorage.getItem(KEY) as Lang | null;
  return saved && LANGS.some((l) => l.code === saved) ? saved : 'en';
}

let current: Lang = initial();
const subs = new Set<() => void>();
if (typeof document !== 'undefined') document.documentElement.lang = LANGS.find((l) => l.code === current)!.bcp;

export function setLang(l: Lang) {
  current = l;
  try { localStorage.setItem(KEY, l); } catch { /* private mode */ }
  document.documentElement.lang = LANGS.find((x) => x.code === l)!.bcp;
  subs.forEach((f) => f());
}

export const getLang = () => current;

export function useLang(): Lang {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => current, () => 'en');
}

/** Translate an English UI string into the given language; falls back to English. */
export function translate(lang: Lang, en: string, n?: string | number): string {
  const row = lang === 'en' ? undefined : STRINGS[en];
  const s = row ? row[ORDER.indexOf(lang)] || en : en;
  return n === undefined ? s : s.replace('{n}', String(n));
}

export function useT() {
  const lang = useLang();
  return (en: string, n?: string | number) => translate(lang, en, n);
}

export function LanguagePicker({ className = '' }: { className?: string }) {
  const lang = useLang();
  return (
    <label className={`relative inline-flex items-center ${className}`}>
      <span className="sr-only">{translate(lang, 'Language')}</span>
      <svg aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute left-2.5 size-4 text-ink-2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 2.5 15.4 0 18M12 3c-2.5 2.6-2.5 15.4 0 18" />
      </svg>
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value as Lang)}
        className="min-h-11 appearance-none rounded-full border border-line bg-white py-2 pl-8 pr-3 text-sm font-semibold text-ink outline-none hover:border-ink-2 focus:border-ink"
      >
        {LANGS.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
      </select>
    </label>
  );
}

/** A scheme / document name in the chosen language, English when missing. */
export function useName() {
  const lang = useLang();
  return (l: Localized) => (l as Record<string, string | undefined>)[lang] || l.en;
}
