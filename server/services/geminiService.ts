/**
 * Gemini service (parameters/03_efficiency.md — reuse client, abort slow
 * requests, cache identical requests briefly; parameters/02_security.md —
 * handle malformed AI output, gracefully degrade when Gemini is unavailable,
 * never crash).
 *
 * Each method: builds params from a centralised template, calls the runner with
 * timeout + single retry, parses + independently validates the JSON output, and
 * returns a safe fallback when Gemini is unavailable or returns malformed data.
 *
 * The runner is injectable so tests pass a stub and never hit the live API
 * (parameters/04_testing.md).
 */
import type { GenerateContentResponse } from '@google/genai';
import {
  generateContentWithRetry,
  getGeminiRunner,
  type GeminiRunner,
} from '../lib/geminiClient';
import { buildCacheKey, readCache, writeCache } from '../lib/responseCache';
import {
  buildChatParams,
  buildNavigationParams,
  buildRecommendParams,
  buildSummaryParams,
  buildTranslateParams,
} from '../prompts/promptBuilder';
import {
  validateChatOutput,
  validateNavigationOutput,
  validateRecommendOutput,
  validateSummaryOutput,
  validateTranslateOutput,
} from './outputValidation';
import type {
  ChatRequest,
  ChatResponse,
  NavigationRequest,
  NavigationResponse,
  RecommendRequest,
  RecommendResponse,
  SummaryRequest,
  SummaryResponse,
  TranslateRequest,
  TranslateResponse,
} from '@/shared/apiContract';

/** Safe, non-revealing fallbacks shown when Gemini cannot fulfil a request. */
export const FALLBACKS = {
  chat: 'Operational query received, but the intelligence core is temporarily unavailable. Telemetry and incident logs remain accessible; please retry shortly.',
  summary:
    'Operational summary unavailable: the intelligence core could not be reached. Current telemetry is still visible across the dashboard modules.',
  navigation:
    'Navigation guidance unavailable: the intelligence core is temporarily offline. Please refer an operator to the nearest gate marshal or signage.',
  translate: 'Translation temporarily unavailable. The original text is shown.',
  recommend:
    'Recommendations unavailable: the intelligence core is temporarily offline. Manual review of the dashboard is advised.',
} as const;

const parseJson = (text: string | undefined): unknown => {
  if (!text) {
    return null;
  }
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

/** Extract text and parse JSON, tolerating stray markdown fences. */
const parseResponseJson = (response: GenerateContentResponse): unknown => {
  const text = response.text;
  if (!text) {
    return null;
  }
  const direct = parseJson(text);
  if (direct !== null) {
    return direct;
  }
  // Tolerate models that wrap JSON in ```json ... ``` fences.
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  return fenced ? parseJson(fenced[1]) : null;
};

const resolveRunner = (runner?: GeminiRunner): GeminiRunner =>
  runner ?? getGeminiRunner();

// ---------------------------------------------------------------------------
// Chat (never cached — conversational)
// ---------------------------------------------------------------------------
export const chat = async (
  request: ChatRequest,
  runner?: GeminiRunner,
): Promise<ChatResponse> => {
  try {
    const response = await generateContentWithRetry(
      resolveRunner(runner),
      buildChatParams(request),
    );
    const validated = validateChatOutput(parseResponseJson(response));
    if (validated.text.length === 0) {
      return { text: FALLBACKS.chat };
    }
    return validated;
  } catch {
    return { text: FALLBACKS.chat };
  }
};

// ---------------------------------------------------------------------------
// Summary (cached — same snapshot yields the same brief)
// ---------------------------------------------------------------------------
export const summarize = async (
  request: SummaryRequest,
  runner?: GeminiRunner,
): Promise<SummaryResponse> => {
  const cacheKey = buildCacheKey({ op: 'summary', request });
  const cached = readCache<SummaryResponse>(cacheKey);
  if (cached) {
    return cached;
  }
  try {
    const response = await generateContentWithRetry(
      resolveRunner(runner),
      buildSummaryParams(request),
    );
    const validated = validateSummaryOutput(parseResponseJson(response));
    if (!validated) {
      return fallbackSummary();
    }
    writeCache(cacheKey, validated);
    return validated;
  } catch {
    return fallbackSummary();
  }
};

const fallbackSummary = (): SummaryResponse => ({
  executiveSummary: FALLBACKS.summary,
  keyRisks: [],
  recommendations: [],
  priorityActions: [],
});

// ---------------------------------------------------------------------------
// Navigation (cached — same query yields the same guidance)
// ---------------------------------------------------------------------------
export const navigate = async (
  request: NavigationRequest,
  runner?: GeminiRunner,
): Promise<NavigationResponse> => {
  const cacheKey = buildCacheKey({ op: 'navigation', request });
  const cached = readCache<NavigationResponse>(cacheKey);
  if (cached) {
    return cached;
  }
  try {
    const response = await generateContentWithRetry(
      resolveRunner(runner),
      buildNavigationParams(request),
    );
    const validated = validateNavigationOutput(parseResponseJson(response));
    if (!validated) {
      return fallbackNavigation();
    }
    writeCache(cacheKey, validated);
    return validated;
  } catch {
    return fallbackNavigation();
  }
};

const fallbackNavigation = (): NavigationResponse => ({
  routeSummary: FALLBACKS.navigation,
  steps: [],
  accessibilityNotes: '',
  estimatedTime: '',
});

// ---------------------------------------------------------------------------
// Translate (cached — same text yields the same translation)
// ---------------------------------------------------------------------------
export const translate = async (
  request: TranslateRequest,
  runner?: GeminiRunner,
): Promise<TranslateResponse> => {
  const cacheKey = buildCacheKey({ op: 'translate', request });
  const cached = readCache<TranslateResponse>(cacheKey);
  if (cached) {
    return cached;
  }
  try {
    const response = await generateContentWithRetry(
      resolveRunner(runner),
      buildTranslateParams(request),
    );
    const validated = validateTranslateOutput(parseResponseJson(response));
    if (!validated) {
      return { translatedText: request.text };
    }
    writeCache(cacheKey, validated);
    return validated;
  } catch {
    return { translatedText: request.text };
  }
};

// ---------------------------------------------------------------------------
// Recommend (cached — same scenario+data yields the same recommendations)
// ---------------------------------------------------------------------------
export const recommend = async (
  request: RecommendRequest,
  runner?: GeminiRunner,
): Promise<RecommendResponse> => {
  const cacheKey = buildCacheKey({ op: 'recommend', request });
  const cached = readCache<RecommendResponse>(cacheKey);
  if (cached) {
    return cached;
  }
  try {
    const response = await generateContentWithRetry(
      resolveRunner(runner),
      buildRecommendParams(request),
    );
    const validated = validateRecommendOutput(parseResponseJson(response));
    if (!validated) {
      return fallbackRecommend();
    }
    writeCache(cacheKey, validated);
    return validated;
  } catch {
    return fallbackRecommend();
  }
};

const fallbackRecommend = (): RecommendResponse => ({
  recommendations: [],
  rationale: FALLBACKS.recommend,
  priorityActions: [],
});
