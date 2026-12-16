// Aarambh's own icon set: 32×32 grid, 1.75 ink stroke, one saffron accent shape per icon.
import type { ReactNode } from 'react';

export type IconName =
  | 'passport' | 'rank' | 'cutoffs' | 'photo' | 'scholarship' | 'documents'
  | 'deadlines' | 'resources' | 'services' | 'helpline' | 'schemes' | 'check' | 'instant' | 'complaint';

const ACCENT = 'var(--color-saffron, #ef8a17)';
const SOFT = 'var(--color-sun, #fdb515)';

const PATHS: Record<IconName, ReactNode> = {
  // Megaphone with a tick: your complaint reaches the right desk
  complaint: <>
    <path d="M5 13v6h4l10 6V7L9 13z" />
    <path d="M9 19l2 7h3l-1.5-7" />
    <path d="M23 12.5a4 4 0 0 1 0 7" stroke={ACCENT} />
    <circle cx="25" cy="7" r="4" fill={SOFT} stroke={ACCENT} />
    <path d="M23.4 7l1.2 1.2 2-2.2" stroke={ACCENT} />
  </>,
  // Phone with a lightning bolt: done in minutes
  instant: <>
    <rect x="8" y="3" width="16" height="26" rx="3" />
    <path d="M14 25.5h4" />
    <path d="M17.5 7.5L12 17h4l-1.5 6.5L20.5 14h-4z" fill={SOFT} stroke={ACCENT} />
  </>,
  // A booklet with a stamp circle
  passport: <>
    <rect x="7" y="4" width="18" height="24" rx="2.5" />
    <circle cx="16" cy="13" r="4.5" fill={SOFT} stroke="none" />
    <circle cx="16" cy="13" r="4.5" />
    <path d="M11.5 13h9M16 8.5c-1.6 1.4-1.6 7.6 0 9M16 8.5c1.6 1.4 1.6 7.6 0 9M11 22h10" />
  </>,
  // A podium with the top step lit and a rising arrow
  rank: <>
    <rect x="12" y="13" width="8" height="15" fill={ACCENT} stroke="none" />
    <path d="M4 28h24M4 28v-9h8M12 28V13h8v15M20 28v-6h8v6" />
    <path d="M16 4.5l1.3 2.7 3 .4-2.2 2 .6 2.9-2.7-1.5-2.7 1.5.6-2.9-2.2-2 3-.4z" fill={SOFT} />
  </>,
  // Bar chart with a cut-off line
  cutoffs: <>
    <path d="M5 27h22" />
    <rect x="7" y="17" width="4" height="10" rx="1" />
    <rect x="14" y="11" width="4" height="16" rx="1" fill={SOFT} />
    <rect x="21" y="7" width="4" height="20" rx="1" />
    <path d="M4 14h24" stroke={ACCENT} strokeDasharray="2.5 2.5" />
  </>,
  // Portrait inside crop marks
  photo: <>
    <path d="M4 10V6a2 2 0 0 1 2-2h4M22 4h4a2 2 0 0 1 2 2v4M28 22v4a2 2 0 0 1-2 2h-4M10 28H6a2 2 0 0 1-2-2v-4" stroke={ACCENT} />
    <circle cx="16" cy="13" r="4" fill={SOFT} />
    <path d="M9 24c1.2-4 4-6 7-6s5.8 2 7 6" />
  </>,
  // Mortarboard with tassel and coin
  scholarship: <>
    <path d="M3 12l13-6 13 6-13 6z" fill={SOFT} />
    <path d="M8 14.5V21c2.5 2.5 13.5 2.5 16 0v-6.5" />
    <path d="M27 13v7" stroke={ACCENT} />
    <circle cx="27" cy="22" r="1.6" fill={ACCENT} stroke="none" />
  </>,
  // Document with folded corner and tick
  documents: <>
    <path d="M8 4h11l6 6v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
    <path d="M19 4v6h6" />
    <circle cx="15.5" cy="19" r="5" fill={SOFT} stroke="none" />
    <path d="M12.8 19l2 2 3.7-4" stroke={ACCENT} strokeWidth="2.2" />
  </>,
  // Calendar with a ringing bell
  deadlines: <>
    <rect x="4" y="7" width="20" height="19" rx="2.5" />
    <path d="M4 13h20M10 4v5M18 4v5" />
    <rect x="8" y="17" width="4" height="4" rx="1" fill={ACCENT} stroke="none" />
    <path d="M22 20.5a4 4 0 0 1 8 0v3.5l1 1.5H21l1-1.5z" fill={SOFT} />
    <path d="M25 28h2" />
  </>,
  // Open book with a light ray
  resources: <>
    <path d="M16 9c-3-2.5-7.5-3-12-2v17c4.5-1 9-.5 12 2 3-2.5 7.5-3 12-2V7c-4.5-1-9-.5-12 2z" />
    <path d="M16 9v17" />
    <path d="M6.5 11.5c2.5-.4 5 0 7 1M6.5 15.5c2.5-.4 5 0 7 1" stroke={ACCENT} />
    <path d="M19 12.5c2-1 4.5-1.4 7-1" />
  </>,
  // Government building with pillars
  services: <>
    <path d="M4 11L16 4l12 7z" fill={SOFT} />
    <path d="M4 11L16 4l12 7M5 11h22M7 14v9M12.5 14v9M19.5 14v9M25 14v9M4 27h24M5 24h22" />
    <circle cx="16" cy="8" r="1.2" fill={ACCENT} stroke="none" />
  </>,
  // Phone handset with signal arcs
  helpline: <>
    <path d="M9 4.5l3.5 1 1 5-2.7 1.8a14 14 0 0 0 7 7l1.8-2.7 5 1 1 3.5c-.4 3-3 4.5-6 4C13 24 8 19 6 12.5c-.5-3 1-5.6 3-8z" fill={SOFT} />
    <path d="M19 4a9 9 0 0 1 9 9M19 8.5a4.5 4.5 0 0 1 4.5 4.5" stroke={ACCENT} />
  </>,
  // Rupee coin stack
  schemes: <>
    <ellipse cx="16" cy="8" rx="9" ry="3.5" fill={SOFT} />
    <path d="M7 8v5c0 2 4 3.5 9 3.5s9-1.5 9-3.5V8M7 13v5c0 2 4 3.5 9 3.5s9-1.5 9-3.5v-5M7 18v5c0 2 4 3.5 9 3.5s9-1.5 9-3.5v-5" />
    <path d="M13.5 6.5h5M13.5 8h5M15 6.5c1.5 0 1.5 3-1.5 3l3.5 1.8" stroke={ACCENT} strokeWidth="1.3" />
  </>,
  // Checklist with a ticked item
  check: <>
    <rect x="5" y="4" width="22" height="24" rx="2.5" />
    <rect x="9" y="9" width="5" height="5" rx="1" fill={SOFT} />
    <path d="M10 11.5l1.3 1.3 2.4-2.6" stroke={ACCENT} strokeWidth="2" />
    <path d="M17 11.5h6M9 19h5M17 19h6M9 24h5" />
  </>,
};

export function Icon({ name, size = 32, className = '', title }: { name: IconName; size?: number; className?: string; title?: string }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.75"
      strokeLinecap="round" strokeLinejoin="round" className={className}
      role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}
    >
      {PATHS[name]}
    </svg>
  );
}
