// Core data model for Aarambh 2.0.
// A Profile fact that is `null` means "not asked / not answered" and is never assumed.

export type Lang = 'en' | 'hi' | 'te' | 'ta' | 'kn' | 'ml' | 'bn' | 'mr' | 'gu' | 'pa' | 'or';
export type Localized = Partial<Record<Lang, string>> & { en: string };

export type Area = 'rural' | 'urban';
export type Occupation = 'farmer' | 'fisherman' | 'worker' | 'artisan' | 'business' | 'salaried' | 'none';
export type IncomeBand = 'below_1l' | '1l_2.5l' | '2.5l_5l' | '5l_8l' | 'above_8l';
export type RationCard = 'antyodaya' | 'priority' | 'other' | 'none';
export type Caste = 'GEN' | 'EWS' | 'OBC' | 'SC' | 'ST';
export type OldestAge = 'under60' | '60to69' | '70plus';

export interface Profile {
  state: string | null;
  area: Area | null;
  occupations: Occupation[] | null;
  landAcres: number | null;
  incomeBand: IncomeBand | null;
  rationCard: RationCard | null;
  caste: Caste | null;
  womanAdult: boolean | null; // a woman aged 21–60 in the family
  oldestAge: OldestAge | null;
  widow: boolean | null;
  disabled: boolean | null;
  schoolChildren: number | null; // children in Class 1–12
  secondaryChild: boolean | null; // a child in Class 9–12
  secondaryGirl: boolean | null; // a girl in Class 9–12
  collegeStudent: boolean | null;
  collegeGirl: boolean | null; // a girl in college / degree / diploma
  technicalGirl: boolean | null; // a girl in a technical (AICTE) degree or diploma
  girlUnder10: boolean | null;
  pregnant: boolean | null; // pregnant woman or baby under 1 year
  youth21to24: boolean | null; // member aged 21–24 not in full-time study/job
  incomeTaxPayer: boolean | null;
  govtEmployee: boolean | null;
  noPuccaHouse: boolean | null; // family has no pucca (permanent) house
  daughterMarriage: boolean | null; // a daughter (18+) is getting married this year
}

export type Fact = keyof Profile;

export const emptyProfile = (): Profile => ({
  state: null, area: null, occupations: null, landAcres: null, incomeBand: null, rationCard: null,
  caste: null, womanAdult: null, oldestAge: null, widow: null, disabled: null, schoolChildren: null,
  secondaryChild: null, secondaryGirl: null, collegeStudent: null, collegeGirl: null, technicalGirl: null, girlUnder10: null, pregnant: null, youth21to24: null,
  incomeTaxPayer: null, govtEmployee: null, noPuccaHouse: null, daughterMarriage: null,
});

/** One condition. Exactly one of in / any / is / min / max is used (min+max may combine). */
export interface Condition {
  f: Fact;
  in?: string[]; // profile value must be one of these
  any?: string[]; // profile array must include at least one of these
  is?: boolean;
  min?: number;
  max?: number;
}
export type Rule = Condition | { anyOf: Condition[] };

/** subsidy = paid only when you buy/install something and pay the rest yourself; never totalled. */
export type Bucket = 'yearly' | 'once' | 'cover' | 'loan' | 'kind' | 'savings' | 'subsidy';

export interface Amount {
  min: number;
  max: number;
  /** Multiply by a profile count: per school child, or per acre of land. */
  per?: 'child' | 'acre';
  cap?: number;
}

export type Confidence = 'verified' | 'listed';

export interface Scheme {
  id: string;
  slug: string;
  name: Localized;
  level: 'central' | 'state';
  state?: string;
  category: string;
  bucket: Bucket;
  amount: Amount;
  amountLabel: string;
  summary: Localized;
  rules: Rule[];
  /** Exclusions shown as "check this" text; not machine-checked unless also in rules. */
  notEligibleIf: string[];
  documents: string[];
  steps: string[];
  failurePoints: string[];
  portalName: string;
  officialUrl: string;
  sourceUrl: string;
  helpline?: string;
  paymentNote?: string;
  lastVerified: string;
  confidence: Confidence;
  /** If any of these schemes is matched, this one is already included in it (e.g. central pension share). */
  includedIn?: string[];
}
