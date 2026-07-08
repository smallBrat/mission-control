import { describe, it, expect } from 'vitest';
import {
  ValidationError,
  validateChatRequest,
  validateNavigationRequest,
  validateRecommendRequest,
  validateSummaryRequest,
  validateTranslateRequest,
} from './validators';

const expectValidationError = (fn: () => unknown) => {
  expect(fn).toThrow(ValidationError);
};

describe('validateChatRequest', () => {
  const valid = {
    message: 'crowd density?',
    language: 'en',
    history: [{ role: 'user', text: 'hi' }],
  };

  it('should_accept_a_well_formed_request', () => {
    expect(validateChatRequest(valid)).toEqual(valid);
  });

  it('should_reject_a_non_object_body', () => {
    expectValidationError(() => validateChatRequest(null));
    expectValidationError(() => validateChatRequest('x'));
  });

  it('should_reject_an_empty_or_oversized_message', () => {
    expectValidationError(() => validateChatRequest({ ...valid, message: '   ' }));
    expectValidationError(() => validateChatRequest({ ...valid, message: 'x'.repeat(501) }));
  });

  it('should_reject_an_invalid_language', () => {
    expectValidationError(() => validateChatRequest({ ...valid, language: 'xx' }));
  });

  it('should_reject_a_non_array_history', () => {
    expectValidationError(() => validateChatRequest({ ...valid, history: 'nope' }));
  });

  it('should_reject_a_history_turn_with_an_invalid_role', () => {
    expectValidationError(() =>
      validateChatRequest({ ...valid, history: [{ role: 'system', text: 'x' }] }),
    );
  });
});

describe('validateSummaryRequest', () => {
  const valid = { scope: 'global', language: 'en', data: { a: 1 } };

  it('should_accept_a_well_formed_request', () => {
    expect(validateSummaryRequest(valid)).toEqual(valid);
  });

  it('should_reject_an_invalid_scope', () => {
    expectValidationError(() => validateSummaryRequest({ ...valid, scope: 'nope' }));
  });

  it('should_reject_a_non_object_data_field', () => {
    expectValidationError(() => validateSummaryRequest({ ...valid, data: 'x' }));
  });
});

describe('validateNavigationRequest', () => {
  const valid = { query: 'Gate C?', language: 'en', accessibility: true };

  it('should_accept_a_well_formed_request', () => {
    expect(validateNavigationRequest(valid)).toEqual(valid);
  });

  it('should_default_accessibility_to_false_when_not_a_boolean', () => {
    const result = validateNavigationRequest({ ...valid, accessibility: 'yes' });
    expect(result.accessibility).toBe(false);
  });

  it('should_reject_a_missing_query', () => {
    expectValidationError(() => validateNavigationRequest({ language: 'en', accessibility: false }));
  });
});

describe('validateTranslateRequest', () => {
  const valid = { text: 'Hello', targetLanguage: 'es', context: 'nav' };

  it('should_accept_a_well_formed_request', () => {
    expect(validateTranslateRequest(valid)).toEqual(valid);
  });

  it('should_reject_a_missing_text', () => {
    expectValidationError(() => validateTranslateRequest({ targetLanguage: 'es', context: 'x' }));
  });

  it('should_allow_an_empty_context', () => {
    const result = validateTranslateRequest({ ...valid, context: '   ' });
    expect(result.context).toBe('');
  });
});

describe('validateRecommendRequest', () => {
  const valid = { scenario: 'crowd', language: 'en', data: { x: 1 } };

  it('should_accept_a_well_formed_request', () => {
    expect(validateRecommendRequest(valid)).toEqual(valid);
  });

  it('should_reject_a_missing_scenario', () => {
    expectValidationError(() => validateRecommendRequest({ language: 'en', data: {} }));
  });

  it('should_reject_a_non_object_data_field', () => {
    expectValidationError(() => validateRecommendRequest({ ...valid, data: [] }));
  });
});
