import type {
  Contact,
  Incident,
  StadiumStatus,
  VolunteerTask,
} from '@/src/types';
import { CROWD_SECTORS } from '@/src/features/crowd-map/constants/crowdMapData';
import { ACCESSIBILITY_REQUESTS } from '@/src/features/accessibility/constants/accessibilityData';
import {
  SUSTAINABILITY_METRICS,
  SUSTAINABILITY_INITIATIVES,
} from '@/src/features/sustainability/constants/sustainabilityData';

/**
 * Build the serialised operational snapshot sent to Gemini for a global
 * executive brief (parameters/03_efficiency.md — "Prompt Context Management":
 * only send necessary context; keep prompts concise).
 *
 * Counts and compact summaries are sent rather than full objects, so the model
 * reasons over the essential operational posture without an oversized prompt.
 */
export interface OperationalSnapshotInput {
  stadiums: StadiumStatus[];
  incidents: Incident[];
  tasks: VolunteerTask[];
  contacts: Contact[];
}

export const buildOperationalSnapshot = (
  input: OperationalSnapshotInput,
): Record<string, unknown> => {
  const { stadiums, incidents, tasks, contacts } = input;
  const activeIncidents = incidents.filter(
    (incident) => incident.status !== 'resolved',
  );
  const openTasks = tasks.filter((task) => task.status !== 'completed');
  return {
    window: 'current match-day operations',
    venues: {
      count: stadiums.length,
      totalVolunteers: stadiums.reduce(
        (sum, stadium) => sum + stadium.volunteerCount,
        0,
      ),
      pendingAccessibility: stadiums.reduce(
        (sum, stadium) => sum + stadium.accessibilityPending,
        0,
      ),
      statuses: stadiums.map((stadium) => ({
        name: stadium.name,
        status: stadium.status,
        activeAlerts: stadium.activeAlertsCount,
        transport: stadium.transportStatus,
      })),
    },
    incidents: {
      active: activeIncidents.length,
      highSeverity: incidents.filter(
        (incident) => incident.severity === 'high',
      ).length,
      items: activeIncidents.map((incident) => ({
        title: incident.title,
        severity: incident.severity,
        status: incident.status,
        tags: incident.tags,
        report: incident.report,
      })),
    },
    crowd: {
      sectors: CROWD_SECTORS.map((sector) => ({
        label: sector.label,
        gate: sector.gate,
        density: sector.density,
        occupancy: sector.occupancy,
      })),
    },
    accessibility: {
      pendingRequests: ACCESSIBILITY_REQUESTS.filter(
        (request) => request.status !== 'resolved',
      ).length,
      requests: ACCESSIBILITY_REQUESTS.map((request) => ({
        type: request.type,
        location: request.location,
        status: request.status,
      })),
    },
    sustainability: {
      metrics: SUSTAINABILITY_METRICS.map((metric) => ({
        label: metric.label,
        value: metric.value,
        unit: metric.unit,
        delta: metric.delta,
      })),
      initiatives: SUSTAINABILITY_INITIATIVES.map((initiative) => ({
        name: initiative.name,
        status: initiative.status,
      })),
    },
    volunteers: {
      openTasks: openTasks.length,
      completed: tasks.filter((task) => task.status === 'completed').length,
      open: openTasks.map((task) => ({ title: task.title, status: task.status })),
    },
    contacts: { count: contacts.length },
  };
};
