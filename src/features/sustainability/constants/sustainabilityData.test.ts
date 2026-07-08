import { describe, it, expect } from 'vitest';
import {
  SUSTAINABILITY_INITIATIVES,
  SUSTAINABILITY_INITIATIVE_TONES,
  SUSTAINABILITY_METRICS,
  type SustainabilityMetric,
} from '@/src/features/sustainability/constants/sustainabilityData';

const VALID_METRIC_TONES: SustainabilityMetric['tone'][] = ['success', 'accent', 'warning'];
const VALID_INITIATIVE_STATUSES = ['On Track', 'At Risk', 'Exceeded'];

describe('sustainability data', () => {
  describe('metrics', () => {
    it('should_have_unique_metric_ids', () => {
      const ids = SUSTAINABILITY_METRICS.map((m) => m.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it.each(SUSTAINABILITY_METRICS)('should_have_valid_tone_and_non_empty_fields_for_$id', (metric) => {
      expect(VALID_METRIC_TONES).toContain(metric.tone);
      expect(metric.label.length).toBeGreaterThan(0);
      expect(metric.unit.length).toBeGreaterThan(0);
      expect(metric.delta.length).toBeGreaterThan(0);
    });
  });

  describe('initiatives', () => {
    it('should_have_unique_initiative_ids', () => {
      const ids = SUSTAINABILITY_INITIATIVES.map((i) => i.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it.each(SUSTAINABILITY_INITIATIVES)('should_have_valid_status_for_$id', (initiative) => {
      expect(VALID_INITIATIVE_STATUSES).toContain(initiative.status);
      expect(initiative.name.length).toBeGreaterThan(0);
      expect(initiative.detail.length).toBeGreaterThan(0);
    });

    it('should_map_every_initiative_status_to_a_tone', () => {
      for (const status of VALID_INITIATIVE_STATUSES) {
        expect(SUSTAINABILITY_INITIATIVE_TONES[status as 'On Track']).toBeDefined();
      }
    });
  });
});
