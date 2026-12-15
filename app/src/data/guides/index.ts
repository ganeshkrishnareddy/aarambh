// Citizen guides carried over from the first Aarambh (documents, services, scholarships, exams).
import type { Localized } from '../types';
import documents from './documents.json';
import exams from './exams.json';
import scholarships from './scholarships.json';
import services from './services.json';
import seva from './seva-desk.json';

export interface DocGuide {
  id: string; slug: string; name: Localized; category: string; summary: Localized;
  why_it_matters: string; schemes_unlocked: string[]; steps: string[]; where_to_go_offline: string;
  estimated_time: string; fees: string; common_mistakes: string[]; official_link: string; portal_name: string; last_verified: string;
}
export interface ServiceGuide {
  id: string; slug: string; name: Localized; category: string; summary: Localized; who_needs_it: string;
  eligibility: string; documents_required: Record<string, string[]>; online_steps: string[];
  offline_route: { office_name: string; counter_details: string }; official_fee: string; processing_time: string;
  status_tracking_steps: string; common_rejection_reasons_and_fixes: { reason: string; fix: string }[];
  correction_or_lost_doc_process: string; helpline: string; official_portal_name: string; official_url: string; last_verified: string;
}
export interface Scholarship {
  id: string; slug: string; name: Localized; provider: 'central' | 'state' | 'private' | 'foundation' | 'international'; provider_name: string;
  levels: string[]; amount_label: string; number_of_awards: string;
  eligibility: { min_marks_percent?: number; annual_income_cap?: number; categories?: string[]; genders?: string[]; states?: string[] };
  restrictions: string[]; documents_required: string[]; how_to_apply: string[]; deadline_date: string;
  deadline_status: 'open' | 'closed' | 'upcoming'; renewal_rules: string; official_portal_name: string; official_url: string; last_verified: string;
}
export interface Exam {
  id: string; slug: string; name: string; full_form: string; conducting_body: string; category: string;
  eligibility: Record<string, string>; pattern_and_syllabus: string; dates_calendar: Record<string, string>;
  how_to_apply_steps: string[]; documents_required: string[]; application_fee: string;
  official_free_prep_resources: { title: string; url: string }[]; counselling_process: string; helpline: string;
  official_url: string; last_verified: string;
}
export interface SevaService { id: string; title: string; category: string; description: string; officialNote: string; turnaroundTime: string; nominalFee: string; requiredDocuments: string[] }

export const DOCS = documents as unknown as DocGuide[];
export const SERVICES = services as unknown as ServiceGuide[];
export const SCHOLARSHIPS = scholarships as unknown as Scholarship[];
export const EXAMS = exams as unknown as Exam[];
export const SEVA = seva as unknown as SevaService[];

export const docById = (id: string) => DOCS.find((d) => d.id === id || d.slug === id);
export const examById = (id: string) => EXAMS.find((e) => e.id === id || e.slug === id);

/** Seva Desk WhatsApp (ProgVision's optional paid help). */
export const SEVA_WHATSAPP = '917814201332';
