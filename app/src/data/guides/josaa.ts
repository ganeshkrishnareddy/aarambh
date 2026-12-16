// JoSAA 2024 closing ranks for B.Tech Computer Science & Engineering at NITs.
// Seat type OPEN, gender-neutral, Other State (OS) quota, JEE Main Common Rank List (CRL).
// `r1` = round 1 closing rank (all 31 NITs, from one published table).
// `final` = round 5 (final) closing rank, only where two independent sources agree.
// Round 1 is the earliest round, so it is the hardest bar: later rounds close at higher ranks.
// Checked 16 Dec 2026. Always confirm on josaa.nic.in before choosing.

export interface NitCse { nit: string; state: string; r1: number; final?: number }

export const JOSAA_YEAR = 2024;
/** Unique candidates who appeared in JEE Main 2025 Paper 1 (NTA). Used to turn a percentile into a rank. */
export const JEE_MAIN_CANDIDATES = 1_475_103;
export const JEE_CANDIDATES_YEAR = 2025;

export const NIT_CSE: NitCse[] = [
  { nit: 'NIT Karnataka, Surathkal', state: 'Karnataka', r1: 1423 },
  { nit: 'NIT Tiruchirappalli', state: 'Tamil Nadu', r1: 1019, final: 1224 },
  { nit: 'NIT Rourkela', state: 'Odisha', r1: 2680 },
  { nit: 'NIT Warangal', state: 'Telangana', r1: 1899, final: 2186 },
  { nit: 'MNIT Jaipur', state: 'Rajasthan', r1: 4396 },
  { nit: 'MNNIT Allahabad', state: 'Uttar Pradesh', r1: 3975 },
  { nit: 'NIT Delhi', state: 'Delhi', r1: 7361 },
  { nit: 'NIT Calicut', state: 'Kerala', r1: 4088 },
  { nit: 'NIT Kurukshetra', state: 'Haryana', r1: 5661 },
  { nit: 'VNIT Nagpur', state: 'Maharashtra', r1: 5304 },
  { nit: 'MANIT Bhopal', state: 'Madhya Pradesh', r1: 8243 },
  { nit: 'NIT Jamshedpur', state: 'Jharkhand', r1: 7097 },
  { nit: 'NIT Silchar', state: 'Assam', r1: 10284 },
  { nit: 'SVNIT Surat', state: 'Gujarat', r1: 6444 },
  { nit: 'NIT Durgapur', state: 'West Bengal', r1: 8289 },
  { nit: 'NIT Puducherry', state: 'Puducherry', r1: 14359 },
  { nit: 'NIT Jalandhar', state: 'Punjab', r1: 9347 },
  { nit: 'NIT Raipur', state: 'Chhattisgarh', r1: 10982 },
  { nit: 'NIT Hamirpur', state: 'Himachal Pradesh', r1: 10724 },
  { nit: 'NIT Goa', state: 'Goa', r1: 10973 },
  { nit: 'NIT Agartala', state: 'Tripura', r1: 18050 },
  { nit: 'NIT Patna', state: 'Bihar', r1: 12205 },
  { nit: 'NIT Andhra Pradesh', state: 'Andhra Pradesh', r1: 16278 },
  { nit: 'NIT Meghalaya', state: 'Meghalaya', r1: 18562 },
  { nit: 'NIT Uttarakhand', state: 'Uttarakhand', r1: 15878 },
  { nit: 'NIT Srinagar', state: 'Jammu and Kashmir', r1: 19597 },
  { nit: 'NIT Manipur', state: 'Manipur', r1: 25886 },
  { nit: 'NIT Arunachal Pradesh', state: 'Arunachal Pradesh', r1: 22580 },
  { nit: 'NIT Sikkim', state: 'Sikkim', r1: 23245 },
  { nit: 'NIT Nagaland', state: 'Nagaland', r1: 27265 },
  { nit: 'NIT Mizoram', state: 'Mizoram', r1: 28174 },
];

export const JOSAA_SOURCES = [
  { label: 'Careers360: NIT CSE cut-offs 2024, round 1', url: 'https://news.careers360.com/nit-cut-off-2024-btech-cse-computer-science-engineering-josaa-opening-closing-ranks-karnataka-tiruchirappalli' },
  { label: 'NIT Trichy: JoSAA/CSAB 2024 opening & closing ranks', url: 'https://nitt.edu/home/admissions/btech/JoSAA_CSAB_Opening%20and%20Closing%20Rank%20(B.Tech.%20%20B.Arch.)%20%202024.pdf' },
  { label: 'Physics Wallah: NIT Warangal cut-off', url: 'https://www.pw.live/iit-jee/exams/nit-warangal-cut-off' },
  { label: 'Adda247 (NTA figures): JEE Main 2025 unique candidates', url: 'https://www.adda247.com/school/jee-mains-result-2025-session-2-live-scorecard-download-link-at-jeemain-nta-nic-in/' },
];

/** NTA percentile → approximate Common Rank: share of candidates who scored above you. */
export function rankFromPercentile(p: number, n = JEE_MAIN_CANDIDATES) {
  const clamped = Math.min(100, Math.max(0, p));
  return Math.max(1, Math.round(((100 - clamped) / 100) * n) + 1);
}
