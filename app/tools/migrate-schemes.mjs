// One-off: convert legacy schemes (legacy-data/schemes.json) into the Aarambh 2.0 format with
// hand-corrected eligibility rules. Output: src/data/schemes/legacy-34.json
// After this runs once, the JSON is the source of truth and is edited by hand.
import fs from 'node:fs';

const legacy = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const out = process.argv[3];

const low = ['below_1l', '1l_2.5l'];
const upto5 = [...low, '2.5l_5l'];
const upto8 = [...upto5, '5l_8l'];
const poorCard = ['antyodaya', 'priority'];
const anyCard = ['antyodaya', 'priority', 'other'];
const senior = ['60to69', '70plus'];
const noTax = { f: 'incomeTaxPayer', is: false };
const noGovt = { f: 'govtEmployee', is: false };
const st = (s) => ({ f: 'state', in: [s] });
const occ = (...o) => ({ f: 'occupations', any: o });
const land = { f: 'landAcres', min: 0.01 };
const woman = { f: 'womanAdult', is: true };

const bucketOf = { cash_yearly: 'yearly', cash_once: 'once', cover: 'cover', loan: 'loan', benefit_in_kind: 'kind' };

// id -> { rules, bucket?, amount?, includedIn? }
const fix = {
  'pm-kisan': { rules: [occ('farmer'), land, noTax, noGovt] },
  'annadata-sukhibhava': { rules: [st('Andhra Pradesh'), occ('farmer'), land, noTax] },
  'rythu-bharosa': { rules: [st('Telangana'), occ('farmer'), land], amount: { min: 12000, max: 12000, per: 'acre', cap: 60000 } },
  'ayushman-pm-jay': { rules: [{ anyOf: [{ f: 'rationCard', in: poorCard }, { f: 'oldestAge', in: ['70plus'] }] }] },
  'dr-ntr-vaidya-seva': { rules: [st('Andhra Pradesh'), { anyOf: [{ f: 'rationCard', in: poorCard }, { f: 'incomeBand', in: upto5 }] }] },
  'pmay-gramin': { rules: [{ f: 'area', in: ['rural'] }, { f: 'noPuccaHouse', is: true }, { f: 'incomeBand', in: low }] },
  'pmay-urban': { rules: [{ f: 'area', in: ['urban'] }, { f: 'noPuccaHouse', is: true }, { f: 'incomeBand', in: upto8 }] },
  'talliki-vandanam': { rules: [st('Andhra Pradesh'), { f: 'schoolChildren', min: 1 }, { f: 'rationCard', in: poorCard }, noTax], amount: { min: 15000, max: 15000, per: 'child' } },
  'deepam-2-lpg': { rules: [st('Andhra Pradesh'), { f: 'rationCard', in: poorCard }] },
  'pm-ujjwala': { rules: [woman, { f: 'rationCard', in: poorCard }] },
  'stree-shakti-bus': { rules: [st('Andhra Pradesh'), woman] },
  'ladli-behna': { rules: [st('Madhya Pradesh'), woman, { f: 'incomeBand', in: low }, noTax, noGovt] },
  'majhi-ladki-bahin': { rules: [st('Maharashtra'), woman, { f: 'incomeBand', in: low }, noTax, noGovt] },
  'gruha-lakshmi': { rules: [st('Karnataka'), woman, { f: 'rationCard', in: anyCard }, noTax, noGovt] },
  'magalir-urimai': { rules: [st('Tamil Nadu'), woman, { f: 'incomeBand', in: low }, noTax, noGovt] },
  'lakshmir-bhandar': { rules: [st('West Bengal'), woman, noTax, noGovt] },
  'nsp-central-scholarship': { rules: [{ f: 'collegeStudent', is: true }, { f: 'incomeBand', in: upto5 }] },
  // Post-matric covers Class 11 onwards; "Class 9–12" is the closest school question, so it stays "likely" for those.
  'post-matric-scholarship': { rules: [{ anyOf: [{ f: 'collegeStudent', is: true }, { f: 'secondaryChild', is: true }] }, { f: 'caste', in: ['SC', 'ST', 'OBC'] }, { f: 'incomeBand', in: low }] },
  'aicte-pragati': { rules: [{ f: 'technicalGirl', is: true }, { f: 'incomeBand', in: upto8 }] },
  'pm-internship-scheme': { rules: [{ f: 'youth21to24', is: true }, { f: 'incomeBand', in: upto8 }, noGovt] },
  'pm-matru-vandana': { rules: [{ f: 'pregnant', is: true }, noGovt] },
  'kalyana-lakshmi': { rules: [st('Telangana'), { f: 'daughterMarriage', is: true }, { f: 'incomeBand', in: low }] },
  'ntr-bharosa-pension-oap': { rules: [st('Andhra Pradesh'), { anyOf: [{ f: 'oldestAge', in: senior }, { f: 'widow', is: true }] }, { f: 'rationCard', in: poorCard }] },
  'ntr-bharosa-disability': { rules: [st('Andhra Pradesh'), { f: 'disabled', is: true }] },
  'nsap-pensions': {
    rules: [{ anyOf: [{ f: 'oldestAge', in: senior }, { f: 'widow', is: true }, { f: 'disabled', is: true }] }, { f: 'rationCard', in: poorCard }],
    includedIn: ['ntr-bharosa-pension-oap', 'ntr-bharosa-disability'],
  },
  'atal-pension-yojana': { rules: [noTax], bucket: 'savings' },
  pmjjby: { rules: [] },
  pmsby: { rules: [] },
  'sukanya-samriddhi': { rules: [{ f: 'girlUnder10', is: true }], bucket: 'savings' },
  'pm-fasal-bima': { rules: [occ('farmer')] },
  'kisan-credit-card': { rules: [occ('farmer', 'fisherman')] },
  'pm-mudra': { rules: [occ('business', 'artisan', 'worker')] },
  'pm-vishwakarma': { rules: [occ('artisan'), noGovt] },
  'fishermen-ban-relief': { rules: [st('Andhra Pradesh'), occ('fisherman')] },
  'pm-surya-ghar': { rules: [], bucket: 'subsidy' },
};

// Corrections from the Dec 2026 re-verification (sources in each entry).
const V = '2026-12-16';
const patch = {
  'ntr-bharosa-pension-oap': { confidence: 'verified', lastVerified: V, sourceUrl: 'https://sspensions.ap.gov.in/' },
  'ntr-bharosa-disability': { confidence: 'verified', lastVerified: V, sourceUrl: 'https://sspensions.ap.gov.in/' },
  'annadata-sukhibhava': { confidence: 'verified', lastVerified: V, sourceUrl: 'https://www.thenewsminute.com/andhra-pradesh/andhra-budget-2025-tdp-govt-to-implement-thalliki-vandanam-and-annadata-sukhibhava' },
  'pm-kisan': { confidence: 'verified', lastVerified: V },
  'ladli-behna': {
    amount: { min: 18000, max: 18000 }, amountLabel: '₹1,500 / month = ₹18,000 / year', confidence: 'verified', lastVerified: V,
    paymentNote: 'Raised from ₹1,250 to ₹1,500 a month from November 2025. Paid monthly by DBT.',
    summary: { en: 'Monthly cash support of ₹1,500 for women aged 21 to 60 in Madhya Pradesh from families with low income, paid directly into their own bank account.' },
    sourceUrl: 'https://www.outlookmoney.com/news/ladli-behna-yojana-madhya-pradesh-releases-41st-instalment-of-rs-1500',
  },
  'majhi-ladki-bahin': { confidence: 'verified', lastVerified: V, sourceUrl: 'https://theprint.in/india/gr-issued-for-ladki-bahin-scheme-annual-family-income-limit-of-beneficiaries-capped-at-2-5l/2153336', notEligibleIf: ['Family income above ₹2.5 lakh a year', 'Income-tax payer or government employee in the family', 'Women getting Namo Shetkari get ₹500 here so the total stays ₹1,500'] },
  'gruha-lakshmi': { confidence: 'verified', lastVerified: V, sourceUrl: 'https://thesouthfirst.com/karnataka/karnataka-budget-2026-27-₹28608-crore-for-gruha-lakshmi-₹5300-crore-for-shakti/' },
  // West Bengal replaced Lakshmir Bhandar with Annapurna Yojana (live from June 2026).
  'lakshmir-bhandar': {
    slug: 'annapurna-yojana-west-bengal',
    name: { en: 'Annapurna Yojana (West Bengal)', bn: 'অন্নপূর্ণা যোজনা' },
    amount: { min: 36000, max: 36000 }, amountLabel: '₹3,000 / month = ₹36,000 / year',
    summary: { en: 'Monthly cash support of ₹3,000 for women in West Bengal, paid into their bank account. It replaced Lakshmir Bhandar in June 2026; existing Lakshmir Bhandar women are being moved over.' },
    notEligibleIf: ['Income-tax payers', 'Permanent government employees', 'Women below 25 or above 60'],
    documents: ['aadhaar', 'bank_account', 'swasthya_sathi'],
    steps: [
      'If you already got Lakshmir Bhandar, ask at your Duare Sarkar camp / BDO office whether you were moved to Annapurna automatically.',
      'New applicants: fill the Annapurna form at the Duare Sarkar camp or BDO / ward office with Aadhaar, an Aadhaar-linked bank account and your Swasthya Sathi card.',
      'Keep the acknowledgement slip and check that the first ₹3,000 reaches your bank account.',
    ],
    failurePoints: ['Bank account not linked (DBT-seeded) to Aadhaar', 'Not enrolled in Swasthya Sathi'],
    paymentNote: 'Launched June 2026. Swasthya Sathi enrolment is reported to be required.',
    officialUrl: 'https://wbxpress.com/department/wdswd/', portalName: 'WB Women & Child Development',
    sourceUrl: 'https://newsonair.gov.in/west-bengal-launches-annapurna-yojana-beneficiaries-to-receive-%e2%82%b93000-directly-in-bank-accounts/',
    confidence: 'verified', lastVerified: V,
  },
};

const schemes = legacy.map((s) => {
  const f = fix[s.id];
  if (!f) throw new Error('no rule fix for ' + s.id);
  return {
    id: s.id,
    slug: s.slug,
    name: s.name,
    level: s.level,
    ...(s.state ? { state: s.state } : {}),
    category: s.category,
    bucket: f.bucket ?? bucketOf[s.type],
    amount: f.amount ?? { min: s.amount_min, max: s.amount_max },
    amountLabel: s.amount_label,
    summary: s.description,
    rules: f.rules,
    notEligibleIf: s.not_eligible_if ?? [],
    documents: s.documents ?? [],
    steps: s.steps ?? [],
    failurePoints: s.failure_points ?? [],
    portalName: s.official_portal_name,
    officialUrl: s.official_url,
    sourceUrl: s.source_url,
    ...(s.helpline ? { helpline: s.helpline } : {}),
    ...(s.deadline_note ? { paymentNote: s.deadline_note } : {}),
    lastVerified: s.last_verified,
    // Carried over from the old site; re-checked against official sources on day 2.
    confidence: 'listed',
    ...(f.includedIn ? { includedIn: f.includedIn } : {}),
    ...(patch[s.id] ?? {}),
  };
});

fs.mkdirSync(new URL('.', 'file:///' + out.replace(/\\/g, '/')).pathname.slice(1), { recursive: true });
fs.writeFileSync(out, JSON.stringify(schemes, null, 2));
console.log('wrote', schemes.length, 'schemes');
