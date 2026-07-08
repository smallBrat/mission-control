import type { CrowdDensity, CrowdSector } from '../constants/crowdMapData';
import { CROWD_DENSITY_TONES } from '../constants/crowdMapData';
import StatusBadge from '@/src/components/ui/StatusBadge';

const DENSITY_TILE_CLASSES: Record<CrowdDensity, string> = {
  Low: 'bg-[#E6F4EA] border-[#1E824C]',
  Moderate: 'bg-[#E5ECFF] border-primary',
  High: 'bg-[#FFF4E0] border-[#9A6A00]',
  Critical: 'bg-[#FFE5EA] border-error',
};

interface CrowdSectorTileProps {
  sector: CrowdSector;
  onSelect: (sector: CrowdSector) => void;
}

const CrowdSectorTile = ({ sector, onSelect }: CrowdSectorTileProps) => {
  // The tile is the "map" affordance for this view; per
  // parameters/05_accessibility.md ("Maps") every map must provide an
  // equivalent text description. The accessible name carries the full
  // picture (sector, gate, density, occupancy, recommendation) so screen
  // reader users receive the same guidance as sighted users without needing
  // to activate the tile and wait for the toast.
  const accessibleName = `${sector.label}, ${sector.gate}, ${sector.density} density, ${sector.occupancy} percent occupancy. Recommendation: ${sector.recommendation}`;

  return (
    <button
      type="button"
      onClick={() => onSelect(sector)}
      aria-label={accessibleName}
      className={`flex flex-col gap-2 border-2 p-4 text-left transition-transform hover:scale-[1.02] cursor-pointer ${DENSITY_TILE_CLASSES[sector.density]}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-secondary font-mono">
          {sector.label}
        </span>
        <StatusBadge
          label={sector.density}
          tone={CROWD_DENSITY_TONES[sector.density]}
        />
      </div>
      <span className="text-2xl font-black text-secondary font-mono">
        {sector.occupancy}%
      </span>
      <span className="text-[10px] font-bold uppercase tracking-widest text-secondary/60 font-mono">
        {sector.gate}
      </span>
    </button>
  );
};

export default CrowdSectorTile;
