import { describe, it, expect } from 'vitest';
import {
  INITIAL_CONTACTS,
  INITIAL_INCIDENTS,
  INITIAL_MESSAGES,
  INITIAL_STADIUMS,
  INITIAL_TASKS,
} from '@/src/constants/seedData';

const uniqueIds = (items: { id: string }[]): string[] => items.map((i) => i.id);

describe('seed data — stadiums', () => {
  const validStatuses = ['Stable', 'Warning', 'Critical'];

  it('should_have_unique_stadium_ids', () => {
    const ids = uniqueIds(INITIAL_STADIUMS);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(INITIAL_STADIUMS)('should_have_valid_status_and_positive_capacity_for_$id', (stadium) => {
    expect(validStatuses).toContain(stadium.status);
    expect(stadium.capacity).toBeGreaterThan(0);
    expect(stadium.name.length).toBeGreaterThan(0);
    expect(stadium.volunteerCount).toBeGreaterThanOrEqual(0);
    expect(stadium.accessibilityPending).toBeGreaterThanOrEqual(0);
  });
});

describe('seed data — incidents', () => {
  const validSeverities = ['high', 'medium', 'low'];
  const validStatuses = ['active', 'mitigating', 'resolved'];

  it('should_have_unique_incident_ids', () => {
    const ids = uniqueIds(INITIAL_INCIDENTS);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(INITIAL_INCIDENTS)('should_have_valid_severity_status_and_tags_for_$id', (incident) => {
    expect(validSeverities).toContain(incident.severity);
    expect(validStatuses).toContain(incident.status);
    expect(incident.title.length).toBeGreaterThan(0);
    expect(Array.isArray(incident.tags)).toBe(true);
  });

  it('should_include_at_least_one_active_high_severity_incident', () => {
    // The home dashboard surfaces "Active Incidents" — guard that seed state
    // actually exercises that path so the UI never ships with a stale zero.
    expect(
      INITIAL_INCIDENTS.some((i) => i.status === 'active' && i.severity === 'high'),
    ).toBe(true);
  });
});

describe('seed data — volunteer tasks', () => {
  const validStatuses = ['pending', 'in-progress', 'completed'];

  it('should_have_unique_task_ids', () => {
    const ids = uniqueIds(INITIAL_TASKS);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(INITIAL_TASKS)('should_have_valid_status_for_$id', (task) => {
    expect(validStatuses).toContain(task.status);
    expect(task.title.length).toBeGreaterThan(0);
  });

  it('should_seed_a_mix_of_completed_and_pending_tasks', () => {
    const statuses = INITIAL_TASKS.map((t) => t.status);
    expect(statuses).toContain('completed');
    expect(statuses).toContain('pending');
  });
});

describe('seed data — contacts', () => {
  it('should_have_unique_contact_ids', () => {
    const ids = uniqueIds(INITIAL_CONTACTS);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(INITIAL_CONTACTS)('should_have_non_empty_name_and_protocol_for_$id', (contact) => {
    expect(contact.name.length).toBeGreaterThan(0);
    expect(contact.protocol.length).toBeGreaterThan(0);
  });
});

describe('seed data — messages', () => {
  const validSenders = ['user', 'ai'];

  it('should_have_unique_message_ids', () => {
    const ids = uniqueIds(INITIAL_MESSAGES);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(INITIAL_MESSAGES)('should_have_valid_sender_and_hh_mm_timestamp_for_$id', (message) => {
    expect(validSenders).toContain(message.sender);
    expect(message.text.length).toBeGreaterThan(0);
    expect(message.timestamp).toMatch(/^\d{2}:\d{2}$/);
  });
});
