/**
 * Shared AI API contract (parameters/01_code_quality.md — "Low Coupling").
 *
 * This is the single source of truth for the request/response shapes exchanged
 * between the React frontend and the Express Gemini proxy. Both layers depend
 * on this neutral module; neither layer imports the other, so dependencies
 * always point toward this lower-level contract.
 *
 * Everything here is pure types and constants — no runtime behaviour, no Node
 * or browser APIs — so it is safe to import from either runtime.
 */

/** Languages supported by the Gemini multilingual assistance layer. */
export type LanguageCode = 'en' | 'es' | 'fr' | 'pt' | 'hi';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  /** Native endonym so the selector reads naturally to each speaker. */
  nativeLabel: string;
}

/**
 * Supported languages (parameters/06_problem_statement_alignment.md —
 * "Multilingual Alignment"). Centralised so the frontend selector and the
 * backend prompt builder never disagree about what is permitted.
 */
export const SUPPORTED_LANGUAGES: readonly LanguageOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'es', label: 'Spanish', nativeLabel: 'Español' },
  { code: 'fr', label: 'French', nativeLabel: 'Français' },
  { code: 'pt', label: 'Portuguese', nativeLabel: 'Português' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
];

export const DEFAULT_LANGUAGE: LanguageCode = 'en';

export const isSupportedLanguage = (value: unknown): value is LanguageCode =>
  typeof value === 'string' &&
  SUPPORTED_LANGUAGES.some((language) => language.code === value);

/**
 * Bounded limits shared across both trust boundaries
 * (parameters/02_security.md — "Request Size Limits"). Mirrored from the
 * frontend SECURITY_LIMITS so the server and client enforce identical bounds
 * rather than diverging over time.
 */
export const API_LIMITS = {
  MAX_MESSAGE_LENGTH: 500,
  MAX_TRANSLATE_LENGTH: 1000,
  MAX_NAVIGATION_QUERY_LENGTH: 300,
  MAX_RECOMMEND_SCENARIO_LENGTH: 300,
  MAX_HISTORY_MESSAGES: 12,
  MAX_SUMMARY_DATA_FIELDS: 40,
  MAX_ARRAY_ITEMS: 8,
  MAX_STRING_FIELD_LENGTH: 600,
} as const;

/** A single prior turn in an assistant conversation. */
export interface ChatTurn {
  role: 'user' | 'ai';
  text: string;
}

/** Structured crowd-density snapshot the model may attach to a chat reply. */
export interface DensityCard {
  peakDensity: string;
  suggestedAction: string;
  subText1: string;
  subText2: string;
}

// ---------------------------------------------------------------------------
// POST /api/chat
// ---------------------------------------------------------------------------
export interface ChatRequest {
  message: string;
  language: LanguageCode;
  history: ChatTurn[];
}

export interface ChatResponse {
  text: string;
  /** Optional structured crowd snapshot (preserves the existing density card UI). */
  card?: DensityCard;
}

// ---------------------------------------------------------------------------
// POST /api/summary
// ---------------------------------------------------------------------------
export type SummaryScope =
  | 'global'
  | 'incidents'
  | 'crowd'
  | 'sustainability'
  | 'accessibility'
  | 'volunteers';

export interface SummaryRequest {
  scope: SummaryScope;
  language: LanguageCode;
  /** Serialised operational snapshot the model reasons over. */
  data: Record<string, unknown>;
}

export interface SummaryResponse {
  executiveSummary: string;
  keyRisks: string[];
  recommendations: string[];
  priorityActions: string[];
}

// ---------------------------------------------------------------------------
// POST /api/navigation
// ---------------------------------------------------------------------------
export interface NavigationRequest {
  query: string;
  language: LanguageCode;
  /** When true, the model prioritises accessible (step-free) routing. */
  accessibility: boolean;
}

export interface NavigationResponse {
  routeSummary: string;
  steps: string[];
  accessibilityNotes: string;
  estimatedTime: string;
}

// ---------------------------------------------------------------------------
// POST /api/translate
// ---------------------------------------------------------------------------
export interface TranslateRequest {
  text: string;
  targetLanguage: LanguageCode;
  context: string;
}

export interface TranslateResponse {
  translatedText: string;
}

// ---------------------------------------------------------------------------
// POST /api/recommend
// ---------------------------------------------------------------------------
export interface RecommendRequest {
  scenario: string;
  language: LanguageCode;
  data: Record<string, unknown>;
}

export interface RecommendResponse {
  recommendations: string[];
  rationale: string;
  priorityActions: string[];
}

/** Uniform error envelope (parameters/02_security.md — "Response Consistency"). */
export interface ApiError {
  error: string;
}
