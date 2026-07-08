import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Tab } from '@/src/types';
import Sidebar from '@/src/components/Sidebar';

const setup = (activeTab: Tab = 'home') => ({
  activeTab,
  setActiveTab: vi.fn(),
  onGlobalReport: vi.fn(),
  onSupportClick: vi.fn(),
});

describe('Sidebar', () => {
  it('should_render_a_navigation_landmark', () => {
    render(<Sidebar {...setup()} />);
    expect(
      screen.getByRole('navigation', { name: /operations directory/i }),
    ).toBeInTheDocument();
  });

  it('should_mark_the_active_nav_item_with_aria_current_page', () => {
    render(<Sidebar {...setup('stadiums')} />);
    const active = screen.getByRole('button', { name: /Stadiums/ });
    expect(active).toHaveAttribute('aria-current', 'page');
  });

  it('should_not_mark_inactive_nav_items_with_aria_current', () => {
    render(<Sidebar {...setup('stadiums')} />);
    const inactive = screen.getByRole('button', { name: /AI Assistant/ });
    expect(inactive).not.toHaveAttribute('aria-current');
  });

  it('should_navigate_when_a_nav_item_is_activated', async () => {
    const setActiveTab = vi.fn();
    render(<Sidebar {...setup()} setActiveTab={setActiveTab} />);
    await userEvent.click(screen.getByRole('button', { name: /AI Assistant/ }));
    expect(setActiveTab).toHaveBeenCalledWith('assistant');
  });

  it('should_expose_the_alert_badge_as_text_not_color_only', () => {
    render(<Sidebar {...setup()} />);
    // The Incidents nav item carries a badge; the badge must not rely on the
    // red square alone, so a screen-reader text equivalent exists.
    const incidents = screen.getByRole('button', { name: /Incidents/ });
    expect(incidents).toHaveTextContent('Alert');
  });

  it('should_render_the_brand_as_a_button_not_a_heading', () => {
    render(<Sidebar {...setup()} />);
    // The brand must not compete with the active view's h1, so it is a
    // button, not a heading.
    expect(
      screen.getByRole('button', { name: 'QUADRANT — go to home dashboard' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
  });
});
