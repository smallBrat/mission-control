export type SustainabilityTone = 'success' | 'accent' | 'warning';

export interface SustainabilityMetric {
  id: string;
  label: string;
  value: number;
  unit: string;
  icon: string;
  tone: SustainabilityTone;
  /** Change versus the previous reporting window, e.g. "-12% vs baseline". */
  delta: string;
}

export const SUSTAINABILITY_METRICS: SustainabilityMetric[] = [
  { id: 'sus-energy', label: 'Energy Draw', value: 4120, unit: 'kWh', icon: 'bolt', tone: 'success', delta: '-12% vs baseline' },
  { id: 'sus-water', label: 'Water Reclaimed', value: 28600, unit: 'L', icon: 'water_drop', tone: 'accent', delta: '+18% vs baseline' },
  { id: 'sus-waste', label: 'Waste Diverted', value: 74, unit: '%', icon: 'recycling', tone: 'accent', delta: '+6% vs baseline' },
  { id: 'sus-carbon', label: 'Carbon Offset', value: 1380, unit: 'kg CO₂e', icon: 'eco', tone: 'success', delta: '-9% vs baseline' },
];

export interface SustainabilityInitiative {
  id: string;
  name: string;
  status: 'On Track' | 'At Risk' | 'Exceeded';
  detail: string;
  icon: string;
}

export const SUSTAINABILITY_INITIATIVES: SustainabilityInitiative[] = [
  { id: 'ini-solar', name: 'Solar Canopy Output', status: 'On Track', detail: 'Rooftop array supplying 31% of match-day load.', icon: 'solar_power' },
  { id: 'ini-transit', name: 'Public Transit Modal Share', status: 'Exceeded', detail: '68% of spectators arrived via rail or bus.', icon: 'directions_transit' },
  { id: 'ini-compost', name: 'Compostable Concessions', status: 'On Track', detail: '94% of foodware diverted from landfill.', icon: 'restaurant' },
  { id: 'ini-water', name: 'Greywater Reuse', status: 'At Risk', detail: 'Reclamation tank at 71%; refit scheduled for Round 3.', icon: 'plumbing' },
];

export const SUSTAINABILITY_INITIATIVE_TONES: Record<SustainabilityInitiative['status'], 'success' | 'warning' | 'accent'> = {
  'On Track': 'success',
  'At Risk': 'warning',
  Exceeded: 'accent',
};
