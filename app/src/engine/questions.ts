import type { Fact, Profile, Scheme } from '../data/types';
import { evaluateScheme, inScope, ruleFacts } from './eligibility';

export type QKind = 'state' | 'single' | 'multi' | 'yesno' | 'number';

export interface Option {
  value: string;
  label: string;
  hint?: string;
}

export interface Question {
  fact: Fact;
  kind: QKind;
  text: string;
  help?: string;
  options?: Option[];
  /** Only ask when this returns true. */
  when?: (p: Profile) => boolean;
}

export const STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
];

export const QUESTIONS: Question[] = [
  { fact: 'state', kind: 'state', text: 'Which state does your family live in?' },
  {
    fact: 'occupations', kind: 'multi', text: 'How does your family earn? Pick all that apply.',
    options: [
      { value: 'farmer', label: 'Farming', hint: 'own or cultivate land' },
      { value: 'fisherman', label: 'Fishing' },
      { value: 'worker', label: 'Daily wage / labour', hint: 'construction, MGNREGA, factory' },
      { value: 'artisan', label: 'Traditional craft', hint: 'carpenter, tailor, potter, smith…' },
      { value: 'business', label: 'Small shop or business' },
      { value: 'salaried', label: 'Private job / salary' },
      { value: 'none', label: 'None of these' },
    ],
  },
  {
    fact: 'landAcres', kind: 'number', text: 'How many acres of farm land is in the family\'s name?',
    help: 'Enter 0 if you farm someone else\'s land.',
    when: (p) => !!p.occupations?.includes('farmer'),
  },
  { fact: 'incomeTaxPayer', kind: 'yesno', text: 'Does anyone in the family pay income tax?' },
  { fact: 'govtEmployee', kind: 'yesno', text: 'Does anyone have a government job or government pension?' },
  {
    fact: 'rationCard', kind: 'single', text: 'What kind of ration card does the family have?',
    options: [
      { value: 'antyodaya', label: 'Antyodaya (AAY)', hint: 'pink / yellow card in many states' },
      { value: 'priority', label: 'Priority / BPL / white rice card' },
      { value: 'other', label: 'Other (APL) card' },
      { value: 'none', label: 'No ration card' },
    ],
  },
  {
    fact: 'incomeBand', kind: 'single', text: 'Total family income in a year, roughly?',
    options: [
      { value: 'below_1l', label: 'Below ₹1 lakh' },
      { value: '1l_2.5l', label: '₹1 – 2.5 lakh' },
      { value: '2.5l_5l', label: '₹2.5 – 5 lakh' },
      { value: '5l_8l', label: '₹5 – 8 lakh' },
      { value: 'above_8l', label: 'Above ₹8 lakh' },
    ],
  },
  { fact: 'womanAdult', kind: 'yesno', text: 'Is there a woman aged 21 to 60 in the family?' },
  {
    fact: 'oldestAge', kind: 'single', text: 'How old is the eldest person in the family?',
    options: [
      { value: 'under60', label: 'Below 60' },
      { value: '60to69', label: '60 to 69' },
      { value: '70plus', label: '70 or above' },
    ],
  },
  { fact: 'widow', kind: 'yesno', text: 'Is there a widow in the family?' },
  { fact: 'disabled', kind: 'yesno', text: 'Does anyone have a disability of 40% or more?', help: 'As per a medical board / UDID certificate.' },
  { fact: 'schoolChildren', kind: 'number', text: 'How many children go to school (Class 1 to 12)?' },
  { fact: 'secondaryChild', kind: 'yesno', text: 'Is any of them in Class 9 to 12?', when: (p) => (p.schoolChildren ?? 0) > 0 },
  { fact: 'secondaryGirl', kind: 'yesno', text: 'Is one of the Class 9–12 children a girl?', when: (p) => p.secondaryChild === true },
  { fact: 'collegeStudent', kind: 'yesno', text: 'Is anyone studying in college, degree or diploma?' },
  { fact: 'collegeGirl', kind: 'yesno', text: 'Is one of the college students a girl?', when: (p) => p.collegeStudent === true },
  { fact: 'technicalGirl', kind: 'yesno', text: 'Is she in a technical course (engineering, pharmacy, polytechnic…)?', when: (p) => p.collegeGirl === true },
  { fact: 'girlUnder10', kind: 'yesno', text: 'Is there a girl child below 10 years?' },
  { fact: 'pregnant', kind: 'yesno', text: 'Is anyone pregnant, or is there a baby under 1 year?' },
  { fact: 'youth21to24', kind: 'yesno', text: 'Is there someone aged 21 to 24 who is not in a full-time job or course?' },
  { fact: 'area', kind: 'single', text: 'Do you live in a village or a town/city?', options: [{ value: 'rural', label: 'Village (rural)' }, { value: 'urban', label: 'Town or city (urban)' }] },
  { fact: 'noPuccaHouse', kind: 'yesno', text: 'Does the family live without a pucca (permanent) house?', help: 'Kutcha house, hut, or no house of your own.' },
  {
    fact: 'caste', kind: 'single', text: 'Which social category is the family?',
    options: [
      { value: 'SC', label: 'SC' }, { value: 'ST', label: 'ST' }, { value: 'OBC', label: 'OBC / BC' },
      { value: 'EWS', label: 'EWS' }, { value: 'GEN', label: 'General' },
    ],
  },
  { fact: 'daughterMarriage', kind: 'yesno', text: 'Is a daughter (18 or above) getting married this year?' },
];

export const questionFor = (f: Fact) => QUESTIONS.find((q) => q.fact === f)!;

// Cover and loan amounts are huge numbers but not money in hand; count them lightly when ranking questions.
const COVER_WEIGHT = 20000;

/** How much (₹) a fact could still decide, across schemes that are open for this family. */
export function stakeOf(fact: Fact, p: Profile, schemes: Scheme[]): { cash: number; schemes: number; weight: number } {
  let cash = 0;
  let n = 0;
  let weight = 0;
  for (const s of schemes) {
    if (!inScope(s, p)) continue;
    const m = evaluateScheme(s, p);
    if (m.status === 'no') continue;
    const touches = m.checks.some((c) => c.result === 'unknown' && ruleFacts(c.rule).includes(fact));
    if (!touches) continue;
    n++;
    const b = s.bucket;
    if (b === 'yearly') { cash += m.value.max; weight += m.value.max * 3; }
    else if (b === 'once' || b === 'kind') { cash += b === 'once' ? m.value.max : 0; weight += m.value.max; }
    else weight += COVER_WEIGHT;
  }
  return { cash, schemes: n, weight };
}

/**
 * Questions still worth asking, in a natural conversation order (QUESTIONS order), skipping any
 * question that cannot change this family's result. The order front-loads the facts that confirm
 * the most common cash schemes, so the total starts moving within the first few answers.
 */
export function nextQuestions(p: Profile, schemes: Scheme[]): (Question & { stake: ReturnType<typeof stakeOf> })[] {
  return QUESTIONS.filter((q) => p[q.fact] === null && (!q.when || q.when(p)))
    .map((q) => ({ ...q, stake: stakeOf(q.fact, p, schemes) }))
    .filter((q) => q.fact === 'state' || q.stake.schemes > 0);
}
