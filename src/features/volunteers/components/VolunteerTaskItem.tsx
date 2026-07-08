import type { VolunteerTask } from '@/src/types';
import { VOLUNTEER_TASK_STATUS_LABELS } from '@/src/utils/volunteerUtils';
import StatusBadge from '@/src/components/ui/StatusBadge';

type Tone = 'neutral' | 'warning' | 'success';

const STATUS_TONES: Record<VolunteerTask['status'], Tone> = {
  pending: 'neutral',
  'in-progress': 'warning',
  completed: 'success',
};

interface VolunteerTaskItemProps {
  task: VolunteerTask;
  onCycleStatus: (task: VolunteerTask) => void;
}

const VolunteerTaskItem = ({ task, onCycleStatus }: VolunteerTaskItemProps) => {
  const currentStatusLabel = VOLUNTEER_TASK_STATUS_LABELS[task.status];
  return (
    <article className="box-geometric flex flex-col gap-3 p-5">
      <header className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-bold uppercase tracking-wide text-secondary">
          {task.title}
        </h3>
        <button
          type="button"
          onClick={() => onCycleStatus(task)}
          className="cursor-pointer"
          aria-label={`Cycle status for ${task.title}. Current status: ${currentStatusLabel}`}
        >
          <StatusBadge
            label={currentStatusLabel}
            tone={STATUS_TONES[task.status]}
          />
        </button>
      </header>
      <p className="text-xs leading-relaxed text-secondary/70">{task.description}</p>
    </article>
  );
};

export default VolunteerTaskItem;
