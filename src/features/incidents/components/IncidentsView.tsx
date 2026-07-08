import { useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { Incident } from '@/src/types';
import {
  filterIncidentsBySeverity,
  INCIDENT_SEVERITY_FILTERS,
  INCIDENT_SEVERITY_LABELS,
  nextIncidentStatus,
  sortIncidentsBySeverity,
  type IncidentSeverityFilter,
} from '@/src/utils/incidentUtils';
import PageHeader from '@/src/components/ui/PageHeader';
import EmptyState from '@/src/components/ui/EmptyState';
import IncidentCard from './IncidentCard';

interface IncidentsViewProps {
  incidents: Incident[];
  setIncidents: Dispatch<SetStateAction<Incident[]>>;
  showToast: (message: string) => void;
}

const IncidentsView = ({
  incidents,
  setIncidents,
  showToast,
}: IncidentsViewProps) => {
  const [severityFilter, setSeverityFilter] = useState<IncidentSeverityFilter>('all');

  const handleAdvanceStatus = (incident: Incident) => {
    const updatedStatus = nextIncidentStatus(incident.status);
    setIncidents((current) =>
      current.map((entry) =>
        entry.id === incident.id ? { ...entry, status: updatedStatus } : entry,
      ),
    );
    showToast(`${incident.title} status advanced to ${updatedStatus}.`);
  };

  const filteredIncidents = sortIncidentsBySeverity(
    filterIncidentsBySeverity(incidents, severityFilter),
  );

  return (
    <div className="flex flex-col gap-6 p-6 md:p-8">
      <PageHeader
        title="Active Incidents"
        subtitle="Security & Operations Feed"
      />

      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filter incidents by severity"
      >
        {INCIDENT_SEVERITY_FILTERS.map((filter) => {
          const isActive = severityFilter === filter;
          return (
            <button
              key={filter}
              type="button"
              onClick={() => setSeverityFilter(filter)}
              aria-pressed={isActive}
              className={`border-2 px-4 py-2 text-[10px] font-bold uppercase tracking-widest font-mono transition-colors cursor-pointer rounded-none ${
                isActive
                  ? 'bg-secondary text-on-secondary border-secondary'
                  : 'bg-background text-secondary border-secondary/30 hover:border-secondary'
              }`}
            >
              {filter === 'all' ? 'All' : INCIDENT_SEVERITY_LABELS[filter]}
            </button>
          );
        })}
      </div>

      {filteredIncidents.length === 0 ? (
        <EmptyState
          icon="verified"
          message="No incidents match the selected severity filter."
        />
      ) : (
        <ul
          className="grid grid-cols-1 gap-4 lg:grid-cols-2 list-none m-0 p-0"
          aria-label="Active incidents"
        >
          {filteredIncidents.map((incident) => (
            <li key={incident.id}>
              <IncidentCard
                incident={incident}
                onAdvanceStatus={handleAdvanceStatus}
                showToast={showToast}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default IncidentsView;
