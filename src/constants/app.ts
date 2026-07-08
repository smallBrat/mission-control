/**
 * Application-wide runtime constants.
 * Centralized so timeouts and intervals are never scattered as magic numbers.
 */

export const TOAST_DURATION_MS = 4000;

export const CLOCK_UPDATE_INTERVAL_MS = 1000;

export const COPYRIGHT_NOTICE = '© 2026 FIFA Operations';

/**
 * --- Security constants ---
 * Bounded limits enforce the "Request Size Limits" and "maximum prompt length"
 * requirements from parameters/02_security.md. Centralised here so every trust
 * boundary reuses identical thresholds instead of duplicating magic numbers.
 */
export const SECURITY_LIMITS = {
  /** Maximum characters accepted for an operator query to the intelligence core. */
  MAX_USER_MESSAGE_LENGTH: 500,
  /** Maximum characters accepted for a registry search query. */
  MAX_SEARCH_QUERY_LENGTH: 100,
  /** Maximum characters permitted for any single rendered AI text field. */
  MAX_AI_TEXT_LENGTH: 600,
  /** Maximum characters permitted for a structured AI card field. */
  MAX_AI_CARD_FIELD_LENGTH: 200,
} as const;

/** Safe, generic fallback shown when the AI service cannot fulfil a request. */
export const AI_FALLBACK_MESSAGE =
  'Operational query received. Cross-referencing live telemetry, incident logs, and volunteer deployment matrices to formulate a response.';

/** Safe response returned when a prompt-injection attempt is detected. */
export const AI_INJECTION_REFUSED_MESSAGE =
  'Request rejected: unauthorised instruction override attempt detected. Operational constraints cannot be modified via the query channel.';

