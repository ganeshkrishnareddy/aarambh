import { describe, expect, it } from 'vitest';
import { emptyProfile } from '../data/types';
import { extractFacts, findState, searchSchemes } from './search';
import { offlineReply, toolCheckFamily } from './tools';

describe('Sahayak offline search', () => {
  it('reads states from names, cities and capital codes, but not from ordinary words', () => {
    expect(findState('I live in Vizag')).toBe('Andhra Pradesh');
    expect(findState('schemes in UP for widows')).toBe('Uttar Pradesh');
    expect(findState('how do I sign up')).toBeNull();
    expect(findState('West Bengal women')).toBe('West Bengal');
  });

  it('reads only facts the person stated', () => {
    expect(extractFacts('I am a farmer in AP with 3 acres')).toMatchObject({ state: 'Andhra Pradesh', occupations: ['farmer'], landAcres: 3 });
    expect(extractFacts('what does PM-KISAN give farmers?').occupations).toBeUndefined();
    expect(extractFacts('pension for my 72 year old mother').oldestAge).toBe('70plus');
  });

  it('finds the right schemes in English, Hindi and Telugu', () => {
    expect(searchSchemes('farmer money AP').map((h) => h.scheme.id)).toContain('pm-kisan');
    expect(searchSchemes('किसान योजना').map((h) => h.scheme.id)).toContain('pm-kisan');
    expect(searchSchemes('రైతు పథకం', { state: 'Telangana' }).map((h) => h.scheme.id)).toContain('rythu-bharosa');
  });

  it('never shows another state\'s scheme once the state is known', () => {
    const hits = searchSchemes('women monthly money', { state: 'Karnataka', limit: 20 });
    expect(hits.every((h) => !h.scheme.state || h.scheme.state === 'Karnataka')).toBe(true);
  });

  it('without a state, all-India schemes come first', () => {
    const top = searchSchemes('मेरी माँ 72 साल की है, पेंशन चाहिए')[0].scheme;
    expect(top.level).toBe('central');
  });

  it('warns about agents asking for money', () => {
    expect(offlineReply('agent is asking 500 rupees fee to apply', emptyProfile()).text).toMatch(/free/);
  });

  it('understands a one-word answer to the question it just asked', () => {
    const p = { ...emptyProfile(), state: 'Andhra Pradesh', occupations: ['farmer' as const], landAcres: 2 };
    const first = offlineReply('I am a farmer in AP with 2 acres', emptyProfile());
    expect(first.pending).toEqual({ fact: 'incomeTaxPayer', yesno: true });
    const r = offlineReply('no', p, first.pending!);
    expect(r.facts).toEqual({ incomeTaxPayer: false });
    expect(offlineReply('nahi', p, first.pending!).facts).toEqual({ incomeTaxPayer: false });
  });

  it('"we don\'t pay income tax" is not mistaken for an agent asking money', () => {
    expect(offlineReply('no, we do not pay income tax', emptyProfile()).text).not.toMatch(/Never pay an agent/);
  });

  it('check_family returns real engine numbers', () => {
    const r = toolCheckFamily({ ...emptyProfile(), state: 'Andhra Pradesh', occupations: ['farmer'], landAcres: 2, incomeTaxPayer: false, govtEmployee: false });
    expect(r.yearly_cash_confirmed).toMatch(/20,000/);
    expect(r.confirmed.some((c) => /pm-kisan/.test(c.link))).toBe(true);
  });
});
