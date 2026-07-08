import { useCallback } from 'react';
import type { CrowdDensity, CrowdSector } from '../constants/crowdMapData';
import {
  CROWD_DENSITY_LEGEND,
  CROWD_DENSITY_TONES,
  CROWD_SECTORS,
} from '../constants/crowdMapData';
import PageHeader from '@/src/components/ui/PageHeader';
import SectionHeader from '@/src/components/ui/SectionHeader';
import StatusBadge from '@/src/components/ui/StatusBadge';
import AIBriefDialog from '@/src/components/ui/AIBriefDialog';
import { useAIBrief } from '@/src/hooks/useAIBrief';
import { fetchRecommendBrief } from '@/src/services/ai/briefContent';
import CrowdSectorTile from './CrowdSectorTile';

interface CrowdMapViewProps {
  showToast: (message: string) => void;
}

const buildCrowdSnapshot = () => ({
  sectors: CROWD_SECTORS.map((sector) => ({
    label: sector.label,
    gate: sector.gate,
    density: sector.density,
    occupancy: sector.occupancy,
    recommendation: sector.recommendation,
  })),
});

const Legend = () => (
  <ul
    className="flex flex-wrap items-center gap-3 list-none m-0 p-0"
    aria-label="Crowd density legend"
  >
    {CROWD_DENSITY_LEGEND.map((density: CrowdDensity) => (
      <li key={density} className="flex items-center gap-2">
        <StatusBadge label={density} tone={CROWD_DENSITY_TONES[density]} />
      </li>
    ))}
  </ul>
);

const CrowdMapView = ({ showToast }: CrowdMapViewProps) => {
  const handleSelect = (sector: CrowdSector) => {
    showToast(`${sector.label} // ${sector.recommendation}`);
  };

  const strategyBrief = useAIBrief(
    useCallback(
      (signal) =>
        fetchRecommendBrief('Crowd Management Strategy', 'crowd', buildCrowdSnapshot(), {
          signal,
          language: 'en',
        }),
      [],
    ),
  );

  const handleGenerateStrategy = () => {
    strategyBrief.open();
    showToast('Generating crowd management strategy with Gemini…');
  };

  return (
    <div className="flex flex-col gap-6 p-6 md:p-8">
      <PageHeader
        title="Crowd Map"
        subtitle="Spectator Density Telemetry // Simulated"
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <Legend />
            <button
              type="button"
              onClick={handleGenerateStrategy}
              className="btn-geometric flex items-center gap-2 px-4 py-2 text-[10px] cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm filled" aria-hidden="true">
                smart_toy
              </span>
              Generate Strategy
            </button>
          </div>
        }
      />

      <section>
        <SectionHeader title="Live Sector Grid" icon="grid_view" />
        {/* The sector grid is the view's "map". It is rendered as a labelled
            list of selectable tiles so screen readers announce it as a
            navigable group and so each tile's full text description (gate,
            density, occupancy, recommendation) is available without relying on
            the visual layout (parameters/05_accessibility.md — "Maps":
            always provide alternative navigation methods). */}
        <ul
          className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 list-none m-0 p-0"
          aria-label="Live crowd sector grid"
        >
          {CROWD_SECTORS.map((sector) => (
            <li key={sector.id}>
              <CrowdSectorTile
                sector={sector}
                onSelect={handleSelect}
              />
            </li>
          ))}
        </ul>
      </section>

      <AIBriefDialog
        isOpen={strategyBrief.isOpen}
        isLoading={strategyBrief.isLoading}
        content={strategyBrief.content}
        error={strategyBrief.error}
        onClose={strategyBrief.close}
        loadingTitle="Crowd Management Strategy"
      />
    </div>
  );
};

export default CrowdMapView;
