/**
 * Observable security event log (parameters/02_security.md — "Observable Security
 * Events" + "Security Monitoring").
 *
 * Security posture is improved by making security-relevant events observable
 * WITHOUT recording sensitive data. Only the event *type* and a timestamp are
 * captured — never user payloads, prompts, tokens, or PII. This satisfies the
 * "Sensitive Logging Policy" (never log full AI prompts / personal identifiers).
 */

export type SecurityEventType =
  | 'prompt_injection_blocked'
  | 'oversized_input_rejected'
  | 'empty_input_rejected'
  | 'invalid_ai_output_rejected'
  | 'search_query_clamped';

export interface SecurityEvent {
  readonly type: SecurityEventType;
  readonly timestamp: number;
}

const MAX_EVENTS = 50;

const events: SecurityEvent[] = [];

/** Record a security event. No caller-supplied payload is ever stored. */
export const logSecurityEvent = (type: SecurityEventType): void => {
  events.push({ type, timestamp: Date.now() });
  if (events.length > MAX_EVENTS) {
    events.shift();
  }
};

/** Read-only snapshot of recorded events (most-recent last). */
export const getSecurityEvents = (): readonly SecurityEvent[] =>
  [...events];

/** Count of events of a given type — useful for monitoring/alerting surfaces. */
export const countSecurityEvents = (type: SecurityEventType): number =>
  events.filter((event) => event.type === type).length;

/** Clear the buffer (used by tests / resets). */
export const clearSecurityEvents = (): void => {
  events.length = 0;
};
