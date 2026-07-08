import { aiApi } from '@/src/services/api/apiClient';
import type {
  RecommendResponse,
  SummaryResponse,
} from '@/shared/apiContract';
import type { LanguageCode, SummaryScope } from '@/shared/apiContract';
import type { Incident } from '@/src/types';

/**
 * Uniform brief content rendered by `AIBriefDialog`. Every Gemini generation
 * endpoint is mapped into this shape so the dialog stays presentation-only and
 * agnostic of which endpoint produced the data
 * (parameters/01_code_quality.md — "Predictable Return Values").
 */
export interface BriefContent {
  title: string;
  summary?: string;
  risks?: string[];
  recommendations?: string[];
  actions?: string[];
}

const toBriefFromSummary = (
  title: string,
  response: SummaryResponse,
): BriefContent => ({
  title,
  summary: response.executiveSummary,
  risks: response.keyRisks,
  recommendations: response.recommendations,
  actions: response.priorityActions,
});

const toBriefFromRecommend = (
  title: string,
  response: RecommendResponse,
): BriefContent => ({
  title,
  summary: response.rationale,
  recommendations: response.recommendations,
  actions: response.priorityActions,
});

export interface BriefFetcherOptions {
  signal?: AbortSignal;
  language: LanguageCode;
}

/** Executive operational brief from the current snapshot (POST /api/summary). */
export const fetchSummaryBrief = (
  title: string,
  scope: SummaryScope,
  data: Record<string, unknown>,
  options: BriefFetcherOptions,
): Promise<BriefContent> =>
  aiApi
    .summarize({ scope, language: options.language, data }, options.signal)
    .then((response) => toBriefFromSummary(title, response));

/** Prioritised recommendations for a scenario (POST /api/recommend). */
export const fetchRecommendBrief = (
  title: string,
  scenario: string,
  data: Record<string, unknown>,
  options: BriefFetcherOptions,
): Promise<BriefContent> =>
  aiApi
    .recommend({ scenario, language: options.language, data }, options.signal)
    .then((response) => toBriefFromRecommend(title, response));

/** On-demand AI analysis of a single incident (POST /api/recommend). */
export const fetchIncidentBrief = (
  incident: Incident,
  options: BriefFetcherOptions,
): Promise<BriefContent> =>
  fetchRecommendBrief(
    `AI Analysis — ${incident.title}`,
    'incident',
    {
      title: incident.title,
      severity: incident.severity,
      status: incident.status,
      report: incident.report,
      tags: incident.tags,
      time: incident.time,
    },
    options,
  );
