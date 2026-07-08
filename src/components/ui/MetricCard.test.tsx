import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import MetricCard from '@/src/components/ui/MetricCard';

describe('MetricCard', () => {
  it('should_render_label_and_value', () => {
    render(<MetricCard label="Venues" value={6} />);
    expect(screen.getByText('Venues')).toBeInTheDocument();
    expect(screen.getByText('6')).toBeInTheDocument();
  });

  it('should_render_the_icon_when_provided', () => {
    render(<MetricCard label="Venues" value={6} icon="stadium" />);
    expect(screen.getByText('stadium')).toBeInTheDocument();
  });

  it('should_not_render_an_icon_when_omitted', () => {
    render(<MetricCard label="Venues" value={6} />);
    expect(screen.queryByText('stadium')).not.toBeInTheDocument();
  });

  it('should_render_the_hint_when_provided', () => {
    render(<MetricCard label="Energy" value={4120} hint="-12% vs baseline" />);
    expect(screen.getByText('-12% vs baseline')).toBeInTheDocument();
  });

  it('should_not_render_a_hint_when_omitted', () => {
    render(<MetricCard label="Energy" value={4120} />);
    expect(screen.queryByText('-12% vs baseline')).not.toBeInTheDocument();
  });

  it('should_render_string_values_verbatim', () => {
    render(<MetricCard label="Rate" value="67%" />);
    expect(screen.getByText('67%')).toBeInTheDocument();
  });
});
