import { useCallback, useEffect, useRef, useState } from 'react';
import { TOAST_DURATION_MS } from '@/src/constants/app';

export interface UseToastResult {
  toastMessage: string | null;
  showToast: (message: string) => void;
  dismissToast: () => void;
}

/**
 * Owns the transient toast notification state that was previously inlined in App.
 * Toasts auto-dismiss after TOAST_DURATION_MS and only clear if still showing
 * the same message, preserving the original guard semantics.
 */
export const useToast = (): UseToastResult => {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismissToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      setToastMessage((current) => (current === message ? null : current));
    }, TOAST_DURATION_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return { toastMessage, showToast, dismissToast };
};
