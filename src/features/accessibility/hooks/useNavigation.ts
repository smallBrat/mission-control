import { useCallback, useEffect, useRef, useState } from 'react';
import { aiApi } from '@/src/services/api/apiClient';
import type {
  LanguageCode,
  NavigationResponse,
} from '@/shared/apiContract';
import { DEFAULT_LANGUAGE } from '@/shared/apiContract';

/**
 * Navigation assistant state (parameters/05_accessibility.md — "Maps": always
 * provide alternative navigation methods; parameters/03_efficiency.md — request
 * cancellation). Delegates structured guidance generation to the Gemini backend
 * (`POST /api/navigation`) and keeps the component presentation-only.
 */
export interface UseNavigationResult {
  query: string;
  setQuery: (value: string) => void;
  accessibility: boolean;
  setAccessibility: (value: boolean) => void;
  language: LanguageCode;
  setLanguage: (value: LanguageCode) => void;
  result: NavigationResponse | null;
  isLoading: boolean;
  error: string | null;
  navigate: () => void;
}

const NAVIGATION_ERROR = 'Navigation guidance unavailable. Please retry.';

export const useNavigation = (): UseNavigationResult => {
  const [query, setQuery] = useState('');
  const [accessibility, setAccessibility] = useState(false);
  const [language, setLanguage] = useState<LanguageCode>(DEFAULT_LANGUAGE);
  const [result, setResult] = useState<NavigationResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const navigate = useCallback(() => {
    const text = query.trim();
    if (!text || isLoading) {
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsLoading(true);
    setError(null);
    setResult(null);
    aiApi
      .navigate(
        { query: text, language, accessibility },
        controller.signal,
      )
      .then((response) => {
        if (!controller.signal.aborted) {
          setResult(response);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError(NAVIGATION_ERROR);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });
  }, [query, accessibility, language, isLoading]);

  return {
    query,
    setQuery,
    accessibility,
    setAccessibility,
    language,
    setLanguage,
    result,
    isLoading,
    error,
    navigate,
  };
};

export default useNavigation;
