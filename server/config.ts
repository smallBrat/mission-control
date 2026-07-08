/**
 * Server configuration (parameters/02_security.md — "Environment Variables" &
 * "Secret Management"; parameters/03_efficiency.md — no repeated init).
 *
 * Reads GEMINI_API_KEY from the environment via dotenv. The key never leaves
 * this module's scope — it is injected into the singleton Gemini client and is
 * never logged, never serialized, never sent to the client.
 *
 * Validation is lazy: importing this module (e.g. in tests) does NOT throw.
 * `requireGeminiApiKey()` / server startup fail fast when the key is actually
 * needed, satisfying the "fail fast if critical secrets are missing" rule
 * without breaking test isolation.
 */
import 'dotenv/config';

const parsePort = (raw: string | undefined, fallback: number): number => {
  const parsed = Number.parseInt(raw ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const parsePositiveInt = (raw: string | undefined, fallback: number): number => {
  const parsed = Number.parseInt(raw ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const SERVER_CONFIG = {
  port: parsePort(process.env.PORT, 3001),
  /** Gemini model — flash for low latency / low cost on a hackathon budget. */
  geminiModel: process.env.GEMINI_MODEL ?? 'gemini-2.0-flash',
  // Prefer GEMINI_API_KEY, falling back to GOOGLE_API_KEY (the AI Studio
  // convention, which the @google/genai SDK also auto-detects). Either name is
  // accepted so the provided key works regardless of how it was injected.
  geminiApiKey:
    process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim() || '',
  /** Per-request Gemini timeout (ms). */
  geminiTimeoutMs: parsePositiveInt(process.env.GEMINI_TIMEOUT_MS, 20000),
  /** Maximum request body size accepted by Express. */
  maxBodyBytes: parsePositiveInt(process.env.MAX_BODY_BYTES, 65536),
  /** In-memory response cache TTL (ms). */
  cacheTtlMs: parsePositiveInt(process.env.CACHE_TTL_MS, 60000),
  /** Rate limit: max requests per window per client. */
  rateLimitMax: parsePositiveInt(process.env.RATE_LIMIT_MAX, 40),
  /** Rate limit window (ms). */
  rateLimitWindowMs: parsePositiveInt(process.env.RATE_LIMIT_WINDOW_MS, 60000),
  /** Comma-separated allowed CORS origins. Empty = same-origin only. */
  corsOrigins: (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0),
  /** Absolute path to a production build to serve statically (optional). */
  staticDir: process.env.STATIC_DIR ?? '',
} as const;

export type ServerConfig = typeof SERVER_CONFIG;

/**
 * Fail fast when the key is actually required. AI Studio injects it at runtime;
 * locally it comes from .env (gitignored). Tests never call this — they inject
 * a stub runner directly.
 */
export const requireGeminiApiKey = (): string => {
  if (!SERVER_CONFIG.geminiApiKey) {
    throw new Error(
      'GEMINI_API_KEY (or GOOGLE_API_KEY) is not set. Configure it in .env (see .env.example).',
    );
  }
  return SERVER_CONFIG.geminiApiKey;
};
