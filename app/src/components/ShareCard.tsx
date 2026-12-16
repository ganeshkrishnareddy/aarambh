import { useEffect, useState } from 'react';
import type { Match } from '../engine/eligibility';
import { useName, useT } from '../i18n';
import { cardSchemes, drawShareCard, shareText, type CardText } from '../lib/shareCard';

function WhatsAppGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
      <path d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.5-.3z" />
    </svg>
  );
}

/** "Share on WhatsApp": a picture of the family's result, made on the phone. Nothing is uploaded. */
export function ShareCard({ matches, state }: { matches: Match[]; state: string | null }) {
  const t = useT();
  const nm = useName();
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [note, setNote] = useState('');

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const confirmedCount = matches.filter((m) => m.status === 'eligible' && !m.coveredBy).length;
  if (!cardSchemes(matches).length) return null;

  const tx: CardText = {
    title: t('Our family can claim'),
    perYear: t('per year'),
    yearly: t('Cash into your bank, every year'),
    oneTime: t('one-time'),
    cover: t('health cover'),
    main: t('Main schemes'),
    cta: t('Check your family, free'),
    fine: t('No Aadhaar, no signup. Applying is always free.'),
    confirmed: t('{n} confirmed', confirmedCount),
    name: (m) => nm(m.scheme.name),
  };

  const share = async () => {
    setBusy(true); setNote('');
    try {
      const blob = await drawShareCard(matches, state, tx);
      const file = new File([blob], 'aarambh-family-benefits.png', { type: 'image/png' });
      const text = shareText(matches, tx);
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text });
          return;
        } catch (e) {
          if ((e as DOMException).name === 'AbortError') return;
        }
      }
      // Desktop and older phones: save the picture, open WhatsApp with the text.
      const url = URL.createObjectURL(blob);
      setPreview(url);
      const a = document.createElement('a');
      a.href = url; a.download = file.name; a.click();
      window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
      setNote(t('Picture saved. Attach it in WhatsApp.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-5">
      <button type="button" onClick={share} disabled={busy} className="btn min-h-11 bg-[#1f7a44] text-white hover:bg-[#186338] disabled:opacity-60">
        <WhatsAppGlyph />
        {busy ? '…' : t('Share on WhatsApp')}
      </button>
      {note && <p className="mt-2 text-sm text-muted" role="status">{note}</p>}
      {preview && <img src={preview} alt={t('Share on WhatsApp')} className="mt-3 w-48 rounded-xl ring-1 ring-line" />}
    </div>
  );
}
