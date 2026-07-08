import { describe, it, expect } from 'vitest';
import {
  INCIDENT_SEVERITY_FILTERS,
  INCIDENT_SEVERITY_LABELS,
  INCIDENT_STATUS_LABELS,
  filterIncidentsBySeverity,
  nextIncidentStatus,
  sortIncidentsBySeverity,
} from '@/src/utils/incidentUtils';
import { makeIncident } from '@/src/test/fixtures';
import type { Incident } from '@/src/types';

const incidents: Incident[] = [
  makeIncident({ id: 'low-1', severity: 'low' }),
  makeIncident({ id: 'high-1', severity: 'high' }),
  makeIncident({ id: 'med-1', severity: 'medium' }),
  makeIncident({ id: 'high-2', severity: 'high' }),
];

describe('sortIncidentsBySeverity', () => {
  it('should_order_high_before_medium_before_low', () => {
    const result = sortIncidentsBySeverity(incidents);
    expect(result.map((i) => i.severity)).toEqual([
      'high',
      'high',
      'medium',
      'low',
    ]);
  });

  it('should_not_mutate_the_input_array', () => {
    const originalOrder = incidents.map((i) => i.id);
    sortIncidentsBySeverity(incidents);
    expect(incidents.map((i) => i.id)).toEqual(originalOrder);
  });

  it('should_return_empty_array_for_empty_input', () => {
    expect(sortIncidentsBySeverity([])).toEqual([]);
  });

  it('should_return_a_new_array_reference', () => {
    const result = sortIncidentsBySeverity(incidents);
    expect(result).not.toBe(incidents);
  });
});

describe('filterIncidentsBySeverity', () => {
  it('should_return_all_incidents_for_all_filter', () => {
    expect(filterIncidentsBySeverity(incidents, 'all')).toHaveLength(4);
  });

  it('should_return_only_high_incidents', () => {
    const result = filterIncidentsBySeverity(incidents, 'high');
    expect(result).toHaveLength(2);
    expect(result.every((i) => i.severity === 'high')).toBe(true);
  });

  it('should_return_only_medium_incidents', () => {
    const result = filterIncidentsBySeverity(incidents, 'medium');
    expect(result).toHaveLength(1);
    expect(result[0].severity).toBe('medium');
  });

  it('should_return_only_low_incidents', () => {
    const result = filterIncidentsBySeverity(incidents, 'low');
    expect(result).toHaveLength(1);
    expect(result[0].severity).toBe('low');
  });

  it('should_return_empty_array_when_no_incidents_match', () => {
    expect(filterIncidentsBySeverity([], 'high')).toEqual([]);
  });
});

describe('nextIncidentStatus', () => {
  it('should_cycle_active_to_mitigating', () => {
    expect(nextIncidentStatus('active')).toBe('mitigating');
  });

  it('should_cycle_mitigating_to_resolved', () => {
    expect(nextIncidentStatus('mitigating')).toBe('resolved');
  });

  it('should_wrap_resolved_back_to_active', () => {
    expect(nextIncidentStatus('resolved')).toBe('active');
  });
});

describe('incident label maps', () => {
  it('should_provide_human_readable_severity_labels', () => {
    expect(INCIDENT_SEVERITY_LABELS).toEqual({
      high: 'High',
      medium: 'Medium',
      low: 'Low',
    });
  });

  it('should_provide_human_readable_status_labels', () => {
    expect(INCIDENT_STATUS_LABELS).toEqual({
      active: 'Active',
      mitigating: 'Mitigating',
      resolved: 'Resolved',
    });
  });

  it('should_include_all_severity_filters_in_a_stable_order', () => {
    expect(INCIDENT_SEVERITY_FILTERS).toEqual(['all', 'high', 'medium', 'low']);
  });
});
