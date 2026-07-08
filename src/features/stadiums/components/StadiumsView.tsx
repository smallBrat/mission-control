import type { Dispatch, SetStateAction } from 'react';
import type { StadiumStatus } from '@/src/types';
import { filterStadiumsByQuery, nextStadiumStatus } from '@/src/utils/stadiumUtils';
import PageHeader from '@/src/components/ui/PageHeader';
import EmptyState from '@/src/components/ui/EmptyState';
import StadiumCard from './StadiumCard';

interface StadiumsViewProps {
  stadiums: StadiumStatus[];
  setStadiums: Dispatch<SetStateAction<StadiumStatus[]>>;
  showToast: (message: string) => void;
  searchQuery: string;
}

const StadiumsView = ({
  stadiums,
  setStadiums,
  showToast,
  searchQuery,
}: StadiumsViewProps) => {
  const visibleStadiums = filterStadiumsByQuery(stadiums, searchQuery);

  const handleCycleStatus = (stadium: StadiumStatus) => {
    const updatedStatus = nextStadiumStatus(stadium.status);
    setStadiums((current) =>
      current.map((entry) =>
        entry.id === stadium.id ? { ...entry, status: updatedStatus } : entry,
      ),
    );
    showToast(`${stadium.name} status updated to ${updatedStatus}.`);
  };

  return (
    <div className="flex flex-col gap-6 p-6 md:p-8">
      <PageHeader
        title="Stadium Operations"
        subtitle="Venue Registry // Real-time Status"
        actions={
          <span className="text-[10px] font-bold uppercase tracking-widest text-secondary/50 font-mono">
            {visibleStadiums.length} / {stadiums.length} venues
          </span>
        }
      />

      {visibleStadiums.length === 0 ? (
        <EmptyState icon="search_off" message="No venues match the current registry query." />
      ) : (
        <ul
          className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 list-none m-0 p-0"
          aria-label="Venue registry"
        >
          {visibleStadiums.map((stadium) => (
            <li key={stadium.id}>
              <StadiumCard
                stadium={stadium}
                onCycleStatus={handleCycleStatus}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default StadiumsView;
