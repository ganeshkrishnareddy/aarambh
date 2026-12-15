import type { Scheme } from './types';
import legacy from './schemes/legacy.json';

export const SCHEMES: Scheme[] = [...(legacy as Scheme[])];

export const schemeBySlug = (slug: string) => SCHEMES.find((s) => s.slug === slug);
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
