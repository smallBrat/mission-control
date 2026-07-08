import { useCallback } from 'react';
import type { ReactNode } from 'react';
import {
  SUSTAINABILITY_INITIATIVES,
  SUSTAINABILITY_INITIATIVE_TONES,
  SUSTAINABILITY_METRICS,
} from '../constants/sustainabilityData';
import PageHeader from '@/src/components/ui/PageHeader';
import MetricCard from '@/src/components/ui/MetricCard';
import SectionHeader from '@/src/components/ui/SectionHeader';
import StatusBadge from '@/src/components/ui/StatusBadge';
import AIBriefDialog from '@/src/components/ui/AIBriefDialog';
import { useAIBrief } from '@/src/hooks/useAIBrief';
import { fetchSummaryBrief } from '@/src/services/ai/briefContent';

interface SustainabilityViewProps {
  showToast: (message: string) => void;
}

const buildESGSnapshot = () => ({
  metrics: SUSTAINABILITY_METRICS.map((metric) => ({
    label: metric.label,
    value: metric.value,
    unit: metric.unit,
    delta: metric.delta,
  })),
  initiatives: SUSTAINABILITY_INITIATIVES.map((initiative) => ({
    name: initiative.name,
    status: initiative.status,
    detail: initiative.detail,
  })),
});

const buildMetricCard = (metric: (typeof SUSTAINABILITY_METRICS)[number]): ReactNode => (
  <MetricCard
    key={metric.id}
    label={metric.label}
    value={`${metric.value.toLocaleString('en-US')} ${metric.unit}`}
    icon={metric.icon}
    tone={metric.tone === 'success' ? 'success' : metric.tone === 'warning' ? 'warning' : 'accent'}
    hint={metric.delta}
  />
);

const buildInitiativeCard = (
  initiative: (typeof SUSTAINABILITY_INITIATIVES)[number],
): ReactNode => (
  <article key={initiative.id} className="box-geometric flex flex-col gap-3 p-5">
    <header className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <span className="material-symbols-outlined text-xl text-primary" aria-hidden="true">
          {initiative.icon}
        </span>
        <h3 className="text-sm font-bold uppercase tracking-wide text-secondary">
          {initiative.name}
        </h3>
      </div>
      <StatusBadge
        label={initiative.status}
        tone={SUSTAINABILITY_INITIATIVE_TONES[initiative.status]}
      />
    </header>
    <p className="text-xs leading-relaxed text-secondary/70">{initiative.detail}</p>
  </article>
);

const SustainabilityView = ({ showToast }: SustainabilityViewProps) => {
  const esgBrief = useAIBrief(
    useCallback(
      (signal) =>
        fetchSummaryBrief('Sustainability ESG Brief', 'sustainability', buildESGSnapshot(), {
          signal,
          language: 'en',
        }),
      [],
    ),
  );

  const handleExportReport = () => {
    esgBrief.open();
    showToast('Generating sustainability ESG brief with Gemini…');
  };

  return (
    <div className="flex flex-col gap-6 p-6 md:p-8">
      <PageHeader
        title="Sustainability Overview"
        subtitle="Environmental Performance // Live Metrics"
        actions={
          <button
            type="button"
            onClick={handleExportReport}
            className="btn-geometric flex items-center gap-2 px-4 py-2 text-[10px] cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm filled" aria-hidden="true">summarize</span>
            Export ESG Report
          </button>
        }
      />

      <section>
        <SectionHeader title="Core Metrics" icon="monitoring" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SUSTAINABILITY_METRICS.map(buildMetricCard)}
        </div>
      </section>

      <section>
        <SectionHeader title="Initiatives" icon="eco" />
        <ul
          className="grid grid-cols-1 gap-4 lg:grid-cols-2 list-none m-0 p-0"
          aria-label="Sustainability initiatives"
        >
          {SUSTAINABILITY_INITIATIVES.map((initiative) => (
            <li key={initiative.id}>{buildInitiativeCard(initiative)}</li>
          ))}
        </ul>
      </section>

      <AIBriefDialog
        isOpen={esgBrief.isOpen}
        isLoading={esgBrief.isLoading}
        content={esgBrief.content}
        error={esgBrief.error}
        onClose={esgBrief.close}
        loadingTitle="Sustainability ESG Brief"
      />
    </div>
  );
};

export default SustainabilityView;
