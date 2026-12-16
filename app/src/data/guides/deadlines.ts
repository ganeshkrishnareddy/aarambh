// Upcoming deadlines families and students ask about. Each one says how sure we are:
//  'announced' = an official or widely reported official date; 'reported' = one news source, confirm on the portal;
//  'expected'  = not announced yet, estimated from the usual yearly pattern.
// Checked 16 Dec 2026.

export type Certainty = 'announced' | 'reported' | 'expected';
export type Audience = 'farmers' | 'students' | 'exams';

export interface Deadline {
  id: string; title: string; date: string; end?: string; certainty: Certainty; audience: Audience;
  what: string; action: string; url: string; source?: { label: string; url: string };
}

export const DEADLINES: Deadline[] = [
  {
    id: 'nsp-2026-27', title: 'National Scholarship Portal: last date for fresh applications', date: '2026-12-31', certainty: 'reported', audience: 'students',
    what: 'Most central scholarships on NSP for 2026–27 (post-matric, Central Sector and others).',
    action: 'Apply or finish your application on scholarships.gov.in; then make sure your college verifies it.',
    url: 'https://scholarships.gov.in',
    source: { label: 'CareerIndia, 12 Dec 2026', url: 'https://www.careerindia.com/news/nsp-scholarship-2026-27-last-date-central-schemes-application-guide-011-70047.html' },
  },
  {
    id: 'pmfby-rabi', title: 'PM Fasal Bima (Rabi crops): usual last date to enrol', date: '2026-12-31', certainty: 'expected', audience: 'farmers',
    what: 'Crop insurance for wheat, mustard, gram and other Rabi crops. The cut-off is usually 31 December, but it varies by state and crop.',
    action: 'Enrol through your bank, CSC or pmfby.gov.in before your state\'s cut-off.',
    url: 'https://pmfby.gov.in',
  },
  {
    id: 'jee-main-s1', title: 'JEE Main 2027 Session 1 exam', date: '2027-01-20', end: '2027-01-28', certainty: 'announced', audience: 'exams',
    what: 'First attempt of JEE Main 2027 on 20–24 and 28 Jan (NTA moved it from the first-announced 22–30 Jan). Registration closed on 22 Nov 2026. The admit card usually comes 3–4 days before.',
    action: 'Download your admit card from jeemain.nta.nic.in and check your city and shift.',
    url: 'https://jeemain.nta.nic.in',
    source: { label: 'Careers360: JEE Main 2027 session 1 dates', url: 'https://news.careers360.com/jee-main-2027-exam-date-session-1-entrance-exam-january-22-nta-exam-calendar-btech-engineering-courses/amp' },
  },
  {
    id: 'pm-kisan-ekyc', title: 'PM-KISAN: check e-KYC and bank link before the next instalment', date: '2027-01-15', certainty: 'expected', audience: 'farmers',
    what: 'Instalments are held back if e-KYC, land seeding or the Aadhaar-bank link is incomplete.',
    action: 'Open pmkisan.gov.in → "Know Your Status" and fix anything marked "No".',
    url: 'https://pmkisan.gov.in',
  },
  {
    id: 'jee-main-s2-reg', title: 'JEE Main 2027 Session 2 registration opens', date: '2027-02-01', certainty: 'expected', audience: 'exams',
    what: 'Second attempt (April). Registration usually opens right after Session 1 results.',
    action: 'Register on jeemain.nta.nic.in if you want a second attempt.',
    url: 'https://jeemain.nta.nic.in',
  },
  {
    id: 'pm-kisan-25', title: 'PM-KISAN 25th instalment (₹2,000) expected', date: '2027-02-15', certainty: 'expected', audience: 'farmers',
    what: 'Not announced yet. Instalments come about every four months; the 23rd was released on 20 June 2026.',
    action: 'Nothing to pay or apply for. Make sure your e-KYC is done.',
    url: 'https://pmkisan.gov.in',
    source: { label: 'Free Press Journal, 8 Dec 2026', url: 'https://www.freepressjournal.in/business/pm-kisan-25th-instalment-likely-in-february-2027-three-checks-to-avoid-a-2000-payment-delay' },
  },
  {
    id: 'neet-reg', title: 'NEET UG 2027 registration expected to open', date: '2027-02-07', certainty: 'expected', audience: 'exams',
    what: 'NTA has not announced NEET UG 2027 dates yet. Registration usually runs from February to March.',
    action: 'Keep Class 10/12 marksheets, photo, signature and category certificate ready.',
    url: 'https://neet.nta.nic.in',
    source: { label: 'Vedantu: NEET 2027 (not announced as of 27 Nov 2026)', url: 'https://www.vedantu.com/neet/about-neet-2027' },
  },
  {
    id: 'eapcet-27', title: 'AP & TG EAPCET 2027 applications expected', date: '2027-03-01', certainty: 'expected', audience: 'exams',
    what: 'State engineering, agriculture and pharmacy entrance tests. Notifications usually come in February–March, exams in May.',
    action: 'Watch cets.apsche.ap.gov.in (AP) and eapcet.tgche.ac.in (Telangana).',
    url: 'https://eapcet.tgche.ac.in',
  },
  {
    id: 'neet-exam', title: 'NEET UG 2027 exam expected', date: '2027-05-02', certainty: 'expected', audience: 'exams',
    what: 'NEET is usually held on the first Sunday of May. Not announced yet.',
    action: 'Confirm the date on neet.nta.nic.in once the bulletin is out.',
    url: 'https://neet.nta.nic.in',
  },
];

const pad = (n: number) => String(n).padStart(2, '0');
const ymd = (iso: string) => iso.replace(/-/g, '');
const nextDay = (iso: string) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };
const esc = (s: string) => s.replace(/[\\;,]/g, (m) => '\\' + m).replace(/\n/g, '\\n');

/** iCalendar file with an all-day event and reminders 3 days and 1 day before. */
export function toIcs(items: Deadline[]): string {
  const now = new Date();
  const stamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}00Z`;
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Aarambh//Deadlines//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  for (const d of items) {
    const label = d.certainty === 'announced' ? '' : d.certainty === 'reported' ? ' (reported – confirm)' : ' (expected – not announced)';
    lines.push(
      'BEGIN:VEVENT', `UID:${d.id}@aarambh.sbs`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ymd(d.date)}`, `DTEND;VALUE=DATE:${ymd(nextDay(d.end ?? d.date))}`,
      `SUMMARY:${esc(d.title + label)}`,
      `DESCRIPTION:${esc(`${d.what}\nWhat to do: ${d.action}\nOfficial: ${d.url}\nFrom Aarambh (aarambh.sbs)`)}`,
      `URL:${d.url}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(d.title)}`, 'TRIGGER:-P3D', 'END:VALARM',
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(d.title)}`, 'TRIGGER:-P1D', 'END:VALARM',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}

/** Whole days from `today` (local) to the ISO date; negative if past. */
export function daysUntil(iso: string, today = new Date()) {
  const t = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((Date.parse(iso + 'T00:00:00Z') - t) / 86_400_000);
}
