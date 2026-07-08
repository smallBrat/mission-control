/**
 * In-memory response cache (parameters/03_efficiency.md — "AI Response
 * Caching": cache only data that changes infrequently and is expensive to
 * compute; clear invalidation strategy; never allow stale data to persist
 * indefinitely).
 *
 * A bounded LRU-ish map keyed by a stable hash of the request payload. Entries
 * expire after TTL. Only GET-equivalent idempotent AI calls (translation of
 * static text, summaries of unchanged snapshots) are cached; conversational
 * chat is never cached.
 */
import { SERVER_CONFIG } from '../config';

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const MAX_ENTRIES = 64;

const entries = new Map<string, CacheEntry<unknown>>();

/**
 * Stable, order-independent hash of a JSON-serialisable payload. Object key
 * order is normalised so semantically identical requests share a cache slot.
 */
export const buildCacheKey = (payload: unknown): string => {
  const normalised = JSON.stringify(sortKeys(payload));
  let hash = 0;
  for (let index = 0; index < normalised.length; index += 1) {
    hash = (hash << 5) - hash + normalised.charCodeAt(index);
    hash |= 0;
  }
  return `k${hash}`;
};

const sortKeys = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(sortKeys);
  }
  if (value && typeof value === 'object') {
    const object = value as Record<string, unknown>;
    return Object.keys(object)
      .sort()
      .reduce<Record<string, unknown>>((sorted, key) => {
        sorted[key] = sortKeys(object[key]);
        return sorted;
      }, {});
  }
  return value;
};

/** Read a cached value or undefined when absent/expired. */
export const readCache = <T>(key: string): T | undefined => {
  const entry = entries.get(key);
  if (!entry) {
    return undefined;
  }
  if (entry.expiresAt < Date.now()) {
    entries.delete(key);
    return undefined;
  }
  // Re-insert to mark as most-recently-used (Map preserves insertion order).
  entries.delete(key);
  entries.set(key, entry);
  return entry.value as T;
};

/** Store a value, evicting the oldest entry when the bound is exceeded. */
export const writeCache = <T>(key: string, value: T): void => {
  if (entries.size >= MAX_ENTRIES) {
    const oldestKey = entries.keys().next().value;
    if (oldestKey) {
      entries.delete(oldestKey);
    }
  }
  entries.set(key, {
    value,
    expiresAt: Date.now() + SERVER_CONFIG.cacheTtlMs,
  });
};

/** Remove every entry (tests / resets). */
export const clearResponseCache = (): void => {
  entries.clear();
};
