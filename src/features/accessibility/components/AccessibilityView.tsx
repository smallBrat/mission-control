import type { ReactNode } from 'react';
import {
  ACCESSIBILITY_FACILITIES,
  ACCESSIBILITY_REQUESTS,
  ACCESSIBILITY_REQUEST_STATUS_LABELS,
  ACCESSIBILITY_REQUEST_STATUS_TONES,
} from '../constants/accessibilityData';
import PageHeader from '@/src/components/ui/PageHeader';
import MetricCard from '@/src/components/ui/MetricCard';
import SectionHeader from '@/src/components/ui/SectionHeader';
import StatusBadge from '@/src/components/ui/StatusBadge';
import StadiumNavigator from './StadiumNavigator';

interface AccessibilityViewProps {
  showToast: (message: string) => void;
}

const buildRequestCard = (
  request: (typeof ACCESSIBILITY_REQUESTS)[number],
): ReactNode => (
  <article key={request.id} className="box-geometric flex flex-col gap-3 p-5">
    <header className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <span className="material-symbols-outlined text-xl text-primary" aria-hidden="true">
          {request.icon}
        </span>
        <h3 className="text-sm font-bold uppercase tracking-wide text-secondary">
          {request.type}
        </h3>
      </div>
      <StatusBadge
        label={ACCESSIBILITY_REQUEST_STATUS_LABELS[request.status]}
        tone={ACCESSIBILITY_REQUEST_STATUS_TONES[request.status]}
      />
    </header>
    <span className="text-[10px] font-bold uppercase tracking-widest text-secondary/50 font-mono">
      {request.location}
    </span>
    <p className="text-xs leading-relaxed text-secondary/70">{request.notes}</p>
  </article>
);

const PENDING_ACCESSIBILITY_COUNT = ACCESSIBILITY_REQUESTS.filter(
  (request) => request.status !== 'resolved',
).length;

const AccessibilityView = ({ showToast }: AccessibilityViewProps) => {
  const handleDispatchCoordinator = () => {
    showToast('ADA coordinator dispatched to review open accessibility requests.');
  };

  return (
    <div className="flex flex-col gap-6 p-6 md:p-8">
      <PageHeader
        title="Accessibility Hub"
        subtitle="Inclusive Operations // ADA Coordination"
        actions={
          <button
            type="button"
            onClick={handleDispatchCoordinator}
            className="btn-geometric flex items-center gap-2 px-4 py-2 text-[10px] cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm filled" aria-hidden="true">
              support_agent
            </span>
            Dispatch Coordinator
          </button>
        }
      />

      <StadiumNavigator />

      <section>
        <SectionHeader title="Facility Availability" icon="accessible" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ACCESSIBILITY_FACILITIES.map((facility) => (
            <MetricCard
              key={facility.id}
              label={facility.label}
              value={`${facility.available}/${facility.total}`}
              icon={facility.icon}
              tone={facility.available === facility.total ? 'success' : 'warning'}
              hint={
                facility.available === facility.total
                  ? 'All online'
                  : `${facility.total - facility.available} offline`
              }
            />
          ))}
        </div>
      </section>

      <section>
        <SectionHeader
          title="Spectator Requests"
          icon="assignment"
          actions={
            <span className="text-[10px] font-bold uppercase tracking-widest text-secondary/50 font-mono">
              {PENDING_ACCESSIBILITY_COUNT} open
            </span>
          }
        />
        <ul
          className="grid grid-cols-1 gap-4 lg:grid-cols-2 list-none m-0 p-0"
          aria-label="Spectator accessibility requests"
        >
          {ACCESSIBILITY_REQUESTS.map((request) => (
            <li key={request.id}>{buildRequestCard(request)}</li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default AccessibilityView;
