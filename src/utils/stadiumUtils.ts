import type { StadiumStatus } from '@/src/types';
import { SECURITY_LIMITS } from '@/src/constants/app';
import { clampLength } from '@/src/utils/validation';
import { logSecurityEvent } from '@/src/utils/securityLog';

/**
 * Pure, framework-free helpers for filtering the stadium registry.
 */
export const filterStadiumsByQuery = (
  stadiums: StadiumStatus[],
  query: string,
): StadiumStatus[] => {
  // Log oversized queries before clamping so the event is observable —
  // clamping first would make this condition tautologically false.
  if (query.length > SECURITY_LIMITS.MAX_SEARCH_QUERY_LENGTH) {
    logSecurityEvent('search_query_clamped');
  }
  const clamped = clampLength(query, SECURITY_LIMITS.MAX_SEARCH_QUERY_LENGTH);
  const normalizedQuery = clamped.trim().toLowerCase();
  if (!normalizedQuery) {
    return stadiums;
  }
  return stadiums.filter((stadium) =>
    stadium.name.toLowerCase().includes(normalizedQuery),
  );
};

export const formatCapacity = (capacity: number): string =>
  capacity.toLocaleString('en-US');

export const STADIUM_STATUS_CYCLE: StadiumStatus['status'][] = [
  'Stable',
  'Warning',
  'Critical',
];

export const nextStadiumStatus = (
  current: StadiumStatus['status'],
): StadiumStatus['status'] => {
  const index = STADIUM_STATUS_CYCLE.indexOf(current);
  return STADIUM_STATUS_CYCLE[(index + 1) % STADIUM_STATUS_CYCLE.length];
};
