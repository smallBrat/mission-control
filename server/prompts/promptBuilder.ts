/**
 * Prompt builder (parameters/02_security.md — "Prompt Construction": System
 * Context -> Application Context -> Task -> Validated User Input -> Expected
 * Output Format; never build prompts with raw concatenation of untrusted
 * input).
 *
 * Every capability assembles its `GenerateContentParameters` here. The
 * untrusted user input is passed ONLY as `contents` (validated and clamped),
 * never inside `systemInstruction`, so it cannot alter system behaviour.
 */
import type {
  GenerateContentConfig,
  GenerateContentParameters,
} from '@google/genai';
import { SERVER_CONFIG } from '../config';
import {
  buildChatSystemPrompt,
  buildNavigationSystemPrompt,
  buildRecommendSystemPrompt,
  buildSummarySystemPrompt,
  buildTranslateSystemPrompt,
} from './systemPrompts';
import {
  chatResponseSchema,
  navigationResponseSchema,
  recommendResponseSchema,
  summaryResponseSchema,
  translateResponseSchema,
} from './schemas';
import type {
  ChatRequest,
  NavigationRequest,
  RecommendRequest,
  SummaryRequest,
  TranslateRequest,
} from '@/shared/apiContract';

const jsonConfig = (
  systemInstruction: string,
  responseSchema: unknown,
): GenerateContentConfig => ({
  systemInstruction,
  responseMimeType: 'application/json',
  responseSchema: responseSchema as GenerateContentConfig['responseSchema'],
  temperature: 0.4,
});

const textConfig = (systemInstruction: string): GenerateContentConfig => ({
  systemInstruction,
  temperature: 0.3,
});

const model = SERVER_CONFIG.geminiModel;

/** Map our chat roles to the Gemini `model`/`user` content roles. */
const toGeminiRole = (role: 'user' | 'ai'): 'user' | 'model' =>
  role === 'ai' ? 'model' : 'user';

/**
 * Build the chat request. Conversation history is included as prior turns so
 * Gemini maintains context (parameters — "Maintain conversation context").
 */
export const buildChatParams = (
  request: ChatRequest,
): GenerateContentParameters => ({
  model,
  contents: [
    ...request.history.map((turn) => ({
      role: toGeminiRole(turn.role),
      parts: [{ text: turn.text }],
    })),
    { role: 'user', parts: [{ text: request.message }] },
  ],
  config: jsonConfig(buildChatSystemPrompt(request.language), chatResponseSchema),
});

export const buildSummaryParams = (
  request: SummaryRequest,
): GenerateContentParameters => ({
  model,
  contents: [
    {
      role: 'user',
      parts: [
        {
          text: `Scope: ${request.scope}\nOperational snapshot JSON:\n${JSON.stringify(
            request.data,
          )}`,
        },
      ],
    },
  ],
  config: jsonConfig(
    buildSummarySystemPrompt(request.language),
    summaryResponseSchema,
  ),
});

export const buildNavigationParams = (
  request: NavigationRequest,
): GenerateContentParameters => {
  const accessibilityLine = request.accessibility
    ? 'The operator requests an accessible (step-free) route. Prioritise lifts, ramps and level pathways.'
    : 'Standard routing is acceptable.';
  return {
    model,
    contents: [
      {
        role: 'user',
        parts: [{ text: `${accessibilityLine}\nQuestion: ${request.query}` }],
      },
    ],
    config: jsonConfig(
      buildNavigationSystemPrompt(request.language),
      navigationResponseSchema,
    ),
  };
};

export const buildTranslateParams = (
  request: TranslateRequest,
): GenerateContentParameters => ({
  model,
  contents: [
    {
      role: 'user',
      parts: [
        {
          text: `Target language ISO 639-1 code: ${request.targetLanguage}\nContext: ${request.context}\nText to translate:\n${request.text}`,
        },
      ],
    },
  ],
  config: jsonConfig(buildTranslateSystemPrompt(), translateResponseSchema),
});

export const buildRecommendParams = (
  request: RecommendRequest,
): GenerateContentParameters => ({
  model,
  contents: [
    {
      role: 'user',
      parts: [
        {
          text: `Scenario: ${request.scenario}\nData snapshot JSON:\n${JSON.stringify(
            request.data,
          )}`,
        },
      ],
    },
  ],
  config: jsonConfig(
    buildRecommendSystemPrompt(request.language),
    recommendResponseSchema,
  ),
});
