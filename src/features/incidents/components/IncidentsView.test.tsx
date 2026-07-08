import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import IncidentsView from '@/src/features/incidents/components/IncidentsView';
import { makeIncident } from '@/src/test/fixtures';
import type { Incident } from '@/src/types';

const mixed: Incident[] = [
  makeIncident({ id: 'low', title: 'Low Incident', severity: 'low' }),
  makeIncident({ id: 'high', title: 'High Incident', severity: 'high' }),
  makeIncident({ id: 'med', title: 'Medium Incident', severity: 'medium' }),
];

const setup = (incidents: Incident[]) => ({
  incidents,
  setIncidents: vi.fn(),
  showToast: vi.fn(),
});

describe('IncidentsView', () => {
  it('should_render_the_page_header', () => {
    render(<IncidentsView {...setup(mixed)} />);
    expect(screen.getByText('Active Incidents')).toBeInTheDocument();
  });

  it('should_render_severity_filter_buttons', () => {
    render(<IncidentsView {...setup(mixed)} />);
    expect(screen.getByRole('button', { name: 'All' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'High' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Medium' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Low' })).toBeInTheDocument();
  });

  it('should_expose_the_active_severity_filter_via_aria_pressed', () => {
    render(<IncidentsView {...setup(mixed)} />);
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'High' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('should_update_aria_pressed_when_a_filter_is_selected', async () => {
    render(<IncidentsView {...setup(mixed)} />);
    await userEvent.click(screen.getByRole('button', { name: 'High' }));
    expect(screen.getByRole('button', { name: 'High' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('should_sort_incidents_by_severity_high_first', () => {
    render(<IncidentsView {...setup(mixed)} />);
    const titles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(titles).toEqual(['High Incident', 'Medium Incident', 'Low Incident']);
  });

  it('should_filter_to_high_severity_only_when_high_is_selected', async () => {
    render(<IncidentsView {...setup(mixed)} />);
    await userEvent.click(screen.getByRole('button', { name: 'High' }));
    expect(screen.getByText('High Incident')).toBeInTheDocument();
    expect(screen.queryByText('Medium Incident')).not.toBeInTheDocument();
    expect(screen.queryByText('Low Incident')).not.toBeInTheDocument();
  });

  it('should_show_an_empty_state_when_no_incidents_match_the_filter', async () => {
    const onlyHigh = [makeIncident({ id: 'h', title: 'High Incident', severity: 'high' })];
    render(<IncidentsView {...setup(onlyHigh)} />);
    await userEvent.click(screen.getByRole('button', { name: 'Medium' }));
    expect(
      screen.getByText('No incidents match the selected severity filter.'),
    ).toBeInTheDocument();
  });

  it('should_advance_an_incident_status_and_notify', async () => {
    const active = makeIncident({ id: 'h', title: 'High Incident', severity: 'high', status: 'active' });
    const { setIncidents, showToast } = setup([active]);
    render(<IncidentsView incidents={[active]} setIncidents={setIncidents} showToast={showToast} />);
    await userEvent.click(screen.getByRole('button', { name: /Advance Status/ }));

    expect(setIncidents).toHaveBeenCalledTimes(1);
    const updater = setIncidents.mock.calls[0][0] as (prev: Incident[]) => Incident[];
    const next = updater([active]);
    expect(next[0].status).toBe('mitigating');
    expect(showToast).toHaveBeenCalledWith('High Incident status advanced to mitigating.');
  });
});
