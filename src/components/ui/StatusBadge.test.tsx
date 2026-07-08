import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import StatusBadge from '@/src/components/ui/StatusBadge';

describe('StatusBadge', () => {
  it('should_render_the_supplied_label', () => {
    render(<StatusBadge label="High" />);
    expect(screen.getByText('High')).toBeInTheDocument();
  });

  it('should_render_with_the_default_neutral_tone_when_unspecified', () => {
    const { container } = render(<StatusBadge label="Stable" />);
    const badge = container.querySelector('span');
    expect(badge).not.toBeNull();
    expect(badge?.className).toContain('border-secondary/40');
  });

  it('should_apply_the_critical_tone_classes', () => {
    const { container } = render(<StatusBadge label="Active" tone="critical" />);
    const badge = container.querySelector('span');
    expect(badge?.className).toContain('bg-error');
  });
});
