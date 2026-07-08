import { describe, it, expect, beforeEach, vi } from 'vitest';
import type { GeminiRunner } from '../lib/geminiClient';
import { clearResponseCache } from '../lib/responseCache';
import * as geminiService from './geminiService';
import { FALLBACKS } from './geminiService';

const runnerReturning = (text: string): GeminiRunner => ({
  generateContent: vi.fn().mockResolvedValue({ text }),
});

const runnerRejecting = (error: unknown): GeminiRunner => ({
  generateContent: vi.fn().mockRejectedValue(error),
});

const chatRequest = {
  message: 'crowd density?',
  language: 'en' as const,
  history: [],
};

const summaryRequest = {
  scope: 'global' as const,
  language: 'en' as const,
  data: { venues: 6 },
};

const navigationRequest = {
  query: 'How do I reach Gate C?',
  language: 'en' as const,
  accessibility: false,
};

const translateRequest = {
  text: 'Proceed to Gate C.',
  targetLanguage: 'es' as const,
  context: 'navigation',
};

const recommendRequest = {
  scenario: 'crowd',
  language: 'en' as const,
  data: { sectors: [{ density: 'Critical' }] },
};

describe('geminiService — chat', () => {
  it('should_return_the_text_reply_from_gemini', async () => {
    const runner = runnerReturning(JSON.stringify({ text: 'Gate B is nominal.' }));
    const result = await geminiService.chat(chatRequest, runner);
    expect(result.text).toBe('Gate B is nominal.');
    expect(result.card).toBeUndefined();
  });

  it('should_return_a_validated_density_card_when_present', async () => {
    const runner = runnerReturning(
      JSON.stringify({
        text: 'Crowd modelling updated.',
        card: {
          peakDensity: 'Moderate',
          suggestedAction: 'Monitor',
          subText1: 'Peak T+12',
          subText2: 'Hold throughput.',
        },
      }),
    );
    const result = await geminiService.chat(chatRequest, runner);
    expect(result.card?.peakDensity).toBe('Moderate');
  });

  it('should_drop_a_malformed_card_but_keep_text', async () => {
    const runner = runnerReturning(
      JSON.stringify({ text: 'Crowd updated.', card: { peakDensity: '' } }),
    );
    const result = await geminiService.chat(chatRequest, runner);
    expect(result.text).toBe('Crowd updated.');
    expect(result.card).toBeUndefined();
  });

  it('should_tolerate_json_wrapped_in_markdown_fences', async () => {
    const runner = runnerReturning('```json\n{"text":"Fenced reply."}\n```');
    const result = await geminiService.chat(chatRequest, runner);
    expect(result.text).toBe('Fenced reply.');
  });

  it('should_fallback_when_gemini_returns_malformed_json', async () => {
    const runner = runnerReturning('not json at all');
    const result = await geminiService.chat(chatRequest, runner);
    expect(result.text).toBe(FALLBACKS.chat);
  });

  it('should_fallback_when_gemini_returns_empty_text', async () => {
    const runner = runnerReturning(JSON.stringify({ text: '' }));
    const result = await geminiService.chat(chatRequest, runner);
    expect(result.text).toBe(FALLBACKS.chat);
  });

  it('should_fallback_when_the_runner_throws', async () => {
    const runner = runnerRejecting(new Error('boom'));
    const result = await geminiService.chat(chatRequest, runner);
    expect(result.text).toBe(FALLBACKS.chat);
  });

  it('should_fallback_on_an_abort_timeout', async () => {
    const runner = runnerRejecting(new DOMException('aborted', 'AbortError'));
    const result = await geminiService.chat(chatRequest, runner);
    expect(result.text).toBe(FALLBACKS.chat);
  });
});

describe('geminiService — summarize', () => {
  const validSummary = JSON.stringify({
    executiveSummary: 'Stable.',
    keyRisks: ['Sector B'],
    recommendations: ['Divert'],
    priorityActions: ['Open Gate C'],
  });

  beforeEach(() => {
    clearResponseCache();
  });

  it('should_return_a_validated_summary', async () => {
    const runner = runnerReturning(validSummary);
    const result = await geminiService.summarize(summaryRequest, runner);
    expect(result.executiveSummary).toBe('Stable.');
    expect(result.keyRisks).toEqual(['Sector B']);
  });

  it('should_fallback_when_gemini_returns_malformed_output', async () => {
    const runner = runnerReturning(JSON.stringify({ executiveSummary: '' }));
    const result = await geminiService.summarize(summaryRequest, runner);
    expect(result.executiveSummary).toBe(FALLBACKS.summary);
    expect(result.keyRisks).toEqual([]);
  });

  it('should_fallback_when_the_runner_throws', async () => {
    const runner = runnerRejecting(new Error('down'));
    const result = await geminiService.summarize(summaryRequest, runner);
    expect(result.executiveSummary).toBe(FALLBACKS.summary);
  });

  it('should_cache_identical_requests_and_call_gemini_once', async () => {
    const runner = runnerReturning(validSummary);
    await geminiService.summarize(summaryRequest, runner);
    await geminiService.summarize(summaryRequest, runner);
    expect(runner.generateContent).toHaveBeenCalledTimes(1);
  });

  it('should_not_cache_different_requests', async () => {
    const runner = runnerReturning(validSummary);
    await geminiService.summarize(summaryRequest, runner);
    await geminiService.summarize({ ...summaryRequest, data: { venues: 7 } }, runner);
    expect(runner.generateContent).toHaveBeenCalledTimes(2);
  });
});

describe('geminiService — navigate', () => {
  const validNavigation = JSON.stringify({
    routeSummary: 'Via Gate C.',
    steps: ['Go to Gate C', 'Turn right'],
    accessibilityNotes: 'Step-free.',
    estimatedTime: '~5 min',
  });

  beforeEach(() => {
    clearResponseCache();
  });

  it('should_return_validated_navigation_guidance', async () => {
    const runner = runnerReturning(validNavigation);
    const result = await geminiService.navigate(navigationRequest, runner);
    expect(result.routeSummary).toBe('Via Gate C.');
    expect(result.steps).toHaveLength(2);
  });

  it('should_fallback_when_output_is_malformed', async () => {
    const runner = runnerReturning(JSON.stringify({ routeSummary: 'x' }));
    const result = await geminiService.navigate(navigationRequest, runner);
    expect(result.routeSummary).toBe(FALLBACKS.navigation);
    expect(result.steps).toEqual([]);
  });

  it('should_cache_identical_navigation_requests', async () => {
    const runner = runnerReturning(validNavigation);
    await geminiService.navigate(navigationRequest, runner);
    await geminiService.navigate(navigationRequest, runner);
    expect(runner.generateContent).toHaveBeenCalledTimes(1);
  });
});

describe('geminiService — translate', () => {
  beforeEach(() => {
    clearResponseCache();
  });

  it('should_return_the_translation', async () => {
    const runner = runnerReturning(JSON.stringify({ translatedText: 'Ve a la Puerta C.' }));
    const result = await geminiService.translate(translateRequest, runner);
    expect(result.translatedText).toBe('Ve a la Puerta C.');
  });

  it('should_return_the_original_text_on_malformed_output', async () => {
    const runner = runnerReturning(JSON.stringify({ translatedText: '' }));
    const result = await geminiService.translate(translateRequest, runner);
    expect(result.translatedText).toBe(translateRequest.text);
  });

  it('should_return_the_original_text_when_the_runner_throws', async () => {
    const runner = runnerRejecting(new Error('down'));
    const result = await geminiService.translate(translateRequest, runner);
    expect(result.translatedText).toBe(translateRequest.text);
  });

  it('should_cache_identical_translation_requests', async () => {
    const runner = runnerReturning(JSON.stringify({ translatedText: 'x' }));
    await geminiService.translate(translateRequest, runner);
    await geminiService.translate(translateRequest, runner);
    expect(runner.generateContent).toHaveBeenCalledTimes(1);
  });
});

describe('geminiService — recommend', () => {
  const validRecommend = JSON.stringify({
    recommendations: ['Divert flow'],
    rationale: 'Sector B is critical.',
    priorityActions: ['Deploy marshals'],
  });

  beforeEach(() => {
    clearResponseCache();
  });

  it('should_return_validated_recommendations', async () => {
    const runner = runnerReturning(validRecommend);
    const result = await geminiService.recommend(recommendRequest, runner);
    expect(result.rationale).toBe('Sector B is critical.');
    expect(result.recommendations).toEqual(['Divert flow']);
  });

  it('should_fallback_when_output_is_malformed', async () => {
    const runner = runnerReturning(JSON.stringify({ rationale: '' }));
    const result = await geminiService.recommend(recommendRequest, runner);
    expect(result.rationale).toBe(FALLBACKS.recommend);
    expect(result.recommendations).toEqual([]);
  });

  it('should_cache_identical_recommend_requests', async () => {
    const runner = runnerReturning(validRecommend);
    await geminiService.recommend(recommendRequest, runner);
    await geminiService.recommend(recommendRequest, runner);
    expect(runner.generateContent).toHaveBeenCalledTimes(1);
  });
});
