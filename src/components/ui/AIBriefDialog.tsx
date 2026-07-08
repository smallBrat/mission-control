import { useState } from 'react';
import type { BriefContent } from '@/src/services/ai/briefContent';
import { aiApi } from '@/src/services/api/apiClient';
import { useDialogFocus } from '@/src/hooks/useDialogFocus';
import { SUPPORTED_LANGUAGES, type LanguageCode } from '@/shared/apiContract';

interface AIBriefDialogProps {
  isOpen: boolean;
  isLoading: boolean;
  content: BriefContent | null;
  error: string | null;
  onClose: () => void;
  /** Heading shown while loading or before content arrives. */
  loadingTitle: string;
}

const Section = ({
  label,
  items,
}: {
  label: string;
  items?: string[];
}) => {
  if (!items || items.length === 0) {
    return null;
  }
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-[10px] font-bold uppercase tracking-widest text-secondary/60 font-mono">
        {label}
      </h3>
      <ul className="flex flex-col gap-1.5 list-none m-0 p-0">
        {items.map((item, index) => (
          <li
            key={index}
            className="text-xs leading-relaxed text-secondary/80 border-l-2 border-secondary/30 pl-3"
          >
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
};

const LoadingSkeleton = () => (
  <div className="flex flex-col gap-3" aria-busy="true" aria-label="Generating brief">
    <div className="h-4 w-3/4 bg-secondary/10 animate-pulse rounded-none" />
    <div className="h-3 w-full bg-secondary/10 animate-pulse rounded-none" />
    <div className="h-3 w-5/6 bg-secondary/10 animate-pulse rounded-none" />
  </div>
);

const AIBriefDialog = ({
  isOpen,
  isLoading,
  content,
  error,
  onClose,
  loadingTitle,
}: AIBriefDialogProps) => {
  const { containerRef } = useDialogFocus<HTMLDivElement>(isOpen, onClose);
  const [translateLanguage, setTranslateLanguage] = useState<LanguageCode>('es');
  const [translatedSummary, setTranslatedSummary] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);

  if (!isOpen) {
    return null;
  }

  const heading = content?.title ?? loadingTitle;

  const handleTranslate = async () => {
    if (!content?.summary || isTranslating) {
      return;
    }
    setIsTranslating(true);
    setTranslateError(null);
    try {
      const result = await aiApi.translate({
        text: content.summary,
        targetLanguage: translateLanguage,
        context: 'operational executive brief',
      });
      setTranslatedSummary(result.translatedText);
    } catch {
      setTranslateError('Translation unavailable. Please retry.');
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      {/* Backdrop button (not a clickable div) for keyboard/pointer dismissal. */}
      <button
        type="button"
        onClick={onClose}
        tabIndex={-1}
        aria-label="Close AI brief dialog"
        className="fixed inset-0 bg-black/50 backdrop-blur-xs cursor-default"
      />
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-label={heading}
        className="relative box-geometric flex max-h-[85vh] w-full max-w-2xl flex-col gap-5 bg-surface p-6 overflow-y-auto"
      >
        <header className="flex items-start justify-between gap-4 border-b-2 border-secondary pb-4">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary font-mono">
              Gemini Operational Brief
            </span>
            <h2 className="title-geometric text-xl text-secondary font-mono">
              {heading}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border border-secondary/40 p-1.5 hover:bg-secondary/10 cursor-pointer rounded-none"
            aria-label="Close brief"
          >
            <span className="material-symbols-outlined" aria-hidden="true">close</span>
          </button>
        </header>

        {isLoading && <LoadingSkeleton />}

        {error && (
          <p className="text-sm text-error" role="alert">
            {error}
          </p>
        )}

        {!isLoading && !error && content && (
          <div className="flex flex-col gap-5">
            {content.summary && (
              <section className="flex flex-col gap-2">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-secondary/60 font-mono">
                  Executive Summary
                </h3>
                <p className="text-sm leading-relaxed text-secondary/90">
                  {content.summary}
                </p>
              </section>
            )}

            <Section label="Key Risks" items={content.risks} />
            <Section label="Recommendations" items={content.recommendations} />
            <Section label="Priority Actions" items={content.actions} />

            {/* Multilingual translation of the AI summary (POST /api/translate). */}
            {content.summary && (
              <section className="flex flex-col gap-2 border-t-2 border-secondary/20 pt-4">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-secondary/60 font-mono">
                  Translate Summary
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <label htmlFor="brief-translate-lang" className="sr-only">
                    Translate summary to language
                  </label>
                  <select
                    id="brief-translate-lang"
                    value={translateLanguage}
                    onChange={(event) =>
                      setTranslateLanguage(event.target.value as LanguageCode)
                    }
                    className="border-2 border-secondary bg-white px-2 py-1.5 text-xs font-bold uppercase tracking-wider rounded-none text-secondary"
                  >
                    {SUPPORTED_LANGUAGES.map((option) => (
                      <option key={option.code} value={option.code}>
                        {option.nativeLabel}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleTranslate}
                    disabled={isTranslating}
                    className="btn-geometric flex items-center gap-2 px-3 py-1.5 text-[10px] cursor-pointer disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined text-sm filled" aria-hidden="true">
                      translate
                    </span>
                    {isTranslating ? 'Translating…' : 'Translate'}
                  </button>
                </div>
                {translateError && (
                  <p className="text-xs text-error" role="alert">
                    {translateError}
                  </p>
                )}
                {translatedSummary && (
                  <p className="text-xs leading-relaxed text-secondary/80 border-l-2 border-primary pl-3">
                    {translatedSummary}
                  </p>
                )}
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AIBriefDialog;
