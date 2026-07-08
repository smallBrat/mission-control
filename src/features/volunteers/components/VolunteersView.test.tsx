import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import VolunteersView from '@/src/features/volunteers/components/VolunteersView';
import { makeTask } from '@/src/test/fixtures';
import type { VolunteerTask } from '@/src/types';

const tasks: VolunteerTask[] = [
  makeTask({ id: 't1', title: 'Verify Gate C Ramp', status: 'completed' }),
  makeTask({ id: 't2', title: 'Inventory Medical Kits', status: 'pending' }),
];

const setup = (tasksOverride = tasks) => ({
  tasks: tasksOverride,
  setTasks: vi.fn(),
  showToast: vi.fn(),
});

describe('VolunteersView', () => {
  it('should_render_the_page_header_and_metric_labels', () => {
    render(<VolunteersView {...setup()} />);
    expect(screen.getByText('Volunteer Workspace')).toBeInTheDocument();
    expect(screen.getByText('Total Tasks')).toBeInTheDocument();
    expect(screen.getByText('Completion Rate')).toBeInTheDocument();
  });

  it('should_compute_and_render_task_progress_metrics', () => {
    render(<VolunteersView {...setup()} />);
    expect(screen.getByText('50%')).toBeInTheDocument();
    expect(screen.getByText('Verify Gate C Ramp')).toBeInTheDocument();
    expect(screen.getByText('Inventory Medical Kits')).toBeInTheDocument();
  });

  it('should_show_an_empty_state_when_there_are_no_tasks', () => {
    render(<VolunteersView {...setup([])} />);
    expect(
      screen.getByText('No volunteer tasks currently assigned.'),
    ).toBeInTheDocument();
  });

  it('should_cycle_a_task_status_and_notify', async () => {
    const props = setup();
    render(<VolunteersView {...props} />);
    await userEvent.click(
      screen.getByRole('button', { name: /Cycle status for Inventory Medical Kits/ }),
    );

    expect(props.setTasks).toHaveBeenCalledTimes(1);
    const updater = props.setTasks.mock.calls[0][0] as (prev: VolunteerTask[]) => VolunteerTask[];
    const next = updater(tasks);
    expect(next.find((t) => t.id === 't2')?.status).toBe('in-progress');
    expect(props.showToast).toHaveBeenCalledWith('Task status updated to in-progress.');
  });
});
