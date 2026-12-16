// Gemini through Firebase AI Logic (Gemini Developer API, free on the Spark plan).
// Loaded lazily so the first page stays small. Grounded: the model can only learn about
// schemes by calling our two tools, and it is told to never state an amount it did not get from them.
import type { ChatSession, FunctionCall, Part } from 'firebase/ai';
import type { Lang, Profile } from '../data/types';
import { cleanFacts, toolCheckFamily, toolSearchSchemes, type Reply } from './tools';
import { SCHEMES } from '../data/schemes';

// Firebase web config comes from .env.local (not in Git). See .env.example.
const env = import.meta.env;
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY as string,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN as string,
  projectId: env.VITE_FIREBASE_PROJECT_ID as string,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET as string,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID as string,
  appId: env.VITE_FIREBASE_APP_ID as string,
};

/** Newest first; if one is not available on the project we try the next. */
const MODELS = (import.meta.env.VITE_GEMINI_MODELS as string | undefined)?.split(',') ?? ['gemini-3.6-flash', 'gemini-2.5-flash'];

export const LANG_NAME: Record<Lang, string> = {
  en: 'English', hi: 'Hindi', te: 'Telugu', ta: 'Tamil', kn: 'Kannada', ml: 'Malayalam',
  bn: 'Bengali', mr: 'Marathi', gu: 'Gujarati', pa: 'Punjabi', or: 'Odia',
};

const SYSTEM = (lang: Lang) => `You are Sahayak, the helper inside Aarambh, a free website that helps Indian families find government schemes they can claim.

Rules:
- Reply in ${LANG_NAME[lang]} (if the person writes in another language, reply in theirs). Use simple words a first-time phone user understands. Keep replies under 90 words unless asked for detail.
- You know NOTHING about schemes except what the tools return. Always call search_schemes before naming a scheme, and only mention schemes, amounts and steps from tool results. Never invent an amount, date or rule. If the tools return nothing, say so and suggest the family checker.
- When the person tells you facts about their family (state, farming, land, age, widow, children, ration card, caste, income), call check_family with those facts. Then tell them what is confirmed, how many are still "to check", and ask the single best next question it returns.
- Link schemes as markdown: [Scheme name](/schemes/slug) using the "link" from the tool. The full checker is at [Check my family](/check).
- If an amount_status says "listed", say the amount may vary.
- Applying is always free. Warn against paying agents or sharing OTPs if money or agents come up.
- Aarambh is not a government website. Never ask for Aadhaar numbers, bank details or phone numbers.
- Politely decline topics unrelated to government schemes, documents or applying.
There are ${SCHEMES.length} schemes in the database.`;

let chat: ChatSession | null = null;
let chatLang: Lang | null = null;
let modelIdx = 0;

async function getChat(lang: Lang): Promise<ChatSession> {
  if (chat && chatLang === lang) return chat;
  const [{ initializeApp, getApps }, ai] = await Promise.all([import('firebase/app'), import('firebase/ai')]);
  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY as string | undefined;
  if (siteKey) {
    const { initializeAppCheck, ReCaptchaV3Provider } = await import('firebase/app-check');
    try { initializeAppCheck(app, { provider: new ReCaptchaV3Provider(siteKey), isTokenAutoRefreshEnabled: true }); } catch { /* already set up */ }
  }
  const { getAI, getGenerativeModel, GoogleAIBackend, Schema } = ai;
  const factProps = {
    state: Schema.string({ description: 'Indian state or UT, full name e.g. "Andhra Pradesh"' }),
    area: Schema.enumString({ enum: ['rural', 'urban'] }),
    occupations: Schema.array({ items: Schema.enumString({ enum: ['farmer', 'fisherman', 'worker', 'artisan', 'business', 'salaried', 'none'] }) }),
    landAcres: Schema.number({ description: 'land owned, in acres' }),
    incomeBand: Schema.enumString({ enum: ['below_1l', '1l_2.5l', '2.5l_5l', '5l_8l', 'above_8l'], description: 'yearly family income' }),
    rationCard: Schema.enumString({ enum: ['antyodaya', 'priority', 'other', 'none'], description: 'priority = BPL / white card' }),
    caste: Schema.enumString({ enum: ['GEN', 'EWS', 'OBC', 'SC', 'ST'] }),
    womanAdult: Schema.boolean({ description: 'a woman aged 21-60 in the family' }),
    oldestAge: Schema.enumString({ enum: ['under60', '60to69', '70plus'], description: 'age of the oldest member' }),
    widow: Schema.boolean(), disabled: Schema.boolean(),
    schoolChildren: Schema.number({ description: 'children studying in Class 1-12' }),
    secondaryChild: Schema.boolean({ description: 'a child in Class 9-12' }),
    collegeStudent: Schema.boolean(), girlUnder10: Schema.boolean(),
    pregnant: Schema.boolean({ description: 'pregnant woman or baby under 1' }),
    incomeTaxPayer: Schema.boolean(), govtEmployee: Schema.boolean(),
    noPuccaHouse: Schema.boolean({ description: 'family has no permanent (pucca) house' }),
  };
  const tools = [{
    functionDeclarations: [
      {
        name: 'search_schemes',
        description: 'Search Aarambh\'s verified list of central and state schemes. Use for any question about a scheme, a benefit type, eligibility or how to apply.',
        parameters: Schema.object({
          properties: { query: Schema.string({ description: 'what to look for, in English keywords' }), state: Schema.string({ description: 'state to limit to, if known' }) },
          optionalProperties: ['state'],
        }),
      },
      {
        name: 'check_family',
        description: 'Run the eligibility engine with facts the person stated about their family. Only pass facts they actually said. Returns confirmed schemes, yearly cash and the best next question.',
        parameters: Schema.object({ properties: factProps, optionalProperties: Object.keys(factProps) }),
      },
    ],
  }];
  const aiInst = getAI(app, { backend: new GoogleAIBackend() });
  const model = getGenerativeModel(aiInst, { model: MODELS[modelIdx], systemInstruction: SYSTEM(lang), tools });
  chat = model.startChat();
  chatLang = lang;
  return chat;
}

export function resetChat() { chat = null; }

/**
 * Sends one message and runs tool calls until Gemini answers in text.
 * `onFacts` receives facts the person stated so the checker can be pre-filled.
 */
export async function askGemini(text: string, lang: Lang, profile: Profile, onFacts: (f: Partial<Profile>) => void): Promise<Reply> {
  let session: ChatSession;
  try {
    session = await getChat(lang);
  } catch (e) {
    throw new Error('ai-unavailable: ' + String(e));
  }
  let known = profile;
  const facts: Partial<Profile> = {};
  const shown = new Set<string>();
  let res;
  try {
    res = await session.sendMessage(text);
  } catch (e) {
    // Model name not available on this project: try the next one once.
    if (String(e).includes('404') && modelIdx < MODELS.length - 1) { modelIdx++; chat = null; return askGemini(text, lang, profile, onFacts); }
    throw e;
  }
  for (let round = 0; round < 4; round++) {
    const calls: FunctionCall[] | undefined = res.response.functionCalls();
    if (!calls?.length) break;
    const parts: Part[] = calls.map((c) => {
      const args = c.args as Record<string, unknown>;
      let response: object;
      if (c.name === 'check_family') {
        const f = cleanFacts(args);
        Object.assign(facts, f);
        known = { ...known, ...f };
        onFacts(f);
        response = toolCheckFamily(known);
      } else {
        const r = toolSearchSchemes({ query: String(args.query ?? text), state: (args.state as string) ?? null }, known);
        r.schemes.forEach((s) => shown.add(s.link.replace('/schemes/', '')));
        response = r;
      }
      return { type: 'functionResponse', functionResponse: { id: c.id, name: c.name, response } } as Part;
    });
    res = await session.sendMessage(parts);
  }
  const answer = res.response.text();
  // Cards for the schemes the answer actually links to.
  const linked = [...answer.matchAll(/\/schemes\/([a-z0-9-]+)/g)].map((m) => m[1]);
  const schemes = (linked.length ? linked : []).map((slug) => SCHEMES.find((s) => s.slug === slug)).filter((s): s is NonNullable<typeof s> => !!s);
  return { text: answer, schemes: [...new Map(schemes.map((s) => [s.id, s])).values()].slice(0, 4), facts };
}
