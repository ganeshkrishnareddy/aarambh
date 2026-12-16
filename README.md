# Aarambh: the government money your family can claim

**Live:** https://aarambh.sbs  ·  Built solo by P. Ganesh Krishna Reddy (ProgVision) for **Adaptics: Open Innovation Hackathon** (MnM), domain *AI for Rural Development & Economic Empowerment*.

India budgets lakhs of crores for welfare, yet eligible families miss it because nobody told them: which schemes fit their family, how many rupees that is, which papers to carry, and where to apply. Aarambh answers all four in about two minutes, in 11 Indian languages, with no login and no Aadhaar.

## What it does

| | |
|---|---|
| **Family check** | Adaptive questions (it only asks what still changes the result) → every scheme the family qualifies for, ranked by rupee value |
| **Honest passbook** | Yearly cash, one-time grants, free goods and health cover are counted separately. Loans and insurance are never shown as cash. Schemes already included in another (e.g. NSAP inside a state pension) are never counted twice |
| **Explainable results** | Each scheme shows ✓ matched / ? not yet checked / ✕ not met for every rule, plus its official source and the date it was last checked |
| **Sahayak assistant** | Gemini via Firebase AI Logic, grounded by tool calls into the rule engine, so it cannot invent an amount. Voice input; replies in the family's language |
| **WhatsApp share card** | The family's result drawn as a picture on the phone (nothing uploaded) to send to relatives |
| **Benefit Passport** | One printable page with totals, documents and QR codes to each official portal, for the CSC or village secretariat |
| **Complaints** | 20 official grievance channels (CPGRAMS, cyber fraud 1930, RBI Ombudsman, consumer 1915, EPFO, ration 1967, RTI, NCW, 1098…) |
| **Free in minutes** | 18 official services that work from a phone today: e-PAN, e-Aadhaar, e-EPIC, ABHA, Ayushman card… |
| **For students** | 27 scholarships with real rules, exam cutoffs up to 10 years, a rank predictor for 9 exams (every source shown side by side), exam photo & signature resizer, deadline reminders as calendar files |

## By the numbers

- **102** central and state schemes across **29** states & UTs, each checked against an official or government source
- **11** languages for the interface and the check (English, हिन्दी, తెలుగు, தமிழ், ಕನ್ನಡ, മലയാളം, বাংলা, मराठी, ગુજરાતી, ਪੰਜਾਬੀ, ଓଡ଼ିଆ)
- **142** pages, each prerendered to full HTML for search engines and slow phones
- **0** personal data stored on a server: answers stay in the browser

## How it works

```
answers ──► profile (24 yes/no & band facts, on device)
              │
              ▼
   rule engine (src/engine/eligibility.ts) ──► per-rule ✓ / ? / ✕ ──► ranked matches
              │                                                         │
              ▼                                                         ▼
   next-question picker (src/engine/questions.ts)        passbook totals (src/engine/eligibility.ts → totals)
   asks only what can still change the result

Sahayak (Gemini) ──tool calls──► search_schemes / check_family  (same engine, same data)
```

- **Rules are data, not code.** A scheme is one entry in `src/data/schemes/` with its rules, amount, documents, steps, source URL, last-checked date and a confidence flag (`verified` / `listed`). Where sources disagree, the lower amount is used and the scheme is marked *listed*.
- **AI only handles language.** Eligibility is decided by the transparent rule engine, so every answer can be explained and nothing is hallucinated.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router (build-time prerendering with the same routes) · Firebase Hosting · Firebase AI Logic (Gemini) with App Check · Vitest

## Run it

```bash
cd app
npm install
npm run dev      # http://localhost:5173
npm test         # rule engine, translations, deadlines
npm run build    # type-check, bundle, prerender every page + sitemap
```

## Honesty rules

- Applying for any scheme is free; Aarambh never asks for Aadhaar, bank details or OTPs.
- Aarambh is not a government website. Every link goes to the official portal, and the department's decision is final.
- Found a wrong amount? https://aarambh.sbs/contact. Corrections are usually fixed within a day.
