// One source of truth for every page's title, description and structured data.
// Used in the browser (to update <head> on navigation) and at build time (tools/prerender.ts)
// to write a real HTML file per page, so search engines and link previews see the right text.
import { DOCS, EXAMS, SCHOLARSHIPS, SERVICES } from './data/guides';
import { CUTOFFS } from './data/guides/cutoffs';
import { SCHEMES, SLUG_REDIRECTS, schemeBySlug } from './data/schemes';

export const SITE = 'https://aarambh.sbs';
const BRAND = 'Aarambh';

export interface Meta {
  title: string;
  description: string;
  /** Short readable text for crawlers / no-JS (rendered inside <noscript>). */
  body?: string;
  jsonLd?: object[];
  noindex?: boolean;
}

const org = {
  '@context': 'https://schema.org', '@type': 'Organization', name: 'Aarambh by ProgVision', url: SITE,
  logo: `${SITE}/brand/aarambh-logo.png`,
};
const crumbs = (items: [string, string][]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })),
});
const clip = (s: string, n = 158) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');

export function metaFor(path: string): Meta {
  const p = path.replace(/\/+$/, '') || '/';
  const [, a, b] = p.split('/');

  if (p === '/') return {
    title: `${BRAND}: the government money your family can claim`,
    description: `Free, honest check of ${SCHEMES.length} central and state government schemes for Indian families: how much you can get, papers to carry and where to apply. No Aadhaar, no signup.`,
    jsonLd: [org, { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Aarambh', url: SITE, inLanguage: ['en', 'hi', 'te'],
      potentialAction: { '@type': 'SearchAction', target: `${SITE}/schemes?q={query}`, 'query-input': 'required name=query' } }],
  };
  if (p === '/check') return {
    title: `Check your family's benefits in 2 minutes | ${BRAND}`,
    description: 'Answer a few simple questions and see exactly which government schemes your family qualifies for, and how much money a year. Answers stay on your phone.',
  };
  if (p === '/schemes') return {
    title: `All ${SCHEMES.length} government schemes, checked | ${BRAND}`,
    description: 'Every central and state scheme we track, with the real amount, who can apply, documents and the official portal. Filter by state and benefit type.',
    jsonLd: [crumbs([['Home', '/'], ['Schemes', '/schemes']])],
  };
  if (a === 'schemes' && b) {
    const s = schemeBySlug(b);
    if (!s) return notFound();
    const where = s.level === 'central' ? 'All India' : s.state;
    return {
      title: `${s.name.en}: ${s.amountLabel} | ${BRAND}`,
      description: clip(`${s.summary.en} ${where}. Who can apply, documents and how to apply. Last checked ${s.lastVerified}.`),
      body: `${s.summary.en}\n\nWhat it gives: ${s.amountLabel}\n\nHow to apply:\n${s.steps.map((x, i) => `${i + 1}. ${x}`).join('\n')}\n\nOfficial portal: ${s.officialUrl}`,
      jsonLd: [
        crumbs([['Home', '/'], ['Schemes', '/schemes'], [s.name.en, `/schemes/${s.slug}`]]),
        { '@context': 'https://schema.org', '@type': 'GovernmentService', name: s.name.en, description: s.summary.en,
          serviceType: s.category, areaServed: { '@type': 'AdministrativeArea', name: s.level === 'central' ? 'India' : s.state },
          provider: { '@type': 'GovernmentOrganization', name: s.level === 'central' ? 'Government of India' : `Government of ${s.state}` },
          url: `${SITE}/schemes/${s.slug}`, sameAs: s.officialUrl },
      ],
    };
  }
  if (p === '/documents') return {
    title: `12 documents that unlock government schemes | ${BRAND}`,
    description: 'How to get or fix Aadhaar, ration card, income and caste certificates, bank DBT seeding, land records and more: official fees, steps and common mistakes.',
  };
  if (a === 'documents' && b) {
    const d = DOCS.find((x) => x.id === b);
    if (!d) return notFound();
    return {
      title: `${d.name.en}: how to apply, fees and mistakes to avoid | ${BRAND}`,
      description: clip(`${d.summary.en} Fee: ${d.fees}. Step by step, with the official portal.`),
      body: `${d.summary.en}\n\n${d.steps.map((x, i) => `${i + 1}. ${x}`).join('\n')}`,
      jsonLd: [crumbs([['Home', '/'], ['Documents', '/documents'], [d.name.en, `/documents/${d.id}`]]),
        { '@context': 'https://schema.org', '@type': 'HowTo', name: `How to get ${d.name.en}`, step: d.steps.map((t) => ({ '@type': 'HowToStep', text: t })) }],
    };
  }
  if (p === '/services') return {
    title: `Aadhaar, PAN, passport & more: official steps and fees | ${BRAND}`,
    description: `Official way to apply, update or fix ${SERVICES.length} citizen services, with the real fee, papers to carry and why forms get rejected.`,
  };
  if (p === '/scholarships') return {
    title: `${SCHOLARSHIPS.length} scholarships for Indian students, with real rules | ${BRAND}`,
    description: 'Central, state, foundation and study-abroad scholarships: income and marks limits, amounts, deadlines and exactly how to apply.',
  };
  if (p === '/exams') return {
    title: `Exam cutoffs (up to 10 years), dates and eligibility | ${BRAND}`,
    description: 'UPSC, JEE Main, NEET UG, GATE and more: official qualifying cutoffs year by year by category, pattern, fees, dates and free official prep.',
  };
  if (a === 'exams' && b) {
    const e = EXAMS.find((x) => x.id === b);
    if (!e) return notFound();
    const c = CUTOFFS.find((x) => x.examId === e.id);
    const short = e.name.split(' (')[0];
    return {
      title: c ? `${short} cutoff ${c.years.at(-1)!.year}–${c.years[0].year}, eligibility & dates | ${BRAND}` : `${short}: eligibility, pattern, dates & fees | ${BRAND}`,
      description: clip(c
        ? `${short} qualifying cutoff for every year from ${c.years.at(-1)!.year} to ${c.years[0].year}, by category, with trend chart. Plus eligibility, pattern, fees and photo size rules.`
        : `${short} by ${e.conducting_body}: eligibility, pattern, exam dates, fees and how to apply.`),
      body: c ? c.years.map((y) => `${y.year}: General ${y.values.GEN ?? '–'}`).join('\n') : e.pattern_and_syllabus,
      jsonLd: [crumbs([['Home', '/'], ['Exams', '/exams'], [short, `/exams/${e.id}`]])],
    };
  }
  if (p === '/tools/rank-predictor') return {
    title: `Rank predictor: JEE Main, JEE Advanced, NEET, MHT CET, CAT, CLAT, GATE, EAPCET | ${BRAND}`,
    description: 'Estimate your rank for JEE Main, NEET UG, MHT CET, CAT, CLAT, GATE CS, AP and TG EAPCET from published data with every source side by side, plus an official JEE Advanced qualifying check.',
    jsonLd: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Exam rank predictor', applicationCategory: 'EducationalApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' }, url: `${SITE}/tools/rank-predictor` }],
  };
  if (p === '/tools/photo-resizer') return {
    title: `Free exam photo & signature resizer (JEE, NEET, UPSC, SSC) | ${BRAND}`,
    description: 'Resize your photo and signature to the exact pixels and KB for JEE Main, NEET, UPSC, SSC and bank exams. Works in your browser; nothing is uploaded.',
    jsonLd: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Exam photo & signature resizer', applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' }, url: `${SITE}/tools/photo-resizer` }],
  };
  if (p === '/how-we-verify') return {
    title: `How we verify: the story of one scheme, step by step | ${BRAND}`,
    description: 'Follow PM-KISAN from a government web page to your phone: official source, cross-check, rules turned into checks, honest counting, dated links and corrections.',
  };
  if (p === '/passport') return {
    title: `Benefit Passport | ${BRAND}`,
    description: 'A one-page summary of the schemes a family can claim, the papers to carry and where to apply, with QR codes. Print it or show it at the CSC.',
    noindex: true, // personal page
  };
  if (p === '/free-services') return {
    title: `Free government services in minutes: e-PAN, voter ID, Ayushman card | ${BRAND}`,
    description: 'Official services that cost nothing and work from your phone: e-Aadhaar, free Aadhaar document update, instant e-PAN, e-EPIC, ABHA, Ayushman card, eSanjeevani, PF balance, Sanchar Saathi and free helplines.',
  };
  if (p === '/deadlines') return {
    title: `Deadline reminders: scholarships, PM-KISAN, JEE & NEET dates | ${BRAND}`,
    description: 'Upcoming last dates for NSP scholarships, PM-KISAN e-KYC and instalments, crop insurance and JEE/NEET exam windows. Add any of them to your phone calendar, free, no login.',
  };
  if (p === '/resources') return {
    title: `Free official resources: NCERT, NPTEL, SWAYAM, DigiLocker | ${BRAND}`,
    description: 'Only government and IIT-run free resources: NCERT books, DIKSHA, SWAYAM, NPTEL, scholarships, education loans, skills and job portals.',
  };
  if (p === '/contact') return {
    title: `Contact Aarambh: report a correction or get help | ${BRAND}`,
    description: 'Report a wrong amount or broken link on WhatsApp, find free help in person, and call the right official helpline: cyber fraud 1930, PM-KISAN, Ayushman, UIDAI and more.',
    jsonLd: [{ '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact Aarambh', url: `${SITE}/contact` }],
  };
  if (p === '/about') return {
    title: `About Aarambh: why we built it, privacy and disclaimer`,
    description: 'Aarambh is an independent, free citizen help tool by ProgVision. Not a government website. Your answers stay on your device.',
  };
  return notFound();
}

const notFound = (): Meta => ({ title: `Page not found | ${BRAND}`, description: 'This page does not exist. Check your family\'s benefits or browse all schemes.', noindex: true });

/** Every indexable page, for the sitemap and prerendering. */
export function allRoutes(): string[] {
  return [
    '/', '/check', '/schemes', ...SCHEMES.map((s) => `/schemes/${s.slug}`),
    '/documents', ...DOCS.map((d) => `/documents/${d.id}`),
    '/services', '/scholarships', '/exams', ...EXAMS.map((e) => `/exams/${e.id}`),
    '/tools/rank-predictor', '/tools/photo-resizer', '/free-services', '/deadlines', '/resources', '/how-we-verify', '/about', '/contact',
  ];
}

/** Old URLs (first Aarambh + renamed schemes) → new URLs, as permanent redirects. */
export function legacyRedirects(): [string, string][] {
  const out: [string, string][] = SCHEMES.filter((s) => s.id !== s.slug).map((s) => [`/schemes/${s.id}`, `/schemes/${s.slug}`]);
  for (const [from, toSlug] of Object.entries(SLUG_REDIRECTS)) out.push([`/schemes/${from}`, `/schemes/${toSlug}`]);
  out.push(['/schemes/lakshmir-bhandar', '/schemes/annapurna-yojana-west-bengal']);
  for (const p of ['/jobs', '/tracker', '/community']) out.push([p, '/']);
  out.push(['/my-data', '/about'], ['/help', '/contact'], ['/feedback', '/contact'], ['/legal/**', '/about']);
  // Dedupe by source.
  return [...new Map(out).entries()];
}
