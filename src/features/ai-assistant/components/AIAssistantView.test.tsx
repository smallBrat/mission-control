import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AIAssistantView from '@/src/features/ai-assistant/components/AIAssistantView';
import { setChatClientForTest, type ChatClient } from '@/src/services/ai/AiResponseService';
import type { ChatResponse } from '@/shared/apiContract';
import { makeMessage } from '@/src/test/fixtures';

const stubReply = (text: string, card?: ChatResponse['card']): ChatClient => ({
  chat: vi.fn().mockResolvedValue({ text, card }),
});

const setup = (messages = []) => ({
  setMessages: vi.fn(),
  showToast: vi.fn(),
  messages,
});

const applyUpdaters = (
  calls: ReturnType<typeof vi.fn>['mock']['calls'],
): unknown[] => {
  let state: unknown[] = [];
  for (const call of calls) {
    state = (call[0] as (prev: unknown[]) => unknown[])(state);
  }
  return state;
};

describe('AIAssistantView', () => {
  beforeEach(() => {
    setChatClientForTest(stubReply('Stubbed reply.'));
  });

  afterEach(() => {
    setChatClientForTest(null);
    vi.restoreAllMocks();
  });

  it('should_render_the_page_header', () => {
    render(<AIAssistantView {...setup()} />);
    expect(screen.getByText('System Intelligence')).toBeInTheDocument();
  });

  it('should_render_the_provided_messages', () => {
    const messages = [
      makeMessage({ id: 'm1', sender: 'user', text: 'Status check' }),
      makeMessage({ id: 'm2', sender: 'ai', text: 'All nominal' }),
    ];
    render(<AIAssistantView {...setup(messages)} />);
    expect(screen.getByText('Status check')).toBeInTheDocument();
    expect(screen.getByText('All nominal')).toBeInTheDocument();
  });

  it('should_render_a_language_selector_for_multilingual_support', () => {
    render(<AIAssistantView {...setup()} />);
    const selector = screen.getByLabelText('Assistant response language');
    expect(selector).toBeInTheDocument();
    expect((selector as HTMLSelectElement).value).toBe('en');
  });

  it('should_disable_the_dispatch_button_when_the_draft_is_empty', () => {
    render(<AIAssistantView {...setup()} />);
    expect(screen.getByRole('button', { name: /Dispatch/ })).toBeDisabled();
  });

  it('should_enable_the_dispatch_button_when_text_is_entered', async () => {
    render(<AIAssistantView {...setup()} />);
    await userEvent.type(
      screen.getByLabelText('Message to the operational intelligence core'),
      'crowd density',
    );
    expect(screen.getByRole('button', { name: /Dispatch/ })).toBeEnabled();
  });

  it('should_dispatch_a_user_then_ai_message_via_gemini_and_clear_the_draft', async () => {
    const { setMessages, showToast } = setup();
    setChatClientForTest(
      stubReply('Gate B is nominal.', {
        peakDensity: 'Moderate',
        suggestedAction: 'Monitor',
        subText1: 'Est. Peak: T+ 12 mins',
        subText2: 'Recommendation: Hold throughput.',
      }),
    );
    render(<AIAssistantView messages={[]} setMessages={setMessages} showToast={showToast} />);
    await userEvent.type(
      screen.getByLabelText('Message to the operational intelligence core'),
      'crowd density',
    );
    await userEvent.click(screen.getByRole('button', { name: /Dispatch/ }));

    await waitFor(() => expect(setMessages).toHaveBeenCalledTimes(2));
    const state = applyUpdaters(setMessages.mock.calls) as {
      sender: string;
      text: string;
      cardType?: string;
    }[];
    expect(state).toHaveLength(2);
    expect(state[0].sender).toBe('user');
    expect(state[0].text).toBe('crowd density');
    expect(state[1].sender).toBe('ai');
    expect(state[1].text).toBe('Gate B is nominal.');
    expect(state[1].cardType).toBe('density');

    expect(showToast).toHaveBeenCalledWith('Query dispatched to Gemini intelligence core.');
    expect(screen.getByLabelText('Message to the operational intelligence core')).toHaveValue('');
  });

  it('should_show_a_typing_indicator_and_disable_input_while_responding', async () => {
    let resolveReply: (value: ChatResponse) => void = () => {};
    setChatClientForTest({
      chat: () => new Promise<ChatResponse>((resolve) => {
        resolveReply = resolve;
      }),
    });
    const { setMessages } = setup();
    render(<AIAssistantView messages={[]} setMessages={setMessages} showToast={vi.fn()} />);
    await userEvent.type(
      screen.getByLabelText('Message to the operational intelligence core'),
      'question',
    );
    await userEvent.click(screen.getByRole('button', { name: /Dispatch/ }));

    expect(await screen.findByText('Analysing telemetry…')).toBeInTheDocument();
    expect(screen.getByLabelText('Message to the operational intelligence core')).toBeDisabled();

    resolveReply({ text: 'Done.' });
    await waitFor(() =>
      expect(screen.queryByText('Analysing telemetry…')).not.toBeInTheDocument(),
    );
  });

  it('should_not_dispatch_when_the_draft_is_whitespace_only', async () => {
    const { setMessages } = setup();
    render(<AIAssistantView messages={[]} setMessages={setMessages} showToast={vi.fn()} />);
    await userEvent.type(
      screen.getByLabelText('Message to the operational intelligence core'),
      '   ',
    );
    expect(screen.getByRole('button', { name: /Dispatch/ })).toBeDisabled();
    expect(setMessages).not.toHaveBeenCalled();
  });

  it('should_expose_the_conversation_as_a_live_log_region', () => {
    render(<AIAssistantView {...setup()} />);
    const log = screen.getByRole('log');
    expect(log).toHaveAttribute('aria-live', 'polite');
    expect(log).toHaveAccessibleName(/conversation with the operational intelligence core/i);
  });

  it('should_associate_a_label_with_the_message_input', () => {
    render(<AIAssistantView {...setup()} />);
    const input = screen.getByLabelText('Message to the operational intelligence core');
    expect(input).toHaveAttribute('id', 'ai-message-input');
    expect(document.querySelector('label[for="ai-message-input"]')).not.toBeNull();
  });

  it('should_dispatch_on_enter_without_a_visible_submit_click', async () => {
    const { setMessages } = setup();
    render(<AIAssistantView messages={[]} setMessages={setMessages} showToast={vi.fn()} />);
    const input = screen.getByLabelText('Message to the operational intelligence core');
    await userEvent.type(input, 'gate ingress');
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(setMessages).toHaveBeenCalled());
  });
});
