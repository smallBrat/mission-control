import { describe, it, expect } from 'vitest';
import {
  AI_FALLBACK_MESSAGE,
  AI_INJECTION_REFUSED_MESSAGE,
  CLOCK_UPDATE_INTERVAL_MS,
  COPYRIGHT_NOTICE,
  SECURITY_LIMITS,
  TOAST_DURATION_MS,
} from '@/src/constants/app';

describe('app constants', () => {
  it('should_define_positive_durations', () => {
    expect(TOAST_DURATION_MS).toBeGreaterThan(0);
    expect(CLOCK_UPDATE_INTERVAL_MS).toBeGreaterThan(0);
  });

  it('should_define_a_non_empty_copyright_notice', () => {
    expect(COPYRIGHT_NOTICE.length).toBeGreaterThan(0);
  });

  describe('SECURITY_LIMITS', () => {
    it('should_define_positive_integer_bounds', () => {
      for (const value of Object.values(SECURITY_LIMITS)) {
        expect(Number.isInteger(value)).toBe(true);
        expect(value).toBeGreaterThan(0);
      }
    });

    it('should_keep_search_query_bound_smaller_than_message_bound', () => {
      expect(SECURITY_LIMITS.MAX_SEARCH_QUERY_LENGTH).toBeLessThan(
        SECURITY_LIMITS.MAX_USER_MESSAGE_LENGTH,
      );
    });
  });

  it('should_define_non_empty_safe_ai_messages', () => {
    expect(AI_FALLBACK_MESSAGE.length).toBeGreaterThan(0);
    expect(AI_INJECTION_REFUSED_MESSAGE.length).toBeGreaterThan(0);
  });

  it('should_keep_safe_messages_within_max_ai_text_length', () => {
    expect(AI_FALLBACK_MESSAGE.length).toBeLessThanOrEqual(SECURITY_LIMITS.MAX_AI_TEXT_LENGTH);
    expect(AI_INJECTION_REFUSED_MESSAGE.length).toBeLessThanOrEqual(
      SECURITY_LIMITS.MAX_AI_TEXT_LENGTH,
    );
  });
});
