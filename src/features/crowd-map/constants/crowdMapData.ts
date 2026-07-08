export type CrowdDensity = 'Low' | 'Moderate' | 'High' | 'Critical';

export interface CrowdSector {
  id: string;
  label: string;
  gate: string;
  density: CrowdDensity;
  /** Occupancy percentage, 0–100. */
  occupancy: number;
  recommendation: string;
}

export const CROWD_SECTORS: CrowdSector[] = [
  { id: 'sec-a', label: 'Sector A', gate: 'Gate B', density: 'High', occupancy: 82, recommendation: 'Divert overflow to Gate C East corridor.' },
  { id: 'sec-b', label: 'Sector B', gate: 'Gate B', density: 'Critical', occupancy: 94, recommendation: 'Activate secondary egress; deploy Crowd Marshals.' },
  { id: 'sec-c', label: 'Sector C', gate: 'Gate C', density: 'Moderate', occupancy: 61, recommendation: 'Hold throughput; monitor Express Train arrivals.' },
  { id: 'sec-d', label: 'Sector D', gate: 'Gate A', density: 'Low', occupancy: 28, recommendation: 'Nominal flow. Reserve capacity available.' },
  { id: 'sec-e', label: 'Sector E', gate: 'Gate A', density: 'Moderate', occupancy: 55, recommendation: 'Sustain current ingress rate.' },
  { id: 'sec-f', label: 'Sector F', gate: 'Gate D', density: 'High', occupancy: 79, recommendation: 'Open Gate D auxiliary lanes.' },
  { id: 'sec-g', label: 'Sector G', gate: 'Gate D', density: 'Low', occupancy: 19, recommendation: 'Nominal flow. Reserve capacity available.' },
  { id: 'sec-h', label: 'Sector H', gate: 'Gate C', density: 'Moderate', occupancy: 48, recommendation: 'Coordinate with transit hub for staggered arrivals.' },
  { id: 'sec-cc', label: 'Concourse', gate: 'Central', density: 'High', occupancy: 76, recommendation: 'Manage cross-flow at Junction 3.' },
];

export const CROWD_DENSITY_TONES: Record<CrowdDensity, 'success' | 'accent' | 'warning' | 'critical'> = {
  Low: 'success',
  Moderate: 'accent',
  High: 'warning',
  Critical: 'critical',
};

export const CROWD_DENSITY_LEGEND: CrowdDensity[] = ['Low', 'Moderate', 'High', 'Critical'];
