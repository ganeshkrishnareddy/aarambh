import type { Condition, Rule } from '../data/types';
import { questionFor } from './questions';

const labelOf = (c: Condition, v: string) => questionFor(c.f).options?.find((o) => o.value === v)?.label ?? v;

const yes: Partial<Record<Condition['f'], [string, string]>> = {
  womanAdult: ['A woman aged 21–60 in the family', 'No woman aged 21–60 in the family'],
  widow: ['A widow in the family', 'No widow in the family'],
  disabled: ['A member with 40%+ disability', 'No member with 40%+ disability'],
  collegeStudent: ['A college / diploma student', 'No college student'],
  collegeGirl: ['A girl in college / degree / diploma', 'No girl in college'],
  technicalGirl: ['A girl in a technical degree / diploma', 'No girl in a technical course'],
  secondaryChild: ['A child in Class 9–12', 'No child in Class 9–12'],
  secondaryGirl: ['A girl in Class 9–12', 'No girl in Class 9–12'],
  girlUnder10: ['A girl child below 10', 'No girl child below 10'],
  pregnant: ['A pregnant woman or baby under 1', 'No pregnancy / baby under 1'],
  youth21to24: ['A young person aged 21–24 not in full-time job or study', 'No one aged 21–24 looking for work'],
  incomeTaxPayer: ['Someone pays income tax', 'No one pays income tax'],
  govtEmployee: ['Someone has a government job / pension', 'No government job or pension'],
  noPuccaHouse: ['No pucca (permanent) house', 'Has a pucca house'],
  daughterMarriage: ['A daughter (18+) is marrying this year', 'No daughter marrying this year'],
};

/** Plain-language statement of what a condition requires, e.g. "Lives in Telangana". */
export function describeCondition(c: Condition): string {
  if (c.is !== undefined && yes[c.f]) return yes[c.f]![c.is ? 0 : 1];
  switch (c.f) {
    case 'state':
      return `Lives in ${c.in!.join(' / ')}`;
    case 'occupations':
      return 'Family works in: ' + c.any!.map((v) => labelOf(c, v).toLowerCase()).join(' or ');
    case 'landAcres':
      return 'Farm land in the family\'s name';
    case 'schoolChildren':
      return 'A child in school (Class 1–12)';
    case 'incomeBand': {
      const top: Record<string, string> = { below_1l: 'below ₹1 lakh', '1l_2.5l': 'up to ₹2.5 lakh', '2.5l_5l': 'up to ₹5 lakh', '5l_8l': 'up to ₹8 lakh', above_8l: 'any amount' };
      return `Family income ${top[c.in![c.in!.length - 1]]} a year`;
    }
    case 'rationCard':
      return c.in!.length >= 3 ? 'Has a ration card' : 'Has a BPL / priority or Antyodaya ration card';
    case 'caste':
      return 'Category: ' + c.in!.join(' / ');
    case 'oldestAge':
      return c.in!.length === 1 && c.in![0] === '70plus' ? 'A member aged 70 or above' : 'A member aged 60 or above';
    case 'area':
      return c.in![0] === 'rural' ? 'Lives in a village' : 'Lives in a town or city';
    default:
      return c.f;
  }
}

export function describeRule(r: Rule): string {
  return 'anyOf' in r ? r.anyOf.map(describeCondition).join(', or ') : describeCondition(r);
}
