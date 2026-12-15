import { describe, expect, it } from 'vitest';
import { SCHEMES } from '../data/schemes';
import { emptyProfile, type Profile, type Scheme } from '../data/types';
import { matchAll, totals } from './eligibility';
import { nextQuestions } from './questions';

const schemes: Scheme[] = SCHEMES;
const profile = (p: Partial<Profile>): Profile => ({ ...emptyProfile(), ...p });
const byId = (ms: ReturnType<typeof matchAll>, id: string) => ms.find((m) => m.scheme.id === id);

describe('bugs found on the live site (Dec 2026 audit)', () => {
  it('an AP farmer family alone does not get the old-age / widow pension', () => {
    const ms = matchAll(schemes, profile({ state: 'Andhra Pradesh', occupations: ['farmer'], landAcres: 2, rationCard: 'priority', oldestAge: 'under60', widow: false, disabled: false }));
    expect(byId(ms, 'ntr-bharosa-pension-oap')!.status).toBe('no');
    expect(byId(ms, 'nsap-pensions')!.status).toBe('no');
  });

  it('nothing is assumed: with only state + farmer, the pension is "likely", never "eligible", and adds nothing to the sure total', () => {
    const ms = matchAll(schemes, profile({ state: 'Andhra Pradesh', occupations: ['farmer'] }));
    expect(byId(ms, 'ntr-bharosa-pension-oap')!.status).toBe('likely');
    const t = totals(ms);
    expect(t.yearly.sure.max).toBe(0); // land, tax status etc. not confirmed yet
    expect(t.yearly.possible).toBeGreaterThan(0);
  });

  it('other states\' schemes are never shown, not even as "almost eligible"', () => {
    const ms = matchAll(schemes, profile({ state: 'Andhra Pradesh' }));
    expect(byId(ms, 'rythu-bharosa')).toBeUndefined();
    expect(byId(ms, 'ladli-behna')).toBeUndefined();
  });

  it('health cover is never added to cash totals', () => {
    const ms = matchAll(schemes, profile({ state: 'Andhra Pradesh', rationCard: 'priority' }));
    const t = totals(ms);
    expect(t.cover.sure.max).toBeGreaterThanOrEqual(2500000);
    expect(t.yearly.sure.max).toBeLessThan(100000);
  });
});

describe('over-counting found in the new example passbook', () => {
  const full = profile({
    state: 'Andhra Pradesh', area: 'rural', occupations: ['farmer'], landAcres: 2, rationCard: 'priority',
    incomeBand: '1l_2.5l', womanAdult: true, oldestAge: 'under60', widow: false, disabled: false,
    schoolChildren: 2, secondaryChild: false, collegeStudent: false, girlUnder10: false, pregnant: false, youth21to24: false,
    incomeTaxPayer: false, govtEmployee: false, noPuccaHouse: false, caste: 'OBC', daughterMarriage: false,
  });

  it('school children alone do not unlock the post-matric (college) scholarship', () => {
    expect(byId(matchAll(schemes, full), 'post-matric-scholarship')!.status).toBe('no');
  });

  it('"no college student" also rules out the girls\' technical scholarship', () => {
    expect(byId(matchAll(schemes, full), 'aicte-pragati')!.status).toBe('no');
  });

  it('a solar subsidy is not counted as a free benefit', () => {
    const t = totals(matchAll(schemes, full));
    expect(t.kind.sure.max).toBeLessThan(20000);
  });

  it('a fully answered family has nothing left "to check"', () => {
    expect(matchAll(schemes, full).filter((m) => m.status === 'likely')).toHaveLength(0);
  });
});

describe('all-India data (Dec 2026)', () => {
  it('every scheme has a unique id and slug, a source and sane amounts', () => {
    const ids = new Set(schemes.map((s) => s.id));
    const slugs = new Set(schemes.map((s) => s.slug));
    expect(ids.size).toBe(schemes.length);
    expect(slugs.size).toBe(schemes.length);
    for (const s of schemes) {
      expect(s.sourceUrl, s.id).toMatch(/^https:\/\//);
      expect(s.amount.min, s.id).toBeLessThanOrEqual(s.amount.max);
      if (s.level === 'state') expect(s.state, s.id).toBeTruthy();
    }
  });

  it('a Class 9–10 SC child unlocks the pre-matric scholarship', () => {
    const ms = matchAll(schemes, profile({ schoolChildren: 1, secondaryChild: true, caste: 'SC', incomeBand: '1l_2.5l' }));
    expect(byId(ms, 'pre-matric-sc')!.status).toBe('eligible');
  });

  it('West Bengal now shows Annapurna (₹3,000/month), and the old Lakshmir Bhandar link still resolves', async () => {
    const { schemeBySlug } = await import('../data/schemes');
    expect(schemeBySlug('lakshmir-bhandar-west-bengal')!.amount.min).toBe(36000);
  });

  it('a Tamil Nadu college girl gets Pudhumai Penn, not Tamizh Pudhalvan', () => {
    const ms = matchAll(schemes, profile({ state: 'Tamil Nadu', collegeStudent: true, collegeGirl: true }));
    expect(byId(ms, 'pudhumai-penn-tn')!.status).toBe('eligible');
    expect(byId(ms, 'tamizh-pudhalvan-tn')!.status).toBe('no');
  });
});

describe('engine', () => {
  const apFarmer = profile({
    state: 'Andhra Pradesh', occupations: ['farmer'], landAcres: 2, incomeTaxPayer: false, govtEmployee: false,
  });

  it('confirms PM-KISAN + Annadata Sukhibhava for a land-owning AP farmer who pays no income tax', () => {
    const ms = matchAll(schemes, apFarmer);
    expect(byId(ms, 'pm-kisan')!.status).toBe('eligible');
    expect(byId(ms, 'annadata-sukhibhava')!.status).toBe('eligible');
    expect(totals(ms).yearly.sure.min).toBe(20000);
  });

  it('an income-tax payer is excluded from PM-KISAN', () => {
    const ms = matchAll(schemes, { ...apFarmer, incomeTaxPayer: true });
    expect(byId(ms, 'pm-kisan')!.status).toBe('no');
  });

  it('multiplies per-child and per-acre amounts', () => {
    const ap = matchAll(schemes, profile({ state: 'Andhra Pradesh', schoolChildren: 2, rationCard: 'priority', incomeTaxPayer: false }));
    expect(byId(ap, 'talliki-vandanam')!.value.min).toBe(30000);
    const ts = matchAll(schemes, profile({ state: 'Telangana', occupations: ['farmer'], landAcres: 3 }));
    expect(byId(ts, 'rythu-bharosa')!.value.min).toBe(36000);
  });

  it('central pension share is not double counted when the state pension matches', () => {
    const ms = matchAll(schemes, profile({ state: 'Andhra Pradesh', oldestAge: '70plus', rationCard: 'priority' }));
    expect(byId(ms, 'ntr-bharosa-pension-oap')!.status).toBe('eligible');
    expect(byId(ms, 'nsap-pensions')!.coveredBy).toBe('ntr-bharosa-pension-oap');
  });

  it('all seniors 70+ get Ayushman cover regardless of ration card', () => {
    const ms = matchAll(schemes, profile({ state: 'Bihar', oldestAge: '70plus', rationCard: 'none' }));
    expect(byId(ms, 'ayushman-pm-jay')!.status).toBe('eligible');
  });
});

describe('adaptive questions', () => {
  it('asks state first', () => {
    expect(nextQuestions(emptyProfile(), schemes)[0].fact).toBe('state');
  });

  it('asks land only for farmers, and stops asking about facts that no longer matter', () => {
    const qs = nextQuestions(profile({ state: 'Andhra Pradesh', occupations: ['worker'] }), schemes).map((q) => q.fact);
    expect(qs).not.toContain('landAcres');
    expect(qs).not.toContain('state');
    const farmer = nextQuestions(profile({ state: 'Andhra Pradesh', occupations: ['farmer'] }), schemes).map((q) => q.fact);
    expect(farmer).toContain('landAcres');
  });

  it('does not ask about the daughter\'s marriage outside Telangana', () => {
    const qs = nextQuestions(profile({ state: 'Kerala' }), schemes).map((q) => q.fact);
    expect(qs).not.toContain('daughterMarriage');
  });
});
