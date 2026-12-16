// Rank estimates for entrance exams. Two methods:
//  - 'percentile': the exam publishes a percentile, which is exactly "share of candidates at or below you",
//    so rank ≈ (100 − percentile) / 100 × candidates. Needs only the official candidate count.
//  - 'table': marks → rank tables published after past results (or, where nothing else exists, estimates).
//    Every source is kept separately and shown side by side, so disagreement is visible, never averaged away.
// Points are copied as published (bands become their two end points). Checked 16 Dec 2026.

export type Kind = 'result' | 'trend' | 'estimate';
export interface RankSource {
  label: string; url: string; year: number; kind: Kind;
  /** [marks, rank] pairs, any order. */
  points: [number, number][];
}
interface Base { id: string; name: string; short: string; body: string; note?: string; official: string; examPage?: string }
export interface PercentileExam extends Base {
  method: 'percentile'; candidates: number; candidatesYear: number; candidatesSource: { label: string; url: string };
}
export interface TableExam extends Base {
  method: 'table'; maxMarks: number; marksLabel: string; sources: RankSource[];
}
export interface QualifyExam extends Base {
  method: 'qualify'; maxMarks: number; subjects: string[]; subjectMax: number;
  /** Official minimums per category: [each subject, aggregate]. */
  cutoffs: Record<string, [number, number]>;
  stats: string; year: number; source: { label: string; url: string };
}
export type RankExam = PercentileExam | TableExam | QualifyExam;

const CD = 'CollegeDekho';

export const RANK_EXAMS: RankExam[] = [
  {
    id: 'jee-main', name: 'JEE Main (B.E./B.Tech)', short: 'JEE Main', body: 'NTA', method: 'percentile',
    candidates: 1_475_103, candidatesYear: 2025,
    candidatesSource: { label: 'Adda247 (NTA figures): JEE Main 2025 unique candidates', url: 'https://www.adda247.com/school/jee-mains-result-2025-session-2-live-scorecard-download-link-at-jeemain-nta-nic-in/' },
    official: 'https://jeemain.nta.nic.in', examPage: '/exams/jee-main',
  },
  {
    id: 'jee-advanced', name: 'JEE Advanced (IIT entrance): do I qualify?', short: 'JEE Advanced', body: 'IITs', method: 'qualify',
    maxMarks: 360, subjects: ['Physics', 'Chemistry', 'Mathematics'], subjectMax: 120, year: 2025,
    cutoffs: { 'Common Rank List (General)': [7, 74], 'GEN-EWS': [6, 66], 'OBC-NCL': [6, 66], SC: [3, 37], ST: [3, 37], 'Any PwD list': [3, 37] },
    stats: '1,80,422 candidates appeared in both papers; 54,378 qualified.',
    source: { label: 'IIT Kanpur: JEE (Advanced) 2025 results', url: 'https://iitk.ac.in/jee-advanced-2025-results' },
    note: 'IITs do not publish a marks-vs-rank list, so this checks the official qualifying marks instead of guessing a rank.',
    official: 'https://jeeadv.ac.in',
  },
  {
    id: 'mht-cet', name: 'MHT CET (Maharashtra) – PCM group', short: 'MHT CET', body: 'State CET Cell, Maharashtra', method: 'percentile',
    candidates: 422_663, candidatesYear: 2025,
    candidatesSource: { label: 'Free Press Journal: MHT CET 2025 PCM results (4,22,663 of 4,64,263 appeared)', url: 'https://www.freepressjournal.in/education/mht-cet-2025-pcm-group-results-declared-22-candidates-score-perfect-100-percentile' },
    note: 'Some reports say 4,22,863 appeared; the 200-candidate difference does not change your rank meaningfully. CAP merit also uses tie-breaks.',
    official: 'https://cetcell.mahacet.org',
  },
  {
    id: 'cat', name: 'CAT (IIM MBA entrance)', short: 'CAT', body: 'IIMs', method: 'percentile',
    candidates: 258_000, candidatesYear: 2025,
    candidatesSource: { label: 'Careers360: CAT 2025 result statistics (about 2.58 lakh test-takers)', url: 'https://news.careers360.com/cat-result-2025-live-iimcat-ac-in-iim-mba-exam-results-out-scorecard-login-link-toppers-cutoff-rank-percentile-predictor-updates/amp' },
    note: 'CAT does not publish ranks; this is your position among test-takers, which is what IIM shortlists effectively use.',
    official: 'https://iimcat.ac.in', examPage: '/exams/cat',
  },
  {
    id: 'neet-ug', name: 'NEET UG (MBBS / BDS)', short: 'NEET UG', body: 'NTA', method: 'table', maxMarks: 720, marksLabel: 'marks out of 720',
    official: 'https://neet.nta.nic.in', examPage: '/exams/neet-ug',
    sources: [
      { label: 'PW: NEET 2025 marks vs rank (NTA result data)', url: 'https://www.pw.live/neet/exams/neet-2025-marks-vs-rank', year: 2025, kind: 'result',
        points: [[686, 1], [662, 33], [625, 158], [607, 1022], [605, 1047], [600, 1386], [582, 3200], [563, 7497], [543, 15000], [532, 22000], [528, 25000], [523, 29000], [520, 31450], [516, 35000], [405, 199000], [342, 335000]] },
      { label: 'Careers360: NEET marks vs rank, 2025 table', url: 'https://medicine.careers360.com/articles/neet-result-marks-vs-rank', year: 2025, kind: 'result',
        points: [[686, 1], [682, 2], [681, 3], [678, 8], [650, 77], [635, 170], [630, 250], [622, 412], [609, 845], [607, 981], [601, 1302], [589, 2341], [577, 4000], [571, 5123], [563, 7296], [540, 17370], [528, 25541], [525, 27698], [515, 36843], [481, 76510], [478, 80336], [459, 107944], [435, 146846], [402, 206050], [398, 213371], [302, 436777], [257, 577330], [228, 684232], [172, 937041], [135, 1152192], [104, 1391647], [69, 1717603]] },
    ],
  },
  {
    id: 'ts-eapcet', name: 'TG EAPCET (Telangana) – Engineering', short: 'TG EAPCET', body: 'JNTU Hyderabad for TGCHE', method: 'table', maxMarks: 160, marksLabel: 'marks out of 160',
    official: 'https://eapcet.tgche.ac.in',
    note: 'Telangana ranks are based on EAPCET marks; Inter marks are used only to break ties.',
    sources: [
      { label: 'Manabadi: TG EAPCET marks vs rank (2025 column, from TGCHE data)', url: 'https://www.manabadi.co.in/entrance-exams/tg-eapcet-marks-vs-rank/', year: 2025, kind: 'result',
        points: [[80, 2613], [75, 3995], [70, 6104], [65, 9226], [60, 14418], [55, 24028], [50, 44121]] },
      { label: `${CD}: TS EAMCET expected marks vs rank 2025`, url: 'https://www.collegedekho.com/news/ts-eamcet-expected-marks-vs-rank-2025-live-updates-marks-wise-rank-details-65660', year: 2025, kind: 'estimate',
        points: [[160, 1], [150, 30], [145, 315], [140, 600], [135, 750], [130, 900], [125, 1050], [120, 1200], [115, 1500], [110, 1800], [105, 2200], [100, 2600], [95, 3550], [90, 4500], [85, 7250], [80, 10000], [75, 16800], [70, 23500], [65, 28000], [60, 32500], [55, 41300], [50, 50000], [45, 65000], [40, 80000]] },
    ],
  },
  {
    id: 'ap-eapcet', name: 'AP EAPCET (Andhra Pradesh) – Engineering', short: 'AP EAPCET', body: 'JNTU Kakinada for APSCHE', method: 'table', maxMarks: 160, marksLabel: 'marks out of 160',
    official: 'https://cets.apsche.ap.gov.in',
    note: 'AP ranks use 75% EAPCET marks + 25% Inter (Class 12) marks, so the same EAPCET score can give very different ranks. Both tables assume about 80–90% in Inter.',
    sources: [
      { label: `${CD}: AP EAMCET marks-wise expected rank 2025 (Inter 80–90%)`, url: 'https://www.collegedekho.com/news/ap-eamcet-marks-wise-expected-rank-2025-66346', year: 2025, kind: 'estimate',
        points: [[160, 40], [145, 670], [130, 2800], [115, 6600], [100, 11900], [85, 14500], [70, 30000], [55, 55000], [40, 86700]] },
      { label: 'PW: AP EAMCET 2025 marks vs rank, with Inter weightage', url: 'https://www.pw.live/state-prep/exams/ap-eamcet-2025-marks-vs-rank', year: 2025, kind: 'estimate',
        points: [[160, 1], [150, 10], [140, 50], [130, 100], [120, 500], [110, 800], [100, 1500], [90, 3000], [80, 7000], [70, 10000], [60, 20000], [50, 30000], [40, 150000]] },
    ],
  },
  {
    id: 'gate-cs', name: 'GATE – Computer Science (CS)', short: 'GATE CS', body: 'IISc & IITs', method: 'table', maxMarks: 100, marksLabel: 'raw marks out of 100',
    official: 'https://gate2026.iitg.ac.in', examPage: '/exams/gate',
    note: 'GATE ranks move a lot from year to year with paper difficulty, so two past years are shown to give a realistic range.',
    sources: [
      { label: `${CD}: GATE CSE marks vs rank 2022`, url: 'https://collegedekho.com/articles/gate-cse-marks-vs-rank-vs-score-analysis', year: 2022, kind: 'result',
        points: [[81, 1], [78.33, 2], [74, 3], [72, 6], [70.67, 10], [69, 15], [68, 21], [67, 30], [66, 37], [65, 49], [63, 78], [61.67, 102], [58, 213], [55, 369], [52, 521], [50, 720], [46, 1183], [43, 1546], [40, 2008], [36.67, 3006]] },
      { label: `${CD}: GATE CSE marks vs rank 2020`, url: 'https://collegedekho.com/articles/gate-cse-marks-vs-rank-vs-score-analysis', year: 2020, kind: 'result',
        points: [[91, 1], [83.33, 4], [80, 13], [75, 39], [70, 129], [65, 335], [60, 652], [55, 1127], [50, 1854], [45, 2989], [41.33, 4226]] },
    ],
  },
  {
    id: 'clat', name: 'CLAT UG (National Law Universities)', short: 'CLAT', body: 'Consortium of NLUs', method: 'table', maxMarks: 120, marksLabel: 'marks out of 120',
    official: 'https://consortiumofnlus.ac.in',
    note: 'Three past years are shown so you can see how much the same marks moved between an easy and a hard paper.',
    sources: [2024, 2025, 2026].map((year, i) => ({
      label: `Careers360: CLAT marks at key ranks, ${year}`, url: 'https://law.careers360.com/articles/clat-2027-marks-to-rank-converter', year, kind: 'trend' as Kind,
      points: ([[500, 95, 90, 95.5], [1000, 90, 87.5, 91.5], [1500, 88.5, 85.5, 88.75], [2000, 86.75, 84, 86.5], [3000, 84, 81, 83], [4000, 81.5, 79, 80.25], [5000, 79.5, 77, 78], [10000, 72, 70, 69.75], [15000, 65.5, 64, 63.5], [20000, 59.5, 58.5, 58], [30000, 48, 49, 50], [40000, 35.5, 38, 40.75]] as const)
        .map((r) => [r[i + 1], r[0]] as [number, number]),
    })),
  },
];

/** Exams people ask for that are not added yet, and the honest reason. */
export const NOT_YET: { name: string; why: string }[] = [
  { name: 'KCET (Karnataka)', why: 'KEA prints ranks only on each student\'s rank card, and the rank mixes 50% PUC marks. Only pre-result guesses exist (3.31 lakh appeared in 2025).' },
  { name: 'WBJEE (West Bengal)', why: 'No published marks-vs-rank list after results; only estimates (about 1.02 lakh appeared in 2025).' },
  { name: 'COMEDK UGET', why: 'Only pre-result estimates that disagree with each other; ranks are on individual rank cards.' },
  { name: 'GATE (papers other than CS)', why: 'Each paper needs its own checked data; only Computer Science is added so far.' },
];

export const rankFromPercentile = (p: number, n: number) =>
  Math.max(1, Math.round(((100 - Math.min(100, Math.max(0, p))) / 100) * n) + 1);

export interface SourceEstimate { source: RankSource; rank: number | null; bound?: 'better-than' | 'worse-than'; edge?: number }

/** Interpolates rank for given marks on one source: linear in marks, logarithmic in rank (ranks grow geometrically). */
export function estimateFromSource(s: RankSource, marks: number): SourceEstimate {
  const pts = [...s.points].sort((a, b) => b[0] - a[0]); // high marks first
  const top = pts[0], bottom = pts[pts.length - 1];
  if (marks > top[0] || (marks === top[0] && top[1] === 1)) return { source: s, rank: top[1] === 1 ? 1 : null, bound: top[1] === 1 ? undefined : 'better-than', edge: top[1] };
  if (marks < bottom[0]) return { source: s, rank: null, bound: 'worse-than', edge: bottom[1] };
  for (let i = 0; i < pts.length - 1; i++) {
    const [m1, r1] = pts[i], [m2, r2] = pts[i + 1];
    if (marks <= m1 && marks >= m2) {
      const t = m1 === m2 ? 0 : (m1 - marks) / (m1 - m2);
      return { source: s, rank: Math.round(Math.exp(Math.log(r1) + t * (Math.log(r2) - Math.log(r1)))) };
    }
  }
  return { source: s, rank: null };
}

export function estimateTable(e: TableExam, marks: number) {
  const per = e.sources.map((s) => estimateFromSource(s, marks));
  const ranks = per.map((p) => p.rank).filter((r): r is number => r != null);
  const lo = ranks.length ? Math.min(...ranks) : null, hi = ranks.length ? Math.max(...ranks) : null;
  const spread = lo && hi ? hi / lo : 1;
  return { per, lo, hi, agree: ranks.length >= 2 ? spread <= 1.3 : null, spread };
}
