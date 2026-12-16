<div align="center">

<img src="app/public/brand/aarambh-logo.png" alt="Aarambh" width="220" />

# Aarambh

### Every rupee your family is owed. Counted honestly.

A free, multilingual guide that tells Indian families which government schemes they qualify for, how much money that is, which documents to carry and where to apply, in about two minutes.

**[aarambh.sbs](https://aarambh.sbs)** &nbsp;·&nbsp; [Check a family](https://aarambh.sbs/check) &nbsp;·&nbsp; [All schemes](https://aarambh.sbs/schemes) &nbsp;·&nbsp; [How we verify](https://aarambh.sbs/how-we-verify)

![Schemes](https://img.shields.io/badge/schemes-102-1f1c5c) ![States](https://img.shields.io/badge/states%20%26%20UTs-29-1f1c5c) ![Languages](https://img.shields.io/badge/languages-11-ef8a17) ![Pages](https://img.shields.io/badge/prerendered%20pages-142-2c7a33) ![Login](https://img.shields.io/badge/login-none-2c7a33) ![Data stored](https://img.shields.io/badge/personal%20data%20stored-0-2c7a33)

</div>

---

## The problem

India funds welfare schemes for farmers, women, students, elders and workers, yet eligible families miss them every year. The money is already budgeted; the gap is information. Rules are scattered across hundreds of portals, mostly in English, and listed by department rather than by family. A wasted trip to an office costs a day's wages, so many families pay agents or give up.

## The solution

Aarambh starts from the family, not the scheme. A few plain questions in the family's own language build a small profile on the phone. A transparent rule engine then checks that profile against every central and state scheme at once and shows:

- **What the family can claim**, ranked by rupee value
- **Why**: every rule marked ✓ matched, ? not yet checked or ✕ not met
- **How much**: yearly cash, one-time grants, free goods and health cover counted separately. Loans and insurance are never shown as cash, and a scheme already included in another is never counted twice
- **What to carry and where to apply**, with the official portal, the source the amount came from and the date it was last checked

## Features

| Area | What it does |
|---|---|
| **Family check** | Adaptive questionnaire that only asks what can still change the result |
| **Benefit passbook** | Live totals while answering, with confirmed and "to check" amounts kept apart |
| **Sahayak assistant** | Gemini via Firebase AI Logic, grounded by tool calls into the rule engine, so it cannot invent an amount. Voice input, replies in the user's language |
| **WhatsApp share card** | The family's result drawn as a picture on the phone, ready to send to relatives. Nothing is uploaded |
| **Benefit Passport** | One printable page with totals, documents and QR codes to each official portal |
| **Complaints** | 20 official grievance channels: CPGRAMS, cyber fraud 1930, RBI Ombudsman, consumer 1915, EPFO, ration 1967, RTI, NCW, Child Helpline 1098 and more |
| **Free in minutes** | 18 official services that work from a phone today: e-PAN, e-Aadhaar, e-EPIC, ABHA, Ayushman card |
| **For students** | 27 scholarships with real rules, exam cutoffs for up to 10 years, a rank predictor for 9 exams with every source shown, an exam photo and signature resizer, and deadline reminders as calendar files |
| **11 languages** | English, हिन्दी, తెలుగు, தமிழ், ಕನ್ನಡ, മലയാളം, বাংলা, मराठी, ગુજરાતી, ਪੰਜਾਬੀ, ଓଡ଼ିଆ |

## How it works

```
 family answers ──► profile (24 facts, stays on the device)
                        │
                        ▼
              rule engine ─────────► per-rule ✓ / ? / ✕ ──► ranked matches ──► passbook totals
                        ▲                                       │
                        │                                       ▼
        next-question picker                          share card · passport
        (asks only what still matters)

 Sahayak (Gemini) ──tool calls──► search_schemes · check_family   (same engine, same data)
```

**Design decisions**

- **Rules are data, not code.** Each scheme is one entry in [`app/src/data/schemes/`](app/src/data/schemes) holding its rules, amount, documents, steps, official URL, source URL, last-checked date and a confidence flag. Adding a state means adding data.
- **AI handles language, not decisions.** Eligibility comes from the deterministic engine in [`app/src/engine/eligibility.ts`](app/src/engine/eligibility.ts), so every answer can be explained and audited.
- **Honest numbers.** Where sources disagree, the lower amount is used and the scheme is marked *listed* instead of *verified*.
- **Private by design.** No login, no Aadhaar, no phone number. Answers live in the browser's storage and never reach a server.
- **Fast on basic phones.** Every page is prerendered to full HTML at build time with the app's own routes, so content appears before any JavaScript runs and search engines see the real text.

## Tech stack

| Layer | Choice |
|---|---|
| UI | React 19, TypeScript, Tailwind CSS v4 |
| Routing and rendering | React Router, build-time prerendering of all 142 pages |
| Build | Vite |
| AI | Gemini through Firebase AI Logic, protected by Firebase App Check (reCAPTCHA v3) |
| Hosting | Firebase Hosting with real 404s, 301 redirects for old URLs, long-lived asset caching and security headers |
| Tests | Vitest: rule engine, translations, deadlines |

## Project structure

```
app/
├── src/
│   ├── engine/        eligibility rules, totals, next-question logic
│   ├── data/          schemes, documents, scholarships, exams, complaints, free services
│   ├── assistant/     Sahayak: Gemini client and grounding tools
│   ├── i18n/          11-language strings and language picker
│   ├── components/    passbook, share card, match cards, icons
│   ├── pages/         one file per page
│   ├── routes.tsx     routes shared by the browser and the prerenderer
│   └── seo.ts         titles, descriptions and structured data for every page
└── tools/
    └── prerender.mjs  writes each page's HTML, sitemap, robots.txt, llms.txt and hosting config
```

## Run locally

```bash
cd app
npm install
cp .env.example .env.local   # fill in your Firebase web app config
npm run dev      # http://localhost:5173
npm test         # unit tests
npm run build    # type-check, bundle, prerender every page
```

## Data and accuracy

Every scheme links to its official portal and to the source its amount was checked against, with the date of the last check shown on the page. Aarambh is guidance, not a decision: the department's own rules and portal are always final. Found a wrong amount? Report it at [aarambh.sbs/contact](https://aarambh.sbs/contact).

> Aarambh is an independent project and is not a government website. Applying for any government scheme is free; never pay anyone to "approve" an application.

## Developer

<table>
<tr>
<td>

**P. Ganesh Krishna Reddy**<br/>
Solo developer · Founder, ProgVision

Designed, researched and built Aarambh end to end: scheme research and verification, the rule engine, the 11-language interface, the Sahayak assistant, the website and its deployment.

[LinkedIn](https://www.linkedin.com/in/pganeshkrishnareddy) · [GitHub](https://github.com/ganeshkrishnareddy) · [Portfolio](https://progvision.online)

</td>
</tr>
</table>

Built for **Adaptics: Open Innovation Hackathon** by Makers Need More (MnM), domain *AI for Rural Development & Economic Empowerment*.

## License

© 2026 P. Ganesh Krishna Reddy. All rights reserved.
