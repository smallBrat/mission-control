import { useCallback, useEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { Message } from '@/src/types';
import type { ChatTurn, LanguageCode } from '@/shared/apiContract';
import { DEFAULT_LANGUAGE } from '@/shared/apiContract';
import { AiResponseService } from '@/src/services/ai/AiResponseService';
import { API_LIMITS } from '@/shared/apiContract';

/**
 * Orchestrates the conversational AI assistant state
 * (parameters/01_code_quality.md — "Custom Hooks": orchestrate, do not
 * implement domain algorithms; parameters/03_efficiency.md — request
 * cancellation on unmount/new request).
 *
 * The hook owns draft text, selected language, the pending/responding flag and
 * an AbortController. It delegates generation to `AiResponseService` (which
 * calls Gemini via the backend) and appends messages through the App-owned
 * `setMessages`, so the view stays presentation-only.
 */
export interface UseChatParams {
  messages: Message[];
  setMessages: Dispatch<SetStateAction<Message[]>>;
  showToast: (message: string) => void;
}

const toHistory = (messages: Message[]): ChatTurn[] =>
  messages.map((message) => ({
    role: message.sender === 'user' ? 'user' : 'ai',
    text: message.text,
  }));

export const useChat = ({ messages, setMessages, showToast }: UseChatParams) => {
  const [draft, setDraft] = useState('');
  const [language, setLanguage] = useState<LanguageCode>(DEFAULT_LANGUAGE);
  const [isResponding, setIsResponding] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // Cancel any in-flight request when the component unmounts so a stale
  // response never updates unmounted state (parameters/03_efficiency.md).
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const send = useCallback(async () => {
    const text = draft.trim();
    if (!text || isResponding) {
      return;
    }

    const userMessage = AiResponseService.buildUserMessage(text);
    const history = [...toHistory(messages), { role: 'user' as const, text: userMessage.text }]
      .slice(-API_LIMITS.MAX_HISTORY_MESSAGES);

    setMessages((current) => [...current, userMessage]);
    setDraft('');
    setIsResponding(true);
    showToast('Query dispatched to Gemini intelligence core.');

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const reply = await AiResponseService.generateReply(text, {
        history,
        language,
        signal: controller.signal,
      });
      setMessages((current) => [...current, reply]);
    } finally {
      setIsResponding(false);
      abortRef.current = null;
    }
  }, [draft, isResponding, language, messages, setMessages, showToast]);

  return {
    draft,
    setDraft,
    language,
    setLanguage,
    isResponding,
    send,
  };
};

export default useChat;
