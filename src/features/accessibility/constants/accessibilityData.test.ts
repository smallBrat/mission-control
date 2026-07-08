import { describe, it, expect } from 'vitest';
import {
  ACCESSIBILITY_FACILITIES,
  ACCESSIBILITY_REQUESTS,
  ACCESSIBILITY_REQUEST_STATUS_LABELS,
  ACCESSIBILITY_REQUEST_STATUS_TONES,
  type AccessibilityRequestStatus,
} from '@/src/features/accessibility/constants/accessibilityData';

const VALID_STATUSES: AccessibilityRequestStatus[] = ['pending', 'in-progress', 'resolved'];

describe('accessibility data', () => {
  describe('facilities', () => {
    it('should_have_unique_facility_ids', () => {
      const ids = ACCESSIBILITY_FACILITIES.map((f) => f.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it.each(ACCESSIBILITY_FACILITIES)(
      'should_keep_available_within_zero_and_total_for_$id',
      (facility) => {
        expect(facility.total).toBeGreaterThan(0);
        expect(facility.available).toBeGreaterThanOrEqual(0);
        expect(facility.available).toBeLessThanOrEqual(facility.total);
        expect(facility.label.length).toBeGreaterThan(0);
      },
    );
  });

  describe('requests', () => {
    it('should_have_unique_request_ids', () => {
      const ids = ACCESSIBILITY_REQUESTS.map((r) => r.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it.each(ACCESSIBILITY_REQUESTS)('should_have_valid_status_for_$id', (request) => {
      expect(VALID_STATUSES).toContain(request.status);
      expect(request.type.length).toBeGreaterThan(0);
      expect(request.location.length).toBeGreaterThan(0);
    });
  });

  it('should_map_every_status_to_a_tone_and_label', () => {
    for (const status of VALID_STATUSES) {
      expect(ACCESSIBILITY_REQUEST_STATUS_TONES[status]).toBeDefined();
      expect(ACCESSIBILITY_REQUEST_STATUS_LABELS[status].length).toBeGreaterThan(0);
    }
  });
});
