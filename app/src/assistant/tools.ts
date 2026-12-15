// The two things Sahayak can do with our data. Gemini calls these as functions; the offline
// mode calls them directly. Every number Sahayak says comes from here, never from the model.
import { SCHEMES } from '../data/schemes';
import type { Profile, Scheme } from '../data/types';
import { matchAll, rank, totals } from '../engine/eligibility';
import { nextQuestions } from '../engine/questions';
import { inrRange } from '../lib/format';
import { extractFacts, findTopics, searchSchemes } from './search';

const brief = (s: Scheme) => ({
  name: s.name.en,
  link: `/schemes/${s.slug}`,
  who: s.level === 'central' ? 'Central government (all India)' : `${s.state} government`,
  gives: s.amountLabel,
  summary: s.summary.en,
  how_to_apply: s.steps[0],
  official_portal: s.officialUrl,
  amount_status: s.confidence === 'verified' ? 'verified against an official source' : 'listed: sources differ, lower amount shown',
  last_checked: s.lastVerified,
});

export function toolSearchSchemes(args: { query: string; state?: string | null }, profile: Profile) {
  const hits = searchSchemes(args.query, { state: args.state ?? profile.state, limit: 6 });
  return { schemes: hits.map((h) => brief(h.scheme)), total_in_database: SCHEMES.length };
}

/** Runs the real eligibility engine on what we know about the family. */
export function toolCheckFamily(profile: Profile) {
  const ms = rank(matchAll(SCHEMES, profile)).filter((m) => m.status !== 'no' && !m.coveredBy);
  const t = totals(ms);
  const confirmed = ms.filter((m) => m.status === 'eligible');
  const toCheck = ms.filter((m) => m.status === 'likely');
  const next = nextQuestions(profile, SCHEMES)[0];
  return {
    known_facts: Object.fromEntries(Object.entries(profile).filter(([, v]) => v !== null)),
    yearly_cash_confirmed: t.yearly.sure.max ? `${inrRange(t.yearly.sure.min, t.yearly.sure.max)} per year` : 'none confirmed yet',
    confirmed: confirmed.slice(0, 8).map((m) => ({ name: m.scheme.name.en, gives: m.scheme.amountLabel, link: `/schemes/${m.scheme.slug}` })),
    to_check_count: toCheck.length,
    to_check_examples: toCheck.slice(0, 4).map((m) => m.scheme.name.en),
    best_next_question: next?.text ?? null,
    /** Internal: which fact that question fills, and whether a plain yes / no answers it. */
    next_fact: next ? { fact: next.fact, yesno: next.kind === 'yesno' } : null,
    full_checker: '/check',
  };
}

export const FACT_KEYS = [
  'state', 'area', 'occupations', 'landAcres', 'incomeBand', 'rationCard', 'caste', 'womanAdult', 'oldestAge', 'widow',
  'disabled', 'schoolChildren', 'secondaryChild', 'collegeStudent', 'girlUnder10', 'pregnant', 'incomeTaxPayer', 'govtEmployee', 'noPuccaHouse',
] as const;

/** Keeps only valid profile facts from what the model sends. */
export function cleanFacts(raw: Record<string, unknown>): Partial<Profile> {
  const out: Record<string, unknown> = {};
  for (const k of FACT_KEYS) {
    const v = raw[k];
    if (v === undefined || v === null || v === '') continue;
    out[k] = v;
  }
  if (typeof out.occupations === 'string') out.occupations = [out.occupations];
  return out as Partial<Profile>;
}

export interface Reply {
  text: string;
  schemes: Scheme[];
  facts: Partial<Profile>;
  /** Shown when the answer came from the offline search instead of Gemini. */
  offline?: boolean;
  /** The yes / no question this reply ends with, so a one-word answer can be understood. */
  pending?: { fact: string; yesno: boolean } | null;
}

/** The no-AI answer: search + a short, honest summary. Used offline or when Gemini is unavailable. */
const YES = /^(yes|yeah|yep|y|haan|han|ha|ji|ji haan|avunu|aunu|sare|ho|hoy|ahe|हाँ|हां|जी|అవును|ஆம்)\b/i;
const NO = /^(no|nope|n|nahi|nahin|na|ledu|kaadu|illa|nako|नहीं|ना|లేదు|కాదు|இல்லை)\b/i;

/** Follows up on the yes / no question Sahayak just asked, e.g. "Does anyone pay income tax?" → "no". */
export function answerPending(text: string, pending: { fact: string; yesno: boolean } | null): Partial<Profile> {
  if (!pending?.yesno) return {};
  const t = text.trim();
  if (YES.test(t)) return { [pending.fact]: true } as Partial<Profile>;
  if (NO.test(t)) return { [pending.fact]: false } as Partial<Profile>;
  return {};
}

export function offlineReply(text: string, profile: Profile, pending: { fact: string; yesno: boolean } | null = null): Reply {
  const facts = { ...answerPending(text, pending), ...extractFacts(text) };
  const p = { ...profile, ...facts };
  const topics = findTopics(text);
  if (/\b(agent|middleman|bribe|commission|fees?|charges?|asking (for )?(₹|rs|money|\d))|₹\s?\d+ to apply|रिश्वत|दलाल|లంచం|దళారి/.test(text.toLowerCase())) {
    return {
      text: 'Applying for any government scheme is free. Never pay an agent, and never share an OTP. If someone asks for money, call the scheme helpline or 1100 / your state grievance line.',
      schemes: [], facts,
    };
  }
  const hits = searchSchemes(text, { state: p.state, limit: 5 });
  const answeredPending = Object.keys(answerPending(text, pending)).length > 0;
  if (!hits.length && !answeredPending) {
    return {
      text: topics.length
        ? 'I could not find a matching scheme in our verified list. Try the family checker; it asks only what matters.'
        : 'Tell me about your family, for example: "I am a farmer in Andhra Pradesh with 2 acres", or ask about pensions, scholarships, housing or health cover.',
      schemes: [], facts,
    };
  }
  const where = p.state ? ` for ${p.state}` : '';
  // If they told us about their family, run the real engine and lead with what is confirmed.
  if (Object.keys(facts).length >= 2 || answeredPending) {
    const ms = rank(matchAll(SCHEMES, p)).filter((m) => m.status !== 'no' && !m.coveredBy);
    const hitIds = new Set(hits.map((h) => h.scheme.id));
    const mine = [...ms.filter((m) => hitIds.has(m.scheme.id)), ...ms.filter((m) => m.status === 'eligible' && !hitIds.has(m.scheme.id))];
    const r = toolCheckFamily(p);
    const next = r.best_next_question ? `\n\nNext question that matters most: **${r.best_next_question}** Answer it here or in [Check my family](/check).` : '';
    return {
      text: `From what you told me${where}: ${r.yearly_cash_confirmed.startsWith('none')
        ? 'no yearly cash is confirmed yet.'
        : `**${r.yearly_cash_confirmed}** in cash is confirmed.`} ${r.confirmed.length} scheme${r.confirmed.length === 1 ? ' is' : 's are'} confirmed in all (cash, insurance and loans), and ${r.to_check_count} more need a few answers.${next}`,
      schemes: (answeredPending ? ms.filter((m) => m.status === 'eligible') : mine).slice(0, 5).map((m) => m.scheme),
      facts,
      pending: r.next_fact,
    };
  }
  const learned = Object.keys(facts).length ? ' I have noted what you told me in the family checker.' : '';
  const askState = p.state ? '' : ' Tell me your state to see your state\'s schemes too.';
  return {
    text: `Here ${hits.length === 1 ? 'is the scheme' : `are ${hits.length} schemes`} that match${where}. Open one to see who qualifies, the papers you need and how to apply.${learned}${askState}`,
    schemes: hits.map((h) => h.scheme),
    facts,
  };
}
