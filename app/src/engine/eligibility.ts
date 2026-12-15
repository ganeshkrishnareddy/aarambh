import type { Bucket, Condition, Profile, Rule, Scheme } from '../data/types';

export type Tri = 'pass' | 'fail' | 'unknown';
export type Status = 'eligible' | 'likely' | 'no';

export interface RuleCheck {
  rule: Rule;
  result: Tri;
}

export interface Match {
  scheme: Scheme;
  status: Status;
  checks: RuleCheck[];
  /** Estimated value for this family (₹), already multiplied per child / per acre. */
  value: { min: number; max: number };
  /** Set when this scheme's money is already counted inside another matched scheme. */
  coveredBy?: string;
}

export function evalCondition(c: Condition, p: Profile): Tri {
  const v = p[c.f];
  if (v === null || v === undefined) return 'unknown';
  if (c.in) return c.in.includes(String(v)) ? 'pass' : 'fail';
  if (c.any) return Array.isArray(v) && v.some((x) => c.any!.includes(x)) ? 'pass' : 'fail';
  if (c.is !== undefined) return v === c.is ? 'pass' : 'fail';
  if (typeof v === 'number') {
    if (c.min !== undefined && v < c.min) return 'fail';
    if (c.max !== undefined && v > c.max) return 'fail';
    return 'pass';
  }
  return 'unknown';
}

export function evalRule(r: Rule, p: Profile): Tri {
  if ('anyOf' in r) {
    const rs = r.anyOf.map((c) => evalCondition(c, p));
    if (rs.includes('pass')) return 'pass';
    if (rs.every((x) => x === 'fail')) return 'fail';
    return 'unknown';
  }
  return evalCondition(r, p);
}

export const ruleFacts = (r: Rule) => ('anyOf' in r ? r.anyOf.map((c) => c.f) : [r.f]);

/** A state scheme only exists for families in that state; it is never a "near miss" elsewhere. */
export function inScope(s: Scheme, p: Profile): boolean {
  return s.level === 'central' || !s.state || p.state === null || p.state === s.state;
}

export function schemeValue(s: Scheme, p: Profile): { min: number; max: number } {
  const { min, max, per, cap } = s.amount;
  let n = 1;
  if (per === 'child') n = Math.max(1, p.schoolChildren ?? 1);
  if (per === 'acre') n = p.landAcres && p.landAcres > 0 ? p.landAcres : 1;
  const clamp = (x: number) => Math.round(cap ? Math.min(x, cap) : x);
  return { min: clamp(min * n), max: clamp(max * n) };
}

/** Fill in facts that follow logically from other answers, so they are never asked or left "unknown". */
export function normalize(p: Profile): Profile {
  const q = { ...p };
  if (q.collegeStudent === false && q.collegeGirl === null) q.collegeGirl = false;
  if (q.collegeGirl === false && q.technicalGirl === null) q.technicalGirl = false;
  if (q.schoolChildren === 0 && q.secondaryChild === null) q.secondaryChild = false;
  if (q.secondaryChild === false && q.secondaryGirl === null) q.secondaryGirl = false;
  if (q.occupations && !q.occupations.includes('farmer') && q.landAcres === null) q.landAcres = 0;
  return q;
}

export function evaluateScheme(s: Scheme, profile: Profile): Match {
  const p = normalize(profile);
  const checks = s.rules.map((rule) => ({ rule, result: evalRule(rule, p) }));
  // A state scheme also depends on the state being known.
  if (s.level === 'state' && s.state && p.state === null) {
    checks.unshift({ rule: { f: 'state', in: [s.state] }, result: 'unknown' });
  }
  const status: Status = checks.some((c) => c.result === 'fail')
    ? 'no'
    : checks.some((c) => c.result === 'unknown')
      ? 'likely'
      : 'eligible';
  return { scheme: s, status, checks, value: schemeValue(s, p) };
}

export function matchAll(schemes: Scheme[], p: Profile): Match[] {
  const matches = schemes.filter((s) => inScope(s, p)).map((s) => evaluateScheme(s, p));
  const live = new Map(matches.filter((m) => m.status !== 'no').map((m) => [m.scheme.id, m]));
  for (const m of matches) {
    const host = m.scheme.includedIn?.find((id) => live.has(id));
    if (host) m.coveredBy = host;
  }
  return matches;
}

export interface BucketTotal {
  /** Sum for confirmed-eligible schemes. */
  sure: { min: number; max: number };
  /** Extra that becomes available if the "likely" schemes are confirmed. */
  possible: number;
  count: number;
}

export function totals(matches: Match[]): Record<Bucket, BucketTotal> {
  const t = {} as Record<Bucket, BucketTotal>;
  for (const b of ['yearly', 'once', 'cover', 'loan', 'kind', 'savings', 'subsidy'] as Bucket[]) {
    t[b] = { sure: { min: 0, max: 0 }, possible: 0, count: 0 };
  }
  for (const m of matches) {
    if (m.status === 'no' || m.coveredBy) continue;
    const b = t[m.scheme.bucket];
    b.count++;
    if (m.status === 'eligible') {
      b.sure.min += m.value.min;
      b.sure.max += m.value.max;
    } else {
      b.possible += m.value.max;
    }
  }
  return t;
}

const statusRank: Record<Status, number> = { eligible: 0, likely: 1, no: 2 };
const bucketRank: Record<Bucket, number> = { yearly: 0, once: 1, kind: 2, cover: 3, savings: 4, subsidy: 5, loan: 6 };

/** Eligible first, then likely; within that, direct cash first and higher value first. */
export function rank(matches: Match[]): Match[] {
  return [...matches].sort(
    (a, b) =>
      statusRank[a.status] - statusRank[b.status] ||
      bucketRank[a.scheme.bucket] - bucketRank[b.scheme.bucket] ||
      b.value.max - a.value.max,
  );
}
