# Aarambh: 3-minute demo script (round 2)

**Setup before you go on stage**
- Phone in portrait, screen-mirrored. Open https://aarambh.sbs in a fresh/incognito tab, so no saved answers.
- Second tab: https://aarambh.sbs/exams/upsc-cse
- Turn the phone volume up (for Sahayak's voice reply).
- Wi-Fi on, but say it out loud: "everything except the AI chat works offline from data in the page."

---

## 0:00–0:20 · The problem (no screen)
> "Crores of rupees in welfare go unclaimed every year. The reason isn't that families aren't eligible. It's that nobody tells them **which** schemes, **how much**, and **which papers**, and agents charge ₹500 to fill a free form.
> Aarambh answers that in two minutes, in their language, without asking for Aadhaar or a phone number."

## 0:20–1:20 · The check (main demo)
1. Home → choose **Andhra Pradesh** → **Check my family**.
2. Answer at speed. **Point out the adaptive questions:** "It only asks what changes the money. A question about pensions never appears for a young family."
   - Farmer, 2 acres, priority ration card, a girl in Class 9, a parent aged 65.
3. Watch the **passbook bar at the top climb** with every answer. Say:
   > "Notice that it never adds a loan or an insurance cover into the cash total. Most portals inflate the number; we don't. Cash, one-time grants, free goods, cover and loans are counted separately."
4. Tap one scheme → **Why you qualify**: every rule is shown pass/fail, with the **source link and the date we checked it**.

## 1:20–1:45 · The Benefit Passport
- **Get my Benefit Passport**: a one-page sheet with the total, a tick-box list of papers, and how to apply for each scheme, with a QR code to the official portal.
> "A grandmother can carry this printout to the village secretariat. The QR at the top re-opens the same result on the volunteer's phone, and no personal data is in it, only yes/no answers."

## 1:45–2:20 · Sahayak (voice, multilingual)
- Tap the Sahayak button → choose **Hindi or Telugu** → hit the mic:
  > *"मेरी माँ विधवा हैं, उत्तर प्रदेश में, पेंशन मिलेगी?"*
- It finds the UP widow pension and reads the answer aloud.
- Then type: *"agent is asking ₹2000 to apply"* → **scam warning**: applying is free.
> "Sahayak can only quote amounts that come from our verified database through function calls. It can't make up a figure. If the AI is down, it keeps answering offline."

## 2:20–2:45 · Beyond schemes (students)
- Exams tab → **UPSC**: 10 years of official prelims cutoffs by category, with a trend chart and the 2021 OBC figure left blank **because sources disagree**.
- **Photo resizer**: choose "SSC signature" and upload a photo → it outputs exactly 140×60 px within the KB limit. "Nothing is uploaded; it all happens on the phone."

## 2:45–3:00 · Close
> "Seventy-nine schemes across 28 states and UTs, every amount sourced and dated, no login, works on a ₹6,000 phone. Aarambh: *every rupee your family is owed, counted honestly.*"

---

### Likely judge questions
| Question | Answer |
|---|---|
| How do you keep data correct? | Each scheme stores a source URL and a last-checked date. Where sources disagree we mark it "listed" and show the lower amount. There's a public "How we verify" page. |
| Privacy? | Answers stay in the browser's localStorage, with a one-tap "Delete my answers". No accounts, no trackers. The Gemini chat only receives what you type. |
| Why not just use myScheme? | myScheme lists schemes; it doesn't add up how much *your* family gets, separate cash from loans, produce a printable passport, or speak 11 languages by voice. |
| Scale / cost? | A static site on Firebase Hosting's free tier plus Gemini's free tier. Adding a scheme is one data entry, with no code change. |
| Business model? | The free tool stays free. The optional paid Seva Desk is for families who want a human to file for them, and it is clearly labelled as optional. |
