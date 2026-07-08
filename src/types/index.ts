export type Tab =
  | 'home'
  | 'assistant'
  | 'stadiums'
  | 'map'
  | 'incidents'
  | 'accessibility'
  | 'sustainability'
  | 'volunteers'
  | 'settings';

export interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  cardType?: 'density' | 'general' | 'recommendation';
  cardData?: {
    peakDensity?: string;
    suggestedAction?: string;
    subText1?: string;
    subText2?: string;
  };
}

export interface Incident {
  id: string;
  title: string;
  severity: 'high' | 'medium' | 'low';
  time: string;
  timeAgo: string;
  /** Initial field report from staff — seed/demo data, NOT AI-generated. */
  report: string;
  tags: string[];
  status: 'active' | 'mitigating' | 'resolved';
}

export interface VolunteerTask {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed';
}

export interface Contact {
  id: string;
  name: string;
  protocol: string;
  icon: string;
}

export interface StadiumStatus {
  id: string;
  name: string;
  capacity: number;
  status: 'Stable' | 'Critical' | 'Warning';
  activeAlertsCount: number;
  transportStatus: string;
  volunteerCount: number;
  accessibilityPending: number;
}
