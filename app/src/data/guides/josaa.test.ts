import { describe, expect, it } from 'vitest';
import { NIT_CSE, rankFromPercentile } from './josaa';

describe('rank predictor', () => {
  it('turns a percentile into a rank using the NTA rule', () => {
    expect(rankFromPercentile(100)).toBe(1);
    expect(rankFromPercentile(99)).toBe(14752);
    expect(rankFromPercentile(99.9)).toBe(1476);
    expect(rankFromPercentile(0)).toBe(1475104);
  });
  it('clamps out-of-range input', () => {
    expect(rankFromPercentile(120)).toBe(1);
    expect(rankFromPercentile(-5)).toBe(1475104);
  });
  it('final-round closing ranks are never better than round 1', () => {
    for (const n of NIT_CSE) if (n.final) expect(n.final).toBeGreaterThanOrEqual(n.r1);
  });
});
