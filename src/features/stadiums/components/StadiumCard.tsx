import type { ReactNode } from 'react';
import type { StadiumStatus } from '@/src/types';
import { formatCapacity } from '@/src/utils/stadiumUtils';
import StatusBadge from '@/src/components/ui/StatusBadge';

type StadiumTone = 'success' | 'warning' | 'critical';

const STATUS_TONES: Record<StadiumStatus['status'], StadiumTone> = {
  Stable: 'success',
  Warning: 'warning',
  Critical: 'critical',
};

const TRANSPORT_TONES: Record<string, StadiumTone> = {
  Nominal: 'success',
  Delayed: 'warning',
  Congested: 'critical',
};

interface StadiumCardProps {
  stadium: StadiumStatus;
  onCycleStatus: (stadium: StadiumStatus) => void;
}

/**
 * Detail rows are key/value pairs (label → metric), so they are expressed as a
 * definition list rather than a grid of divs. This gives screen readers a
 * recognisable "term / description" structure for the venue telemetry
 * (parameters/05_accessibility.md — "Semantic HTML" / "Tables" guidance:
 * use the right element for the right data shape).
 */
const DetailRow = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="flex items-center justify-between border-b border-secondary/10 py-2">
    <dt className="text-[10px] font-bold uppercase tracking-widest text-secondary/50 font-mono">
      {label}
    </dt>
    <dd className="text-xs font-bold uppercase tracking-wider text-secondary font-mono">
      {value}
    </dd>
  </div>
);

const StadiumCard = ({ stadium, onCycleStatus }: StadiumCardProps) => {
  const transportTone = TRANSPORT_TONES[stadium.transportStatus] ?? 'success';

  return (
    <article className="box-geometric flex flex-col gap-4 p-5">
      <header className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="text-base font-bold uppercase tracking-wide text-secondary">
            {stadium.name}
          </h3>
          <span className="text-[10px] font-bold uppercase tracking-widest text-secondary/50 font-mono">
            Cap {formatCapacity(stadium.capacity)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onCycleStatus(stadium)}
          className="cursor-pointer"
          aria-label={`Cycle status for ${stadium.name}. Current status: ${stadium.status}`}
        >
          <StatusBadge label={stadium.status} tone={STATUS_TONES[stadium.status]} />
        </button>
      </header>

      <dl className="flex flex-col m-0">
        <DetailRow label="Active Alerts" value={stadium.activeAlertsCount} />
        <DetailRow
          label="Transport"
          value={<StatusBadge label={stadium.transportStatus} tone={transportTone} />}
        />
        <DetailRow label="Volunteers" value={stadium.volunteerCount} />
        <DetailRow
          label="Accessibility Pending"
          value={stadium.accessibilityPending}
        />
      </dl>
    </article>
  );
};

export default StadiumCard;
