import { describe, it, expect, beforeEach, vi } from 'vitest';
import type { AddressInfo } from 'node:net';
import { buildApp } from '../app';
import { resetRateLimit } from '../lib/rateLimit';

// Mock the Gemini service so route tests never reach the network or a live key
// (parameters/04_testing.md — mock external systems, keep validation real).
vi.mock('../services/geminiService', () => ({
  chat: vi.fn().mockResolvedValue({ text: 'Mocked reply.' }),
  summarize: vi.fn().mockResolvedValue({
    executiveSummary: 'Mocked summary.',
    keyRisks: [],
    recommendations: [],
    priorityActions: [],
  }),
  navigate: vi.fn().mockResolvedValue({
    routeSummary: 'Mocked route.',
    steps: ['Step one'],
    accessibilityNotes: 'Step-free.',
    estimatedTime: '~5 min',
  }),
  translate: vi.fn().mockResolvedValue({ translatedText: 'Traducción simulada.' }),
  recommend: vi.fn().mockResolvedValue({
    recommendations: ['Mocked recommendation'],
    rationale: 'Mocked rationale.',
    priorityActions: [],
  }),
}));

import * as geminiService from '../services/geminiService';

const startServer = () => {
  const app = buildApp();
  const server = app.listen(0);
  const { port } = server.address() as AddressInfo;
  return {
    base: `http://127.0.0.1:${port}`,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
};

const post = async (base: string, path: string, body: unknown) => {
  const response = await fetch(`${base}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  const json = await response.json().catch(() => null);
  return { status: response.status, body: json, headers: response.headers };
};

describe('AI routes', () => {
  let server: { base: string; close: () => Promise<void> };

  beforeEach(async () => {
    resetRateLimit();
    vi.clearAllMocks();
    server = startServer();
  });

  it('should_report_health', async () => {
    const response = await fetch(`${server.base}/api/health`);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: 'ok' });
    await server.close();
  });

  it('should_set_security_headers', async () => {
    const response = await fetch(`${server.base}/api/health`);
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(response.headers.get('x-frame-options')).toBe('DENY');
    await server.close();
  });

  it('should_return_a_chat_reply_on_a_valid_request', async () => {
    const { status, body } = await post(server.base, '/api/chat', {
      message: 'crowd density?',
      language: 'en',
      history: [],
    });
    expect(status).toBe(200);
    expect(body).toEqual({ text: 'Mocked reply.' });
    expect(geminiService.chat).toHaveBeenCalledTimes(1);
    await server.close();
  });

  it('should_reject_a_chat_request_with_a_missing_message', async () => {
    const { status, body } = await post(server.base, '/api/chat', {
      language: 'en',
      history: [],
    });
    expect(status).toBe(400);
    expect(body.error).toBeDefined();
    expect(geminiService.chat).not.toHaveBeenCalled();
    await server.close();
  });

  it('should_reject_a_chat_request_with_an_invalid_language', async () => {
    const { status } = await post(server.base, '/api/chat', {
      message: 'hi',
      language: 'xx',
      history: [],
    });
    expect(status).toBe(400);
    await server.close();
  });

  it('should_reject_an_oversized_chat_message', async () => {
    const { status } = await post(server.base, '/api/chat', {
      message: 'x'.repeat(501),
      language: 'en',
      history: [],
    });
    expect(status).toBe(400);
    await server.close();
  });

  it('should_reject_a_malformed_json_body', async () => {
    const { status, body } = await post(server.base, '/api/chat', '{ not json');
    expect(status).toBe(400);
    expect(body.error).toBe('Malformed request body.');
    await server.close();
  });

  it('should_return_a_summary_on_a_valid_request', async () => {
    const { status, body } = await post(server.base, '/api/summary', {
      scope: 'global',
      language: 'en',
      data: { venues: 6 },
    });
    expect(status).toBe(200);
    expect(body.executiveSummary).toBe('Mocked summary.');
    await server.close();
  });

  it('should_reject_a_summary_request_with_an_invalid_scope', async () => {
    const { status } = await post(server.base, '/api/summary', {
      scope: 'unknown',
      language: 'en',
      data: {},
    });
    expect(status).toBe(400);
    await server.close();
  });

  it('should_return_navigation_guidance_on_a_valid_request', async () => {
    const { status, body } = await post(server.base, '/api/navigation', {
      query: 'How do I reach Gate C?',
      language: 'en',
      accessibility: true,
    });
    expect(status).toBe(200);
    expect(body.routeSummary).toBe('Mocked route.');
    expect(body.steps).toEqual(['Step one']);
    await server.close();
  });

  it('should_reject_a_navigation_request_with_a_missing_query', async () => {
    const { status } = await post(server.base, '/api/navigation', {
      language: 'en',
      accessibility: false,
    });
    expect(status).toBe(400);
    await server.close();
  });

  it('should_return_a_translation_on_a_valid_request', async () => {
    const { status, body } = await post(server.base, '/api/translate', {
      text: 'Proceed to Gate C.',
      targetLanguage: 'es',
      context: 'navigation',
    });
    expect(status).toBe(200);
    expect(body.translatedText).toBe('Traducción simulada.');
    await server.close();
  });

  it('should_reject_a_translate_request_with_a_missing_text', async () => {
    const { status } = await post(server.base, '/api/translate', {
      targetLanguage: 'es',
      context: 'navigation',
    });
    expect(status).toBe(400);
    await server.close();
  });

  it('should_return_recommendations_on_a_valid_request', async () => {
    const { status, body } = await post(server.base, '/api/recommend', {
      scenario: 'crowd',
      language: 'en',
      data: { sectors: [] },
    });
    expect(status).toBe(200);
    expect(body.recommendations).toEqual(['Mocked recommendation']);
    await server.close();
  });

  it('should_reject_a_recommend_request_with_a_missing_scenario', async () => {
    const { status } = await post(server.base, '/api/recommend', {
      language: 'en',
      data: {},
    });
    expect(status).toBe(400);
    await server.close();
  });
});
