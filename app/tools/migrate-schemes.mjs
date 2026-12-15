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
  'lakshmir-bhandar': { rules: [st('West Bengal'), woman, noGovt] },
  'nsp-central-scholarship': { rules: [{ f: 'collegeStudent', is: true }, { f: 'incomeBand', in: upto5 }] },
  // Post-matric covers Class 11 onwards; we only ask about college, so Class 11–12 is mentioned on the page instead.
  'post-matric-scholarship': { rules: [{ f: 'collegeStudent', is: true }, { f: 'caste', in: ['SC', 'ST', 'OBC'] }, { f: 'incomeBand', in: low }] },
  'aicte-pragati': { rules: [{ f: 'collegeGirl', is: true }, { f: 'incomeBand', in: upto8 }] },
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
  };
});

fs.mkdirSync(new URL('.', 'file:///' + out.replace(/\\/g, '/')).pathname.slice(1), { recursive: true });
fs.writeFileSync(out, JSON.stringify(schemes, null, 2));
console.log('wrote', schemes.length, 'schemes');
