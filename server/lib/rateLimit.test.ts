import { describe, it, expect, beforeEach } from 'vitest';
import { checkRateLimit, resetRateLimit } from './rateLimit';
import { SERVER_CONFIG } from '../config';

describe('rateLimit', () => {
  beforeEach(() => {
    resetRateLimit();
  });

  it('should_allow_requests_up_to_the_configured_maximum', () => {
    const client = { ip: '203.0.113.1' };
    for (let i = 0; i < SERVER_CONFIG.rateLimitMax; i += 1) {
      const result = checkRateLimit(client);
      expect(result.allowed).toBe(true);
    }
  });

  it('should_block_the_request_exceeding_the_maximum', () => {
    const client = { ip: '203.0.113.2' };
    for (let i = 0; i < SERVER_CONFIG.rateLimitMax; i += 1) {
      checkRateLimit(client);
    }
    const result = checkRateLimit(client);
    expect(result.allowed).toBe(false);
    expect(result.retryAfterSeconds).toBeGreaterThan(0);
  });

  it('should_track_clients_independently_by_ip', () => {
    const a = { ip: '203.0.113.10' };
    const b = { ip: '203.0.113.11' };
    checkRateLimit(a);
    expect(checkRateLimit(b).allowed).toBe(true);
  });

  it('should_fall_back_to_an_unknown_identifier_when_ip_is_absent', () => {
    const result = checkRateLimit({});
    expect(result.allowed).toBe(true);
  });
});
