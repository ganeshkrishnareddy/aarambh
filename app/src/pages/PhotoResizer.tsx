import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { GuideHead } from '../components/Guide';
import { PHOTO_SPECS, type PhotoSpec } from '../data/guides/cutoffs';

/** Encodes the canvas as JPEG, lowering quality until it fits the size limit (in-browser, nothing uploaded). */
async function fit(canvas: HTMLCanvasElement, spec: PhotoSpec): Promise<Blob> {
  const at = (q: number) => new Promise<Blob>((res) => canvas.toBlob((b) => res(b!), 'image/jpeg', q));
  let lo = 0.3, hi = 1, best = await at(lo);
  for (let i = 0; i < 7; i++) {
    const q = (lo + hi) / 2;
    const b = await at(q);
    if (b.size / 1024 <= spec.maxKB) { best = b; lo = q; } else hi = q;
  }
  return best.size / 1024 < spec.minKB ? padTo(best, spec.minKB + 1) : best;
}

/**
 * Small, clean images (signatures) can compress below a portal's minimum KB. A JPEG comment
 * (COM) segment right after the start marker adds bytes without changing a single pixel.
 */
async function padTo(jpeg: Blob, targetKB: number): Promise<Blob> {
  const bytes = new Uint8Array(await jpeg.arrayBuffer());
  const need = Math.min(65533, Math.ceil(targetKB * 1024 - bytes.length));
  if (need <= 4) return jpeg;
  const seg = new Uint8Array(need);
  seg[0] = 0xff; seg[1] = 0xfe; // COM marker
  const len = need - 2;
  seg[2] = len >> 8; seg[3] = len & 0xff;
  seg.fill(0x20, 4); // spaces
  return new Blob([bytes.subarray(0, 2), seg, bytes.subarray(2)], { type: 'image/jpeg' });
}

export default function PhotoResizer() {
  const [params, setParams] = useSearchParams();
  const spec = PHOTO_SPECS.find((p) => p.id === params.get('preset')) ?? PHOTO_SPECS[0];
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0.5, y: 0.5 });
  const [out, setOut] = useState<{ url: string; kb: number } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Draw the crop: cover the target box, then zoom and pan.
  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !img) return;
    c.width = spec.w; c.height = spec.h;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, c.width, c.height);
    const scale = Math.max(spec.w / img.width, spec.h / img.height) * zoom;
    const dw = img.width * scale, dh = img.height * scale;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, (spec.w - dw) * pos.x, (spec.h - dh) * pos.y, dw, dh);
    let cancelled = false;
    fit(c, spec).then((b) => {
      if (cancelled) return;
      setOut((prev) => { if (prev) URL.revokeObjectURL(prev.url); return { url: URL.createObjectURL(b), kb: b.size / 1024 }; });
    });
    return () => { cancelled = true; };
  }, [img, spec, zoom, pos]);

  const load = (f: File | undefined) => {
    if (!f) return;
    const url = URL.createObjectURL(f);
    const i = new Image();
    i.onload = () => { setImg(i); setZoom(1); setPos({ x: 0.5, y: 0.5 }); };
    i.src = url;
  };

  const tooSmall = out && out.kb < spec.minKB;

  return (
    <>
      <GuideHead
        kicker="Free tool"
        title="Photo & signature resizer for exam forms"
        intro={<>Pick the exam, choose a photo, and download a JPG with the right size and KB. <strong>Your photo never leaves this phone</strong>: everything happens in the browser.</>}
      />
      <div className="mx-auto mt-6 grid max-w-6xl gap-6 px-4 lg:grid-cols-[1fr_380px]">
        <div className="card p-5">
          <label className="block text-sm font-bold" htmlFor="preset">Exam and type</label>
          <select
            id="preset" value={spec.id} onChange={(e) => setParams({ preset: e.target.value }, { replace: true })}
            className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2.5"
          >
            {PHOTO_SPECS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
          <p className="mt-2 text-sm text-muted">{spec.w} × {spec.h} px · {spec.minKB}–{spec.maxKB} KB · JPG. {spec.note}</p>

          <label className="btn btn-primary mt-5 w-full cursor-pointer sm:w-auto">
            {img ? 'Choose a different picture' : `Choose ${spec.kind === 'photo' ? 'a photo' : 'a signature image'}`}
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => load(e.target.files?.[0])} />
          </label>

          {img && (
            <div className="mt-5 space-y-4">
              <label className="block text-sm font-semibold">Zoom
                <input type="range" min="1" max="3" step="0.01" value={zoom} onChange={(e) => setZoom(+e.target.value)} className="mt-1 w-full accent-[var(--color-ink)]" />
              </label>
              <label className="block text-sm font-semibold">Move left / right
                <input type="range" min="0" max="1" step="0.01" value={pos.x} onChange={(e) => setPos({ ...pos, x: +e.target.value })} className="mt-1 w-full accent-[var(--color-ink)]" />
              </label>
              <label className="block text-sm font-semibold">Move up / down
                <input type="range" min="0" max="1" step="0.01" value={pos.y} onChange={(e) => setPos({ ...pos, y: +e.target.value })} className="mt-1 w-full accent-[var(--color-ink)]" />
              </label>
            </div>
          )}
          <ul className="mt-6 list-disc space-y-1 pl-5 text-sm text-muted">
            <li>Photo: recent, face looking straight, plain white or light background, no cap or dark glasses.</li>
            <li>Signature: sign in black ink on white paper, photograph it in good light, crop close.</li>
            <li>Sizes are the commonly published limits. Always check the current official notice.</li>
          </ul>
        </div>

        <div className="card flex flex-col items-center p-5">
          <p className="self-start text-sm font-bold">Preview</p>
          <div className="mt-3 grid w-full place-items-center rounded-xl bg-paper p-4">
            <canvas ref={canvasRef} className="max-h-72 max-w-full border border-line bg-white shadow-sm" style={{ aspectRatio: `${spec.w}/${spec.h}` }} aria-label="Resized preview" />
          </div>
          {out && img ? (
            <>
              <p className={`mt-3 text-sm font-semibold ${tooSmall ? 'text-check' : 'text-leaf'}`}>
                {out.kb.toFixed(0)} KB · {spec.w}×{spec.h} px {tooSmall ? `(below ${spec.minKB} KB: use a sharper picture)` : '✓ within limits'}
              </p>
              <a href={out.url} download={`${spec.id}-${spec.w}x${spec.h}.jpg`} className="btn btn-sun mt-3 w-full">Download JPG</a>
            </>
          ) : <p className="mt-3 text-sm text-muted">Your resized picture appears here.</p>}
        </div>
      </div>
    </>
  );
}
