import type { Dispatch, SetStateAction } from 'react';
import type { VolunteerTask } from '@/src/types';
import {
  nextVolunteerTaskStatus,
  summarizeTaskProgress,
} from '@/src/utils/volunteerUtils';
import PageHeader from '@/src/components/ui/PageHeader';
import MetricCard from '@/src/components/ui/MetricCard';
import EmptyState from '@/src/components/ui/EmptyState';
import VolunteerTaskItem from './VolunteerTaskItem';

interface VolunteersViewProps {
  tasks: VolunteerTask[];
  setTasks: Dispatch<SetStateAction<VolunteerTask[]>>;
  showToast: (message: string) => void;
}

const VolunteersView = ({ tasks, setTasks, showToast }: VolunteersViewProps) => {
  const progress = summarizeTaskProgress(tasks);

  const handleCycleStatus = (task: VolunteerTask) => {
    const updatedStatus = nextVolunteerTaskStatus(task.status);
    setTasks((current) =>
      current.map((entry) =>
        entry.id === task.id ? { ...entry, status: updatedStatus } : entry,
      ),
    );
    showToast(`Task status updated to ${updatedStatus}.`);
  };

  return (
    <div className="flex flex-col gap-6 p-6 md:p-8">
      <PageHeader
        title="Volunteer Workspace"
        subtitle="Shift Task Coordination // Live Assignments"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MetricCard
          label="Total Tasks"
          value={progress.total}
          icon="assignment"
          tone="accent"
        />
        <MetricCard
          label="Completed"
          value={progress.completed}
          icon="task_alt"
          tone="success"
        />
        <MetricCard
          label="Completion Rate"
          value={`${progress.completionRate}%`}
          icon="trending_up"
        />
      </div>

      {tasks.length === 0 ? (
        <EmptyState icon="inbox" message="No volunteer tasks currently assigned." />
      ) : (
        <ul
          className="grid grid-cols-1 gap-4 lg:grid-cols-2 list-none m-0 p-0"
          aria-label="Volunteer task assignments"
        >
          {tasks.map((task) => (
            <li key={task.id}>
              <VolunteerTaskItem
                task={task}
                onCycleStatus={handleCycleStatus}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default VolunteersView;
