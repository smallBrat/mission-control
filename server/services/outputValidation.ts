/**
 * AI output validation (parameters/02_security.md — "AI Output Validation" &
 * "AI Output Sanitization": validate required fields, max length, enum values;
 * reject malformed responses; strip hallucinated extra fields; provide
 * fallback). Per parameters/02_security.md the model is never authoritative.
 */
import { API_LIMITS } from '@/shared/apiContract';
import type {
  ChatResponse,
  DensityCard,
  NavigationResponse,
  RecommendResponse,
  SummaryResponse,
  TranslateResponse,
} from '@/shared/apiContract';

const isString = (value: unknown): value is string => typeof value === 'string';

const boundedString = (value: unknown, maxLength: number): string | null => {
  if (!isString(value) || value.length === 0) {
    return null;
  }
  return value.length > maxLength ? value.slice(0, maxLength) : value;
};

const boundedStringArray = (value: unknown, maxLength: number): string[] => {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .slice(0, API_LIMITS.MAX_ARRAY_ITEMS)
    .map((item) => boundedString(item, maxLength))
    .filter((item): item is string => item !== null);
};

const validateDensityCard = (value: unknown): DensityCard | null => {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const object = value as Record<string, unknown>;
  const peakDensity = boundedString(object.peakDensity, API_LIMITS.MAX_STRING_FIELD_LENGTH);
  const suggestedAction = boundedString(
    object.suggestedAction,
    API_LIMITS.MAX_STRING_FIELD_LENGTH,
  );
  const subText1 = boundedString(object.subText1, API_LIMITS.MAX_STRING_FIELD_LENGTH);
  const subText2 = boundedString(object.subText2, API_LIMITS.MAX_STRING_FIELD_LENGTH);
  if (!peakDensity || !suggestedAction || !subText1 || !subText2) {
    return null;
  }
  // Explicit reconstruction strips any hallucinated extra fields.
  return { peakDensity, suggestedAction, subText1, subText2 };
};

/** Parse + validate a chat response. Falls back to plain text on any defect. */
export const validateChatOutput = (raw: unknown): ChatResponse => {
  if (typeof raw !== 'object' || raw === null) {
    return { text: '' };
  }
  const object = raw as Record<string, unknown>;
  const text = boundedString(object.text, API_LIMITS.MAX_STRING_FIELD_LENGTH);
  if (!text) {
    return { text: '' };
  }
  const card = validateDensityCard(object.card);
  return card ? { text, card } : { text };
};

export const validateSummaryOutput = (raw: unknown): SummaryResponse | null => {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }
  const object = raw as Record<string, unknown>;
  const executiveSummary = boundedString(
    object.executiveSummary,
    API_LIMITS.MAX_STRING_FIELD_LENGTH,
  );
  if (!executiveSummary) {
    return null;
  }
  return {
    executiveSummary,
    keyRisks: boundedStringArray(object.keyRisks, API_LIMITS.MAX_STRING_FIELD_LENGTH),
    recommendations: boundedStringArray(
      object.recommendations,
      API_LIMITS.MAX_STRING_FIELD_LENGTH,
    ),
    priorityActions: boundedStringArray(
      object.priorityActions,
      API_LIMITS.MAX_STRING_FIELD_LENGTH,
    ),
  };
};

export const validateNavigationOutput = (
  raw: unknown,
): NavigationResponse | null => {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }
  const object = raw as Record<string, unknown>;
  const routeSummary = boundedString(
    object.routeSummary,
    API_LIMITS.MAX_STRING_FIELD_LENGTH,
  );
  const accessibilityNotes = boundedString(
    object.accessibilityNotes,
    API_LIMITS.MAX_STRING_FIELD_LENGTH,
  );
  const estimatedTime = boundedString(
    object.estimatedTime,
    API_LIMITS.MAX_STRING_FIELD_LENGTH,
  );
  if (!routeSummary || !accessibilityNotes || !estimatedTime) {
    return null;
  }
  const steps = boundedStringArray(object.steps, API_LIMITS.MAX_STRING_FIELD_LENGTH);
  if (steps.length === 0) {
    return null;
  }
  return { routeSummary, steps, accessibilityNotes, estimatedTime };
};

export const validateTranslateOutput = (
  raw: unknown,
): TranslateResponse | null => {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }
  const object = raw as Record<string, unknown>;
  const translatedText = boundedString(
    object.translatedText,
    API_LIMITS.MAX_STRING_FIELD_LENGTH,
  );
  return translatedText ? { translatedText } : null;
};

export const validateRecommendOutput = (
  raw: unknown,
): RecommendResponse | null => {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }
  const object = raw as Record<string, unknown>;
  const rationale = boundedString(object.rationale, API_LIMITS.MAX_STRING_FIELD_LENGTH);
  if (!rationale) {
    return null;
  }
  return {
    rationale,
    recommendations: boundedStringArray(
      object.recommendations,
      API_LIMITS.MAX_STRING_FIELD_LENGTH,
    ),
    priorityActions: boundedStringArray(
      object.priorityActions,
      API_LIMITS.MAX_STRING_FIELD_LENGTH,
    ),
  };
};
