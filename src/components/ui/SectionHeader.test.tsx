import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import SectionHeader from '@/src/components/ui/SectionHeader';

describe('SectionHeader', () => {
  it('should_render_the_title_inside_a_level_two_heading', () => {
    render(<SectionHeader title="Live Sector Grid" />);
    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveTextContent('Live Sector Grid');
  });

  it('should_render_the_icon_when_provided', () => {
    render(<SectionHeader title="Core Metrics" icon="monitoring" />);
    expect(screen.getByText('monitoring')).toBeInTheDocument();
  });

  it('should_not_render_an_icon_when_omitted', () => {
    render(<SectionHeader title="Core Metrics" />);
    expect(screen.queryByText('monitoring')).not.toBeInTheDocument();
  });

  it('should_render_actions_when_provided', () => {
    render(
      <SectionHeader title="Spectator Requests" actions={<span>3 open</span>} />,
    );
    expect(screen.getByText('3 open')).toBeInTheDocument();
  });
});
