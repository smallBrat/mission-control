import type { Message } from '@/src/types';

interface ChatMessageProps {
  message: Message;
}

const isUserMessage = (message: Message): boolean => message.sender === 'user';

/**
 * The conversation log renders a `<time>` element for each message timestamp
 * so screen readers and user agents can treat it as a real point in time
 * rather than an opaque string
 * (parameters/05_accessibility.md — "AI Conversation Accessibility": clear
 * timestamps and speaker identification).
 */
const ChatTimestamp = ({ timestamp }: { timestamp: string }) => (
  <time dateTime={timestamp}>{timestamp}</time>
);

const DensityCard = ({ message }: { message: Message }) => {
  if (!message.cardData) {
    return null;
  }
  const { peakDensity, suggestedAction, subText1, subText2 } = message.cardData;
  return (
    <section
      className="box-geometric mt-3 flex flex-col gap-2 p-4"
      aria-label="Density snapshot"
    >
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-widest text-secondary/60 font-mono">
          Density Snapshot
        </span>
        <span className="text-[10px] font-bold uppercase tracking-widest text-primary font-mono">
          {peakDensity ?? '—'}
        </span>
      </div>
      {suggestedAction && (
        <span className="text-xs font-bold uppercase tracking-wider text-secondary">
          Action: {suggestedAction}
        </span>
      )}
      {subText1 && (
        <span className="text-[10px] font-bold uppercase tracking-wider text-secondary/60 font-mono">
          {subText1}
        </span>
      )}
      {subText2 && <span className="text-xs text-secondary/70">{subText2}</span>}
    </section>
  );
};

const ChatMessage = ({ message }: ChatMessageProps) => {
  const isUser = isUserMessage(message);
  const speakerName = isUser ? 'Operator' : 'Intelligence Core';
  const wrapperClass = isUser ? 'justify-end' : 'justify-start';
  const bubbleClass = isUser
    ? 'bg-secondary text-on-secondary border-secondary'
    : 'bg-surface text-on-surface border-secondary/40';

  return (
    <div className={`flex ${wrapperClass}`}>
      <div className={`flex max-w-[80%] flex-col gap-1 ${isUser ? 'items-end' : 'items-start'}`}>
        <span className="text-[10px] font-bold uppercase tracking-widest text-secondary/50 font-mono">
          {speakerName} <span aria-hidden="true">//</span> <ChatTimestamp timestamp={message.timestamp} />
        </span>
        <div className={`border-2 px-4 py-3 rounded-none ${bubbleClass}`}>
          <p className="text-sm leading-relaxed">{message.text}</p>
        </div>
        {message.cardType === 'density' && <DensityCard message={message} />}
      </div>
    </div>
  );
};

export default ChatMessage;
