import type { VolunteerTask } from '@/src/types';

export const VOLUNTEER_TASK_STATUS_CYCLE: VolunteerTask['status'][] = [
  'pending',
  'in-progress',
  'completed',
];

export const VOLUNTEER_TASK_STATUS_LABELS: Record<VolunteerTask['status'], string> = {
  pending: 'Pending',
  'in-progress': 'In Progress',
  completed: 'Completed',
};

export const nextVolunteerTaskStatus = (
  current: VolunteerTask['status'],
): VolunteerTask['status'] => {
  const index = VOLUNTEER_TASK_STATUS_CYCLE.indexOf(current);
  return VOLUNTEER_TASK_STATUS_CYCLE[(index + 1) % VOLUNTEER_TASK_STATUS_CYCLE.length];
};

export interface TaskProgress {
  total: number;
  completed: number;
  completionRate: number;
}

export const summarizeTaskProgress = (tasks: VolunteerTask[]): TaskProgress => {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.status === 'completed').length;
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, completed, completionRate };
};
