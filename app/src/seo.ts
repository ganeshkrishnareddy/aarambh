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
  founder: { '@id': `${SITE}/about#developer` },
};
/** The developer, for search engines' knowledge panels and author credit. */
const developer = {
  '@context': 'https://schema.org', '@type': 'Person', '@id': `${SITE}/about#developer`, name: 'P. Ganesh Krishna Reddy',
  jobTitle: 'Software developer, founder of ProgVision', url: `${SITE}/about#developer`,
  sameAs: ['https://www.linkedin.com/in/pganeshkrishnareddy', 'https://github.com/ganeshkrishnareddy', 'https://progvision.online'],
};
const crumbs = (items: [string, string][]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })),
});
/** Google shows about 60 characters of a title: use the first candidate that fits. */
const pick = (...titles: string[]) => titles.find((t) => t.length <= 60) ?? clip(titles.at(-1)!, 60);
const clip = (s: string, n = 158) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');

/** Every title and description, kept inside what search results show. */
export function metaFor(path: string): Meta {
  const m = rawMeta(path);
  let title = m.title;
  if (title.length > 60) title = title.replace(` | ${BRAND}`, '');
  if (title.length > 60) title = clip(title, 60);
  const p = path.replace(/\/+$/, '') || '/';
  // Every inner page gets a breadcrumb trail, so results show "Aarambh › Page" instead of a bare URL.
  const jsonLd = m.jsonLd ?? (p !== '/' && !m.noindex ? [crumbs([['Home', '/'], [title.replace(` | ${BRAND}`, '').split(':')[0], p]])] : undefined);
  return { ...m, title, description: clip(m.description, 160), jsonLd };
}

function rawMeta(path: string): Meta {
  const p = path.replace(/\/+$/, '') || '/';
  const [, a, b] = p.split('/');

  if (p === '/') return {
    title: `${BRAND}: the government money your family can claim`,
    description: `Free, honest check of ${SCHEMES.length} central and state government schemes for Indian families: how much you can get, papers to carry and where to apply. No Aadhaar, no signup.`,
    jsonLd: [org, developer, { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Aarambh', url: SITE, creator: { '@id': `${SITE}/about#developer` }, inLanguage: ['en', 'hi', 'te'],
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
      title: pick(`${s.name.en}: ${s.amountLabel} | ${BRAND}`, `${s.name.en}: ${s.amountLabel}`, `${s.name.en}: eligibility, amount & how to apply`, `${s.name.en}: eligibility & how to apply`, `${s.name.en} | ${BRAND}`, s.name.en),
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
      title: pick(`${d.name.en}: how to apply, fees & mistakes | ${BRAND}`, `${d.name.en}: how to apply, fees & mistakes`, `${d.name.en.split(' (')[0]}: how to apply, fees & mistakes`, `How to get ${d.name.en.split(' (')[0]}: fees & steps`, d.name.en),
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
      title: c
        ? pick(`${short} cutoff ${c.years.at(-1)!.year}–${c.years[0].year}, eligibility & dates | ${BRAND}`, `${short} cutoff ${c.years.at(-1)!.year}–${c.years[0].year}, eligibility & dates`, `${short.split(" ").slice(0, 3).join(" ")} cutoff ${c.years.at(-1)!.year}–${c.years[0].year} & eligibility`, `${short} cutoffs by year`)
        : pick(`${short}: eligibility, pattern, dates & fees | ${BRAND}`, `${short}: eligibility, pattern, dates & fees`, `${short}: eligibility & exam pattern`),
      description: clip(c
        ? `${short} qualifying cutoff for every year from ${c.years.at(-1)!.year} to ${c.years[0].year}, by category, with trend chart. Plus eligibility, pattern, fees and photo size rules.`
        : `${short} by ${e.conducting_body}: eligibility, pattern, exam dates, fees and how to apply.`),
      body: c ? c.years.map((y) => `${y.year}: General ${y.values.GEN ?? '–'}`).join('\n') : e.pattern_and_syllabus,
      jsonLd: [crumbs([['Home', '/'], ['Exams', '/exams'], [short, `/exams/${e.id}`]])],
    };
  }
  if (p === '/tools/rank-predictor') return {
    title: `Rank predictor: JEE Main, NEET, CAT, CLAT, GATE, EAPCET`,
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
    title: `Free govt services in minutes: e-PAN, voter ID, Ayushman`,
    description: 'Official services that cost nothing and work from your phone: e-Aadhaar, free Aadhaar document update, instant e-PAN, e-EPIC, ABHA, Ayushman card, eSanjeevani, PF balance, Sanchar Saathi and free helplines.',
  };
  if (p === '/complaints') return {
    title: `File a government complaint: CPGRAMS, 1930, RBI, 1915`,
    description: 'Where to complain, directly to the department that must act: CPGRAMS public grievance, cyber fraud 1930, RBI Ombudsman, consumer helpline 1915, EPFO, insurance, ration 1967, RTI, women and child helplines. Free, official links only.',
  };
  if (p === '/deadlines') return {
    title: `Scholarship, PM-KISAN, JEE & NEET deadlines | ${BRAND}`,
    description: 'Upcoming last dates for NSP scholarships, PM-KISAN e-KYC and instalments, crop insurance and JEE/NEET exam windows. Add any of them to your phone calendar, free, no login.',
  };
  if (p === '/resources') return {
    title: `Free official resources: NCERT, NPTEL, SWAYAM, DigiLocker`,
    description: 'Only government and IIT-run free resources: NCERT books, DIKSHA, SWAYAM, NPTEL, scholarships, education loans, skills and job portals.',
  };
  if (p === '/contact') return {
    title: `Contact Aarambh: report a correction or get help | ${BRAND}`,
    description: 'Report a wrong amount or broken link on WhatsApp, find free help in person, and call the right official helpline: cyber fraud 1930, PM-KISAN, Ayushman, UIDAI and more.',
    jsonLd: [{ '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact Aarambh', url: `${SITE}/contact` }],
  };
  if (p === '/about') return {
    title: `About Aarambh: built by P. Ganesh Krishna Reddy`,
    description: 'Aarambh is a free, independent citizen help tool designed and built solo by P. Ganesh Krishna Reddy (ProgVision). Not a government website. Your answers stay on your device.',
    jsonLd: [developer, crumbs([['Home', '/'], ['About', '/about']])],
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
    '/tools/rank-predictor', '/tools/photo-resizer', '/free-services', '/complaints', '/deadlines', '/resources', '/how-we-verify', '/about', '/contact',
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
