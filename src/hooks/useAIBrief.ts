import { useCallback, useEffect, useRef, useState } from 'react';
import type { BriefContent } from '@/src/services/ai/briefContent';

/**
 * Orchestrates fetching a Gemini-generated brief for the reusable AI brief
 * dialog (parameters/03_efficiency.md — request cancellation on unmount;
 * parameters/01_code_quality.md — hooks orchestrate, services implement).
 *
 * `fetcher` is invoked on `open()`. The latest fetcher is held in a ref so a
 * fresh closure (with new props) is always used without re-subscribing effects.
 */
export interface UseAIBriefResult {
  isOpen: boolean;
  isLoading: boolean;
  content: BriefContent | null;
  error: string | null;
  open: () => void;
  close: () => void;
}

const BRIEF_ERROR_MESSAGE =
  'Unable to generate the brief. The intelligence core is unavailable — please retry.';

export const useAIBrief = (
  fetcher: (signal: AbortSignal) => Promise<BriefContent>,
): UseAIBriefResult => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [content, setContent] = useState<BriefContent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  // Cancel any in-flight request on unmount.
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const open = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsOpen(true);
    setIsLoading(true);
    setError(null);
    fetcherRef
      .current(controller.signal)
      .then((result) => {
        // Ignore results from superseded/aborted requests.
        if (controller.signal.aborted) {
          return;
        }
        setContent(result);
      })
      .catch(() => {
        if (controller.signal.aborted) {
          return;
        }
        setError(BRIEF_ERROR_MESSAGE);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });
  }, []);

  const close = useCallback(() => {
    abortRef.current?.abort();
    setIsOpen(false);
  }, []);

  return { isOpen, isLoading, content, error, open, close };
};

export default useAIBrief;
