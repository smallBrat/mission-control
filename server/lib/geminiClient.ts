/**
 * Reusable Gemini client (parameters/03_efficiency.md — "Reuse Gemini client,
 * avoid repeated initialization"; parameters/02_security.md — "API Key
 * Protection"; parameters/04_testing.md — "Dependency Injection").
 *
 * The GoogleGenAI client is constructed once and shared by every service.
 * `generateContentWithRetry` enforces a per-request timeout via AbortSignal and
 * retries exactly once on a transient failure (network error or timeout),
 * never retrying on deterministic validation/permission errors.
 *
 * The client is injectable for tests: `createGeminiRunner` accepts any object
 * shaped like the `Models` surface so unit tests pass a stub and never reach the
 * live API (parameters/04_testing.md — "Never depend on live API during tests").
 */
import { GoogleGenAI } from '@google/genai';
import type {
  GenerateContentConfig,
  GenerateContentParameters,
  GenerateContentResponse,
} from '@google/genai';
import { requireGeminiApiKey, SERVER_CONFIG } from '../config';

export interface GeminiRunner {
  generateContent(
    params: GenerateContentParameters,
  ): Promise<GenerateContentResponse>;
}

/** The minimal Models surface the runner depends on (keeps the stub tiny). */
interface ModelsLike {
  generateContent(
    params: GenerateContentParameters,
  ): Promise<GenerateContentResponse>;
}

/** Build a runner around a `GoogleGenAI` (or test stub) models surface. */
export const createGeminiRunner = (models: ModelsLike): GeminiRunner => ({
  generateContent: (params) => models.generateContent(params),
});

let sharedRunner: GeminiRunner | null = null;

/**
 * Lazily-initialized singleton runner backed by a real GoogleGenAI client.
 * Reused across all requests so the client is never reconstructed.
 */
export const getGeminiRunner = (): GeminiRunner => {
  if (sharedRunner) {
    return sharedRunner;
  }
  const client = new GoogleGenAI({ apiKey: requireGeminiApiKey() });
  sharedRunner = createGeminiRunner(client.models);
  return sharedRunner;
};

/** Replace the singleton runner (tests inject a stub here). */
export const setGeminiRunnerForTest = (runner: GeminiRunner | null): void => {
  sharedRunner = runner;
};

const isAbortError = (error: unknown): boolean =>
  error instanceof DOMException && error.name === 'AbortError';

/**
 * Transient = network/timeout/5xx-style. Non-transient (4xx, validation,
 * permission) must NOT be retried — retrying a bad request wastes quota.
 * The @google/genai SDK throws `APIError` with a status for HTTP failures.
 */
const isTransient = (error: unknown): boolean => {
  if (isAbortError(error)) {
    return true;
  }
  const status = (error as { status?: number } | null)?.status;
  if (typeof status === 'number') {
    return status >= 500 || status === 408 || status === 429;
  }
  // Unknown shape with no status: treat as transient (network blip) so the
  // single retry can recover, matching the "retry once on transient failures"
  // requirement.
  return true;
};

const buildConfigWithTimeout = (
  config: GenerateContentConfig,
  timeoutMs: number,
): GenerateContentConfig => ({
  ...config,
  abortSignal: AbortSignal.timeout(timeoutMs),
});

/**
 * Generate content with a hard timeout and a single retry on transient failure.
 * Never retries more than once (parameters/02_security.md — "Retry Policy").
 */
export const generateContentWithRetry = async (
  runner: GeminiRunner,
  params: GenerateContentParameters,
): Promise<GenerateContentResponse> => {
  const timeoutConfig = buildConfigWithTimeout(
    params.config ?? {},
    SERVER_CONFIG.geminiTimeoutMs,
  );
  try {
    return await runner.generateContent({ ...params, config: timeoutConfig });
  } catch (firstError) {
    if (!isTransient(firstError)) {
      throw firstError;
    }
    // Single retry with a fresh AbortSignal (the prior signal already fired).
    return runner.generateContent({
      ...params,
      config: buildConfigWithTimeout(params.config ?? {}, SERVER_CONFIG.geminiTimeoutMs),
    });
  }
};
