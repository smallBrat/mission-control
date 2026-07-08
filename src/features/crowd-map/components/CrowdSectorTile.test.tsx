import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CrowdSectorTile from '@/src/features/crowd-map/components/CrowdSectorTile';
import type { CrowdSector } from '@/src/features/crowd-map/constants/crowdMapData';

const sector: CrowdSector = {
  id: 'sec-a',
  label: 'Sector A',
  gate: 'Gate B',
  density: 'High',
  occupancy: 82,
  recommendation: 'Divert overflow to Gate C East corridor.',
};

describe('CrowdSectorTile', () => {
  it('should_render_the_sector_label_gate_and_occupancy', () => {
    render(<CrowdSectorTile sector={sector} onSelect={() => {}} />);
    expect(screen.getByText('Sector A')).toBeInTheDocument();
    expect(screen.getByText('Gate B')).toBeInTheDocument();
    expect(screen.getByText('82%')).toBeInTheDocument();
  });

  it('should_render_the_density_as_a_badge', () => {
    render(<CrowdSectorTile sector={sector} onSelect={() => {}} />);
    expect(screen.getByText('High')).toBeInTheDocument();
  });

  it('should_render_as_a_button', () => {
    render(<CrowdSectorTile sector={sector} onSelect={() => {}} />);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('should_call_onSelect_with_the_sector_when_clicked', async () => {
    const onSelect = vi.fn();
    render(<CrowdSectorTile sector={sector} onSelect={onSelect} />);
    await userEvent.click(screen.getByRole('button'));
    expect(onSelect).toHaveBeenCalledWith(sector);
  });

  it('should_expose_gate_density_occupancy_and_recommendation_in_its_accessible_name', () => {
    render(<CrowdSectorTile sector={sector} onSelect={() => {}} />);
    const button = screen.getByRole('button');
    // The tile is the view's "map"; its accessible name must carry the full
    // text equivalent so screen reader users get the same guidance as sighted
    // users (parameters/05_accessibility.md — "Maps").
    expect(button).toHaveAccessibleName(/Sector A/);
    expect(button).toHaveAccessibleName(/Gate B/);
    expect(button).toHaveAccessibleName(/High density/);
    expect(button).toHaveAccessibleName(/82 percent occupancy/);
    expect(button).toHaveAccessibleName(/Recommendation: Divert overflow to Gate C East corridor/);
  });
});
