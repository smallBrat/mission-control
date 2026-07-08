import type { ReactNode } from 'react';
import type { Tab } from '@/src/types';
import {
  INITIAL_CONTACTS,
  INITIAL_INCIDENTS,
  INITIAL_STADIUMS,
  INITIAL_TASKS,
} from '@/src/constants/seedData';
import { NAV_ITEMS } from '@/src/config/navigation';
import MetricCard from '@/src/components/ui/MetricCard';
import SectionHeader from '@/src/components/ui/SectionHeader';

interface HomeViewProps {
  onLaunchControl: () => void;
  setActiveTab: (tab: Tab) => void;
}

interface OperationalSummary {
  stadiumCount: number;
  activeIncidentCount: number;
  totalVolunteers: number;
  pendingAccessibility: number;
  openTasks: number;
  contactCount: number;
}

const OPERATIONAL_SUMMARY: OperationalSummary = {
  stadiumCount: INITIAL_STADIUMS.length,
  activeIncidentCount: INITIAL_INCIDENTS.filter((incident) => incident.status !== 'resolved').length,
  totalVolunteers: INITIAL_STADIUMS.reduce((sum, stadium) => sum + stadium.volunteerCount, 0),
  pendingAccessibility: INITIAL_STADIUMS.reduce((sum, stadium) => sum + stadium.accessibilityPending, 0),
  openTasks: INITIAL_TASKS.filter((task) => task.status !== 'completed').length,
  contactCount: INITIAL_CONTACTS.length,
};

const QuickLinkCard = ({
  item,
  onSelect,
}: {
  item: (typeof NAV_ITEMS)[number];
  onSelect: () => void;
}) => (
  <button
    type="button"
    onClick={onSelect}
    className="box-geometric flex items-center gap-4 p-5 text-left transition-colors hover:bg-secondary/5 cursor-pointer"
  >
    <span className="material-symbols-outlined text-2xl text-primary" aria-hidden="true">{item.icon}</span>
    <span className="flex flex-col gap-1">
      <span className="text-sm font-bold uppercase tracking-wider text-secondary">{item.label}</span>
      <span className="text-[10px] font-bold uppercase tracking-widest text-secondary/50 font-mono">
        Open module
      </span>
    </span>
    <span className="material-symbols-outlined ml-auto text-base text-secondary/40" aria-hidden="true">arrow_forward</span>
  </button>
);

const renderSummaryGrid = (summary: OperationalSummary): ReactNode => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <MetricCard label="Venues Monitored" value={summary.stadiumCount} icon="stadium" tone="accent" />
    <MetricCard label="Active Incidents" value={summary.activeIncidentCount} icon="warning" tone="critical" />
    <MetricCard label="Volunteers Deployed" value={summary.totalVolunteers.toLocaleString('en-US')} icon="diversity_3" />
    <MetricCard label="Accessibility Pending" value={summary.pendingAccessibility} icon="accessibility_new" tone="warning" />
    <MetricCard label="Open Tasks" value={summary.openTasks} icon="task_alt" />
    <MetricCard label="Priority Contacts" value={summary.contactCount} icon="contact_phone" />
  </div>
);

const HomeView = ({ onLaunchControl, setActiveTab }: HomeViewProps) => {
  return (
    <div className="flex flex-col gap-8 p-6 md:p-8">
      <section className="box-geometric flex flex-col gap-6 p-8">
        <div className="flex flex-col gap-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-primary font-mono">
            FIFA World Cup 2026 // Operations
          </span>
          <h1 className="title-geometric text-3xl text-secondary font-mono md:text-4xl">
            Mission Control
          </h1>
          <p className="max-w-2xl text-sm text-secondary/70">
            Unified logistics, spatial analysis, and security operations dashboard. All venue
            telemetry, incident response, and volunteer coordination converge here.
          </p>
        </div>
        <button
          onClick={onLaunchControl}
          type="button"
          className="btn-geometric flex w-fit items-center gap-2 px-6 py-3 text-xs cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm filled" aria-hidden="true">smart_toy</span>
          Launch Control Console
        </button>
      </section>

      <section>
        <SectionHeader title="Operational Summary" icon="monitoring" />
        {renderSummaryGrid(OPERATIONAL_SUMMARY)}
      </section>

      <section>
        <SectionHeader title="Quick Access" icon="apps" />
        <ul
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 list-none m-0 p-0"
          aria-label="Quick access modules"
        >
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <QuickLinkCard
                item={item}
                onSelect={() => setActiveTab(item.id)}
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default HomeView;
