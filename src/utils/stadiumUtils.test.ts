import { describe, it, expect, beforeEach } from 'vitest';
import {
  STADIUM_STATUS_CYCLE,
  filterStadiumsByQuery,
  formatCapacity,
  nextStadiumStatus,
} from '@/src/utils/stadiumUtils';
import { SECURITY_LIMITS } from '@/src/constants/app';
import { clearSecurityEvents, countSecurityEvents } from '@/src/utils/securityLog';
import { makeStadium, makeStringOfLength } from '@/src/test/fixtures';
import type { StadiumStatus } from '@/src/types';

const stadiums: StadiumStatus[] = [
  makeStadium({ id: 'a', name: 'MetLife Stadium' }),
  makeStadium({ id: 'b', name: 'SoFi Stadium' }),
  makeStadium({ id: 'c', name: 'BC Place' }),
];

describe('filterStadiumsByQuery', () => {
  beforeEach(() => {
    clearSecurityEvents();
  });

  it('should_return_all_stadiums_when_query_is_empty', () => {
    expect(filterStadiumsByQuery(stadiums, '')).toHaveLength(3);
  });

  it('should_return_all_stadiums_when_query_is_whitespace_only', () => {
    expect(filterStadiumsByQuery(stadiums, '   ')).toHaveLength(3);
  });

  it('should_filter_case_insensitively_by_name_substring', () => {
    const result = filterStadiumsByQuery(stadiums, 'stadium');
    expect(result).toHaveLength(2);
    expect(result.map((s) => s.id)).toEqual(['a', 'b']);
  });

  it('should_match_case_insensitively', () => {
    expect(filterStadiumsByQuery(stadiums, 'sOfI')).toHaveLength(1);
  });

  it('should_return_empty_array_when_no_stadium_matches', () => {
    expect(filterStadiumsByQuery(stadiums, 'azteca')).toEqual([]);
  });

  it('should_not_log_security_event_when_query_is_within_limit', () => {
    filterStadiumsByQuery(stadiums, 'stadium');
    expect(countSecurityEvents('search_query_clamped')).toBe(0);
  });

  it('should_clamp_oversized_query_and_still_filter', () => {
    const oversized =
      makeStringOfLength(SECURITY_LIMITS.MAX_SEARCH_QUERY_LENGTH) + 'stadium';
    const result = filterStadiumsByQuery(stadiums, oversized);
    // The first 100 chars are all 'a' (no match), so clamping drops 'stadium'.
    expect(result).toEqual([]);
  });

  it('should_log_security_event_when_query_exceeds_limit', () => {
    const oversized = makeStringOfLength(SECURITY_LIMITS.MAX_SEARCH_QUERY_LENGTH + 1);
    filterStadiumsByQuery(stadiums, oversized);
    expect(countSecurityEvents('search_query_clamped')).toBe(1);
  });

  it('should_not_clamp_at_exact_boundary_length', () => {
    const exact = makeStringOfLength(SECURITY_LIMITS.MAX_SEARCH_QUERY_LENGTH);
    filterStadiumsByQuery(stadiums, exact);
    expect(countSecurityEvents('search_query_clamped')).toBe(0);
  });

  it('should_not_mutate_the_input_array', () => {
    const copy = [...stadiums];
    filterStadiumsByQuery(stadiums, 'stadium');
    expect(stadiums).toEqual(copy);
  });
});

describe('formatCapacity', () => {
  it('should_format_with_en_us_grouping', () => {
    expect(formatCapacity(82500)).toBe('82,500');
  });

  it('should_format_zero', () => {
    expect(formatCapacity(0)).toBe('0');
  });

  it('should_format_millions', () => {
    expect(formatCapacity(1000000)).toBe('1,000,000');
  });
});

describe('nextStadiumStatus', () => {
  it('should_cycle_stable_to_warning', () => {
    expect(nextStadiumStatus('Stable')).toBe('Warning');
  });

  it('should_cycle_warning_to_critical', () => {
    expect(nextStadiumStatus('Warning')).toBe('Critical');
  });

  it('should_wrap_critical_back_to_stable', () => {
    expect(nextStadiumStatus('Critical')).toBe('Stable');
  });

  it('should_visit_every_status_in_one_full_cycle', () => {
    let status: StadiumStatus['status'] = 'Stable';
    const visited: StadiumStatus['status'][] = [status];
    for (let i = 0; i < STADIUM_STATUS_CYCLE.length; i++) {
      status = nextStadiumStatus(status);
      visited.push(status);
    }
    expect(visited).toEqual(['Stable', 'Warning', 'Critical', 'Stable']);
  });
});
