// Official services that cost nothing and work online in minutes. Checked 16 Dec 2026.

export interface Instant {
  id: string; name: string; get: string; time: string; need: string; steps: string[];
  url: string; call?: string; group: 'id' | 'health' | 'money' | 'safety' | 'help'; note?: string;
}

export const INSTANT_GROUPS: { id: Instant['group']; title: string }[] = [
  { id: 'id', title: 'ID papers on your phone' },
  { id: 'health', title: 'Health, free' },
  { id: 'money', title: 'Money and work' },
  { id: 'safety', title: 'Stay safe' },
  { id: 'help', title: 'Free help lines' },
];

export const INSTANT: Instant[] = [
  {
    id: 'e-aadhaar', group: 'id', name: 'Download e-Aadhaar', get: 'A password-protected PDF of your Aadhaar, valid like the card.', time: '2 minutes',
    need: 'Aadhaar number + the mobile linked to it', url: 'https://myaadhaar.uidai.gov.in',
    steps: ['Open myAadhaar and log in with your Aadhaar number and OTP.', 'Tap "Download Aadhaar".', 'The PDF password is the first 4 letters of your name in capitals + your birth year.'],
  },
  {
    id: 'aadhaar-docs', group: 'id', name: 'Update Aadhaar address / documents', get: 'Proof of identity and address refreshed online. At an Aadhaar centre the same costs ₹75.', time: '10 minutes to apply',
    need: 'Aadhaar-linked mobile + a photo of your proof document', url: 'https://myaadhaar.uidai.gov.in',
    note: 'Free online till 14 June 2027 (UIDAI order of 13 May 2026). Mobile number, photo and biometrics still need a centre visit.',
    steps: ['Log in to myAadhaar → "Document Update".', 'Upload your proof of identity and address.', 'Keep the SRN to track the request.'],
  },
  {
    id: 'e-pan', group: 'id', name: 'Instant e-PAN', get: 'A new PAN as a digitally signed PDF, free, for adults who have never had a PAN.', time: 'About 10 minutes',
    need: 'Aadhaar with linked mobile', url: 'https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/instant-e-pan',
    steps: ['On the Income Tax e-filing site choose "Instant e-PAN".', 'Enter Aadhaar, verify with OTP and confirm your details.', 'Download the e-PAN; it is also emailed to you.'],
  },
  {
    id: 'e-epic', group: 'id', name: 'Download your voter ID (e-EPIC)', get: 'A digital voter ID card PDF, accepted like the plastic card.', time: '3 minutes',
    need: 'Your EPIC (voter ID) number and registered mobile', url: 'https://voters.eci.gov.in',
    steps: ['Log in on the Voters\' Service Portal with your mobile.', 'Choose "E-EPIC Download" and enter your EPIC number.', 'Verify the OTP and download.'],
  },
  {
    id: 'digilocker', group: 'id', name: 'Marksheets, licence & RC in DigiLocker', get: 'Official copies of CBSE/state board marksheets, driving licence, vehicle RC and more, valid as originals.', time: '5 minutes',
    need: 'Aadhaar-linked mobile', url: 'https://www.digilocker.gov.in',
    steps: ['Sign up with your mobile and Aadhaar.', 'Search the issuer (e.g. "CBSE" or your state transport department).', 'Pull the document into your locker; it stays there.'],
  },
  {
    id: 'abha', group: 'health', name: 'ABHA health ID', get: 'A 14-digit health account that keeps your prescriptions and reports in one place.', time: '5 minutes',
    need: 'Aadhaar or driving licence + mobile', url: 'https://abha.abdm.gov.in',
    steps: ['Choose "Create ABHA number" with Aadhaar.', 'Verify the OTP and set an ABHA address.', 'Download your ABHA card.'],
  },
  {
    id: 'ayushman-card', group: 'health', name: 'Ayushman card (₹5 lakh cover)', get: 'Your PM-JAY card for free hospital treatment, if your family is on the list. All seniors 70+ qualify.', time: '10 minutes',
    need: 'Aadhaar of the family member', url: 'https://beneficiary.nha.gov.in',
    steps: ['Log in with your mobile and search your name by state and Aadhaar.', 'Complete Aadhaar e-KYC with a photo.', 'Download the card once approved; often the same day.'],
  },
  {
    id: 'esanjeevani', group: 'health', name: 'See a doctor online (eSanjeevani)', get: 'A free video consultation with a government doctor and an e-prescription.', time: 'Usually same day',
    need: 'A mobile phone', url: 'https://esanjeevani.mohfw.gov.in',
    steps: ['Register with your mobile on eSanjeevani.', 'Pick the free OPD and join the queue.', 'Talk to the doctor and download the prescription.'],
  },
  {
    id: 'e-shram', group: 'money', name: 'e-Shram card for workers', get: 'A free card for unorganised workers that links you to welfare schemes and accident cover.', time: '10 minutes',
    need: 'Aadhaar-linked mobile + bank account', url: 'https://eshram.gov.in',
    steps: ['Choose "Register on e-Shram" and verify Aadhaar.', 'Fill in work and bank details.', 'Download your UAN card.'],
  },
  {
    id: 'pf-balance', group: 'money', name: 'Check your PF balance', get: 'Your EPF balance by SMS. No login, no fee.', time: '1 minute',
    need: 'The mobile number registered with your UAN', url: 'https://www.epfindia.gov.in', call: '9966044425',
    steps: ['Give a missed call to 9966044425 from your registered mobile.', 'You get an SMS with your balance.', 'Or use the UMANG app for the full passbook.'],
  },
  {
    id: 'pm-kisan-status', group: 'money', name: 'Check PM-KISAN payment status', get: 'See whether your instalment was paid, and what is holding it up.', time: '1 minute',
    need: 'Aadhaar or registration number', url: 'https://pmkisan.gov.in',
    steps: ['Open "Know Your Status" on pmkisan.gov.in.', 'Enter your registration number and OTP.', 'Fix anything marked "No" (e-KYC, land seeding, bank).'],
  },
  {
    id: 'jeevan-pramaan', group: 'money', name: 'Pension life certificate from home', get: 'Your yearly life certificate by face scan on a phone; no bank visit needed.', time: '5 minutes',
    need: 'Aadhaar + PPO number; AadhaarFaceRD and Jeevan Pramaan apps', url: 'https://jeevanpramaan.gov.in',
    steps: ['Install the Jeevan Pramaan and AadhaarFaceRD apps.', 'Enter Aadhaar and pension details.', 'Scan the pensioner\'s face; the certificate goes to the bank.'],
  },
  {
    id: 'sanchar-saathi', group: 'safety', name: 'See every SIM in your name, block a lost phone', get: 'A list of mobile numbers issued on your ID (report ones that are not yours), and a block on a stolen phone so no one can use it.', time: '2 minutes',
    need: 'Your mobile; the IMEI (dial *#06#) to block a phone', url: 'https://www.sancharsaathi.gov.in',
    steps: ['Open Sanchar Saathi → "Know mobile connections in your name".', 'Report any number that is not yours.', 'For a lost phone, choose "Block your lost/stolen mobile" and enter the IMEI.'],
  },
  {
    id: 'cyber', group: 'safety', name: 'Report online fraud', get: 'Your complaint goes to the bank and police fast enough to freeze the money. Act within hours.', time: 'Call now',
    need: 'Transaction ID and time', url: 'https://cybercrime.gov.in', call: '1930',
    steps: ['Call 1930 immediately.', 'Or file at cybercrime.gov.in.', 'Keep screenshots and the complaint number.'],
  },
  {
    id: 'tele-manas', group: 'help', name: 'Talk to a counsellor (Tele-MANAS)', get: 'Free, confidential mental-health support, 24×7, in many Indian languages.', time: 'Right now',
    need: 'Any phone', url: 'https://telemanas.mohfw.gov.in', call: '14416',
    steps: ['Call 14416 (or 1-800-891-4416).', 'Choose your language.', 'A trained counsellor talks to you; nothing to pay.'],
  },
  {
    id: 'legal-aid', group: 'help', name: 'Free legal advice', get: 'Free lawyers and advice for women, children, SC/ST, workers, people with disability and low-income families.', time: 'Same day',
    need: 'Any phone', url: 'https://nalsa.gov.in', call: '15100',
    steps: ['Call 15100 or visit your District Legal Services Authority.', 'Explain the problem.', 'If eligible, a lawyer is assigned free.'],
  },
  {
    id: 'consumer', group: 'help', name: 'Consumer complaint', get: 'Help when a shop, company or online seller cheats you; most cases settled without court.', time: '5 minutes',
    need: 'Bill or order details', url: 'https://consumerhelpline.gov.in', call: '1915',
    steps: ['Call 1915 or register on the National Consumer Helpline.', 'Describe the problem and attach the bill.', 'Track it with your docket number.'],
  },
  {
    id: 'kisan-call', group: 'help', name: 'Kisan Call Centre', get: 'Farming advice from experts in your language: crops, pests, weather, schemes.', time: 'Right now',
    need: 'Any phone', url: 'https://agriwelfare.gov.in', call: '18001801551',
    steps: ['Call 1800-180-1551 (6 am – 10 pm).', 'Ask in your own language.', 'Experts call back on hard questions.'],
  },
];
