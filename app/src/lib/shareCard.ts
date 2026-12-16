import type { Match } from '../engine/eligibility';
import { totals } from '../engine/eligibility';
import { inr, inrShort } from './format';

/** Text the card needs, already translated by the caller. */
export interface CardText {
  title: string;      // "Our family can claim"
  perYear: string;    // "per year"
  yearly: string;     // "Cash into your bank, every year"
  oneTime: string;    // "one-time"
  cover: string;      // "health cover"
  main: string;       // "Main schemes"
  cta: string;        // "Check your family, free"
  fine: string;       // "No Aadhaar, no signup. Applying is always free."
  confirmed: string;  // "{n} confirmed" already filled
  name: (m: Match) => string;
}

const W = 1080, H = 1350;
const C = { ink: '#1f1c5c', ink2: '#3b3fb6', sun: '#fdb515', saffron: '#ef8a17', leaf: '#2c7a33', paper: '#fbf7ee', line: '#e5dac4', muted: '#5f5b78' };
const FONT = '"Baloo 2", "Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", "Noto Sans Tamil", "Noto Sans Kannada", "Noto Sans Malayalam", "Noto Sans Bengali", "Noto Sans Gujarati", "Noto Sans Gurmukhi", "Noto Sans Oriya", "Nirmala UI", system-ui, sans-serif';

/** Only confirmed schemes go on the card: it is sent to relatives, so no maybes. */
export function cardSchemes(matches: Match[], n = 4): Match[] {
  return matches.filter((m) => m.status === 'eligible' && !m.coveredBy && m.scheme.bucket !== 'loan').slice(0, n);
}

function fit(ctx: CanvasRenderingContext2D, text: string, max: number): string {
  if (ctx.measureText(text).width <= max) return text;
  let s = text;
  while (s.length > 1 && ctx.measureText(s + '…').width > max) s = s.slice(0, -1);
  return s.trimEnd() + '…';
}

function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImg(src: string): Promise<HTMLImageElement | null> {
  return new Promise((res) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => res(null);
    i.src = src;
  });
}

function valueOf(m: Match): string {
  const { min, max } = m.value;
  if (m.scheme.bucket === 'kind' && max === 0) return '✓';
  if (!max) return '✓';
  return (min === max || !min ? inrShort(max) : `${inrShort(min)}–${inrShort(max)}`);
}

export async function drawShareCard(matches: Match[], state: string | null, tx: CardText): Promise<Blob> {
  if (document.fonts?.ready) await document.fonts.ready;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d')!;
  const t = totals(matches);

  // Paper background with a sunrise in the top band
  ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, 560);
  const g = ctx.createRadialGradient(W - 120, 40, 10, W - 120, 40, 420);
  g.addColorStop(0, 'rgba(253,181,21,0.45)'); g.addColorStop(1, 'rgba(253,181,21,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 560);
  // tricolour ribbon
  [['#ef8a17', 0], ['#ffffff', 1], ['#2c7a33', 2]].forEach(([c, i]) => { ctx.fillStyle = c as string; ctx.fillRect(0, 560 + (i as number) * 8, W, 8); });

  // Brand
  const mark = await loadImg('/brand/aarambh-mark.png');
  let bx = 72;
  if (mark) { ctx.drawImage(mark, 72, 64, 72, 72 * (mark.height / mark.width)); bx = 160; }
  ctx.fillStyle = '#fff'; ctx.font = `700 44px ${FONT}`; ctx.textBaseline = 'middle';
  ctx.fillText('Aarambh', bx, 100);
  if (state) {
    ctx.font = `600 28px ${FONT}`;
    const sw = ctx.measureText(state).width + 44;
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; rrect(ctx, W - 72 - sw, 76, sw, 50, 25); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText(state, W - 72 - sw + 22, 102);
  }

  // Headline number
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = C.sun; ctx.font = `700 34px ${FONT}`;
  ctx.fillText(fit(ctx, tx.title, W - 144), 72, 236);
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.font = `500 30px ${FONT}`;
  ctx.fillText(fit(ctx, tx.yearly, W - 144), 72, 286);
  const big = inr(t.yearly.sure.min);
  ctx.font = `600 34px ${FONT}`;
  const pw = ctx.measureText(tx.perYear).width;
  let size = 148, bw = 0;
  for (; size > 70; size -= 6) {
    ctx.font = `800 ${size}px ${FONT}`;
    bw = ctx.measureText(big).width;
    if (66 + bw + 20 + pw < W - 60) break;
  }
  ctx.fillStyle = '#fff';
  ctx.fillText(big, 66, 432);
  ctx.font = `600 34px ${FONT}`; ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillText(fit(ctx, tx.perYear, W - 60 - (86 + bw)), 86 + bw, 430);

  // Two side figures
  const chips: [string, string][] = [];
  if (t.once.sure.min > 0) chips.push([inrShort(t.once.sure.min), tx.oneTime]);
  if (t.cover.sure.max > 0) chips.push([inrShort(t.cover.sure.max), tx.cover]);
  let cx = 72;
  for (const [v, l] of chips) {
    ctx.font = `700 34px ${FONT}`; const vw = ctx.measureText(v).width;
    ctx.font = `500 26px ${FONT}`; const lw = ctx.measureText(l).width;
    const w = vw + lw + 60;
    ctx.fillStyle = 'rgba(255,255,255,0.1)'; rrect(ctx, cx, 470, w, 60, 30); ctx.fill();
    ctx.fillStyle = C.sun; ctx.font = `700 34px ${FONT}`; ctx.fillText(v, cx + 24, 512);
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = `500 26px ${FONT}`; ctx.fillText(l, cx + 36 + vw, 510);
    cx += w + 16;
    if (cx > W - 200) break;
  }

  // Scheme list
  const list = cardSchemes(matches);
  ctx.fillStyle = C.muted; ctx.font = `700 26px ${FONT}`;
  ctx.fillText(tx.main.toUpperCase() + '  ·  ' + tx.confirmed, 72, 652);
  let y = 690;
  for (const m of list) {
    ctx.fillStyle = '#fff'; rrect(ctx, 60, y, W - 120, 96, 22); ctx.fill();
    ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.arc(108, y + 48, 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(99, y + 49); ctx.lineTo(106, y + 56); ctx.lineTo(118, y + 41); ctx.stroke();
    const v = valueOf(m);
    ctx.font = `800 36px ${FONT}`; const vw = ctx.measureText(v).width;
    ctx.fillStyle = m.scheme.bucket === 'yearly' || m.scheme.bucket === 'once' ? C.leaf : C.ink;
    ctx.fillText(v, W - 96 - vw, y + 61);
    ctx.fillStyle = C.ink; ctx.font = `700 32px ${FONT}`;
    ctx.fillText(fit(ctx, tx.name(m), W - 96 - vw - 160 - 24), 144, y + 59);
    y += 112;
  }
  if (!list.length) {
    ctx.fillStyle = C.muted; ctx.font = `500 32px ${FONT}`;
    ctx.fillText('—', 72, y + 40);
  }

  // Footer call to action
  ctx.fillStyle = C.saffron; rrect(ctx, 60, H - 190, W - 120, 120, 28); ctx.fill();
  ctx.fillStyle = C.ink; ctx.font = `700 36px ${FONT}`;
  ctx.fillText(fit(ctx, tx.cta, W - 520), 100, H - 136);
  ctx.font = `500 24px ${FONT}`; ctx.fillStyle = 'rgba(31,28,92,0.8)';
  ctx.fillText(fit(ctx, tx.fine, W - 520), 100, H - 98);
  ctx.font = `800 44px ${FONT}`; ctx.fillStyle = C.ink;
  const url = 'aarambh.sbs';
  ctx.fillText(url, W - 100 - ctx.measureText(url).width, H - 112);

  return new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error('canvas'))), 'image/png'));
}

/** Plain-text version for the wa.me fallback (also used as the share message). */
export function shareText(matches: Match[], tx: CardText): string {
  const t = totals(matches);
  const lines = [
    `${tx.title}: ${inr(t.yearly.sure.min)} ${tx.perYear}`,
    ...cardSchemes(matches).map((m) => `✓ ${tx.name(m)}: ${valueOf(m)}`),
    '',
    `${tx.cta}: https://aarambh.sbs/check`,
  ];
  return lines.join('\n');
}
