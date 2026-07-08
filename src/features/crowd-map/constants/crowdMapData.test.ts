import { describe, it, expect } from 'vitest';
import {
  CROWD_DENSITY_LEGEND,
  CROWD_DENSITY_TONES,
  CROWD_SECTORS,
  type CrowdDensity,
} from '@/src/features/crowd-map/constants/crowdMapData';

const VALID_DENSITIES: CrowdDensity[] = ['Low', 'Moderate', 'High', 'Critical'];

describe('crowd map data', () => {
  it('should_have_unique_sector_ids', () => {
    const ids = CROWD_SECTORS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(CROWD_SECTORS)(
    'should_keep_occupancy_within_0_and_100_and_valid_density_for_$id',
    (sector) => {
      expect(VALID_DENSITIES).toContain(sector.density);
      expect(sector.occupancy).toBeGreaterThanOrEqual(0);
      expect(sector.occupancy).toBeLessThanOrEqual(100);
      expect(sector.label.length).toBeGreaterThan(0);
      expect(sector.gate.length).toBeGreaterThan(0);
      expect(sector.recommendation.length).toBeGreaterThan(0);
    },
  );

  it('should_map_every_density_to_a_tone', () => {
    for (const density of VALID_DENSITIES) {
      expect(CROWD_DENSITY_TONES[density]).toBeDefined();
    }
  });

  it('should_list_every_density_in_the_legend_in_order', () => {
    expect(CROWD_DENSITY_LEGEND).toEqual(VALID_DENSITIES);
  });
});
