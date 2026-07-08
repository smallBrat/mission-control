/**
 * Request validators (parameters/02_security.md — "Request Validation" &
 * "Schema Validation": validate required fields, data types, allowed values,
 * length; reject unknown fields whenever practical).
 *
 * Every route runs its body through one of these before any Gemini call. A
 * validation failure produces a typed `ValidationError` with a safe,
 * non-revealing message.
 */
import {
  API_LIMITS,
  isSupportedLanguage,
  type ChatRequest,
  type ChatTurn,
  type NavigationRequest,
  type RecommendRequest,
  type SummaryRequest,
  type SummaryScope,
  type TranslateRequest,
} from '@/shared/apiContract';

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

const ensureString = (value: unknown, field: string): string => {
  if (typeof value !== 'string') {
    throw new ValidationError(`"${field}" must be a string.`);
  }
  return value;
};

const ensureBoundedString = (
  value: unknown,
  field: string,
  maxLength: number,
  minLength = 1,
): string => {
  const text = ensureString(value, field).trim();
  if (text.length < minLength) {
    throw new ValidationError(`"${field}" must not be empty.`);
  }
  if (text.length > maxLength) {
    throw new ValidationError(`"${field}" exceeds the maximum length of ${maxLength}.`);
  }
  return text;
};

const ensureLanguage = (value: unknown): string => {
  if (!isSupportedLanguage(value)) {
    throw new ValidationError('"language" must be one of the supported language codes.');
  }
  return value;
};

const ensureObject = (
  value: unknown,
  field: string,
): Record<string, unknown> => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new ValidationError(`"${field}" must be an object.`);
  }
  return value as Record<string, unknown>;
};

const validateHistory = (value: unknown): ChatTurn[] => {
  if (!Array.isArray(value)) {
    throw new ValidationError('"history" must be an array.');
  }
  if (value.length > API_LIMITS.MAX_HISTORY_MESSAGES) {
    throw new ValidationError(`"history" must not exceed ${API_LIMITS.MAX_HISTORY_MESSAGES} turns.`);
  }
  return value.map((turn, index) => {
    const object = ensureObject(turn, `history[${index}]`);
    const role = object.role;
    if (role !== 'user' && role !== 'ai') {
      throw new ValidationError(`history[${index}].role must be "user" or "ai".`);
    }
    return {
      role,
      text: ensureBoundedString(
        object.text,
        `history[${index}].text`,
        API_LIMITS.MAX_MESSAGE_LENGTH,
      ),
    };
  });
};

export const validateChatRequest = (body: unknown): ChatRequest => {
  const object = ensureObject(body, 'request body');
  return {
    message: ensureBoundedString(
      object.message,
      'message',
      API_LIMITS.MAX_MESSAGE_LENGTH,
    ),
    language: ensureLanguage(object.language) as ChatRequest['language'],
    history: validateHistory(object.history),
  };
};

const SUMMARY_SCOPES: readonly SummaryScope[] = [
  'global',
  'incidents',
  'crowd',
  'sustainability',
  'accessibility',
  'volunteers',
];

export const validateSummaryRequest = (body: unknown): SummaryRequest => {
  const object = ensureObject(body, 'request body');
  const scope = object.scope;
  if (!SUMMARY_SCOPES.includes(scope as SummaryScope)) {
    throw new ValidationError('"scope" must be a recognised summary scope.');
  }
  const data = ensureObject(object.data, 'data');
  if (Object.keys(data).length > API_LIMITS.MAX_SUMMARY_DATA_FIELDS) {
    throw new ValidationError(`"data" must not exceed ${API_LIMITS.MAX_SUMMARY_DATA_FIELDS} fields.`);
  }
  return {
    scope: scope as SummaryScope,
    language: ensureLanguage(object.language) as SummaryRequest['language'],
    data,
  };
};

export const validateNavigationRequest = (body: unknown): NavigationRequest => {
  const object = ensureObject(body, 'request body');
  return {
    query: ensureBoundedString(
      object.query,
      'query',
      API_LIMITS.MAX_NAVIGATION_QUERY_LENGTH,
    ),
    language: ensureLanguage(object.language) as NavigationRequest['language'],
    accessibility: typeof object.accessibility === 'boolean' && object.accessibility,
  };
};

export const validateTranslateRequest = (body: unknown): TranslateRequest => {
  const object = ensureObject(body, 'request body');
  return {
    text: ensureBoundedString(
      object.text,
      'text',
      API_LIMITS.MAX_TRANSLATE_LENGTH,
    ),
    targetLanguage: ensureLanguage(
      object.targetLanguage,
    ) as TranslateRequest['targetLanguage'],
    context: ensureBoundedString(
      object.context,
      'context',
      API_LIMITS.MAX_NAVIGATION_QUERY_LENGTH,
      0,
    ),
  };
};

export const validateRecommendRequest = (body: unknown): RecommendRequest => {
  const object = ensureObject(body, 'request body');
  const data = ensureObject(object.data, 'data');
  if (Object.keys(data).length > API_LIMITS.MAX_SUMMARY_DATA_FIELDS) {
    throw new ValidationError(`"data" must not exceed ${API_LIMITS.MAX_SUMMARY_DATA_FIELDS} fields.`);
  }
  return {
    scenario: ensureBoundedString(
      object.scenario,
      'scenario',
      API_LIMITS.MAX_RECOMMEND_SCENARIO_LENGTH,
    ),
    language: ensureLanguage(object.language) as RecommendRequest['language'],
    data,
  };
};
