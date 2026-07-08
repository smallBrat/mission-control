import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CrowdMapView from '@/src/features/crowd-map/components/CrowdMapView';
import { CROWD_SECTORS } from '@/src/features/crowd-map/constants/crowdMapData';

// Mock the AI API so the on-demand crowd strategy never reaches the network
// (parameters/04_testing.md — mock external systems).
vi.mock('@/src/services/api/apiClient', () => ({
  aiApi: {
    recommend: vi.fn().mockResolvedValue({
      rationale: 'Divert overflow from Sector B to Gate C.',
      recommendations: ['Open Gate C auxiliary lanes'],
      priorityActions: ['Deploy Crowd Marshals at Sector B'],
    }),
    chat: vi.fn(),
    summarize: vi.fn(),
    navigate: vi.fn(),
    translate: vi.fn(),
  },
  ApiClientError: class ApiClientError extends Error {},
}));

const showToast = vi.fn();

describe('CrowdMapView', () => {
  it('should_render_the_page_header_and_density_labels', () => {
    render(<CrowdMapView showToast={showToast} />);
    expect(screen.getByText('Crowd Map')).toBeInTheDocument();
    // The legend always renders the full density vocabulary; tiles repeat some
    // labels, so assert each density is present at least once.
    expect(screen.getAllByText('Low').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Moderate').length).toBeGreaterThan(0);
    expect(screen.getAllByText('High').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Critical').length).toBeGreaterThan(0);
  });

  it('should_render_one_selectable_tile_per_sector', () => {
    render(<CrowdMapView showToast={showToast} />);
    // Each sector renders as a tile button whose accessible name includes the
    // sector label (the header also has a "Generate Strategy" button, so count
    // sector tiles by their labels rather than all buttons).
    const sectorButtons = CROWD_SECTORS.map((sector) =>
      screen.getByRole('button', { name: new RegExp(sector.label) }),
    );
    expect(sectorButtons).toHaveLength(CROWD_SECTORS.length);
  });

  it('should_notify_with_the_sector_recommendation_when_a_tile_is_selected', async () => {
    render(<CrowdMapView showToast={showToast} />);
    await userEvent.click(screen.getByRole('button', { name: /Sector B/ }));
    expect(showToast).toHaveBeenCalledWith(
      'Sector B // Activate secondary egress; deploy Crowd Marshals.',
    );
  });

  it('should_label_the_telemetry_as_simulated', () => {
    render(<CrowdMapView showToast={showToast} />);
    expect(screen.getByText(/Simulated/)).toBeInTheDocument();
  });

  it('should_open_a_gemini_crowd_strategy_brief_on_demand', async () => {
    render(<CrowdMapView showToast={showToast} />);
    await userEvent.click(screen.getByRole('button', { name: /Generate Strategy/ }));
    expect(showToast).toHaveBeenCalledWith('Generating crowd management strategy with Gemini…');
  });
});
