import { describe, it, expect } from 'vitest';
import { BRAND_NAME, BRAND_SUBTITLE, NAV_ITEMS, type NavItem } from '@/src/config/navigation';
import type { Tab } from '@/src/types';

describe('navigation config', () => {
  it('should_define_non_empty_brand_identity', () => {
    expect(BRAND_NAME).toBe('QUADRANT');
    expect(BRAND_SUBTITLE).toBe('MC // FIFA 2026');
  });

  it('should_reference_only_valid_tab_ids', () => {
    const validTabs: Tab[] = [
      'home',
      'assistant',
      'stadiums',
      'map',
      'incidents',
      'accessibility',
      'sustainability',
      'volunteers',
      'settings',
    ];
    for (const item of NAV_ITEMS) {
      expect(validTabs).toContain(item.id);
    }
  });

  it('should_have_unique_nav_item_ids', () => {
    const ids = NAV_ITEMS.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('should_have_non_empty_label_and_icon_for_each_item', () => {
    for (const item of NAV_ITEMS) {
      expect(item.label.length).toBeGreaterThan(0);
      expect(item.icon.length).toBeGreaterThan(0);
    }
  });

  it('should_keep_home_out_of_the_navigation_directory', () => {
    // 'home' is the default landing surface and is reached via the brand, not
    // the directory list — this invariant guards against accidental re-entry.
    expect(NAV_ITEMS.map((i) => i.id)).not.toContain('home');
  });

  it('should_mark_only_incidents_with_an_alert_badge', () => {
    const badged = NAV_ITEMS.filter((i) => i.badge);
    expect(badged.map((i: NavItem) => i.id)).toEqual(['incidents']);
  });
});
