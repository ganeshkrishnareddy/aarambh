// Official *qualifying* cutoffs, year by year. Only figures that independent sources agree on
// are included; where sources conflict, the cell is left empty (null) rather than guessed.
// Checked 16 Dec 2026. Always confirm against the official notice before relying on a figure.

export type Cat = 'GEN' | 'EWS' | 'OBC' | 'SC' | 'ST';
export interface CutoffYear { year: number; values: Partial<Record<Cat, number | string | null>>; note?: string }
export interface CutoffSeries {
  examId: string;
  title: string;
  /** What the number means, in plain words. */
  measure: string;
  unit: string;
  higherIsHarder: boolean;
  years: CutoffYear[];
  sources: { label: string; url: string }[];
  official: string;
}

export const CUTOFFS: CutoffSeries[] = [
  {
    examId: 'upsc-cse',
    title: 'UPSC Civil Services Prelims',
    measure: 'Marks needed in General Studies Paper I (out of 200) to qualify for Mains. CSAT must also be cleared at 33%.',
    unit: 'marks / 200',
    higherIsHarder: true,
    years: [
      { year: 2024, values: { GEN: 87.98, EWS: 85.92, OBC: 87.28, SC: 79.03, ST: 74.23 } },
      { year: 2023, values: { GEN: 75.41, EWS: 68.02, OBC: 74.75, SC: 59.25, ST: 47.82 } },
      { year: 2022, values: { GEN: 88.22, EWS: 82.83, OBC: 87.54, SC: 74.08, ST: 69.35 } },
      { year: 2021, values: { GEN: 87.54, EWS: 80.14, OBC: null, SC: 75.41, ST: 70.71 }, note: 'OBC figure differs between sources (84.85 vs 89.12), so it is not shown.' },
      { year: 2020, values: { GEN: 92.51, EWS: 77.55, OBC: 89.12, SC: 74.84, ST: 68.71 } },
      { year: 2019, values: { GEN: 98, EWS: 90, OBC: 95.34, SC: 82, ST: 77.34 } },
      { year: 2018, values: { GEN: 98, OBC: 96.66 }, note: 'EWS quota started in 2019.' },
      { year: 2017, values: { GEN: 105.34 } },
      { year: 2016, values: { GEN: 116 } },
      { year: 2015, values: { GEN: 107.34 } },
    ],
    sources: [
      { label: 'Physics Wallah: prelims cutoff trends', url: 'https://www.pw.live/upsc/exams/upsc-prelims-cut-off-analysis-trends' },
      { label: 'Shiksha: IAS cutoff', url: 'https://www.shiksha.com/exams/ias-exam-cutoff' },
    ],
    official: 'https://upsc.gov.in/examinations/cutoff-marks',
  },
  {
    examId: 'jee-main',
    title: 'JEE Main → eligibility for JEE Advanced',
    measure: 'Minimum JEE Main score to be allowed to write JEE Advanced (IIT entrance). Percentile from 2019; raw marks out of 360 before that.',
    unit: 'percentile (2019+) · marks / 360 (≤2018)',
    higherIsHarder: true,
    years: [
      { year: 2026, values: { GEN: 93.41, EWS: 82.42, OBC: 80.92, SC: 63.92, ST: 52.02 } },
      { year: 2025, values: { GEN: 93.1, EWS: 80.38, OBC: 79.43, SC: 61.15, ST: 47.9 } },
      { year: 2024, values: { GEN: 93.24, EWS: 81.33, OBC: 79.68, SC: 60.09, ST: 46.7 } },
      { year: 2023, values: { GEN: 90.78, EWS: 75.62, OBC: 73.61, SC: 51.98, ST: 37.23 } },
      { year: 2022, values: { GEN: 88.41, EWS: 63.11, OBC: 67.01, SC: 43.08, ST: 26.78 } },
      { year: 2021, values: { GEN: 87.9, EWS: 66.22, OBC: 68.02, SC: 46.88, ST: 34.67 } },
      { year: 2020, values: { GEN: 90.38, EWS: 70.24, OBC: 72.89, SC: 50.18, ST: 39.07 } },
      { year: 2019, values: { GEN: 89.76, EWS: 78.22, OBC: 74.32, SC: 54.01, ST: 44.33 } },
      { year: 2018, values: { GEN: '74 marks', OBC: '45 marks', SC: '29 marks', ST: '24 marks' } },
      { year: 2017, values: { GEN: '81 marks', OBC: '49 marks', SC: '32 marks', ST: '27 marks' } },
      { year: 2016, values: { GEN: '100 marks', OBC: '70 marks', SC: '52 marks', ST: '48 marks' } },
    ],
    sources: [
      { label: 'Careers360: JEE Main cutoff trends', url: 'https://engineering.careers360.com/articles/jee-main-cutoff-trends' },
      { label: 'BYJU\'S: JEE Main cutoff', url: 'https://byjus.com/jee/jee-main-cutoff' },
      { label: 'Vedantu: JEE Main cutoff', url: 'https://www.vedantu.com/iit-jee/jee-main-cut-off' },
    ],
    official: 'https://jeemain.nta.nic.in',
  },
  {
    examId: 'neet-ug',
    title: 'NEET UG qualifying cutoff',
    measure: 'Score range needed to qualify for MBBS / BDS counselling. General = 50th percentile; OBC, SC and ST = 40th percentile (shown as one range).',
    unit: 'marks / 720',
    higherIsHarder: true,
    years: [
      { year: 2025, values: { GEN: '686–144', OBC: '143–113', SC: '143–113', ST: '143–113' } },
      { year: 2024, values: { GEN: '720–162', OBC: '161–127', SC: '161–127', ST: '161–127' } },
      { year: 2023, values: { GEN: '720–137', OBC: '136–107', SC: '136–107', ST: '136–107' } },
      { year: 2022, values: { GEN: '715–117', OBC: '116–93', SC: '116–93', ST: '116–93' } },
      { year: 2021, values: { GEN: '720–138', OBC: '137–108', SC: '137–108', ST: '137–108' } },
      { year: 2020, values: { GEN: '720–147', OBC: '146–113', SC: '146–113', ST: '146–113' } },
      { year: 2019, values: { GEN: '701–134', OBC: '133–107', SC: '133–107', ST: '133–107' } },
      { year: 2018, values: { GEN: '691–119', OBC: '118–96', SC: '118–96', ST: '118–96' } },
      { year: 2017, values: { GEN: '697–131', OBC: null, SC: null, ST: null }, note: 'Reserved-category figure differs between sources.' },
    ],
    sources: [
      { label: 'Careers360: NEET cutoff', url: 'https://medicine.careers360.com/articles/neet-cut-off-for-mbbs' },
      { label: 'Physics Wallah: last 5 years NEET cutoff', url: 'https://www.pw.live/neet/exams/last-5-years-neet-cut-off-trends' },
      { label: 'Shiksha: NEET qualifying cutoff', url: 'https://www.shiksha.com/medicine-health-sciences/neet-exam-cutoff' },
    ],
    official: 'https://neet.nta.nic.in',
  },
  {
    examId: 'gate',
    title: 'GATE Computer Science (CS) qualifying marks',
    measure: 'Marks out of 100 needed to qualify in the CS paper. OBC-NCL and EWS share one figure; SC, ST and PwD share another.',
    unit: 'marks / 100',
    higherIsHarder: true,
    years: [
      { year: 2026, values: { GEN: 30, EWS: 27, OBC: 27, SC: 20, ST: 20 } },
      { year: 2025, values: { GEN: 29.2, EWS: 26.2, OBC: 26.2, SC: 19.4, ST: 19.4 } },
      { year: 2024, values: { GEN: 27.6, EWS: 24.8, OBC: 24.8, SC: 18.4, ST: 18.4 } },
      { year: 2023, values: { GEN: 32.5, EWS: 29.2, OBC: 29.2, SC: 21.6, ST: 21.6 } },
      { year: 2022, values: { GEN: 25, EWS: 22.5, OBC: 22.5, SC: 16.6, ST: 16.6 } },
      { year: 2021, values: { GEN: 26.1, EWS: 23.4, OBC: 23.4, SC: 17.4, ST: 17.4 } },
      { year: 2020, values: { GEN: 28.5, OBC: 25.6, SC: 19, ST: 19 } },
      { year: 2019, values: { GEN: 29.5, OBC: 26.6, SC: 19.7, ST: 19.7 } },
    ],
    sources: [
      { label: 'Shiksha: GATE CSE cutoff', url: 'https://www.shiksha.com/engineering/articles/gate-cutoff-mark-for-cse-blogId-225445' },
      { label: 'CollegeDekho: GATE qualifying marks', url: 'https://www.collegedekho.com/articles/gate-qualifying-marks' },
      { label: 'IMS: GATE qualifying marks', url: 'https://www.imsindia.com/gate-qualifying-marks/' },
    ],
    official: 'https://gate2026.iitg.ac.in',
  },
];

export const cutoffFor = (examId: string) => CUTOFFS.find((c) => c.examId === examId);

/** Photo & signature presets for the free in-browser resizer. Sizes are the commonly published limits; check the notice. */
export interface PhotoSpec {
  id: string;
  label: string;
  kind: 'photo' | 'signature';
  /** Output size in pixels. */
  w: number;
  h: number;
  minKB: number;
  maxKB: number;
  note: string;
}

export const PHOTO_SPECS: PhotoSpec[] = [
  { id: 'nta-photo', label: 'JEE Main / NEET UG: photo', kind: 'photo', w: 276, h: 354, minKB: 10, maxKB: 200, note: 'Passport size 3.5 × 4.5 cm, JPG, white background, 80% face. NEET also needs a postcard-size (4 × 6 in) photo.' },
  { id: 'nta-sign', label: 'JEE Main / NEET UG: signature', kind: 'signature', w: 276, h: 118, minKB: 10, maxKB: 100, note: 'Black ink on white paper, JPG. (Some NEET bulletins allow 4–30 KB.)' },
  { id: 'upsc-photo', label: 'UPSC CSE: photo', kind: 'photo', w: 350, h: 350, minKB: 20, maxKB: 200, note: 'JPG, recent (within 10 days of the notice), name and date printed on the photo where required.' },
  { id: 'upsc-sign', label: 'UPSC CSE: signature (3 signs in one image)', kind: 'signature', w: 500, h: 350, minKB: 20, maxKB: 100, note: 'Sign three times on white paper in black ink, scan as one JPG.' },
  { id: 'ssc-sign', label: 'SSC CGL / CHSL / GD: signature', kind: 'signature', w: 140, h: 60, minKB: 10, maxKB: 20, note: 'About 6 × 2 cm, JPG. SSC now captures the photo live during the application.' },
  { id: 'ibps-photo', label: 'IBPS / bank exams: photo', kind: 'photo', w: 200, h: 230, minKB: 20, maxKB: 50, note: 'JPG, 200 × 230 px, light background.' },
  { id: 'ibps-sign', label: 'IBPS / bank exams: signature', kind: 'signature', w: 140, h: 60, minKB: 10, maxKB: 20, note: 'Black ink, JPG, 140 × 60 px.' },
];
