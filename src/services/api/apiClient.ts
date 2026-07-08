/**
 * Frontend API client (parameters/01_code_quality.md — business logic lives in
 * a service, not components; parameters/03_efficiency.md — abort slow requests,
 * request cancellation; parameters/02_security.md — never send secrets).
 *
 * A thin fetch wrapper that POSTs JSON to the Express Gemini proxy with a hard
 * timeout, parses the typed response, and throws a single typed error on any
 * failure. No API key ever lives in the browser — the browser only ever calls
 * same-origin /api routes that the proxy owns.
 */
import type {
  ApiError,
  ChatRequest,
  ChatResponse,
  NavigationRequest,
  NavigationResponse,
  RecommendRequest,
  RecommendResponse,
  SummaryRequest,
  SummaryResponse,
  TranslateRequest,
  TranslateResponse,
} from '@/shared/apiContract';

const DEFAULT_TIMEOUT_MS = 25000;

/** Typed error for every API failure (parameters/01_code_quality.md). */
export class ApiClientError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
  }
}

/**
 * Base URL for /api calls. Empty in dev (Vite proxies /api) and in production
 * when the Express server serves both the SPA and /api from one origin.
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

const parseResponseBody = async <T>(
  response: Response,
): Promise<T> => {
  const text = await response.text();
  if (text.length === 0) {
    throw new ApiClientError('Empty response from server.', response.status);
  }
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new ApiClientError('Malformed response from server.', response.status);
  }
};

const postJson = async <T>(
  path: string,
  body: unknown,
  options: { timeoutMs?: number; signal?: AbortSignal } = {},
): Promise<T> => {
  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  // Honour an external abort (e.g. component unmount) by linking it to the
  // local controller so either source cancels the request.
  const onExternalAbort = () => controller.abort();
  options.signal?.addEventListener('abort', onExternalAbort);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) {
      const errorBody = await parseResponseBody<ApiError>(response).catch(
        () => ({ error: 'Request failed.' }),
      );
      throw new ApiClientError(errorBody.error, response.status);
    }
    return parseResponseBody<T>(response);
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiClientError('Request timed out or was cancelled.', 408);
    }
    throw new ApiClientError('Network error reaching the intelligence core.', 0);
  } finally {
    clearTimeout(timeoutId);
    options.signal?.removeEventListener('abort', onExternalAbort);
  }
};

/** Typed AI API surface — one method per backend endpoint. */
export const aiApi = {
  chat: (request: ChatRequest, signal?: AbortSignal) =>
    postJson<ChatResponse>('/api/chat', request, { signal }),
  summarize: (request: SummaryRequest, signal?: AbortSignal) =>
    postJson<SummaryResponse>('/api/summary', request, { signal }),
  navigate: (request: NavigationRequest, signal?: AbortSignal) =>
    postJson<NavigationResponse>('/api/navigation', request, { signal }),
  translate: (request: TranslateRequest, signal?: AbortSignal) =>
    postJson<TranslateResponse>('/api/translate', request, { signal }),
  recommend: (request: RecommendRequest, signal?: AbortSignal) =>
    postJson<RecommendResponse>('/api/recommend', request, { signal }),
};
