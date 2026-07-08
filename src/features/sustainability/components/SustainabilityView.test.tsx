import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SustainabilityView from '@/src/features/sustainability/components/SustainabilityView';

// Mock the AI API so the on-demand ESG brief never reaches the network
// (parameters/04_testing.md — mock external systems).
vi.mock('@/src/services/api/apiClient', () => ({
  aiApi: {
    summarize: vi.fn().mockResolvedValue({
      executiveSummary: 'Overall sustainability posture is positive.',
      keyRisks: ['Greywater reclamation tank at risk'],
      recommendations: ['Schedule tank refit before Round 3'],
      priorityActions: ['Monitor solar canopy output'],
    }),
    chat: vi.fn(),
    recommend: vi.fn(),
    navigate: vi.fn(),
    translate: vi.fn(),
  },
  ApiClientError: class ApiClientError extends Error {},
}));

const showToast = vi.fn();

describe('SustainabilityView', () => {
  it('should_render_the_page_header', () => {
    render(<SustainabilityView showToast={showToast} />);
    expect(screen.getByText('Sustainability Overview')).toBeInTheDocument();
  });

  it('should_render_core_metrics', () => {
    render(<SustainabilityView showToast={showToast} />);
    expect(screen.getByText('Energy Draw')).toBeInTheDocument();
    expect(screen.getByText('Water Reclaimed')).toBeInTheDocument();
  });

  it('should_render_initiatives', () => {
    render(<SustainabilityView showToast={showToast} />);
    expect(screen.getByText('Solar Canopy Output')).toBeInTheDocument();
    expect(screen.getByText('Greywater Reuse')).toBeInTheDocument();
  });

  it('should_generate_a_gemini_esg_brief_on_demand', async () => {
    render(<SustainabilityView showToast={showToast} />);
    await userEvent.click(screen.getByRole('button', { name: /Export ESG Report/ }));
    expect(showToast).toHaveBeenCalledWith('Generating sustainability ESG brief with Gemini…');
    // The Gemini-generated executive summary appears in the dialog.
    await waitFor(() =>
      expect(
        screen.getByText('Overall sustainability posture is positive.'),
      ).toBeInTheDocument(),
    );
  });
});
