// Aarambh 2.0: central and state schemes added in the Dec 2026 all-India research pass.
// Every entry carries the source it was checked against. `verified` = amount and main rules
// confirmed by an official page or by consistent reporting; `listed` = scheme confirmed to exist,
// amount conflicting or not yet confirmed (the lower figure is used as the sure amount).
import type { Bucket, Localized, Rule, Scheme } from '../types';

const V = '2026-12-16';
const low = ['below_1l', '1l_2.5l'];
const poorCard = ['antyodaya', 'priority'];
const anyCard = ['antyodaya', 'priority', 'other'];
const senior = ['60to69', '70plus'];
const noTax: Rule = { f: 'incomeTaxPayer', is: false };
const noGovt: Rule = { f: 'govtEmployee', is: false };
const woman: Rule = { f: 'womanAdult', is: true };
const st = (s: string): Rule => ({ f: 'state', in: [s] });
const occ = (...o: string[]): Rule => ({ f: 'occupations', any: o });
const income = (...b: string[]): Rule => ({ f: 'incomeBand', in: b });
const card = (...c: string[]): Rule => ({ f: 'rationCard', in: c });
const elderOrWidowOrDisabled: Rule = { anyOf: [{ f: 'oldestAge', in: senior }, { f: 'widow', is: true }, { f: 'disabled', is: true }] };

interface Input {
  id: string;
  name: Localized | string;
  state?: string;
  category: string;
  bucket: Bucket;
  amount: [number, number] | { min: number; max: number; per?: 'child' | 'acre'; cap?: number };
  label: string;
  summary: string;
  rules: Rule[];
  not?: string[];
  docs?: string[];
  /** Where and how to apply: the first, scheme-specific step. */
  apply: string;
  steps?: string[];
  fails?: string[];
  portal: string;
  url: string;
  source: string;
  helpline?: string;
  note?: string;
  confidence: Scheme['confidence'];
}

function mk(i: Input): Scheme {
  const slug = i.id;
  const amount = Array.isArray(i.amount) ? { min: i.amount[0], max: i.amount[1] } : i.amount;
  return {
    id: i.id,
    slug,
    name: typeof i.name === 'string' ? { en: i.name } : i.name,
    level: i.state ? 'state' : 'central',
    ...(i.state ? { state: i.state } : {}),
    category: i.category,
    bucket: i.bucket,
    amount,
    amountLabel: i.label,
    summary: { en: i.summary },
    rules: i.rules,
    notEligibleIf: i.not ?? [],
    documents: i.docs ?? ['aadhaar', 'bank_account'],
    steps: [
      i.apply,
      ...(i.steps ?? [
        'Keep Aadhaar and an Aadhaar-linked (DBT-seeded) bank account ready; most payments fail on bank seeding.',
        'Note your application or acknowledgement number and track the status on the official portal.',
      ]),
    ],
    failurePoints: i.fails ?? [],
    portalName: i.portal,
    officialUrl: i.url,
    sourceUrl: i.source,
    ...(i.helpline ? { helpline: i.helpline } : {}),
    ...(i.note ? { paymentNote: i.note } : {}),
    lastVerified: V,
    confidence: i.confidence,
  };
}

export const INDIA: Scheme[] = [
  // ───────────── Central ─────────────
  mk({
    id: 'pm-svanidhi', name: { en: 'PM SVANidhi (Street Vendor Loans)', hi: 'पीएम स्वनिधि' }, category: 'Livelihood & Business', bucket: 'loan',
    amount: [15000, 50000], label: 'Loans of ₹15,000 → ₹25,000 → ₹50,000',
    summary: 'Working-capital loans for street vendors in three steps: ₹15,000, then ₹25,000 after repaying, then ₹50,000. Interest subsidy and digital cashback; a UPI-linked RuPay credit card after the second loan. Extended to March 2030.',
    rules: [occ('business')], not: ['Vendors without a vending certificate or recommendation letter from the urban local body'],
    docs: ['aadhaar', 'bank_account', 'vending_certificate'],
    apply: 'Apply on the PM SVANidhi portal or through a CSC / bank branch with your vending certificate or ULB letter.',
    portal: 'PM SVANidhi Portal', url: 'https://pmsvanidhi.mohua.gov.in', source: 'https://www.pmindia.gov.in/en/news_updates/cabinet-approves-restructuring-extension-of-lending-period-beyond-31-12-2024-of-pm-street-vendors-atmanirbhar-nidhi-pm-svanidhi-scheme/',
    confidence: 'verified',
  }),
  mk({
    id: 'pre-matric-sc', name: { en: 'Pre-Matric Scholarship for SC Students (Class 9–10)', hi: 'अनुसूचित जाति प्री-मैट्रिक छात्रवृत्ति' }, category: 'Education', bucket: 'yearly',
    amount: [3500, 7000], label: '₹3,500 / year (day scholar) · ₹7,000 (hostel)',
    summary: 'Yearly academic allowance for Scheduled Caste students in Class 9 and 10 whose family income is up to ₹2.5 lakh.',
    rules: [{ f: 'secondaryChild', is: true }, { f: 'caste', in: ['SC'] }, income(...low)],
    docs: ['aadhaar', 'caste_certificate', 'income_certificate', 'bank_account', 'bonafide_certificate'],
    apply: 'Apply on the National Scholarship Portal (scholarships.gov.in) during the yearly window; the school verifies the form.',
    portal: 'National Scholarship Portal', url: 'https://scholarships.gov.in', source: 'https://socialjustice.gov.in/schemes/23', confidence: 'verified',
  }),
  mk({
    id: 'pm-yasasvi-prematric', name: { en: 'PM YASASVI Pre-Matric Scholarship (OBC / EBC / DNT)', hi: 'पीएम यशस्वी प्री-मैट्रिक छात्रवृत्ति' }, category: 'Education', bucket: 'yearly',
    amount: [4000, 4000], label: '₹4,000 / year',
    summary: 'Yearly allowance for OBC, EBC and DNT students in Class 9 and 10 in government schools, family income up to ₹2.5 lakh.',
    rules: [{ f: 'secondaryChild', is: true }, { f: 'caste', in: ['OBC'] }, income(...low)],
    not: ['Students in private schools'], docs: ['aadhaar', 'caste_certificate', 'income_certificate', 'bank_account'],
    apply: 'Apply on the National Scholarship Portal through the school during the yearly window.',
    portal: 'National Scholarship Portal', url: 'https://scholarships.gov.in', source: 'https://www.myscheme.gov.in/schemes/pmyasasvipmsobcebcdnts', confidence: 'verified',
  }),
  mk({
    id: 'pm-sym', name: { en: 'PM Shram Yogi Maan-dhan (Worker Pension)', hi: 'प्रधानमंत्री श्रम योगी मान-धन' }, category: 'Social Security & Pension', bucket: 'savings',
    amount: [36000, 36000], label: '₹3,000 / month pension after 60 (you pay ₹55–200 / month)',
    summary: 'Voluntary pension for unorganised workers aged 18–40 earning up to ₹15,000 a month. You pay a small monthly amount by age; the government matches it; ₹3,000 a month from age 60.',
    rules: [occ('worker', 'artisan', 'business', 'fisherman'), noTax],
    not: ['Members of EPFO, ESIC or NPS', 'Income-tax payers', 'Age above 40 at joining', 'Monthly income above ₹15,000'],
    apply: 'Enrol at any Common Service Centre (CSC) with Aadhaar and a savings account, or on maandhan.in.',
    portal: 'Maandhan Portal', url: 'https://maandhan.in', source: 'https://labour.gov.in/pm-sym', confidence: 'verified',
  }),
  mk({
    id: 'pm-kmy', name: { en: 'PM Kisan Maan-dhan (Farmer Pension)', hi: 'प्रधानमंत्री किसान मान-धन' }, category: 'Agriculture', bucket: 'savings',
    amount: [36000, 36000], label: '₹3,000 / month pension after 60 (you pay ₹55–200 / month)',
    summary: 'Voluntary pension for small and marginal farmers (up to 2 hectares) aged 18–40. Monthly contribution by age, matched by the government; ₹3,000 a month from 60.',
    rules: [occ('farmer'), { f: 'landAcres', min: 0.01, max: 4.94 }],
    not: ['Land above 2 hectares (about 5 acres)', 'Age above 40 at joining'],
    apply: 'Enrol at a CSC with Aadhaar, land records and bank details, or on maandhan.in.',
    portal: 'Maandhan Portal', url: 'https://maandhan.in', source: 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2022/jan/doc20221185101.pdf', confidence: 'verified',
  }),
  mk({
    id: 'janani-suraksha-yojana', name: { en: 'Janani Suraksha Yojana (Safe Delivery Cash)', hi: 'जननी सुरक्षा योजना' }, category: 'Women & Child', bucket: 'once',
    amount: [600, 1400], label: '₹600 – ₹1,400 for a hospital delivery',
    summary: 'Cash for mothers who deliver in a government hospital. ₹1,400 (rural) / ₹1,000 (urban) in states like UP, Bihar, MP, Rajasthan, Odisha, Assam; lower amounts for BPL / SC / ST mothers elsewhere.',
    rules: [{ f: 'pregnant', is: true }, card(...poorCard)],
    docs: ['aadhaar', 'bank_account', 'mother_child_card'],
    apply: 'Register the pregnancy with your ASHA worker or at the nearest government health centre; the cash is paid after delivery.',
    portal: 'National Health Mission', url: 'https://nhm.gov.in', source: 'https://nhm.gov.in/index1.php?lang=1&level=3&lid=309&sublinkid=841', confidence: 'listed',
  }),
  mk({
    id: 'nmmss', name: { en: 'National Means-cum-Merit Scholarship (NMMSS)', hi: 'राष्ट्रीय साधन-सह-मेधा छात्रवृत्ति' }, category: 'Education', bucket: 'yearly',
    amount: [12000, 12000], label: '₹12,000 / year (Class 9 to 12)',
    summary: 'For students who clear the state NMMS exam in Class 8 at a government school; paid every year from Class 9 to 12. Family income up to ₹3.5 lakh.',
    rules: [{ f: 'secondaryChild', is: true }, income(...low)], not: ['Students who did not clear the NMMS exam in Class 8', 'Private school students'],
    apply: 'Write the NMMS exam in Class 8 through your government school; selected students apply on the National Scholarship Portal.',
    portal: 'National Scholarship Portal', url: 'https://scholarships.gov.in', source: 'https://scholarships.gov.in', confidence: 'listed',
  }),
  mk({
    id: 'stand-up-india', name: { en: 'Stand-Up India (Loans for SC/ST & Women)', hi: 'स्टैंड-अप इंडिया' }, category: 'Livelihood & Business', bucket: 'loan',
    amount: [1000000, 10000000], label: 'Bank loans from ₹10 lakh to ₹1 crore',
    summary: 'Bank loans for SC / ST and women entrepreneurs to start a new manufacturing, services, trading or farm-allied business.',
    rules: [occ('business', 'artisan'), { anyOf: [{ f: 'caste', in: ['SC', 'ST'] }, { f: 'womanAdult', is: true }] }],
    apply: 'Apply on the Stand-Up Mitra portal or at any scheduled commercial bank branch.',
    portal: 'Stand-Up Mitra', url: 'https://www.standupmitra.in', source: 'https://www.standupmitra.in', confidence: 'listed',
  }),

  // ───────────── South ─────────────
  mk({
    id: 'yuva-nidhi-karnataka', name: { en: 'Yuva Nidhi (Karnataka)', kn: 'ಯುವ ನಿಧಿ' }, state: 'Karnataka', category: 'Education', bucket: 'yearly',
    amount: [18000, 36000], label: '₹3,000 / month (graduates) · ₹1,500 (diploma)',
    summary: 'Monthly allowance for unemployed graduates (₹3,000) and diploma holders (₹1,500) from Karnataka, up to two years after passing.',
    rules: [st('Karnataka'), { f: 'youth21to24', is: true }], not: ['Those in a job or self-employment', 'Students in higher studies'],
    apply: 'Apply on the Seva Sindhu portal or at a Karnataka One / Grama One centre.',
    portal: 'Seva Sindhu', url: 'https://sevasindhugs.karnataka.gov.in', source: 'https://www.bankbazaar.com/government-schemes/five-guarantee-schemes-of-karnataka-government.html', confidence: 'verified',
  }),
  mk({
    id: 'shakti-karnataka', name: { en: 'Shakti: Free Bus Travel for Women (Karnataka)', kn: 'ಶಕ್ತಿ ಯೋಜನೆ' }, state: 'Karnataka', category: 'Women & Child', bucket: 'kind',
    amount: [0, 0], label: 'Free travel in state government buses',
    summary: 'Women resident in Karnataka travel free in KSRTC / BMTC ordinary buses within the state.',
    rules: [st('Karnataka'), woman], apply: 'Show any Karnataka address proof (Aadhaar) or the Shakti smart card to the conductor.',
    portal: 'Seva Sindhu', url: 'https://sevasindhugs.karnataka.gov.in', source: 'https://thesouthfirst.com/karnataka/karnataka-budget-2026-27-₹28608-crore-for-gruha-lakshmi-₹5300-crore-for-shakti/', confidence: 'verified',
  }),
  mk({
    id: 'gruha-jyothi-karnataka', name: { en: 'Gruha Jyothi: Free Electricity (Karnataka)', kn: 'ಗೃಹ ಜ್ಯೋತಿ' }, state: 'Karnataka', category: 'Housing', bucket: 'kind',
    amount: [0, 0], label: 'Free electricity up to 200 units / month',
    summary: 'Households in Karnataka get electricity free up to 200 units a month (based on average past use).',
    rules: [st('Karnataka')], docs: ['aadhaar', 'electricity_bill'], apply: 'Register your electricity account on the Seva Sindhu portal.',
    portal: 'Seva Sindhu', url: 'https://sevasindhugs.karnataka.gov.in', source: 'https://www.bankbazaar.com/government-schemes/five-guarantee-schemes-of-karnataka-government.html', confidence: 'verified',
  }),
  mk({
    id: 'kerala-welfare-pension', name: { en: 'Kerala Social Security (Welfare) Pension', ml: 'ക്ഷേമ പെൻഷൻ' }, state: 'Kerala', category: 'Social Security & Pension', bucket: 'yearly',
    amount: [19200, 24000], label: '₹1,600 – ₹2,000 / month',
    summary: 'Monthly pension for the elderly, widows, persons with disabilities and unmarried women above 50 in Kerala. A rise from ₹1,600 to ₹2,000 has been announced; reports differ on whether it is being paid.',
    rules: [st('Kerala'), elderOrWidowOrDisabled, income(...low)],
    apply: 'Apply at your grama panchayat / municipality office with age, income and category proof.',
    portal: 'Welfare Pension Kerala', url: 'https://welfarepension.lsgkerala.gov.in', source: 'https://www.theweek.in/news/biz-tech/2026/01/29/kerala-budget-2026-social-security-pensions-work-scholarship-become-primary-focus.html', confidence: 'listed',
  }),
  mk({
    id: 'kerala-sthree-suraksha', name: { en: 'CM Sthree Suraksha (Kerala)', ml: 'സ്ത്രീ സുരക്ഷ' }, state: 'Kerala', category: 'Women & Child', bucket: 'yearly',
    amount: [12000, 12000], label: '₹1,000 / month',
    summary: 'Monthly support for economically weak women aged 35–60 in Kerala who get no other social security pension.',
    rules: [st('Kerala'), woman, income(...low)], not: ['Women already getting a welfare pension'],
    apply: 'Apply through your local body (panchayat / municipality) office.',
    portal: 'Kerala Government', url: 'https://kerala.gov.in', source: 'https://www.theweek.in/news/biz-tech/2026/01/29/kerala-budget-2026-social-security-pensions-work-scholarship-become-primary-focus.html', confidence: 'listed',
  }),
  mk({
    id: 'pudhumai-penn-tn', name: { en: 'Pudhumai Penn (Tamil Nadu)', ta: 'புதுமைப் பெண்' }, state: 'Tamil Nadu', category: 'Education', bucket: 'yearly',
    amount: [12000, 12000], label: '₹1,000 / month during college',
    summary: '₹1,000 a month for girls who studied Class 6–12 in a government school and join college, diploma or ITI.',
    rules: [st('Tamil Nadu'), { f: 'collegeGirl', is: true }], not: ['Girls who studied in private schools'],
    apply: 'Your college applies for you through the UMIS portal; ask the college office.',
    portal: 'Tamil Nadu Social Welfare', url: 'https://www.tn.gov.in', source: 'https://www.govtschemes.in/tamil-nadu-tamizh-pudhalvan-scheme', confidence: 'listed',
  }),
  mk({
    id: 'tamizh-pudhalvan-tn', name: { en: 'Tamizh Pudhalvan (Tamil Nadu)', ta: 'தமிழ்ப் புதல்வன்' }, state: 'Tamil Nadu', category: 'Education', bucket: 'yearly',
    amount: [12000, 12000], label: '₹1,000 / month during college',
    summary: '₹1,000 a month for boys who studied Class 6–12 in a government school and join higher education.',
    // "collegeGirl: false" stands in for "the college student is a boy" (girls get Pudhumai Penn instead).
    rules: [st('Tamil Nadu'), { f: 'collegeStudent', is: true }, { f: 'collegeGirl', is: false }], not: ['Students from private schools'],
    apply: 'Your college applies for you through the UMIS portal.',
    portal: 'Tamil Nadu Government', url: 'https://www.tn.gov.in', source: 'https://en.vikaspedia.in/viewcontent/schemesall/state-specific-schemes/welfare-schemes-of-tamil-nadu/tamizh-pudhalvan-scheme?lgn=en', confidence: 'listed',
  }),
  mk({
    id: 'cheyutha-telangana', name: { en: 'Cheyutha Pensions (Telangana)', te: 'చేయూత పింఛన్లు' }, state: 'Telangana', category: 'Social Security & Pension', bucket: 'yearly',
    amount: [24192, 24192], label: '₹2,016 / month (₹4,000 promised, not yet paid)',
    summary: 'Monthly pension for the elderly, widows, single women, weavers, toddy tappers and others in Telangana. A rise to ₹4,000 is promised but, as of December 2026, not paid.',
    rules: [st('Telangana'), elderOrWidowOrDisabled, card(...poorCard)],
    apply: 'Apply at the gram panchayat / ward office or MeeSeva when enrolment is open.',
    portal: 'Cheyutha Telangana', url: 'https://cheyutha.telangana.gov.in', source: 'https://telanganatoday.com/newly-eligible-senior-citizens-left-waiting-for-pensions-in-telangana', confidence: 'listed',
  }),

  // ───────────── West ─────────────
  mk({
    id: 'namo-shetkari-maharashtra', name: { en: 'Namo Shetkari Mahasanman Nidhi (Maharashtra)', mr: 'नमो शेतकरी महासन्मान निधी' }, state: 'Maharashtra', category: 'Agriculture', bucket: 'yearly',
    amount: [6000, 6000], label: '₹6,000 / year (on top of PM-KISAN)',
    summary: 'Maharashtra adds ₹6,000 a year to PM-KISAN for the same farmers, in three instalments of ₹2,000.',
    rules: [st('Maharashtra'), occ('farmer'), { f: 'landAcres', min: 0.01 }, noTax, noGovt], docs: ['aadhaar', 'land_records', 'bank_account'],
    apply: 'No separate form: farmers registered and e-KYC-complete in PM-KISAN get it automatically.',
    portal: 'NSMNY Portal', url: 'https://nsmny.mahait.org', source: 'https://www.lokmattimes.com/national/8th-shetkari-mahasanman-nidhi-instalment-next-week-maha-minister', confidence: 'verified',
  }),
  mk({
    id: 'lek-ladki-maharashtra', name: { en: 'Lek Ladki Yojana (Maharashtra)', mr: 'लेक लाडकी योजना' }, state: 'Maharashtra', category: 'Women & Child', bucket: 'once',
    amount: [101000, 101000], label: '₹1,01,000 in stages from birth to 18',
    summary: 'For girls born in yellow or orange ration card families: money at birth, Class 1, 6, 11 and ₹75,000 at age 18.',
    rules: [st('Maharashtra'), { f: 'girlUnder10', is: true }, card(...anyCard), income(...low)],
    docs: ['birth_certificate', 'ration_card', 'aadhaar', 'bank_account'], apply: 'Apply through the Anganwadi worker with the girl\'s birth certificate.',
    portal: 'WCD Maharashtra', url: 'https://womenchild.maharashtra.gov.in', source: 'https://womenchild.maharashtra.gov.in', confidence: 'listed',
  }),
  mk({
    id: 'namo-lakshmi-gujarat', name: { en: 'Namo Lakshmi Yojana (Gujarat)', gu: 'નમો લક્ષ્મી યોજના' }, state: 'Gujarat', category: 'Education', bucket: 'yearly',
    amount: [10000, 15000], label: '₹50,000 over Class 9–12 (₹10,000–15,000 / year)',
    summary: 'Girls in Class 9 to 12 in Gujarat get monthly support plus lump sums after Class 10 and 12, ₹50,000 in all.',
    rules: [st('Gujarat'), { f: 'secondaryGirl', is: true }], apply: 'The school registers eligible girls; check with the school office.',
    portal: 'Gujarat Education', url: 'https://gujarat-education.gov.in', source: 'https://business-standard.com/education/news/guj-launches-schemes-to-provide-financial-help-to-students-of-class-9-to-12-124030900518_1.html', confidence: 'verified',
  }),
  mk({
    id: 'ganga-swarupa-gujarat', name: { en: 'Ganga Swarupa Widow Pension (Gujarat)', gu: 'ગંગા સ્વરૂપા યોજના' }, state: 'Gujarat', category: 'Social Security & Pension', bucket: 'yearly',
    amount: [15000, 15000], label: '₹1,250 / month',
    summary: 'Monthly pension for widows in Gujarat. Yearly survival check (KYC) is compulsory from 2026-27.',
    rules: [st('Gujarat'), { f: 'widow', is: true }, income(...low)], docs: ['aadhaar', 'bank_account', 'income_certificate', 'death_certificate'],
    apply: 'Apply at the Mamlatdar office or on the Digital Gujarat portal.',
    portal: 'Digital Gujarat', url: 'https://www.digitalgujarat.gov.in', source: 'https://www.myscheme.gov.in/schemes/gspsg', confidence: 'verified',
  }),
  mk({
    id: 'griha-aadhar-goa', name: { en: 'Griha Aadhar (Goa)' }, state: 'Goa', category: 'Women & Child', bucket: 'yearly',
    amount: [18000, 24000], label: '₹1,500 / month (a rise to ₹2,000 is reported)',
    summary: 'Monthly support for married women (including widows and divorcees) in Goa whose couple income is up to ₹3 lakh a year and who have lived in Goa for 15 years. Credited by the 10th of every month.',
    rules: [st('Goa'), woman, income(...low)], apply: 'Apply to the Directorate of Women & Child Development, Goa.',
    portal: 'myScheme: Griha Aadhar', url: 'https://www.myscheme.gov.in/schemes/gas', source: 'https://www.goa.gov.in/wp-content/uploads/2026/03/GRIHA-AADHAR-DSS.pdf', confidence: 'listed',
  }),
  mk({
    id: 'dsss-goa', name: { en: 'Dayanand Social Security Scheme (Goa)' }, state: 'Goa', category: 'Social Security & Pension', bucket: 'yearly',
    amount: [30000, 42000], label: '₹2,500 – ₹3,500 / month',
    summary: 'Monthly pension in Goa for senior citizens, widows and persons with disabilities.',
    rules: [st('Goa'), elderOrWidowOrDisabled], apply: 'Apply to the Directorate of Social Welfare, Goa.',
    portal: 'Social Welfare Goa', url: 'https://socialwelfare.goa.gov.in', source: 'https://socialwelfare.goa.gov.in/wp-content/uploads/2025/03/Dayanand-Social-Security-Scheme.pdf', confidence: 'listed',
  }),

  // ───────────── North & Central ─────────────
  mk({
    id: 'mahtari-vandan-chhattisgarh', name: { en: 'Mahtari Vandan Yojana (Chhattisgarh)', hi: 'महतारी वंदन योजना' }, state: 'Chhattisgarh', category: 'Women & Child', bucket: 'yearly',
    amount: [12000, 12000], label: '₹1,000 / month',
    summary: 'Monthly support for married women (including widows and divorced women) aged 21+ in Chhattisgarh.',
    rules: [st('Chhattisgarh'), woman, noTax, noGovt], apply: 'Apply at the Anganwadi centre or gram panchayat / ward office.',
    portal: 'Mahtari Vandan Portal', url: 'https://mahtarivandan.cgstate.gov.in', source: 'https://www.india.gov.in/website-mahtari-vandan-yojana-chhattisgarh', confidence: 'verified',
  }),
  mk({
    id: 'mahila-rozgar-bihar', name: { en: 'Mukhyamantri Mahila Rozgar Yojana (Bihar)', hi: 'मुख्यमंत्री महिला रोजगार योजना' }, state: 'Bihar', category: 'Livelihood & Business', bucket: 'once',
    amount: [10000, 10000], label: '₹10,000 first instalment (more if the business grows)',
    summary: 'One woman per family in Bihar gets ₹10,000 to start a livelihood; further help (reported up to ₹2 lakh) depends on how the first grant is used.',
    rules: [st('Bihar'), woman], apply: 'Apply through your JEEViKA self-help group or the MMRY portal.',
    portal: 'Bihar MMRY', url: 'https://betastate.bihar.gov.in/MMRY', source: 'https://betastate.bihar.gov.in/MMRY', confidence: 'verified',
  }),
  mk({
    id: 'up-old-age-pension', name: { en: 'Old Age Pension (Uttar Pradesh)', hi: 'वृद्धावस्था पेंशन' }, state: 'Uttar Pradesh', category: 'Social Security & Pension', bucket: 'yearly',
    amount: [12000, 12000], label: '₹1,000 / month',
    summary: 'Monthly pension for people aged 60+ in Uttar Pradesh from poor families. A rise to ₹1,500 is proposed, not yet approved.',
    rules: [st('Uttar Pradesh'), { f: 'oldestAge', in: senior }, income(...low)], apply: 'Apply on the SSPY UP portal or at the block / tehsil office.',
    portal: 'SSPY UP', url: 'https://sspy-up.gov.in', source: 'https://www.myscheme.gov.in/hi/schemes/upoaps', confidence: 'verified',
  }),
  mk({
    id: 'up-widow-pension', name: { en: 'Destitute Women (Widow) Pension (Uttar Pradesh)', hi: 'निराश्रित महिला पेंशन' }, state: 'Uttar Pradesh', category: 'Social Security & Pension', bucket: 'yearly',
    amount: [12000, 12000], label: '₹1,000 / month',
    summary: 'Monthly pension for widows aged 18–60 in Uttar Pradesh from low-income families.',
    rules: [st('Uttar Pradesh'), { f: 'widow', is: true }, income(...low)], apply: 'Apply on the SSPY UP portal or at the district probation office.',
    portal: 'SSPY UP', url: 'https://sspy-up.gov.in', source: 'https://myscheme.gov.in/hi/schemes/wpup', confidence: 'verified',
  }),
  mk({
    id: 'kanya-sumangala-up', name: { en: 'Kanya Sumangala Yojana (Uttar Pradesh)', hi: 'कन्या सुमंगला योजना' }, state: 'Uttar Pradesh', category: 'Women & Child', bucket: 'once',
    amount: [25000, 25000], label: '₹25,000 in six stages from birth to graduation',
    summary: 'For up to two daughters per family in UP with income up to ₹3 lakh, paid in stages from birth to admission in a degree course.',
    rules: [st('Uttar Pradesh'), { f: 'girlUnder10', is: true }, income(...low)], apply: 'Apply online on the Kanya Sumangala portal.',
    portal: 'Kanya Sumangala Portal', url: 'https://mksy.up.gov.in', source: 'https://mksy.up.gov.in', confidence: 'listed',
  }),
  mk({
    id: 'lado-lakshmi-haryana', name: { en: 'Deen Dayal Lado Lakshmi Yojana (Haryana)', hi: 'दीन दयाल लाडो लक्ष्मी योजना' }, state: 'Haryana', category: 'Women & Child', bucket: 'yearly',
    amount: [25200, 25200], label: '₹2,100 / month (₹1,000 of it saved in an RD)',
    summary: 'Monthly support for women aged 23+ in Haryana with family income up to ₹1 lakh (₹1.8 lakh for some new categories). ₹1,000 of each payment goes into a government recurring deposit.',
    rules: [st('Haryana'), woman, income('below_1l')], not: ['Woman or husband not a Haryana domicile for 15 years'],
    apply: 'Apply on the Lado Lakshmi app / portal using your Parivar Pehchan Patra (PPP) ID.',
    portal: 'Haryana Social Justice', url: 'https://socialjusticehry.gov.in/deen-dayal-lado-lakshmi-yojana-ddlly/', source: 'https://socialjusticehry.gov.in/deen-dayal-lado-lakshmi-yojana-ddlly/', confidence: 'verified',
  }),
  mk({
    id: 'mawan-dheeyan-punjab', name: { en: 'Mukh Mantri Mawan Dheeyan Satkar Yojna (Punjab)', pa: 'ਮਾਵਾਂ ਧੀਆਂ ਸਤਿਕਾਰ ਯੋਜਨਾ' }, state: 'Punjab', category: 'Women & Child', bucket: 'yearly',
    amount: [12000, 18000], label: '₹1,000 / month (₹1,500 for SC women)',
    summary: 'Monthly support for women above 18 in Punjab: ₹1,000, or ₹1,500 for Scheduled Caste women. Pensioners are not excluded.',
    rules: [st('Punjab'), woman, noTax, noGovt], apply: 'Register at the camp / Sewa Kendra in your constituency.',
    portal: 'Punjab Government', url: 'https://punjab.gov.in', source: 'https://www.deccanherald.com/india/punjab/punjab-budget-rs-1000month-for-women-rs-1500-for-sc-women-under-new-scheme-3924011', confidence: 'verified',
  }),
  mk({
    id: 'pyari-behna-himachal', name: { en: 'Indira Gandhi Pyari Behna Sukh Samman Nidhi (Himachal)', hi: 'इंदिरा गांधी प्यारी बहना सुख सम्मान निधि' }, state: 'Himachal Pradesh', category: 'Women & Child', bucket: 'yearly',
    amount: [18000, 18000], label: '₹1,500 / month',
    summary: 'Monthly support for one woman per family in Himachal Pradesh; from April 2026 the family income must be under ₹2 lakh and women must apply afresh.',
    rules: [st('Himachal Pradesh'), woman, income(...low)], apply: 'Apply afresh through the Anganwadi / CDPO office.',
    portal: 'myScheme', url: 'https://www.myscheme.gov.in/schemes/igpbssny', source: 'https://www.myscheme.gov.in/schemes/igpbssny', confidence: 'verified',
  }),
  mk({
    id: 'uk-old-age-pension', name: { en: 'Old Age Pension (Uttarakhand)', hi: 'वृद्धावस्था पेंशन' }, state: 'Uttarakhand', category: 'Social Security & Pension', bucket: 'yearly',
    amount: [18000, 18000], label: '₹1,500 / month',
    summary: 'Monthly pension for people aged 60+ in Uttarakhand from BPL / low-income families.',
    rules: [st('Uttarakhand'), { f: 'oldestAge', in: senior }, income(...low)], apply: 'Apply on the SSP Uttarakhand portal or at the block office.',
    portal: 'SSP Uttarakhand', url: 'https://ssp.uk.gov.in', source: 'https://www.outlookmoney.com/news/uttarakhand-social-security-pension-rs-147-crore-released-for-over-991-lakh-beneficiaries-check-details', confidence: 'verified',
  }),
  mk({
    id: 'jk-marriage-assistance', name: { en: 'State Marriage Assistance Scheme (J&K)' }, state: 'Jammu and Kashmir', category: 'Women & Child', bucket: 'once',
    amount: [50000, 75000], label: '₹50,000 (PHH) · ₹75,000 (AAY)',
    summary: 'One-time help for the marriage of girls from poor families in J&K: ₹50,000 for priority households, ₹75,000 for Antyodaya families.',
    rules: [st('Jammu and Kashmir'), { f: 'daughterMarriage', is: true }, card(...poorCard)], apply: 'Apply at the District Social Welfare Office before the marriage.',
    portal: 'myScheme', url: 'https://myscheme.gov.in/schemes/smaspg', source: 'https://www.dailyexcelsior.com/?p=1957790', confidence: 'verified',
  }),
  mk({
    id: 'delhi-lakshmi-yojana', name: { en: 'Delhi Lakshmi Yojana (Mahila Samriddhi)', hi: 'दिल्ली लक्ष्मी योजना' }, state: 'Delhi', category: 'Women & Child', bucket: 'yearly',
    amount: [30000, 30000], label: '₹2,500 / month',
    summary: 'Monthly support for women in Delhi from poor families, launched in August 2026 (earlier called Mahila Samriddhi Yojana). Reported criteria: age 18–60, family income below ₹3 lakh, no government job.',
    rules: [st('Delhi'), woman, income(...low), noGovt], apply: 'Register on the Delhi government portal; sanction letters are issued after verification.',
    portal: 'Delhi Government', url: 'https://delhi.gov.in', source: 'https://yourstory.com/2026/08/delhi-lakshmi-yojana-launch-rs-2500-enterprise-savings', confidence: 'listed',
  }),
  mk({
    id: 'maiyan-samman-jharkhand', name: { en: 'Mukhyamantri Maiyan Samman Yojana (Jharkhand)', hi: 'मुख्यमंत्री मंईयां सम्मान योजना' }, state: 'Jharkhand', category: 'Women & Child', bucket: 'yearly',
    amount: [30000, 30000], label: '₹2,500 / month',
    summary: 'Monthly support for women aged 18 to 50 in Jharkhand whose name is on a ration card.',
    rules: [st('Jharkhand'), woman, card(...anyCard), noTax, noGovt], apply: 'Apply at the Anganwadi centre or on mmmsy.jharkhand.gov.in.',
    portal: 'MMMSY Portal', url: 'https://mmmsy.jharkhand.gov.in', source: 'https://myscheme.gov.in/schemes/jmmsy', confidence: 'verified',
  }),

  // ───────────── East & North-East ─────────────
  mk({
    id: 'subhadra-odisha', name: { en: 'Subhadra Yojana (Odisha)', or: 'ସୁଭଦ୍ରା ଯୋଜନା' }, state: 'Odisha', category: 'Women & Child', bucket: 'yearly',
    amount: [10000, 10000], label: '₹10,000 / year (two instalments of ₹5,000)',
    summary: 'Yearly support of ₹10,000 for women aged 21 to 60 in Odisha, in two instalments.',
    rules: [st('Odisha'), woman, noTax, noGovt], apply: 'Apply at the Anganwadi centre, block office or Mo Seba Kendra, or on subhadra.odisha.gov.in.',
    portal: 'Subhadra Portal', url: 'https://subhadra.odisha.gov.in', source: 'https://wcd.odisha.gov.in/sites/default/files/2026-06/Annual%20Report%20for%20FY%202024-25-%20Final.pdf', confidence: 'verified',
  }),
  mk({
    id: 'orunodoi-assam', name: 'Orunodoi 3.0 (Assam)', state: 'Assam', category: 'Women & Child', bucket: 'yearly',
    amount: [15000, 18000], label: '₹1,250 / month',
    summary: 'Monthly support paid to a woman of poor families in Assam (family income under ₹2 lakh, NFSA ration card).',
    rules: [st('Assam'), woman, card(...poorCard), income(...low)], apply: 'Apply when the Orunodoi window opens, through the Gram Panchayat / ward or the official portal.',
    portal: 'Assam Government: Orunodoi', url: 'https://it.assam.gov.in/scheme-page/assam-orunodoi-scheme', source: 'https://baksa.assam.gov.in/scheme-page/orunodoi-30', confidence: 'verified',
  }),
  mk({
    id: 'kanyashree-wb', name: { en: 'Kanyashree Prakalpa (West Bengal)', bn: 'কন্যাশ্রী প্রকল্প' }, state: 'West Bengal', category: 'Education', bucket: 'yearly',
    amount: [1000, 1000], label: '₹1,000 / year + ₹25,000 at 18',
    summary: 'Unmarried girls aged 13–18 in school get ₹1,000 a year, and ₹25,000 once at 18 if still studying and unmarried.',
    rules: [st('West Bengal'), { f: 'secondaryGirl', is: true }], apply: 'The school / institution registers the girl on the Kanyashree portal.',
    portal: 'Kanyashree Portal', url: 'https://wbkanyashree.gov.in', source: 'https://www.citizennest.com/guide/wb-new-government-schemes-2026', confidence: 'listed',
  }),
  mk({
    id: 'aama-sikkim', name: { en: 'Aama Sashaktikaran Yojana (Sikkim)' }, state: 'Sikkim', category: 'Women & Child', bucket: 'yearly',
    amount: [40000, 40000], label: '₹40,000 / year (two instalments)',
    summary: 'Yearly support for non-working mothers in Sikkim, paid in two instalments of ₹20,000.',
    rules: [st('Sikkim'), woman, noGovt], apply: 'Apply through the Women & Child Development Department, Sikkim.',
    portal: 'WCD Sikkim', url: 'https://womenandchild.sikkim.gov.in', source: 'https://sarkariyojana.com/aama-yojana/', confidence: 'listed',
  }),
  mk({
    id: 'dulari-kanya-arunachal', name: { en: 'Dulari Kanya (Arunachal Pradesh)' }, state: 'Arunachal Pradesh', category: 'Women & Child', bucket: 'once',
    amount: [50000, 50000], label: '₹30,000 deposit at birth + ₹20,000 in Class 11',
    summary: 'For the first two girl children born in Arunachal (hospital delivery): a ₹30,000 fixed deposit that matures at 18, plus ₹20,000 in Class 11.',
    rules: [st('Arunachal Pradesh'), { f: 'girlUnder10', is: true }], apply: 'Register at the hospital of delivery or the District Medical Office.',
    portal: 'myScheme', url: 'https://www.myscheme.gov.in/schemes/dk', source: 'https://www.gktoday.in/revamping-arunachal-pradeshs-dulari-kanya-scheme/', confidence: 'listed',
  }),
  mk({
    id: 'mhis-meghalaya', name: { en: 'Megha Health Insurance Scheme (Meghalaya)' }, state: 'Meghalaya', category: 'Healthcare', bucket: 'cover',
    amount: [530000, 530000], label: '₹5.3 lakh cashless cover / family / year',
    summary: 'Cashless hospital cover for families in Meghalaya: ₹5 lakh through PM-JAY plus ₹30,000 from the state. Phase 7 terms are being redesigned.',
    rules: [st('Meghalaya')], apply: 'Enrol at the MHIS enrolment camp or district hospital with your family documents.',
    portal: 'MeghHealth', url: 'https://meghealth.gov.in', source: 'https://www.policybazaar.com/health-insurance/govt-scheme/ayushman-bharat-yojana/meghalaya/', confidence: 'listed',
  }),
  mk({
    id: 'cmhis-nagaland', name: { en: 'CM Health Insurance Scheme (Nagaland)' }, state: 'Nagaland', category: 'Healthcare', bucket: 'cover',
    amount: [500000, 500000], label: '₹5 lakh cover / household / year',
    summary: 'Nagaland\'s health cover for households not under PM-JAY ("missing middle"), alongside PM-JAY.',
    rules: [st('Nagaland')], apply: 'Enrol on the CMHIS portal or at the nearest empanelled hospital.',
    portal: 'CMHIS Nagaland', url: 'https://cmhis.nagaland.gov.in', source: 'https://cmhis.nagaland.gov.in/pages/cmhis', confidence: 'verified',
  }),
  mk({
    id: 'muhcs-mizoram', name: { en: 'Mizoram Universal Health Care Scheme' }, state: 'Mizoram', category: 'Healthcare', bucket: 'cover',
    amount: [500000, 500000], label: 'Up to ₹5 lakh cashless cover',
    summary: 'Universal cashless health cover for residents of Mizoram, in effect from April 2025 alongside PM-JAY.',
    rules: [st('Mizoram')], apply: 'Enrol at the health department enrolment centre with your family documents.',
    portal: 'Mizoram Health', url: 'https://health.mizoram.gov.in', source: 'https://joinditto.in/articles/health-insurance/mizoram-universal-health-care-scheme/', confidence: 'listed',
  }),
  mk({
    id: 'puducherry-women-heads', name: { en: 'Monthly Assistance to Women Heads of BPL Families (Puducherry)' }, state: 'Puducherry', category: 'Women & Child', bucket: 'yearly',
    amount: [12000, 12000], label: '₹1,000 / month',
    summary: 'Monthly help for the woman head (21–55) of a BPL (red) ration card family in Puducherry who gets no other government assistance.',
    rules: [st('Puducherry'), woman, card(...poorCard)], apply: 'Apply at the Department of Women & Child Development, Puducherry.',
    portal: 'WCD Puducherry', url: 'https://wcd.py.gov.in/grant-monthly-financial-assistance-women-who-are-heads-families-living-below-poverty-line-bpl', source: 'https://wcd.py.gov.in/grant-monthly-financial-assistance-women-who-are-heads-families-living-below-poverty-line-bpl', confidence: 'verified',
  }),
  mk({
    id: 'puducherry-old-age-pension', name: { en: 'Old Age & Destitute Pension (Puducherry)' }, state: 'Puducherry', category: 'Social Security & Pension', bucket: 'yearly',
    amount: [24000, 42000], label: '₹2,000 – ₹3,500 / month by age',
    summary: '₹2,000 for widows and people aged 55–59, ₹2,500 for ages 60–79 and ₹3,500 for 80+ in Puducherry.',
    rules: [st('Puducherry'), elderOrWidowOrDisabled, card(...poorCard)], apply: 'Apply at the Department of Women & Child Development, Puducherry.',
    portal: 'WCD Puducherry', url: 'https://wcd.py.gov.in/old-age-persons-and-destitutes-pension', source: 'https://wcd.py.gov.in/old-age-persons-and-destitutes-pension', confidence: 'verified',
  }),
];
