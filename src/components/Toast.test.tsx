import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Toast from '@/src/components/Toast';

describe('Toast', () => {
  it('should_render_the_message_text', () => {
    render(<Toast message="Query dispatched to intelligence core." onClose={() => {}} />);
    expect(screen.getByText('Query dispatched to intelligence core.')).toBeInTheDocument();
  });

  it('should_invoke_onClose_when_the_close_button_is_clicked', async () => {
    const onClose = vi.fn();
    render(<Toast message="Hello" onClose={onClose} />);
    await userEvent.click(screen.getByRole('button'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should_render_an_info_icon_and_close_icon', () => {
    render(<Toast message="Hello" onClose={() => {}} />);
    expect(screen.getByText('info')).toBeInTheDocument();
    expect(screen.getByText('close')).toBeInTheDocument();
  });

  it('should_be_announced_as_a_polite_status_live_region', () => {
    render(<Toast message="Status update" onClose={() => {}} />);
    const region = screen.getByRole('status');
    expect(region).toHaveAttribute('aria-live', 'polite');
    expect(region).toHaveTextContent('Status update');
  });

  it('should_expose_an_accessible_name_on_the_dismiss_button', () => {
    render(<Toast message="Hello" onClose={() => {}} />);
    expect(
      screen.getByRole('button', { name: 'Dismiss notification' }),
    ).toBeInTheDocument();
  });

  it('should_dismiss_on_escape', async () => {
    const onClose = vi.fn();
    render(<Toast message="Hello" onClose={onClose} />);
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
