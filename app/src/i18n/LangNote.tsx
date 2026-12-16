import { useLocation } from 'react-router';
import { openSahayak } from '../assistant/open';
import { useLang, useT } from '.';

// Pages whose words are fully translated; elsewhere, offer Sahayak in the chosen language.
const TRANSLATED = ['/', '/check'];

export function LangNote() {
  const lang = useLang();
  const t = useT();
  const { pathname } = useLocation();
  if (lang === 'en' || TRANSLATED.includes(pathname)) return null;
  return (
    <div data-noprint className="border-b border-line bg-saffron-soft">
      <p className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 text-sm text-ink">
        <span>{t('This page is mostly in English. Ask Sahayak to explain anything in your language.')}</span>
        <button type="button" onClick={() => openSahayak()} className="font-bold underline underline-offset-4">{t('Ask Sahayak')} →</button>
      </p>
    </div>
  );
}
