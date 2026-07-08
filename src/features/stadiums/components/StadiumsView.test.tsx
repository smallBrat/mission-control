import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StadiumsView from '@/src/features/stadiums/components/StadiumsView';
import { makeStadium } from '@/src/test/fixtures';
import type { StadiumStatus } from '@/src/types';

const stadiums: StadiumStatus[] = [
  makeStadium({ id: 'metlife', name: 'MetLife Stadium' }),
  makeStadium({ id: 'sofi', name: 'SoFi Stadium' }),
  makeStadium({ id: 'bcplace', name: 'BC Place' }),
];

const setup = (searchQuery = '', stadiumsOverride = stadiums) => ({
  stadiums: stadiumsOverride,
  setStadiums: vi.fn(),
  showToast: vi.fn(),
  searchQuery,
});

describe('StadiumsView', () => {
  it('should_render_the_page_header_and_venue_count', () => {
    render(<StadiumsView {...setup()} />);
    expect(screen.getByText('Stadium Operations')).toBeInTheDocument();
    expect(screen.getByText('3 / 3 venues')).toBeInTheDocument();
  });

  it('should_render_all_stadiums_when_search_query_is_empty', () => {
    render(<StadiumsView {...setup()} />);
    expect(screen.getByText('MetLife Stadium')).toBeInTheDocument();
    expect(screen.getByText('SoFi Stadium')).toBeInTheDocument();
    expect(screen.getByText('BC Place')).toBeInTheDocument();
  });

  it('should_filter_stadiums_by_the_search_query_and_update_count', () => {
    render(<StadiumsView {...setup('metlife')} />);
    expect(screen.getByText('MetLife Stadium')).toBeInTheDocument();
    expect(screen.queryByText('SoFi Stadium')).not.toBeInTheDocument();
    expect(screen.queryByText('BC Place')).not.toBeInTheDocument();
    expect(screen.getByText('1 / 3 venues')).toBeInTheDocument();
  });

  it('should_show_an_empty_state_when_no_venue_matches', () => {
    render(<StadiumsView {...setup('zzznomatch')} />);
    expect(
      screen.getByText('No venues match the current registry query.'),
    ).toBeInTheDocument();
  });

  it('should_cycle_a_stadium_status_and_notify', async () => {
    const props = setup();
    render(<StadiumsView {...props} />);
    await userEvent.click(
      screen.getByRole('button', { name: /Cycle status for MetLife Stadium/ }),
    );

    expect(props.setStadiums).toHaveBeenCalledTimes(1);
    const updater = props.setStadiums.mock.calls[0][0] as (prev: StadiumStatus[]) => StadiumStatus[];
    const next = updater(stadiums);
    expect(next.find((s) => s.id === 'metlife')?.status).toBe('Warning');
    expect(props.showToast).toHaveBeenCalledWith('MetLife Stadium status updated to Warning.');
  });
});
