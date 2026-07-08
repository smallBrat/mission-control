export type AccessibilityRequestStatus = 'pending' | 'in-progress' | 'resolved';

export interface AccessibilityRequest {
  id: string;
  type: string;
  location: string;
  status: AccessibilityRequestStatus;
  icon: string;
  notes: string;
}

export interface AccessibilityFacility {
  id: string;
  label: string;
  icon: string;
  available: number;
  total: number;
}

export const ACCESSIBILITY_REQUESTS: AccessibilityRequest[] = [
  { id: 'acc-1', type: 'Wheelchair Escort', location: 'Gate B → Sector 12', status: 'in-progress', icon: 'accessible', notes: 'Spectator requires ramp-side seating escort.' },
  { id: 'acc-2', type: 'Sensory Quiet Zone', location: 'Concourse Level 2', status: 'pending', icon: 'hearing', notes: 'Family requesting low-stimulus waiting area.' },
  { id: 'acc-3', type: 'ASL Interpreter', location: 'Sector 7', status: 'pending', icon: 'sign_language', notes: 'Requested for pre-match announcements.' },
  { id: 'acc-4', type: 'Mobility Cart Pickup', location: 'Lot E Shuttle Stop', status: 'resolved', icon: 'electric_scooter', notes: 'Transported to Gate A accessible entry.' },
];

export const ACCESSIBILITY_FACILITIES: AccessibilityFacility[] = [
  { id: 'fac-ramp', label: 'ADA Ramps Clear', icon: 'wheelchair_pickup', available: 18, total: 18 },
  { id: 'fac-lift', label: 'Platform Lifts Online', icon: 'elevator', available: 6, total: 7 },
  { id: 'fac-quiet', label: 'Sensory Quiet Zones', icon: 'spa', available: 4, total: 4 },
  { id: 'fac-toilet', label: 'Accessible Restrooms', icon: 'wc', available: 22, total: 22 },
];

export const ACCESSIBILITY_REQUEST_STATUS_TONES: Record<AccessibilityRequestStatus, 'neutral' | 'warning' | 'success'> = {
  pending: 'neutral',
  'in-progress': 'warning',
  resolved: 'success',
};

export const ACCESSIBILITY_REQUEST_STATUS_LABELS: Record<AccessibilityRequestStatus, string> = {
  pending: 'Pending',
  'in-progress': 'In Progress',
  resolved: 'Resolved',
};
