import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ContactCard from '@/src/features/settings/components/ContactCard';
import { makeContact } from '@/src/test/fixtures';

describe('ContactCard', () => {
  const contact = makeContact({
    id: 'c-1',
    name: 'FIFA Security Command Center',
    protocol: 'Code 1 Direct Line, SECURE-99',
    icon: 'local_police',
  });

  it('should_render_the_contact_name_protocol_and_icon', () => {
    render(<ContactCard contact={contact} onRemove={() => {}} />);
    expect(screen.getByText('FIFA Security Command Center')).toBeInTheDocument();
    expect(screen.getByText('Code 1 Direct Line, SECURE-99')).toBeInTheDocument();
    expect(screen.getByText('local_police')).toBeInTheDocument();
  });

  it('should_expose_the_remove_button_with_an_accessible_label', () => {
    render(<ContactCard contact={contact} onRemove={() => {}} />);
    expect(
      screen.getByRole('button', {
        name: 'Remove FIFA Security Command Center from priority contacts',
      }),
    ).toBeInTheDocument();
  });

  it('should_call_onRemove_with_the_contact_when_clicked', async () => {
    const onRemove = vi.fn();
    render(<ContactCard contact={contact} onRemove={onRemove} />);
    await userEvent.click(
      screen.getByRole('button', {
        name: 'Remove FIFA Security Command Center from priority contacts',
      }),
    );
    expect(onRemove).toHaveBeenCalledWith(contact);
  });
});
