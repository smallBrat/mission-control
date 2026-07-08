import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import VolunteerTaskItem from '@/src/features/volunteers/components/VolunteerTaskItem';
import { makeTask } from '@/src/test/fixtures';

describe('VolunteerTaskItem', () => {
  const task = makeTask({
    id: 'task-2',
    title: 'Sync Digital Diversion Displays at Gate B Hub',
    description: 'Deploy secondary turnstile guide graphics via local display server.',
    status: 'pending',
  });

  it('should_render_the_title_and_description', () => {
    render(<VolunteerTaskItem task={task} onCycleStatus={() => {}} />);
    expect(screen.getByText('Sync Digital Diversion Displays at Gate B Hub')).toBeInTheDocument();
    expect(
      screen.getByText('Deploy secondary turnstile guide graphics via local display server.'),
    ).toBeInTheDocument();
  });

  it('should_render_the_human_readable_status_label', () => {
    render(<VolunteerTaskItem task={task} onCycleStatus={() => {}} />);
    expect(screen.getByText('Pending')).toBeInTheDocument();
  });

  it('should_expose_the_status_as_a_button_with_an_accessible_label', () => {
    render(<VolunteerTaskItem task={task} onCycleStatus={() => {}} />);
    expect(
      screen.getByRole('button', {
        name: /Cycle status for Sync Digital Diversion Displays at Gate B Hub/,
      }),
    ).toBeInTheDocument();
  });

  it('should_call_onCycleStatus_with_the_task_when_clicked', async () => {
    const onCycleStatus = vi.fn();
    render(<VolunteerTaskItem task={task} onCycleStatus={onCycleStatus} />);
    await userEvent.click(
      screen.getByRole('button', {
        name: /Cycle status for Sync Digital Diversion Displays at Gate B Hub/,
      }),
    );
    expect(onCycleStatus).toHaveBeenCalledWith(task);
  });
});
