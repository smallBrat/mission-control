/**
 * Deterministic, synthetic test fixtures (parameters/04_testing.md — "Test
 * Data" & "Test Isolation").
 *
 * Every factory returns a FRESH object so tests never share mutable state.
 * Data is realistic but synthetic: no real PII, credentials, or production
 * secrets. Factories accept overrides so each test arranges only the fields it
 * cares about, keeping tests readable and focused on behavior.
 */

import type {
  Contact,
  Incident,
  Message,
  StadiumStatus,
  VolunteerTask,
} from '@/src/types';

export const makeStadium = (overrides: Partial<StadiumStatus> = {}): StadiumStatus => ({
  id: 'stadium-test',
  name: 'Test Stadium',
  capacity: 50000,
  status: 'Stable',
  activeAlertsCount: 0,
  transportStatus: 'Nominal',
  volunteerCount: 100,
  accessibilityPending: 0,
  ...overrides,
});

export const makeIncident = (overrides: Partial<Incident> = {}): Incident => ({
  id: 'inc-test',
  title: 'Test Incident',
  severity: 'medium',
  time: '14:00',
  timeAgo: '1 min ago',
  report: 'Synthetic incident field report for testing.',
  tags: ['Test'],
  status: 'active',
  ...overrides,
});

export const makeTask = (overrides: Partial<VolunteerTask> = {}): VolunteerTask => ({
  id: 'task-test',
  title: 'Test Task',
  description: 'Synthetic task description for testing.',
  status: 'pending',
  ...overrides,
});

export const makeContact = (overrides: Partial<Contact> = {}): Contact => ({
  id: 'c-test',
  name: 'Test Contact',
  protocol: 'Test Protocol Line',
  icon: 'local_police',
  ...overrides,
});

export const makeMessage = (overrides: Partial<Message> = {}): Message => ({
  id: 'msg-test',
  sender: 'ai',
  text: 'Synthetic message text.',
  timestamp: '14:00',
  ...overrides,
});

/** A string of exactly `length` characters, using a repeating safe glyph. */
export const makeStringOfLength = (length: number, char = 'a'): string =>
  char.repeat(length);

/** A string that is one character longer than the supplied `limit`. */
export const makeOversized = (limit: number, char = 'a'): string =>
  makeStringOfLength(limit + 1, char);
