import { describe, it, expect, vi } from 'vitest';
import {
  createGeminiRunner,
  generateContentWithRetry,
  type GeminiRunner,
} from './geminiClient';

const params = {
  model: 'gemini-2.0-flash',
  contents: [{ role: 'user' as const, parts: [{ text: 'hi' }] }],
};

const runnerReturning = (text: string): GeminiRunner => ({
  generateContent: vi.fn().mockResolvedValue({ text }),
});

const runnerRejecting = (error: unknown): GeminiRunner => ({
  generateContent: vi.fn().mockRejectedValue(error),
});

describe('generateContentWithRetry', () => {
  it('should_return_the_response_on_success', async () => {
    const runner = runnerReturning('{"text":"ok"}');
    const response = await generateContentWithRetry(runner, params);
    expect(runner.generateContent).toHaveBeenCalledTimes(1);
    expect((response as { text: string }).text).toBe('{"text":"ok"}');
  });

  it('should_retry_once_on_a_transient_network_error_then_succeed', async () => {
    const runner: GeminiRunner = {
      generateContent: vi
        .fn()
        .mockRejectedValueOnce(new Error('network down'))
        .mockResolvedValueOnce({ text: 'recovered' }),
    };
    const response = await generateContentWithRetry(runner, params);
    expect(runner.generateContent).toHaveBeenCalledTimes(2);
    expect((response as { text: string }).text).toBe('recovered');
  });

  it('should_retry_once_on_an_abort_timeout_then_throw', async () => {
    const runner = runnerRejecting(new DOMException('aborted', 'AbortError'));
    await expect(generateContentWithRetry(runner, params)).rejects.toThrow();
    expect(runner.generateContent).toHaveBeenCalledTimes(2);
  });

  it('should_retry_once_on_a_5xx_status_then_throw', async () => {
    const error = Object.assign(new Error('server error'), { status: 503 });
    const runner = runnerRejecting(error);
    await expect(generateContentWithRetry(runner, params)).rejects.toThrow();
    expect(runner.generateContent).toHaveBeenCalledTimes(2);
  });

  it('should_not_retry_on_a_non_transient_4xx_error', async () => {
    const error = Object.assign(new Error('bad request'), { status: 400 });
    const runner = runnerRejecting(error);
    await expect(generateContentWithRetry(runner, params)).rejects.toThrow();
    expect(runner.generateContent).toHaveBeenCalledTimes(1);
  });

  it('should_attach_an_abort_signal_to_the_request_config', async () => {
    const runner = runnerReturning('{}');
    await generateContentWithRetry(runner, params);
    const call = (runner.generateContent as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(call.config?.abortSignal).toBeInstanceOf(AbortSignal);
  });
});

describe('createGeminiRunner', () => {
  it('should_delegate_generate_content_to_the_models_surface', async () => {
    const models = { generateContent: vi.fn().mockResolvedValue({ text: 'x' }) };
    const runner = createGeminiRunner(models);
    await runner.generateContent(params);
    expect(models.generateContent).toHaveBeenCalledWith(params);
  });
});
