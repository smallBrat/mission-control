import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import ChatMessage from '@/src/features/ai-assistant/components/ChatMessage';
import { makeMessage } from '@/src/test/fixtures';
import type { Message } from '@/src/types';

describe('ChatMessage', () => {
  it('should_render_operator_label_for_user_messages', () => {
    render(<ChatMessage message={makeMessage({ sender: 'user', text: 'Hello core' })} />);
    expect(screen.getByText(/Operator/)).toBeInTheDocument();
    expect(screen.getByText('Hello core')).toBeInTheDocument();
  });

  it('should_render_intelligence_core_label_for_ai_messages', () => {
    render(<ChatMessage message={makeMessage({ sender: 'ai', text: 'Acknowledged' })} />);
    expect(screen.getByText(/Intelligence Core/)).toBeInTheDocument();
    expect(screen.getByText('Acknowledged')).toBeInTheDocument();
  });

  it('should_render_a_density_card_when_cardType_and_cardData_are_present', () => {
    const message = makeMessage({
      sender: 'ai',
      cardType: 'density',
      cardData: {
        peakDensity: 'Moderate',
        suggestedAction: 'Monitor',
        subText1: 'Est. Peak: T+ 12 mins',
        subText2: 'Recommendation: Maintain throughput.',
      },
    });
    render(<ChatMessage message={message} />);
    expect(screen.getByText('Density Snapshot')).toBeInTheDocument();
    expect(screen.getByText('Moderate')).toBeInTheDocument();
    expect(screen.getByText('Action: Monitor')).toBeInTheDocument();
    expect(screen.getByText('Est. Peak: T+ 12 mins')).toBeInTheDocument();
    expect(screen.getByText('Recommendation: Maintain throughput.')).toBeInTheDocument();
  });

  it('should_not_render_a_density_card_when_cardType_is_density_but_cardData_is_missing', () => {
    const message: Message = makeMessage({ sender: 'ai', cardType: 'density' });
    render(<ChatMessage message={message} />);
    expect(screen.queryByText('Density Snapshot')).not.toBeInTheDocument();
  });

  it('should_not_render_a_density_card_for_plain_ai_messages', () => {
    render(<ChatMessage message={makeMessage({ sender: 'ai', text: 'No card here' })} />);
    expect(screen.queryByText('Density Snapshot')).not.toBeInTheDocument();
  });
});
