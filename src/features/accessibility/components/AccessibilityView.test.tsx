import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AccessibilityView from '@/src/features/accessibility/components/AccessibilityView';

// Mock the AI API so the navigator never reaches the network
// (parameters/04_testing.md — mock external systems).
vi.mock('@/src/services/api/apiClient', () => ({
  aiApi: {
    navigate: vi.fn().mockResolvedValue({
      routeSummary: 'Route via Gate C to Sector 7.',
      steps: ['Proceed to Gate C', 'Follow the concourse to Sector 7'],
      accessibilityNotes: 'Step-free route via the East lift.',
      estimatedTime: '~6 min walk',
    }),
    chat: vi.fn(),
    summarize: vi.fn(),
    recommend: vi.fn(),
    translate: vi.fn(),
  },
  ApiClientError: class ApiClientError extends Error {},
}));

const showToast = vi.fn();

describe('AccessibilityView', () => {
  it('should_render_the_page_header', () => {
    render(<AccessibilityView showToast={showToast} />);
    expect(screen.getByText('Accessibility Hub')).toBeInTheDocument();
  });

  it('should_render_facility_availability_cards', () => {
    render(<AccessibilityView showToast={showToast} />);
    expect(screen.getByText('ADA Ramps Clear')).toBeInTheDocument();
    expect(screen.getByText('Platform Lifts Online')).toBeInTheDocument();
  });

  it('should_render_spectator_requests_and_open_count', () => {
    render(<AccessibilityView showToast={showToast} />);
    expect(screen.getByText('Wheelchair Escort')).toBeInTheDocument();
    expect(screen.getByText('ASL Interpreter')).toBeInTheDocument();
    expect(screen.getByText('3 open')).toBeInTheDocument();
  });

  it('should_dispatch_the_coordinator_and_notify', async () => {
    render(<AccessibilityView showToast={showToast} />);
    await userEvent.click(screen.getByRole('button', { name: /Dispatch Coordinator/ }));
    expect(showToast).toHaveBeenCalledWith(
      'ADA coordinator dispatched to review open accessibility requests.',
    );
  });

  it('should_render_the_ai_navigator_section', () => {
    render(<AccessibilityView showToast={showToast} />);
    expect(screen.getByText('AI Navigator')).toBeInTheDocument();
    expect(screen.getByLabelText('Navigation question')).toBeInTheDocument();
  });

  it('should_generate_structured_navigation_guidance_via_gemini', async () => {
    render(<AccessibilityView showToast={showToast} />);
    await userEvent.type(screen.getByLabelText('Navigation question'), 'How do I reach Gate C?');
    await userEvent.click(screen.getByRole('button', { name: /Get Route/ }));
    await waitFor(() =>
      expect(screen.getByText('Route via Gate C to Sector 7.')).toBeInTheDocument(),
    );
    expect(screen.getByText('~6 min walk')).toBeInTheDocument();
    expect(screen.getByText('Step-free route via the East lift.')).toBeInTheDocument();
  });
});
