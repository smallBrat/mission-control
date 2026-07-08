import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SettingsView from '@/src/features/settings/components/SettingsView';
import { makeContact } from '@/src/test/fixtures';
import type { Contact } from '@/src/types';

const contacts: Contact[] = [
  makeContact({ id: 'c-1', name: 'FIFA Security Command Center' }),
  makeContact({ id: 'c-2', name: 'Local Emergency Medical Dispatch' }),
];

const setup = (contactsOverride = contacts) => ({
  contacts: contactsOverride,
  setContacts: vi.fn(),
  showToast: vi.fn(),
});

describe('SettingsView', () => {
  it('should_render_all_operational_toggles', () => {
    render(<SettingsView {...setup()} />);
    expect(screen.getByText('Live Alert Audio')).toBeInTheDocument();
    expect(screen.getByText('Telemetry Streaming')).toBeInTheDocument();
    expect(screen.getByText('AI Auto-Triage')).toBeInTheDocument();
    expect(screen.getByText('Dark Ops Mode')).toBeInTheDocument();
  });

  it('should_notify_when_a_toggle_is_flipped', async () => {
    const props = setup();
    render(<SettingsView {...props} />);
    const toggle = screen.getByRole('button', { name: /Live Alert Audio/ });
    await userEvent.click(toggle);
    expect(props.showToast).toHaveBeenCalledWith('Live Alert Audio disabled.');
  });

  it('should_persist_toggle_state_across_clicks', async () => {
    const props = setup();
    render(<SettingsView {...props} />);
    const toggle = screen.getByRole('button', { name: /Live Alert Audio/ });
    await userEvent.click(toggle);
    await userEvent.click(toggle);
    expect(props.showToast).toHaveBeenNthCalledWith(1, 'Live Alert Audio disabled.');
    expect(props.showToast).toHaveBeenNthCalledWith(2, 'Live Alert Audio enabled.');
  });

  it('should_render_priority_contacts', () => {
    render(<SettingsView {...setup()} />);
    expect(screen.getByText('FIFA Security Command Center')).toBeInTheDocument();
    expect(screen.getByText('Local Emergency Medical Dispatch')).toBeInTheDocument();
  });

  it('should_remove_a_contact_and_notify', async () => {
    const props = setup();
    render(<SettingsView {...props} />);
    await userEvent.click(
      screen.getByRole('button', {
        name: 'Remove FIFA Security Command Center from priority contacts',
      }),
    );

    expect(props.setContacts).toHaveBeenCalledTimes(1);
    const updater = props.setContacts.mock.calls[0][0] as (prev: Contact[]) => Contact[];
    const next = updater(contacts);
    expect(next).toHaveLength(1);
    expect(next[0].id).toBe('c-2');
    expect(props.showToast).toHaveBeenCalledWith(
      'FIFA Security Command Center removed from priority contacts.',
    );
  });

  it('should_show_an_empty_state_when_no_contacts_are_configured', () => {
    render(<SettingsView {...setup([])} />);
    expect(screen.getByText('No priority contacts configured.')).toBeInTheDocument();
  });

  it('should_expose_toggle_state_via_aria_pressed', () => {
    render(<SettingsView {...setup()} />);
    // Live Alert Audio and Telemetry Streaming start enabled.
    expect(screen.getByRole('button', { name: 'Live Alert Audio' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    // AI Auto-Triage and Dark Ops Mode start disabled.
    expect(screen.getByRole('button', { name: 'AI Auto-Triage' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('should_flip_aria_pressed_when_a_toggle_is_activated', async () => {
    render(<SettingsView {...setup()} />);
    const toggle = screen.getByRole('button', { name: 'AI Auto-Triage' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
  });
});
