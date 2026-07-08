import { useEffect, useRef, type FormEvent } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { Message } from '@/src/types';
import { SUPPORTED_LANGUAGES, type LanguageCode } from '@/shared/apiContract';
import { SECURITY_LIMITS } from '@/src/constants/app';
import PageHeader from '@/src/components/ui/PageHeader';
import ChatMessage from './ChatMessage';
import { useChat } from '../hooks/useChat';

interface AIAssistantViewProps {
  messages: Message[];
  setMessages: Dispatch<SetStateAction<Message[]>>;
  showToast: (message: string) => void;
}

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const LanguageSelector = ({
  language,
  onChange,
}: {
  language: LanguageCode;
  onChange: (value: LanguageCode) => void;
}) => (
  <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-secondary/60 font-mono">
    <span>Language</span>
    <select
      value={language}
      onChange={(event) => onChange(event.target.value as LanguageCode)}
      aria-label="Assistant response language"
      className="border-2 border-secondary bg-white px-2 py-1.5 text-xs font-bold uppercase tracking-wider rounded-none text-secondary"
    >
      {SUPPORTED_LANGUAGES.map((option) => (
        <option key={option.code} value={option.code}>
          {option.nativeLabel}
        </option>
      ))}
    </select>
  </label>
);

const TypingIndicator = () => (
  <div className="flex justify-start" aria-busy="true" aria-label="Intelligence core is generating a response">
    <div className="flex max-w-[80%] flex-col gap-1 items-start">
      <span className="text-[10px] font-bold uppercase tracking-widest text-secondary/50 font-mono">
        Intelligence Core
      </span>
      <div className="border-2 border-secondary/40 bg-surface text-on-surface px-4 py-3 rounded-none">
        <span className="flex items-center gap-1.5 text-xs text-secondary/60">
          <span className="w-2 h-2 bg-secondary/50 animate-pulse rounded-none" aria-hidden="true" />
          Analysing telemetry…
        </span>
      </div>
    </div>
  </div>
);

const AIAssistantView = ({ messages, setMessages, showToast }: AIAssistantViewProps) => {
  const { draft, setDraft, language, setLanguage, isResponding, send } = useChat({
    messages,
    setMessages,
    showToast,
  });
  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Respect the user's motion preference: smooth scroll for the default
    // experience, instant jump when reduced motion is requested
    // (parameters/05_accessibility.md — "Motion Accessibility").
    listEndRef.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, [messages, isResponding]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void send();
  };

  const canDispatch = draft.trim().length > 0 && !isResponding;

  return (
    <div className="flex h-full flex-col p-6 md:p-8">
      <PageHeader
        title="System Intelligence"
        subtitle="Operational AI Assistant // Gemini-Powered"
        actions={
          <LanguageSelector language={language} onChange={setLanguage} />
        }
      />

      <div className="box-geometric flex flex-1 flex-col overflow-hidden">
        {/* The conversation is a live log so screen readers announce newly
            generated AI responses and the operator's own messages without
            relying on visual cues
            (parameters/05_accessibility.md — "ARIA Live Regions" / "AI
            Conversation Accessibility"). */}
        <div
          className="flex-1 space-y-4 overflow-y-auto p-4"
          role="log"
          aria-live="polite"
          aria-label="Conversation with the operational intelligence core"
          aria-relevant="additions"
        >
          {messages.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))}
          {isResponding && <TypingIndicator />}
          <div ref={listEndRef} aria-hidden="true" />
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 border-t-2 border-secondary p-4"
          aria-label="Send a query to the intelligence core"
        >
          <label htmlFor="ai-message-input" className="sr-only">
            Message to the operational intelligence core
          </label>
          <input
            id="ai-message-input"
            type="text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Query the intelligence core..."
            aria-label="Message to the operational intelligence core"
            maxLength={SECURITY_LIMITS.MAX_USER_MESSAGE_LENGTH}
            autoComplete="off"
            spellCheck={false}
            disabled={isResponding}
            className="flex-1 border-2 border-secondary bg-white px-4 py-3 text-sm font-medium rounded-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!canDispatch}
            className="btn-geometric flex items-center gap-2 px-5 py-3 text-xs cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-sm filled" aria-hidden="true">send</span>
            Dispatch
          </button>
        </form>
      </div>
    </div>
  );
};

export default AIAssistantView;
