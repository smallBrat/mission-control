import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import HomeView from '@/src/features/home/components/HomeView';

const setup = () => ({
  onLaunchControl: vi.fn(),
  setActiveTab: vi.fn(),
});

describe('HomeView', () => {
  it('should_render_the_mission_control_title', () => {
    render(<HomeView {...setup()} />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Mission Control' }),
    ).toBeInTheDocument();
  });

  it('should_render_the_operational_summary_metric_labels', () => {
    render(<HomeView {...setup()} />);
    expect(screen.getByText('Venues Monitored')).toBeInTheDocument();
    expect(screen.getByText('Active Incidents')).toBeInTheDocument();
    expect(screen.getByText('Volunteers Deployed')).toBeInTheDocument();
    expect(screen.getByText('Accessibility Pending')).toBeInTheDocument();
    expect(screen.getByText('Open Tasks')).toBeInTheDocument();
    expect(screen.getByText('Priority Contacts')).toBeInTheDocument();
  });

  it('should_call_onLaunchControl_when_the_console_button_is_clicked', async () => {
    const { onLaunchControl } = setup();
    render(<HomeView onLaunchControl={onLaunchControl} setActiveTab={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: /Launch Control Console/ }));
    expect(onLaunchControl).toHaveBeenCalledTimes(1);
  });

  it('should_navigate_to_a_module_when_a_quick_access_card_is_clicked', async () => {
    const { setActiveTab } = setup();
    render(<HomeView onLaunchControl={vi.fn()} setActiveTab={setActiveTab} />);
    await userEvent.click(screen.getByRole('button', { name: /AI Assistant/ }));
    expect(setActiveTab).toHaveBeenCalledWith('assistant');
  });
});
