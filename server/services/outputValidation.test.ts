import { describe, it, expect } from 'vitest';
import {
  validateChatOutput,
  validateNavigationOutput,
  validateRecommendOutput,
  validateSummaryOutput,
  validateTranslateOutput,
} from './outputValidation';

describe('outputValidation — validateChatOutput', () => {
  it('should_accept_a_well_formed_chat_response', () => {
    const result = validateChatOutput({
      text: 'Gate B throughput is nominal.',
      card: {
        peakDensity: 'Moderate',
        suggestedAction: 'Monitor',
        subText1: 'Peak T+12',
        subText2: 'Hold throughput.',
      },
    });
    expect(result.text).toBe('Gate B throughput is nominal.');
    expect(result.card).toEqual({
      peakDensity: 'Moderate',
      suggestedAction: 'Monitor',
      subText1: 'Peak T+12',
      subText2: 'Hold throughput.',
    });
  });

  it('should_drop_a_malformed_card_but_keep_text', () => {
    const result = validateChatOutput({
      text: 'Crowd updated.',
      card: { peakDensity: '' },
    });
    expect(result.text).toBe('Crowd updated.');
    expect(result.card).toBeUndefined();
  });

  it('should_return_empty_text_for_non_object_input', () => {
    expect(validateChatOutput(null).text).toBe('');
    expect(validateChatOutput('string').text).toBe('');
    expect(validateChatOutput(42).text).toBe('');
  });

  it('should_return_empty_text_when_text_is_missing_or_empty', () => {
    expect(validateChatOutput({ card: {} }).text).toBe('');
    expect(validateChatOutput({ text: '' }).text).toBe('');
  });

  it('should_truncate_oversized_text', () => {
    const longText = 'x'.repeat(700);
    const result = validateChatOutput({ text: longText });
    expect(result.text.length).toBe(600);
  });

  it('should_strip_hallucinated_extra_card_fields', () => {
    const result = validateChatOutput({
      text: 'ok',
      card: {
        peakDensity: 'Low',
        suggestedAction: 'Monitor',
        subText1: 'a',
        subText2: 'b',
        evil: 'override',
      },
    });
    expect(result.card).not.toHaveProperty('evil');
  });
});

describe('outputValidation — validateSummaryOutput', () => {
  const valid = {
    executiveSummary: 'Stable operations.',
    keyRisks: ['Sector B congestion'],
    recommendations: ['Divert flow'],
    priorityActions: ['Open Gate C'],
  };

  it('should_accept_a_well_formed_summary', () => {
    expect(validateSummaryOutput(valid)).toEqual(valid);
  });

  it('should_reject_non_object_input', () => {
    expect(validateSummaryOutput(null)).toBeNull();
    expect(validateSummaryOutput('x')).toBeNull();
  });

  it('should_reject_when_executive_summary_is_missing', () => {
    expect(validateSummaryOutput({ ...valid, executiveSummary: '' })).toBeNull();
    expect(validateSummaryOutput({ keyRisks: [] })).toBeNull();
  });

  it('should_default_missing_arrays_to_empty_and_bound_arrays', () => {
    const result = validateSummaryOutput({
      executiveSummary: 'ok',
      keyRisks: 'not-an-array',
      recommendations: null,
      priorityActions: ['a', 'b'],
    });
    expect(result?.keyRisks).toEqual([]);
    expect(result?.recommendations).toEqual([]);
    expect(result?.priorityActions).toEqual(['a', 'b']);
  });
});

describe('outputValidation — validateNavigationOutput', () => {
  const valid = {
    routeSummary: 'Via Gate C.',
    steps: ['Go to Gate C', 'Turn right'],
    accessibilityNotes: 'Step-free.',
    estimatedTime: '~5 min',
  };

  it('should_accept_a_well_formed_navigation', () => {
    expect(validateNavigationOutput(valid)).toEqual(valid);
  });

  it('should_reject_when_a_required_string_is_missing', () => {
    expect(validateNavigationOutput({ ...valid, routeSummary: '' })).toBeNull();
    expect(validateNavigationOutput({ ...valid, accessibilityNotes: '' })).toBeNull();
  });

  it('should_reject_when_steps_is_empty', () => {
    expect(validateNavigationOutput({ ...valid, steps: [] })).toBeNull();
  });

  it('should_reject_non_object_input', () => {
    expect(validateNavigationOutput(null)).toBeNull();
  });
});

describe('outputValidation — validateTranslateOutput', () => {
  it('should_accept_a_well_formed_translation', () => {
    expect(validateTranslateOutput({ translatedText: 'Hola' })).toEqual({
      translatedText: 'Hola',
    });
  });

  it('should_reject_when_translated_text_is_missing_or_empty', () => {
    expect(validateTranslateOutput({})).toBeNull();
    expect(validateTranslateOutput({ translatedText: '' })).toBeNull();
  });

  it('should_reject_non_object_input', () => {
    expect(validateTranslateOutput(null)).toBeNull();
    expect(validateTranslateOutput(42)).toBeNull();
  });
});

describe('outputValidation — validateRecommendOutput', () => {
  const valid = {
    recommendations: ['Divert flow'],
    rationale: 'Sector B is critical.',
    priorityActions: ['Deploy marshals'],
  };

  it('should_accept_a_well_formed_recommendation', () => {
    expect(validateRecommendOutput(valid)).toEqual(valid);
  });

  it('should_reject_when_rationale_is_missing', () => {
    expect(validateRecommendOutput({ ...valid, rationale: '' })).toBeNull();
    expect(validateRecommendOutput({ recommendations: [] })).toBeNull();
  });

  it('should_default_missing_arrays_to_empty', () => {
    const result = validateRecommendOutput({ rationale: 'ok' });
    expect(result?.recommendations).toEqual([]);
    expect(result?.priorityActions).toEqual([]);
  });
});
