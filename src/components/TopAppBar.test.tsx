import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Tab } from '@/src/types';
import TopAppBar from '@/src/components/TopAppBar';

const setup = () => ({
  activeTab: 'home' as Tab,
  setActiveTab: vi.fn(),
  searchQuery: '',
  setSearchQuery: vi.fn(),
  onLiveFeedClick: vi.fn(),
  onAlertsClick: vi.fn(),
  onNotificationClick: vi.fn(),
});

describe('TopAppBar', () => {
  it('should_expose_aria_expanded_false_on_the_menu_trigger_initially', () => {
    render(<TopAppBar {...setup()} />);
    const trigger = screen.getByRole('button', { name: 'Toggle navigation menu' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveAttribute('aria-controls');
  });

  it('should_open_a_modal_dialog_when_the_trigger_is_activated', async () => {
    render(<TopAppBar {...setup()} />);
    const trigger = screen.getByRole('button', { name: 'Toggle navigation menu' });
    await userEvent.click(trigger);

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleName(/navigation menu/i);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('should_close_the_dialog_on_escape', async () => {
    render(<TopAppBar {...setup()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Toggle navigation menu' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('should_expose_accessible_names_on_icon_only_buttons', () => {
    render(<TopAppBar {...setup()} />);
    expect(screen.getByRole('button', { name: /account settings/i })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /notifications — open alert feed/i }),
    ).toBeInTheDocument();
  });

  it('should_associate_a_label_with_the_search_input', () => {
    render(<TopAppBar {...setup()} />);
    const search = screen.getByLabelText('Search venue registries');
    expect(search).toHaveAttribute('id', 'registry-search');
    expect(document.querySelector('label[for="registry-search"]')).not.toBeNull();
  });

  it('should_expose_the_clock_as_a_time_element_with_an_accessible_name', () => {
    render(<TopAppBar {...setup()} />);
    const clock = screen.getByLabelText(/system time/i);
    expect(clock.tagName).toBe('TIME');
  });
});
