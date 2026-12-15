// Sahayak's local brain: finds schemes for a question and reads simple facts out of it.
// Works with no network and no AI, and is also the tool Gemini calls, so the bot can only
// talk about schemes that are really in our verified list.
import { SCHEMES } from '../data/schemes';
import type { Occupation, Profile, Scheme } from '../data/types';
import { inScope } from '../engine/eligibility';
import { STATES } from '../engine/questions';

/** Words people actually type (English, Hinglish, Hindi, Telugu) mapped to words in our data. */
const SYNONYMS: Record<string, string[]> = {
  farmer: ['farmer', 'farming', 'kisan', 'kisaan', 'rythu', 'raitha', 'agriculture', 'krishi', 'किसान', 'खेती', 'రైతు', 'వ్యవసాయం', 'land', 'crop'],
  pension: ['pension', 'old', 'elderly', 'senior', 'budhapa', 'vridha', 'vriddha', 'पेंशन', 'बुढ़ापा', 'వృద్ధాప్య', 'పింఛన్', 'పెన్షన్', 'bharosa', 'aasara', 'cheyutha'],
  widow: ['widow', 'vidhwa', 'vidhava', 'विधवा', 'వితంతు', 'single'],
  disability: ['disabled', 'disability', 'divyang', 'handicap', 'दिव्यांग', 'వికలాంగ'],
  woman: ['woman', 'women', 'mahila', 'lady', 'ladies', 'mother', 'behna', 'bahin', 'lakshmi', 'महिला', 'मां', 'మహిళ', 'అమ్మ'],
  girl: ['girl', 'daughter', 'beti', 'kanya', 'ladki', 'बेटी', 'लड़की', 'కుమార్తె', 'ఆడపిల్ల'],
  student: ['scholarship', 'student', 'school', 'college', 'study', 'education', 'chhatravritti', 'fees', 'छात्रवृत्ति', 'पढ़ाई', 'స్కాలర్‌షిప్', 'విద్య', 'చదువు'],
  health: ['health', 'hospital', 'treatment', 'insurance', 'ilaj', 'ayushman', 'aarogya', 'arogya', 'इलाज', 'अस्पताल', 'ఆరోగ్య', 'వైద్య'],
  house: ['house', 'housing', 'home', 'awas', 'ghar', 'pmay', 'मकान', 'घर', 'ఇల్లు', 'గృహ'],
  pregnant: ['pregnant', 'pregnancy', 'delivery', 'baby', 'maternity', 'garbhvati', 'गर्भवती', 'గర్భిణీ', 'matru'],
  loan: ['loan', 'credit', 'business', 'shop', 'vendor', 'mudra', 'karz', 'ऋण', 'लोन', 'రుణం'],
  marriage: ['marriage', 'wedding', 'shaadi', 'vivah', 'kalyana', 'शादी', 'వివాహం', 'పెళ్లి'],
  job: ['job', 'unemployed', 'internship', 'youth', 'rozgar', 'naukri', 'रोजगार', 'ఉద్యోగం'],
  gas: ['gas', 'lpg', 'cylinder', 'ujjwala', 'सिलेंडर', 'గ్యాస్'],
  electricity: ['electricity', 'solar', 'bijli', 'power', 'बिजली', 'కరెంట్'],
  bus: ['bus', 'travel', 'shakti', 'free'],
};

/** Words a scheme must carry for a topic to count as a match. */
const TOPIC_HINTS: Record<string, string[]> = {
  farmer: ['farmer', 'agricultur', 'kisan', 'rythu', 'land', 'crop', 'shetkari', 'annadata'],
  pension: ['pension', 'elderly', 'old age', 'senior'],
  widow: ['widow', 'single women'],
  disability: ['disab', 'divyang'],
  woman: ['women', 'woman', 'mother', 'homemaker', 'mahila'],
  girl: ['girl', 'daughter', 'kanya', 'beti', 'ladki'],
  student: ['scholarship', 'student', 'class', 'college', 'school', 'education'],
  health: ['health', 'hospital', 'cover', 'insurance', 'treatment'],
  house: ['house', 'housing', 'awas'],
  pregnant: ['pregnan', 'delivery', 'maternity', 'mother'],
  loan: ['loan', 'vendor', 'business', 'entrepreneur'],
  marriage: ['marriage'],
  job: ['unemployed', 'internship', 'youth', 'graduate'],
  gas: ['gas', 'lpg', 'cylinder'],
  electricity: ['electricity', 'solar'],
  bus: ['bus'],
};

const STATE_ALIASES: Record<string, string> = {
  ap: 'Andhra Pradesh', andhra: 'Andhra Pradesh', 'ఆంధ్ర': 'Andhra Pradesh', 'आंध्र': 'Andhra Pradesh',
  ts: 'Telangana', tg: 'Telangana', 'తెలంగాణ': 'Telangana', 'तेलंगाना': 'Telangana',
  tn: 'Tamil Nadu', mp: 'Madhya Pradesh', up: 'Uttar Pradesh', wb: 'West Bengal', bengal: 'West Bengal',
  uk: 'Uttarakhand', hp: 'Himachal Pradesh', himachal: 'Himachal Pradesh', jk: 'Jammu and Kashmir', kashmir: 'Jammu and Kashmir',
  karnataka: 'Karnataka', kerala: 'Kerala', bihar: 'Bihar', 'बिहार': 'Bihar', 'उत्तर प्रदेश': 'Uttar Pradesh',
  'मध्य प्रदेश': 'Madhya Pradesh', 'राजस्थान': 'Rajasthan', 'महाराष्ट्र': 'Maharashtra', 'दिल्ली': 'Delhi',
  'हरियाणा': 'Haryana', 'पंजाब': 'Punjab', 'झारखंड': 'Jharkhand', 'छत्तीसगढ़': 'Chhattisgarh', 'ओडिशा': 'Odisha',
  orissa: 'Odisha', pondicherry: 'Puducherry', bombay: 'Maharashtra', mumbai: 'Maharashtra', bengaluru: 'Karnataka',
  bangalore: 'Karnataka', chennai: 'Tamil Nadu', hyderabad: 'Telangana', kolkata: 'West Bengal', lucknow: 'Uttar Pradesh',
  patna: 'Bihar', bhopal: 'Madhya Pradesh', jaipur: 'Rajasthan', vijayawada: 'Andhra Pradesh', visakhapatnam: 'Andhra Pradesh',
  vizag: 'Andhra Pradesh', guntur: 'Andhra Pradesh', tirupati: 'Andhra Pradesh', warangal: 'Telangana',
};

const norm = (s: string) => s.toLowerCase().normalize('NFC');
const words = (s: string) => norm(s).split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);

/** The state named in a message, if any. */
export function findState(text: string): string | null {
  const t = norm(text);
  // Longest names first, so "West Bengal" wins over "Bengal".
  for (const s of [...STATES].sort((a, b) => b.length - a.length)) if (t.includes(s.toLowerCase())) return s;
  // Short codes must be written in capitals ("UP", "AP"), so "sign up" never means Uttar Pradesh.
  const caps = text.split(/[^A-Za-z]+/).filter(Boolean);
  for (const [alias, state] of Object.entries(STATE_ALIASES)) {
    if (alias.length <= 3 ? caps.includes(alias.toUpperCase()) : t.includes(alias)) return state;
  }
  return null;
}

/** Topics mentioned in a message (farmer, pension, student…). */
export function findTopics(text: string): string[] {
  const t = norm(text);
  const ws = new Set(words(text));
  return Object.entries(SYNONYMS)
    .filter(([, syn]) => syn.some((w) => (/^[a-z]+$/.test(w) ? ws.has(w) || (w.length > 4 && t.includes(w)) : t.includes(w))))
    .map(([topic]) => topic);
}

/**
 * Facts the person clearly stated about their family ("I am a farmer in AP with 3 acres").
 * Only explicit statements; never guesses. These pre-fill the checker.
 */
export function extractFacts(text: string): Partial<Profile> {
  const t = norm(text);
  const f: Partial<Profile> = {};
  const state = findState(text);
  if (state) f.state = state;
  const occ: Occupation[] = [];
  const aboutUs = /\b(i am|i'm|im|we are|i have|we have|my (father|husband|family|mother))\b|मैं|हम|నేను|మేము|మా /.test(t);
  if (aboutUs && /\b(farmer|farming|kisan|kisaan|rythu)\b|किसान|రైతు/.test(t)) occ.push('farmer');
  if (occ.length) f.occupations = occ;
  const acres = t.match(/(\d+(?:\.\d+)?)\s*(acre|acres|ekar|एकड़|ఎకరా)/);
  if (acres) f.landAcres = Number(acres[1]);
  const age = t.match(/(\d{2})\s*(years?|yrs?|साल|वर्ष|సంవత్సర)/);
  if (age) {
    const n = Number(age[1]);
    if (n >= 70) f.oldestAge = '70plus';
    else if (n >= 60) f.oldestAge = '60to69';
  }
  if (/\b(i am|i'm|my (mother|sister)) (a )?widow|विधवा हूँ/.test(t)) f.widow = true;
  if (/\bi am pregnant|\bmy wife is pregnant|गर्भवती हूँ/.test(t)) f.pregnant = true;
  if (/\b(antyodaya|aay card)/.test(t)) f.rationCard = 'antyodaya';
  else if (/\b(bpl|white card|priority card|white ration)/.test(t)) f.rationCard = 'priority';
  const kids = t.match(/(\d)\s*(children|kids|school.?going)/);
  if (kids) f.schoolChildren = Number(kids[1]);
  if (/\b(sc|scheduled caste)\b/.test(t)) f.caste = 'SC';
  else if (/\b(st|scheduled tribe|tribal)\b/.test(t)) f.caste = 'ST';
  else if (/\b(obc|bc|backward class)\b/.test(t)) f.caste = 'OBC';
  return f;
}

function haystack(s: Scheme) {
  return norm([...Object.values(s.name), ...Object.values(s.summary), s.category, s.amountLabel, s.state ?? '', s.slug].join(' '));
}
const HAY = new Map(SCHEMES.map((s) => [s.id, haystack(s)]));

export interface Hit { scheme: Scheme; score: number }

/** Ranks schemes for a free-text question, limited to the person's state if we know it. */
export function searchSchemes(query: string, opts: { state?: string | null; limit?: number } = {}): Hit[] {
  const state = findState(query) ?? opts.state ?? null;
  const topics = findTopics(query);
  // Words naming the state say *where*, not *what*: they must not make every state scheme match.
  const stateWords = new Set(state ? words(state) : []);
  const qWords = words(query).filter((w) => w.length > 2 && !STOP.has(w) && !stateWords.has(w) && !/^\d/.test(w));
  const scope = { state } as Profile;
  const hits: Hit[] = [];
  for (const s of SCHEMES) {
    if (!inScope(s, scope)) continue;
    const h = HAY.get(s.id)!;
    const named = Object.values(s.name).some((n) => norm(query).includes(norm(n).split(' (')[0]));
    let topicScore = 0;
    for (const tp of topics) if (TOPIC_HINTS[tp].some((k) => h.includes(k))) topicScore += 3;
    // When the question is clearly about a topic (farming, pension…), only that topic's schemes count.
    if (topics.length && !topicScore && !named) continue;
    let score = topicScore + (named ? 10 : 0);
    for (const w of qWords) if (h.includes(w)) score += w.length > 5 ? 2 : 1;
    if (score === 0) continue;
    if (state && s.state === state) score += 2; // the family's own state first
    if (!state && s.level === 'state') score -= 3; // state unknown: all-India schemes first
    if (s.confidence === 'verified') score += 0.5;
    hits.push({ scheme: s, score });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, opts.limit ?? 6);
}

const STOP = new Set(['the', 'and', 'for', 'what', 'which', 'how', 'can', 'get', 'any', 'are', 'there', 'scheme', 'schemes', 'yojana', 'with', 'from', 'about', 'tell', 'me', 'my', 'is', 'am', 'our', 'family', 'government', 'money', 'apply', 'does', 'give', 'gives', 'much', 'have', 'who', 'eligible', 'kya', 'hai', 'mujhe', 'mera', 'meri', 'liye', 'kaise', 'kaun', 'yojna', 'hindi', 'telugu', 'please']);
