import type { Tab } from '@/src/types';

/**
 * Navigation configuration shared by the Sidebar and the TopAppBar mobile drawer.
 * Previously duplicated in both components; centralized here to keep a single
 * source of truth for labels, icons and ordering.
 */

export interface NavItem {
  id: Tab;
  label: string;
  icon: string;
  /** Renders an alert indicator where the consuming component supports it. */
  badge?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'assistant', label: 'AI Assistant', icon: 'smart_toy' },
  { id: 'stadiums', label: 'Stadiums', icon: 'stadium' },
  { id: 'map', label: 'Crowd Map', icon: 'groups' },
  { id: 'incidents', label: 'Incidents', icon: 'warning', badge: true },
  { id: 'accessibility', label: 'Accessibility', icon: 'accessibility_new' },
  { id: 'sustainability', label: 'Sustainability', icon: 'eco' },
  { id: 'volunteers', label: 'Volunteers', icon: 'diversity_3' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

export const BRAND_NAME = 'QUADRANT';
export const BRAND_SUBTITLE = 'MC // FIFA 2026';
