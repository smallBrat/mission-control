import type { Incident } from '@/src/types';

const SEVERITY_RANK: Record<Incident['severity'], number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export const INCIDENT_SEVERITY_LABELS: Record<Incident['severity'], string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export const INCIDENT_STATUS_LABELS: Record<Incident['status'], string> = {
  active: 'Active',
  mitigating: 'Mitigating',
  resolved: 'Resolved',
};

export const INCIDENT_SEVERITY_FILTERS = ['all', 'high', 'medium', 'low'] as const;
export type IncidentSeverityFilter = (typeof INCIDENT_SEVERITY_FILTERS)[number];

export const sortIncidentsBySeverity = (incidents: Incident[]): Incident[] =>
  [...incidents].sort(
    (first, second) => SEVERITY_RANK[first.severity] - SEVERITY_RANK[second.severity],
  );

export const INCIDENT_STATUS_CYCLE: Incident['status'][] = [
  'active',
  'mitigating',
  'resolved',
];

export const nextIncidentStatus = (
  current: Incident['status'],
): Incident['status'] => {
  const index = INCIDENT_STATUS_CYCLE.indexOf(current);
  return INCIDENT_STATUS_CYCLE[(index + 1) % INCIDENT_STATUS_CYCLE.length];
};

export const filterIncidentsBySeverity = (
  incidents: Incident[],
  filter: IncidentSeverityFilter,
): Incident[] => {
  if (filter === 'all') {
    return incidents;
  }
  return incidents.filter((incident) => incident.severity === filter);
};
