import { lazy, Suspense, useCallback, useState } from 'react';
import type {
  Contact,
  Incident,
  Message,
  StadiumStatus,
  Tab,
  VolunteerTask,
} from '@/src/types';
import Sidebar from '@/src/components/Sidebar';
import TopAppBar from '@/src/components/TopAppBar';
import Toast from '@/src/components/Toast';
import AIBriefDialog from '@/src/components/ui/AIBriefDialog';
import { useToast } from '@/src/hooks/useToast';
import { useAIBrief } from '@/src/hooks/useAIBrief';
import { fetchSummaryBrief } from '@/src/services/ai/briefContent';
import { buildOperationalSnapshot } from '@/src/services/ai/operationalSnapshot';
import {
  INITIAL_CONTACTS,
  INITIAL_INCIDENTS,
  INITIAL_MESSAGES,
  INITIAL_STADIUMS,
  INITIAL_TASKS,
} from '@/src/constants/seedData';

const HomeView = lazy(() => import('@/src/features/home/components/HomeView'));
const AIAssistantView = lazy(() => import('@/src/features/ai-assistant/components/AIAssistantView'));
const StadiumsView = lazy(() => import('@/src/features/stadiums/components/StadiumsView'));
const CrowdMapView = lazy(() => import('@/src/features/crowd-map/components/CrowdMapView'));
const IncidentsView = lazy(() => import('@/src/features/incidents/components/IncidentsView'));
const AccessibilityView = lazy(() => import('@/src/features/accessibility/components/AccessibilityView'));
const SustainabilityView = lazy(() => import('@/src/features/sustainability/components/SustainabilityView'));
const VolunteersView = lazy(() => import('@/src/features/volunteers/components/VolunteersView'));
const SettingsView = lazy(() => import('@/src/features/settings/components/SettingsView'));

const ViewFallback = () => (
  <div className="flex flex-1 items-center justify-center p-8" role="status" aria-live="polite">
    <span className="text-[10px] font-bold uppercase tracking-widest text-secondary/50 font-mono">
      Loading module...
    </span>
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const { toastMessage, showToast, dismissToast } = useToast();

  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [stadiums, setStadiums] = useState<StadiumStatus[]>(INITIAL_STADIUMS);
  const [incidents, setIncidents] = useState<Incident[]>(INITIAL_INCIDENTS);
  const [tasks, setTasks] = useState<VolunteerTask[]>(INITIAL_TASKS);
  const [contacts, setContacts] = useState<Contact[]>(INITIAL_CONTACTS);

  // Global executive brief generated on demand by Gemini (replaces the previous
  // static "Exporting brief..." toast with a real /api/summary call).
  const globalBrief = useAIBrief(
    useCallback(
      (signal) =>
        fetchSummaryBrief(
          'Executive Tournament Brief',
          'global',
          buildOperationalSnapshot({ stadiums, incidents, tasks, contacts }),
          { signal, language: 'en' },
        ),
      [stadiums, incidents, tasks, contacts],
    ),
  );

const handleActionWithToast = (
     tabToSet: Tab | null,
     toastMessage: string,
     additionalAction: () => void = () => {}
   ) => {
     if (tabToSet !== null) {
       setActiveTab(tabToSet);
     }
     additionalAction();
     showToast(toastMessage);
   };

   const handleLaunchControl = () => handleActionWithToast('assistant', 'Operational control console launched successfully.');
   const handleGlobalReport = () => handleActionWithToast(null, 'Generating executive tournament brief with Gemini…', () => globalBrief.open());
   const handleSupportClick = () => handleActionWithToast(null, 'Opening the FIFA Operations Support directory (simulated in this demo).');
   const handleLiveFeedClick = () => handleActionWithToast(null, 'Live CCTV telemetry feed is simulated in this demo — no live video is streamed.');
   const handleAlertsClick = () => handleActionWithToast('incidents', 'Active security incident logs filtered.');
   const handleNotificationClick = () => handleActionWithToast('incidents', 'Opening central alert feed log files.');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'home':
        return <HomeView onLaunchControl={handleLaunchControl} setActiveTab={setActiveTab} />;
      case 'assistant':
        return <AIAssistantView messages={messages} setMessages={setMessages} showToast={showToast} />;
      case 'stadiums':
        return (
          <StadiumsView
            stadiums={stadiums}
            setStadiums={setStadiums}
            showToast={showToast}
            searchQuery={searchQuery}
          />
        );
      case 'map':
        return <CrowdMapView showToast={showToast} />;
      case 'incidents':
        return <IncidentsView incidents={incidents} setIncidents={setIncidents} showToast={showToast} />;
      case 'accessibility':
        return <AccessibilityView showToast={showToast} />;
      case 'sustainability':
        return <SustainabilityView showToast={showToast} />;
      case 'volunteers':
        return <VolunteersView tasks={tasks} setTasks={setTasks} showToast={showToast} />;
      case 'settings':
        return <SettingsView contacts={contacts} setContacts={setContacts} showToast={showToast} />;
      default:
        return <HomeView onLaunchControl={handleLaunchControl} setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col md:flex-row relative">
      {/* Skip link — lets keyboard users jump straight to the active view
          without tabbing through the entire sidebar on every navigation
          (parameters/05_accessibility.md — "Skip Navigation"). Visually hidden
          until focused, then revealed as a high-contrast control. */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-[100] focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary focus:font-mono focus:text-xs focus:font-bold focus:uppercase focus:tracking-widest focus:border-2 focus:border-secondary"
      >
        Skip to main content
      </a>

      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onGlobalReport={handleGlobalReport}
        onSupportClick={handleSupportClick}
      />

      <div className="flex-1 flex flex-col min-h-screen md:pl-72 relative">
        <TopAppBar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onLiveFeedClick={handleLiveFeedClick}
          onAlertsClick={handleAlertsClick}
          onNotificationClick={handleNotificationClick}
        />

        <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col w-full relative outline-none">
          <Suspense fallback={<ViewFallback />}>{renderTabContent()}</Suspense>
        </main>

        {toastMessage && <Toast message={toastMessage} onClose={dismissToast} />}
      </div>

      <AIBriefDialog
        isOpen={globalBrief.isOpen}
        isLoading={globalBrief.isLoading}
        content={globalBrief.content}
        error={globalBrief.error}
        onClose={globalBrief.close}
        loadingTitle="Executive Tournament Brief"
      />
    </div>
  );
}
