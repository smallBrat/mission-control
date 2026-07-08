/**
 * Basic in-memory rate limiting (parameters/02_security.md — "Rate Limiting" &
 * "Abuse Prevention"). A fixed-window counter per client identifier protects
 * the expensive Gemini endpoints from flooding and quota exhaustion.
 *
 * No external store: this is intentionally lightweight for a hackathon
 * deployment. The window resets on server restart, which is acceptable for a
 * single-instance proxy.
 */
import { SERVER_CONFIG } from '../config';

interface WindowState {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, WindowState>();

export interface RateLimitResult {
  allowed: boolean;
  /** Remaining requests in the current window. */
  remaining: number;
  /** Seconds until the window resets (for the Retry-After header). */
  retryAfterSeconds: number;
}

const identifierFrom = (request: {
  ip?: string;
}): string => request.ip ?? 'unknown';

export const checkRateLimit = (client: {
  ip?: string;
}): RateLimitResult => {
  const identifier = identifierFrom(client);
  const now = Date.now();
  const state = buckets.get(identifier);

  if (!state || state.resetAt <= now) {
    const fresh: WindowState = {
      count: 1,
      resetAt: now + SERVER_CONFIG.rateLimitWindowMs,
    };
    buckets.set(identifier, fresh);
    return {
      allowed: true,
      remaining: SERVER_CONFIG.rateLimitMax - 1,
      retryAfterSeconds: Math.ceil(SERVER_CONFIG.rateLimitWindowMs / 1000),
    };
  }

  state.count += 1;
  const allowed = state.count <= SERVER_CONFIG.rateLimitMax;
  return {
    allowed,
    remaining: Math.max(0, SERVER_CONFIG.rateLimitMax - state.count),
    retryAfterSeconds: Math.max(1, Math.ceil((state.resetAt - now) / 1000)),
  };
};

/** Reset all buckets (tests / resets). */
export const resetRateLimit = (): void => {
  buckets.clear();
};
