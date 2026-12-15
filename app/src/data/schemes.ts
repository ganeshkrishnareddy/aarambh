import type { Scheme } from './types';
import { INDIA } from './schemes/india';
import legacy from './schemes/legacy.json';

export const SCHEMES: Scheme[] = [...(legacy as Scheme[]), ...INDIA];

/** Old URLs that moved (kept so links shared from the old site still work). */
export const SLUG_REDIRECTS: Record<string, string> = {
  'lakshmir-bhandar-west-bengal': 'annapurna-yojana-west-bengal',
};

export const schemeBySlug = (slug: string) => SCHEMES.find((s) => s.slug === (SLUG_REDIRECTS[slug] ?? slug));
export const schemeById = (id: string) => SCHEMES.find((s) => s.id === id);

export const BUCKET_LABEL: Record<Scheme['bucket'], { title: string; short: string }> = {
  yearly: { title: 'Cash into your bank, every year', short: 'Yearly cash' },
  once: { title: 'One-time grants', short: 'One-time grant' },
  kind: { title: 'Free goods & services', short: 'In kind' },
  cover: { title: 'Health & life cover (not cash)', short: 'Cover' },
  savings: { title: 'Savings & pension plans', short: 'Savings' },
  subsidy: { title: 'Subsidies when you buy or install (you pay the rest)', short: 'Subsidy' },
  loan: { title: 'Low-interest loans (to repay)', short: 'Loan' },
};
