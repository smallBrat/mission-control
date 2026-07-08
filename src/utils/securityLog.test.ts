import { describe, it, expect, beforeEach } from 'vitest';
import {
  clearSecurityEvents,
  countSecurityEvents,
  getSecurityEvents,
  logSecurityEvent,
  type SecurityEventType,
} from '@/src/utils/securityLog';

describe('securityLog', () => {
  beforeEach(() => {
    // The module owns a process-wide event buffer. Per Test Isolation
    // (parameters/04_testing.md) every test resets it via the documented hook.
    clearSecurityEvents();
  });

  describe('logSecurityEvent', () => {
    it('should_record_an_event_with_a_timestamp', () => {
      logSecurityEvent('prompt_injection_blocked');
      const events = getSecurityEvents();
      expect(events).toHaveLength(1);
      expect(events[0].type).toBe('prompt_injection_blocked');
      expect(typeof events[0].timestamp).toBe('number');
      expect(events[0].timestamp).toBeGreaterThan(0);
    });

    it('should_never_store_caller_payload_only_type_and_timestamp', () => {
      logSecurityEvent('oversized_input_rejected');
      const event = getSecurityEvents()[0];
      expect(Object.keys(event).sort()).toEqual(['timestamp', 'type']);
    });
  });

  describe('getSecurityEvents', () => {
    it('should_return_empty_array_when_no_events_recorded', () => {
      expect(getSecurityEvents()).toEqual([]);
    });

    it('should_return_events_most_recent_last', () => {
      logSecurityEvent('empty_input_rejected');
      logSecurityEvent('prompt_injection_blocked');
      const events = getSecurityEvents();
      expect(events.map((e) => e.type)).toEqual([
        'empty_input_rejected',
        'prompt_injection_blocked',
      ]);
    });

    it('should_return_a_fresh_copy_each_call_without_aliasing_internal_state', () => {
      logSecurityEvent('search_query_clamped');
      const first = getSecurityEvents();
      const second = getSecurityEvents();
      // Each call returns a new array; holding/mutating a snapshot cannot
      // affect the internal buffer because they are distinct references.
      expect(first).not.toBe(second);
      expect(second).toEqual(first);
    });
  });

  describe('countSecurityEvents', () => {
    it('should_count_only_events_of_the_requested_type', () => {
      logSecurityEvent('prompt_injection_blocked');
      logSecurityEvent('prompt_injection_blocked');
      logSecurityEvent('oversized_input_rejected');
      expect(countSecurityEvents('prompt_injection_blocked')).toBe(2);
      expect(countSecurityEvents('oversized_input_rejected')).toBe(1);
      expect(countSecurityEvents('invalid_ai_output_rejected')).toBe(0);
    });

    it('should_return_zero_when_buffer_is_empty', () => {
      expect(countSecurityEvents('empty_input_rejected')).toBe(0);
    });
  });

  describe('event buffer cap', () => {
    it('should_retain_only_the_most_recent_50_events', () => {
      const type: SecurityEventType = 'empty_input_rejected';
      for (let i = 0; i < 51; i++) {
        logSecurityEvent(type);
      }
      expect(getSecurityEvents()).toHaveLength(50);
    });
  });

  describe('clearSecurityEvents', () => {
    it('should_empty_the_event_buffer', () => {
      logSecurityEvent('prompt_injection_blocked');
      logSecurityEvent('oversized_input_rejected');
      clearSecurityEvents();
      expect(getSecurityEvents()).toEqual([]);
      expect(countSecurityEvents('prompt_injection_blocked')).toBe(0);
    });
  });
});
