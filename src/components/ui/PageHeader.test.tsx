import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import PageHeader from '@/src/components/ui/PageHeader';

describe('PageHeader', () => {
  it('should_render_the_title_inside_a_level_one_heading', () => {
    render(<PageHeader title="Active Incidents" />);
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent('Active Incidents');
  });

  it('should_render_the_subtitle_when_provided', () => {
    render(<PageHeader title="Active Incidents" subtitle="Security & Operations Feed" />);
    expect(screen.getByText('Security & Operations Feed')).toBeInTheDocument();
  });

  it('should_not_render_a_subtitle_when_omitted', () => {
    render(<PageHeader title="Active Incidents" />);
    expect(screen.queryByText('Security & Operations Feed')).not.toBeInTheDocument();
  });

  it('should_render_actions_when_provided', () => {
    render(
      <PageHeader title="Venues" actions={<button type="button">Refresh</button>} />,
    );
    expect(screen.getByRole('button', { name: 'Refresh' })).toBeInTheDocument();
  });
});
