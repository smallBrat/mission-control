import { useCallback } from 'react';
import type { Incident } from '@/src/types';
import {
  INCIDENT_SEVERITY_LABELS,
  INCIDENT_STATUS_LABELS,
} from '@/src/utils/incidentUtils';
import StatusBadge from '@/src/components/ui/StatusBadge';
import AIBriefDialog from '@/src/components/ui/AIBriefDialog';
import { useAIBrief } from '@/src/hooks/useAIBrief';
import { fetchIncidentBrief } from '@/src/services/ai/briefContent';

type Tone = 'neutral' | 'accent' | 'warning' | 'critical' | 'success';

const SEVERITY_TONES: Record<Incident['severity'], Tone> = {
  high: 'critical',
  medium: 'warning',
  low: 'neutral',
};

const STATUS_TONES: Record<Incident['status'], Tone> = {
  active: 'critical',
  mitigating: 'warning',
  resolved: 'success',
};

interface IncidentCardProps {
  incident: Incident;
  onAdvanceStatus: (incident: Incident) => void;
  showToast: (message: string) => void;
}

const IncidentCard = ({ incident, onAdvanceStatus, showToast }: IncidentCardProps) => {
  // On-demand Gemini analysis of this incident (POST /api/recommend). The seed
  // `report` field is honest staff input, never a fake AI summary; the AI
  // analysis is generated only when the operator requests it.
  const analysisBrief = useAIBrief(
    useCallback(
      (signal) => fetchIncidentBrief(incident, { signal, language: 'en' }),
      [incident],
    ),
  );

  const handleGenerateAnalysis = () => {
    analysisBrief.open();
    showToast(`Generating AI analysis for ${incident.title}…`);
  };

  return (
    <article className="box-geometric flex flex-col gap-3 p-5">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <StatusBadge
            label={INCIDENT_SEVERITY_LABELS[incident.severity]}
            tone={SEVERITY_TONES[incident.severity]}
          />
          <StatusBadge
            label={INCIDENT_STATUS_LABELS[incident.status]}
            tone={STATUS_TONES[incident.status]}
          />
        </div>
        {/* Timestamps are real points in time; render them as <time> so user
            agents and assistive tech treat them as temporal data, and keep the
            relative "time ago" alongside for quick orientation
            (parameters/05_accessibility.md — "AI Conversation Accessibility":
            clear timestamps). */}
        <p className="text-[10px] font-bold uppercase tracking-widest text-secondary/50 font-mono">
          <time dateTime={incident.time}>{incident.time}</time>{' '}
          <span aria-hidden="true">//</span>{' '}
          <span>{incident.timeAgo}</span>
        </p>
      </header>

      <h3 className="text-sm font-bold uppercase tracking-wide text-secondary">
        {incident.title}
      </h3>

      <section className="flex flex-col gap-1">
        <span className="text-[10px] font-bold uppercase tracking-widest text-secondary/50 font-mono">
          Field Report
        </span>
        <p className="text-xs leading-relaxed text-secondary/70">{incident.report}</p>
      </section>

      {incident.tags.length > 0 && (
        <ul
          className="flex flex-wrap gap-1.5 list-none m-0 p-0"
          aria-label="Incident tags"
        >
          {incident.tags.map((tag) => (
            <li
              key={tag}
              className="border border-secondary/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-secondary/60 font-mono"
            >
              {tag}
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onAdvanceStatus(incident)}
          className="btn-geometric flex w-fit items-center gap-2 px-4 py-2 text-[10px] cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm filled" aria-hidden="true">arrow_forward</span>
          Advance Status
        </button>
        <button
          type="button"
          onClick={handleGenerateAnalysis}
          className="flex w-fit items-center gap-2 border-2 border-secondary px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-secondary hover:bg-secondary hover:text-background transition-colors cursor-pointer rounded-none"
        >
          <span className="material-symbols-outlined text-sm filled" aria-hidden="true">smart_toy</span>
          Generate AI Analysis
        </button>
      </div>

      <AIBriefDialog
        isOpen={analysisBrief.isOpen}
        isLoading={analysisBrief.isLoading}
        content={analysisBrief.content}
        error={analysisBrief.error}
        onClose={analysisBrief.close}
        loadingTitle={`AI Analysis — ${incident.title}`}
      />
    </article>
  );
};

export default IncidentCard;
