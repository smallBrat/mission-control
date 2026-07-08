import { describe, it, expect } from 'vitest';
import {
  VOLUNTEER_TASK_STATUS_CYCLE,
  VOLUNTEER_TASK_STATUS_LABELS,
  nextVolunteerTaskStatus,
  summarizeTaskProgress,
} from '@/src/utils/volunteerUtils';
import { makeTask } from '@/src/test/fixtures';
import type { VolunteerTask } from '@/src/types';

describe('nextVolunteerTaskStatus', () => {
  it('should_cycle_pending_to_in_progress', () => {
    expect(nextVolunteerTaskStatus('pending')).toBe('in-progress');
  });

  it('should_cycle_in_progress_to_completed', () => {
    expect(nextVolunteerTaskStatus('in-progress')).toBe('completed');
  });

  it('should_wrap_completed_back_to_pending', () => {
    expect(nextVolunteerTaskStatus('completed')).toBe('pending');
  });

  it('should_visit_every_status_in_one_full_cycle', () => {
    let status: VolunteerTask['status'] = 'pending';
    const visited: VolunteerTask['status'][] = [status];
    for (let i = 0; i < VOLUNTEER_TASK_STATUS_CYCLE.length; i++) {
      status = nextVolunteerTaskStatus(status);
      visited.push(status);
    }
    expect(visited).toEqual(['pending', 'in-progress', 'completed', 'pending']);
  });
});

describe('summarizeTaskProgress', () => {
  it('should_return_zero_totals_for_empty_task_list', () => {
    expect(summarizeTaskProgress([])).toEqual({
      total: 0,
      completed: 0,
      completionRate: 0,
    });
  });

  it('should_count_total_and_completed_tasks', () => {
    const tasks = [
      makeTask({ id: 't1', status: 'completed' }),
      makeTask({ id: 't2', status: 'pending' }),
      makeTask({ id: 't3', status: 'completed' }),
    ];
    expect(summarizeTaskProgress(tasks)).toEqual({
      total: 3,
      completed: 2,
      completionRate: 67,
    });
  });

  it('should_report_100_percent_when_all_tasks_completed', () => {
    const tasks = [
      makeTask({ id: 't1', status: 'completed' }),
      makeTask({ id: 't2', status: 'completed' }),
    ];
    expect(summarizeTaskProgress(tasks).completionRate).toBe(100);
  });

  it('should_report_zero_percent_when_no_tasks_completed', () => {
    const tasks = [
      makeTask({ id: 't1', status: 'pending' }),
      makeTask({ id: 't2', status: 'in-progress' }),
    ];
    expect(summarizeTaskProgress(tasks).completionRate).toBe(0);
  });

  it('should_round_completion_rate_to_nearest_integer', () => {
    expect(summarizeTaskProgress([makeTask({ status: 'completed' })]).completionRate).toBe(100);
    expect(
      summarizeTaskProgress([
        makeTask({ status: 'completed' }),
        makeTask({ status: 'pending' }),
        makeTask({ status: 'pending' }),
      ]).completionRate,
    ).toBe(33);
  });

  it('should_not_mutate_the_input_array', () => {
    const tasks = [makeTask({ status: 'pending' })];
    const snapshot = tasks.map((t) => ({ ...t }));
    summarizeTaskProgress(tasks);
    expect(tasks).toEqual(snapshot);
  });
});

describe('volunteer task label map', () => {
  it('should_provide_human_readable_status_labels', () => {
    expect(VOLUNTEER_TASK_STATUS_LABELS).toEqual({
      pending: 'Pending',
      'in-progress': 'In Progress',
      completed: 'Completed',
    });
  });
});
