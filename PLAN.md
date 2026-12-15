# Aarambh 2.0: rebuild plan (draft for approval)

Goal: rebuild aarambh.sbs from scratch so it clearly beats the current site in the round 2 demo, then redeploy
to the same Firebase project (`aarambh-showcase`) and domain. Same logo (`brand/aarambh-logo.png`).

## 1. The one-line pitch

**"Tell Aarambh about your family in your own language, by voice or text, and get an honest list of the government
money you can claim, with the exact papers and the nearest counter to go to."**

Judges remember one demo moment. Ours: a person *speaks* in Telugu or Hindi ("I'm a widow in Bihar with two school
children"), the assistant asks two smart follow-up questions, and the rupee total builds up live on screen with a reason
for every rupee. Then they print a one-page **Benefit Passport** to carry to the CSC / Sachivalayam.

## 2. What changes vs. the current site

| Area | Today | Aarambh 2.0 |
|---|---|---|
| Coverage | 34 schemes, state schemes for ~7 states | ~180 schemes: all major central DBT schemes + 3–6 flagship schemes for **every** state and UT |
| Checker | Picks family type, then assumes rural / Aadhaar / ration card; over-matches (farmer gets widow pension) | Asks only questions that change the answer; nothing assumed; every match shows *why* |
| Result honesty | Cash mixed with cover on home page; other states' schemes shown as "almost eligible" | Three bins kept strictly apart: cash / cover / loans. Results marked **Eligible**, **Likely, check one thing**, or **Not eligible because…** |
| Chatbot | Scripted helper | Real AI assistant (Gemini), answers only from Aarambh's verified scheme data, cites the scheme page, can fill in the checker from a conversation, voice in/out |
| Content | Same template sentence on every scheme page | Hand-checked text per scheme, with source link and "last verified" date |
| Design | Generic indigo gradient + emoji cards | Identity from the logo: sunrise saffron, deep indigo, leaf green, tricolour ribbon; warm paper background; custom icons; no emoji UI |
| Safety | Code lost in a reset | Git from the first file + private GitHub backup |

## 3. Features, by priority

**P0, must have for the demo**
1. **Smart checker.** State, then a short adaptive questionnaire (occupation, land, ages in family, girl child,
   school/college students, disability, widow, income band, ration card type, caste category, rural/urban). Each
   question shows "+₹ could unlock" so people see why it is asked. Skippable; skipped facts become "check this" notes, never assumed.
2. **Honest results.** Cash per year / one-time grants / health cover / loans & insurance, totals never mixed.
   Per scheme: matched rules, unchecked rules, documents, official link, helpline, verified date.
3. **Sahayak AI assistant.** Text and voice in 11 languages. Grounded: before each answer the app searches its own
   scheme data and gives Gemini only those entries; the answer links to the scheme page. It can *call the checker* from
   what the person says. It never asks for Aadhaar/OTP/bank details and never promises money.
   Works offline as a plain search if the AI quota runs out, so the demo can't die.
4. **All-India scheme directory.** Filter by state, category, who it's for, cash/cover/loan; search in any language.
5. **Benefit Passport.** One-page printable / shareable PDF in the chosen language: schemes, papers to carry,
   official links as QR codes, where to apply.
6. **11 languages** carried over from the current site (all UI strings extracted from the live bundle).

**P1, should have**
7. **Document guides** (current 12, polished) plus "which document unlocks the most money for you".
8. **Scam checker:** paste a WhatsApp forward or link; Aarambh says whether it matches a real scheme / official domain.
9. **Deadlines & instalments calendar** (PM-KISAN instalments, scholarship windows) with "add to calendar".
10. **Scholarships and exams** pages carried over from the current site.

**P2, if time allows**
11. Installable offline app (PWA), so it works on weak village internet.
12. Simple "my applications" tracker stored only on the device.

The **Assisted Seva Desk** (paid WhatsApp help) is kept but separated and labelled plainly with its charges, so it
does not clash with the "applying is free" message.

## 4. Scheme data: how we get to all-India coverage without wrong numbers

Wrong amounts are the biggest risk; a judge only needs to catch one. So:

- **Sources:** official ministry/state portals and gazettes first; myScheme.gov.in as the cross-check index.
- **Scope:** ~45 central schemes + 3–6 flagship *cash/direct-benefit* schemes per state/UT (women's monthly support,
  farmer support, pensions, girl-child, student, housing, state health cover).
- **Every entry carries** `source_url`, `last_verified`, and `confidence`: `verified` (amount + rules checked on an
  official page) or `listed` (exists, details on official portal). Only `verified` schemes add to the rupee total;
  `listed` ones appear as "also check" with a link.
- **Structured rules** (not free text) so the checker can explain itself: `occupation`, `min_age`, `gender`,
  `widow`, `land`, `income_max`, `ration_card`, `category`, `area`, `student_level`, `disability_pct`…
- Data lives in plain JSON files, one per state, easy to review and correct.
- Research is done state by state with sources; you get a list to spot-check before launch.

## 5. Technology

- **React + Vite + TypeScript**, Tailwind CSS. Data as JSON in the repo.
- **Eligibility engine** as plain functions with automated tests (e.g. "AP farmer alone must NOT get widow pension").
- **Pre-rendered pages** for every scheme, so Google and AI search engines see real content (keeps your SEO work).
- **Same URLs** (`/schemes/:slug`, `/documents/:slug`, …) so existing links and search rankings keep working.
- **Chatbot:** Firebase AI Logic with the Gemini Developer API free tier, which runs on your **free Spark plan**, no
  server and no billing. Protected with Firebase App Check (now required for AI Logic). Claude or other paid APIs
  would need a server (Blaze plan), so Gemini is the practical choice here.
- **Analytics:** keep Google Analytics (G-8JNS7HXC5N), privacy wording made accurate ("we count page visits; your
  answers never leave your device").
- **Deploy:** first to a Firebase **preview channel** (a temporary URL) so you can compare old vs. new side by side;
  only after your OK, release to aarambh.sbs. The old version stays one click away in Firebase Hosting's release history.

## 6. Build order (with checkpoints where you review)

1. **Foundation:** project setup, git, logo/brand, extract current data + 11-language strings from the live bundle.
2. **Engine + data model:** new rule format, tests, migrate the 34 existing schemes. *Checkpoint: try the checker.*
3. **Design + core pages:** home, checker, results, scheme pages, directory. *Checkpoint: look & feel.*
4. **All-India data:** central schemes, then states region by region, with sources. *Checkpoint: you spot-check amounts.*
5. **Sahayak AI:** grounded chat, voice, checker-from-conversation, offline fallback. Needs you to enable AI Logic
   and App Check in the Firebase console (I'll give exact clicks).
6. **Benefit Passport, scam checker, documents, scholarships/exams.**
7. **Polish:** mobile, accessibility, speed, SEO files (sitemap, llms.txt fixed), soft-404 fixed.
8. **Preview deploy → your review → live deploy.** Plus a 3-minute demo script for round 2.

## 7. Decisions (16 Dec 2026)

- **Round 2 is within 3 days**, so the scope is **P0 only**: features 1–6 plus the Seva Desk relabel and the SEO fixes.
  P1/P2 come after the demo.
- **~180 schemes**, with every amount checked against an official source (section 4).
- **Chatbot:** Gemini through Firebase AI Logic, free Spark plan.

Order for 3 days: day 1 = foundation, engine, design, core pages with the existing 34 schemes; day 2 = all-India data +
Sahayak AI; day 3 = Benefit Passport, polish, preview deploy, your review, live deploy, demo script.

## Progress

**Day 1 done (16 Dec):** git repo; legacy data extracted to `legacy-data/` (35 schemes, 12 document guides,
27 scholarships, 12 exams, 10 services, 11-language strings); new rule-based engine with 16 tests; adaptive
questions; live benefit passbook (sticky on phones); home, checker/results, scheme directory, scheme pages,
how-we-verify, real 404. Run locally: `npm --prefix app run dev`.

**Still open for days 2–3:** all-India scheme research; Sahayak AI; Benefit Passport print/PDF; UI translations
(UI is English only so far; scheme names already have Hindi/Telugu); documents / scholarships / exams / Seva Desk
pages from the extracted data; per-page titles + pre-rendering for SEO; sitemap, robots, llms.txt; deploy.

## 8. Things I need from you

- ~~Round 2 date~~ (answered: within 3 days).
- In the Firebase console later: turn on **AI Logic (Gemini Developer API)** and **App Check**, and run
  `firebase login` yourself when deploying.
- Optional: a GitHub account for the private backup.
- Any judging criteria or theme of the hackathon, if you have them.
