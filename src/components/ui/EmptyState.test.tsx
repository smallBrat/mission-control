import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import EmptyState from '@/src/components/ui/EmptyState';

describe('EmptyState', () => {
  it('should_render_the_message', () => {
    render(<EmptyState message="No incidents match the selected severity filter." />);
    expect(
      screen.getByText('No incidents match the selected severity filter.'),
    ).toBeInTheDocument();
  });

  it('should_render_the_default_info_icon_when_no_icon_is_provided', () => {
    render(<EmptyState message="Nothing here" />);
    expect(screen.getByText('info')).toBeInTheDocument();
  });

  it('should_render_the_custom_icon_when_provided', () => {
    render(<EmptyState icon="search_off" message="No results" />);
    expect(screen.getByText('search_off')).toBeInTheDocument();
    expect(screen.queryByText('info')).not.toBeInTheDocument();
  });
});
