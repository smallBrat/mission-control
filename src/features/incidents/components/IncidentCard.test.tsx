import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import IncidentCard from '@/src/features/incidents/components/IncidentCard';
import { makeIncident } from '@/src/test/fixtures';

// Mock the AI API so the on-demand analysis never reaches the network
// (parameters/04_testing.md — mock external systems, keep logic real).
vi.mock('@/src/services/api/apiClient', () => ({
  aiApi: {
    recommend: vi.fn().mockResolvedValue({
      rationale: 'Prioritise medical response and clear adjacent sectors.',
      recommendations: ['Dispatch EMT squad', 'Clear Sector 4 concourse'],
      priorityActions: ['Confirm EMT arrival'],
    }),
    chat: vi.fn(),
    summarize: vi.fn(),
    navigate: vi.fn(),
    translate: vi.fn(),
  },
  ApiClientError: class ApiClientError extends Error {},
}));

describe('IncidentCard', () => {
  const incident = makeIncident({
    id: 'inc-1',
    title: 'Sector 4 Food Court Medical Distress',
    severity: 'high',
    status: 'active',
    time: '14:38',
    timeAgo: '4 mins ago',
    report: 'Spectator reported dizziness. EMT Squad dispatched.',
    tags: ['Medical', 'Sector 4', 'Emergency'],
  });

  const setup = () => ({
    onAdvanceStatus: vi.fn(),
    showToast: vi.fn(),
  });

  it('should_render_the_incident_title_and_field_report', () => {
    render(<IncidentCard incident={incident} {...setup()} />);
    expect(screen.getByText('Sector 4 Food Court Medical Distress')).toBeInTheDocument();
    expect(screen.getByText('Spectator reported dizziness. EMT Squad dispatched.')).toBeInTheDocument();
  });

  it('should_label_the_seed_text_as_a_field_report_not_an_ai_summary', () => {
    render(<IncidentCard incident={incident} {...setup()} />);
    expect(screen.getByText('Field Report')).toBeInTheDocument();
  });

  it('should_render_severity_and_status_badges', () => {
    render(<IncidentCard incident={incident} {...setup()} />);
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('should_render_all_tags', () => {
    render(<IncidentCard incident={incident} {...setup()} />);
    expect(screen.getByText('Medical')).toBeInTheDocument();
    expect(screen.getByText('Sector 4')).toBeInTheDocument();
    expect(screen.getByText('Emergency')).toBeInTheDocument();
  });

  it('should_render_the_timestamp_and_relative_time', () => {
    render(<IncidentCard incident={incident} {...setup()} />);
    // The timestamp is rendered inside a <time> element and the relative time
    // in a sibling span; assert each piece directly rather than the joined
    // string, which is split across elements for assistive tech.
    expect(screen.getByText('14:38')).toBeInTheDocument();
    expect(screen.getByText('4 mins ago')).toBeInTheDocument();
  });

  it('should_call_onAdvanceStatus_with_the_incident_when_clicked', async () => {
    const { onAdvanceStatus } = setup();
    render(<IncidentCard incident={incident} onAdvanceStatus={onAdvanceStatus} showToast={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: /Advance Status/ }));
    expect(onAdvanceStatus).toHaveBeenCalledWith(incident);
  });

  it('should_generate_an_ai_analysis_on_demand_via_gemini', async () => {
    const { showToast } = setup();
    render(<IncidentCard incident={incident} onAdvanceStatus={vi.fn()} showToast={showToast} />);
    await userEvent.click(screen.getByRole('button', { name: /Generate AI Analysis/ }));
    expect(showToast).toHaveBeenCalledWith(
      'Generating AI analysis for Sector 4 Food Court Medical Distress…',
    );
    // The Gemini-generated rationale appears in the dialog once resolved.
    await waitFor(() =>
      expect(
        screen.getByText('Prioritise medical response and clear adjacent sectors.'),
      ).toBeInTheDocument(),
    );
  });
});
