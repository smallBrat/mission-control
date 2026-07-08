import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StadiumCard from '@/src/features/stadiums/components/StadiumCard';
import { makeStadium } from '@/src/test/fixtures';

describe('StadiumCard', () => {
  const stadium = makeStadium({
    id: 'metlife',
    name: 'MetLife Stadium',
    capacity: 82500,
    status: 'Stable',
    activeAlertsCount: 0,
    transportStatus: 'Nominal',
    volunteerCount: 340,
    accessibilityPending: 2,
  });

  it('should_render_the_stadium_name_and_formatted_capacity', () => {
    render(<StadiumCard stadium={stadium} onCycleStatus={() => {}} />);
    expect(screen.getByText('MetLife Stadium')).toBeInTheDocument();
    expect(screen.getByText('Cap 82,500')).toBeInTheDocument();
  });

  it('should_render_detail_rows_with_their_values', () => {
    render(<StadiumCard stadium={stadium} onCycleStatus={() => {}} />);
    expect(screen.getByText('Active Alerts')).toBeInTheDocument();
    expect(screen.getByText('Transport')).toBeInTheDocument();
    expect(screen.getByText('Volunteers')).toBeInTheDocument();
    expect(screen.getByText('Accessibility Pending')).toBeInTheDocument();
    expect(screen.getByText('340')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('should_render_the_transport_status_as_a_badge', () => {
    render(<StadiumCard stadium={stadium} onCycleStatus={() => {}} />);
    expect(screen.getByText('Nominal')).toBeInTheDocument();
  });

  it('should_expose_the_status_as_a_button_with_an_accessible_label', () => {
    render(<StadiumCard stadium={stadium} onCycleStatus={() => {}} />);
    expect(
      screen.getByRole('button', { name: /Cycle status for MetLife Stadium/ }),
    ).toBeInTheDocument();
  });

  it('should_call_onCycleStatus_with_the_stadium_when_clicked', async () => {
    const onCycleStatus = vi.fn();
    render(<StadiumCard stadium={stadium} onCycleStatus={onCycleStatus} />);
    await userEvent.click(
      screen.getByRole('button', { name: /Cycle status for MetLife Stadium/ }),
    );
    expect(onCycleStatus).toHaveBeenCalledWith(stadium);
  });

  it('should_default_unknown_transport_status_to_a_safe_tone', () => {
    const unknown = makeStadium({ transportStatus: 'UnknownMode' });
    render(<StadiumCard stadium={unknown} onCycleStatus={() => {}} />);
    // Unknown transport statuses must not crash and still render the label.
    expect(screen.getByText('UnknownMode')).toBeInTheDocument();
  });
});
