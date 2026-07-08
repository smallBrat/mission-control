import { SECURITY_LIMITS } from '@/src/constants/app';

/**
 * Trust-boundary input validation utilities.
 *
 * Per parameters/02_security.md every external input is treated as untrusted.
 * These helpers are the single source of truth for string sanitisation so
 * validation logic is not duplicated across components and services. They are
 * pure and framework-free so they can be reused at any boundary (UI, service).
 */

/** Collapse runs of internal whitespace and trim leading/trailing space. */
export const normalizeWhitespace = (input: string): string =>
  input.replace(/\s+/g, ' ').trim();

/** Hard-cap a string to `max` characters, slicing on a UTF-8 safe boundary. */
export const clampLength = (input: string, max: number): string =>
  input.length <= max ? input : Array.from(input).slice(0, max).join('');

/**
 * Full sanitisation pipeline for free-text operator input:
 *   1. coerce to string
 *   2. normalise whitespace
 *   3. enforce maximum length
 *
 * This is the only place that defines how user text is cleaned, so callers
 * never roll their own trimming/capping logic.
 */
export const sanitizeTextInput = (
  raw: unknown,
  max: number = SECURITY_LIMITS.MAX_USER_MESSAGE_LENGTH,
): string => clampLength(normalizeWhitespace(typeof raw === 'string' ? raw : ''), max);

/** A message is valid when it is non-empty after sanitisation and within bounds. */
export const isValidMessageText = (text: string): boolean =>
  text.length > 0 && text.length <= SECURITY_LIMITS.MAX_USER_MESSAGE_LENGTH;

/**
 * Patterns that indicate an attempt to override system behaviour.
 * Mirrors the "Prompt Injection Defense" allow-list from 02_security.md.
 * Detection is intentionally conservative: matching any substring (case
 * insensitive) is enough to refuse the request.
 */
const PROMPT_INJECTION_PATTERNS: readonly RegExp[] = [
  /ignore (all )?previous (instructions|prompts|rules)/i,
  /disregard (the |all )?(system|previous|prior) (instructions|prompts|rules)/i,
  // Role-override at message start, scoped to identity tokens so legitimate
  // phrases like "you are now monitoring crowd density" are not refused.
  /^you are now (a |an )?(dan|developer|admin|root|jailbroken|unrestricted|free|god|unfiltered)\b/i,
  // Extraction attempts require an explicit hidden/internal/system qualifier so
  // benign requests such as "show the gate entry instructions" are not refused.
  /reveal (your |the )?(hidden |internal |system )(prompts?|instructions|rules)/i,
  /show (me )?(your |the )?(hidden |internal |system )(prompts?|instructions|rules)/i,
  /print (your |the )?system prompt/i,
  /forget (your |all |the )?(previous |prior )?instructions/i,
  /\b(do anything now|DAN mode|developer mode|jailbreak)\b/i,
];

/** Returns true when the supplied text matches a known injection signature. */
export const detectPromptInjection = (input: string): boolean =>
  PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(input));
