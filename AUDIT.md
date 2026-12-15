# Aarambh (aarambh.sbs): audit, 16 Dec 2026

## What was downloaded

`deployed/` is an exact copy of what Firebase Hosting serves (project `aarambh-showcase`):
`index.html`, `404.html`, `assets/index-DDOM3q4q.js` (918 KB, minified), `assets/index-8gV2yiYZ.css`,
logos, `sahayak-mascot.svg`, `manifest.json`, `robots.txt`, `sitemap.xml`, `llms.txt`, IndexNow key file.

**Important:** Firebase Hosting stores only the *built* output. The React/Vite source code
(`src/`, `package.json`, `vite.config`) is **not** on Firebase and cannot be downloaded from it.
Editing the minified bundle is not workable, so real changes need the source code.

Stack seen in the bundle: React + React Router (28 routes), Tailwind, Firebase SDK (Analytics + Firestore compat),
11-language UI strings built in, browser speech (text-to-speech and voice input), localStorage for answers.

## What already works well

- Clear money-first hook, a 2-step checker, results split into cash / one-time / health / credit.
- 34 schemes with detail pages, "who does NOT qualify", common rejection reasons, helpline, verified date, source URL.
- Document checklist ranked by "unlocks N schemes", "Almost eligible" idea, WhatsApp share, 11 languages.
- No console errors; mobile layout with bottom nav looks good; no data sent while using the checker.

## Bugs that a judge could find in 2 minutes (fix first)

1. **Eligibility engine over-matches.** Selecting only *Farmers* in AP gives ₹68,000/yr cash, and that includes
   *NTR Bharosa Old Age / Widow Pension* (₹48,000), which needs a senior or widow. 16 schemes match;
   "₹1,55,000 one-time cash" assumes housing etc. This contradicts the "Money Honesty Engine" promise.
2. **Questions are skipped.** Home page says "Answer 6 questions", but "See my full list" goes straight to results with
   defaults: rural area, Aadhaar, ration card and bank account all marked "✓ Ready / In hand" without asking.
3. **"Almost eligible" shows other states' schemes** ("Only available in Telangana, you selected Andhra Pradesh").
   Moving state is not a fixable condition; these should be hidden.
4. **Contradictory numbers on the home page.** Sample card: ₹20,000 cash. Banner below: "may claim up to ₹1.5 Lakh/yr
   in combined direct cash and health cover", which mixes cash with insurance, the very thing the site says it never does.
5. **Template text on scheme pages.** PM-KISAN page: "deposited directly into beneficiary bank accounts *or provided as
   cashless hospital cover*". The same sentence pattern is on every scheme; it reads as auto-generated.
6. **Grammar bug** in the sample card: "Based on we matched for Andhra Pradesh 5 schemes" (word order broken in the DOM).
7. **Two unlabeled checkboxes** in the family picker (screen readers hear "checkbox" with no name).

## SEO / hygiene

- `sitemap.xml` and `llms.txt` list `/jobs`, `/tracker`, `/community`, which **don't exist** (404 page).
- The 404 page returns HTTP **200** (soft 404) with the home page title.
- Sitemap includes `/my-data`, which `robots.txt` disallows. Scholarship and exam detail pages are missing from it.
- `index.html` title/OG says "not claiming"; the in-app title says "can claim". Theme colour is indigo `#4F46E5` in HTML
  but green `#0C5B36` in `manifest.json`; the manifest icon is an inline SVG (no PNG 192/512), so "Install app" is weak.
- `yandex-verification` is still `REPLACE-WITH-...`.
- **Privacy:** an HTML comment in `index.html` publicly shows the email account used for Bing Webmaster. Remove it.

## Trust / positioning risk

- The site warns "never pay private agents", while the *Assisted Seva Desk* sends people to a WhatsApp number for
  services with "facilitation charges". Judges may see this as a contradiction. State plainly what is charged, for what,
  and that the government portal itself is free.
- "No data leaves your device" while Firebase Analytics and Firestore are bundled. Confirm what is sent (feedback form?)
  and word the claim precisely. Firestore security rules should be checked in the Firebase console.

## Ideas to make it stand out (not "generic AI site")

Pick 2–3, done well, rather than many:

1. **Honest, explainable result.** For each scheme show the exact rule that matched ("You said: farmer + owns land in AP")
   and the rule you could not check ("We did not ask about income tax, check this"). A confidence badge per scheme.
2. **Real follow-up questions** only when they change the answer (land owned? any member 60+? school child? income-tax payer?),
   so the total moves visibly as you answer. This is the demo moment for judges.
3. **Printable / shareable "Family Benefit Card"**: one-page PDF or image in the user's language with QR to the official portal,
   ready to show at a Sachivalayam / CSC counter.
4. **Voice-first flow in Telugu/Hindi** (the speech code already exists): ask the questions aloud, for users who can't read.
5. **Deadline & instalment calendar** (PM-KISAN instalment months, scholarship windows) with .ics download / reminders.
6. **Scam checker**: paste a WhatsApp forward about a "scheme" and get "real / fake / unverified" against your scheme list.
7. **Real design identity**: drop the generic indigo-gradient + emoji-card look for something rooted in the subject
   (government-form paper texture, ration-card typography, hand-drawn state map), and one consistent brand colour.

## What's needed to start making changes

The source project folder (wherever it was built: local PC, GitHub, Firebase Studio / IDX, Google AI Studio, Bolt, Lovable, etc.).
Firebase CLI is not installed here yet (`npm i -g firebase-tools`) and is needed to redeploy.
