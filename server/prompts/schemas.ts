/**
 * Centralised JSON response schemas (parameters/02_security.md — "AI Output
 * Validation": JSON schema validation; parameters/03_efficiency.md — only
 * request JSON where appropriate).
 *
 * These are passed to Gemini as `responseSchema` alongside
 * `responseMimeType: 'application/json'` so the model returns structured
 * output. The service layer STILL validates the parsed result independently,
 * because AI output is never trusted (parameters/02_security.md — "AI Output
 * Sanitization").
 */
import { Type } from '@google/genai';

/** Density snapshot optionally attached to a chat reply. */
export const chatResponseSchema = {
  type: Type.OBJECT,
  properties: {
    text: {
      type: Type.STRING,
      description: 'The conversational reply to the operator.',
    },
    card: {
      type: Type.OBJECT,
      description: 'Optional crowd-density snapshot. Omit for non-crowd questions.',
      properties: {
        peakDensity: { type: Type.STRING },
        suggestedAction: { type: Type.STRING },
        subText1: { type: Type.STRING },
        subText2: { type: Type.STRING },
      },
    },
  },
  required: ['text'],
} as const;

export const summaryResponseSchema = {
  type: Type.OBJECT,
  properties: {
    executiveSummary: { type: Type.STRING },
    keyRisks: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    recommendations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    priorityActions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: ['executiveSummary', 'keyRisks', 'recommendations', 'priorityActions'],
} as const;

export const navigationResponseSchema = {
  type: Type.OBJECT,
  properties: {
    routeSummary: { type: Type.STRING },
    steps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    accessibilityNotes: { type: Type.STRING },
    estimatedTime: { type: Type.STRING },
  },
  required: ['routeSummary', 'steps', 'accessibilityNotes', 'estimatedTime'],
} as const;

export const translateResponseSchema = {
  type: Type.OBJECT,
  properties: {
    translatedText: { type: Type.STRING },
  },
  required: ['translatedText'],
} as const;

export const recommendResponseSchema = {
  type: Type.OBJECT,
  properties: {
    recommendations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    rationale: { type: Type.STRING },
    priorityActions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: ['recommendations', 'rationale', 'priorityActions'],
} as const;
