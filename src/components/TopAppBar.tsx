import { useCallback, useState } from 'react';
import type { Tab } from '@/src/types';
import { BRAND_NAME, NAV_ITEMS } from '@/src/config/navigation';
import { COPYRIGHT_NOTICE, SECURITY_LIMITS } from '@/src/constants/app';
import { useClock } from '@/src/hooks/useClock';
import { useDialogFocus } from '@/src/hooks/useDialogFocus';

interface TopAppBarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onLiveFeedClick: () => void;
  onAlertsClick: () => void;
  onNotificationClick: () => void;
}

const MOBILE_DIALOG_ID = 'mobile-navigation-dialog';

export default function TopAppBar({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  onLiveFeedClick,
  onAlertsClick,
  onNotificationClick,
}: TopAppBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const time = useClock();
  const formattedTime = time.toLocaleTimeString('en-US', { hour12: false });
  const closeMobileMenu = useCallback(() => setMobileMenuOpen(false), []);
  const { containerRef } = useDialogFocus<HTMLDivElement>(mobileMenuOpen, closeMobileMenu);

  const handleMobileSelect = (tab: Tab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="bg-background border-b-2 border-secondary docked full-width top-0 sticky z-40 flex justify-between items-center w-full h-16 px-6 max-w-full rounded-none">
      {/* Brand & Mobile Menu Trigger */}
      <div className="flex items-center gap-4">
        {/* Mobile menu icon */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden text-secondary hover:bg-secondary/10 p-2 rounded-none transition-colors border border-secondary cursor-pointer"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
          aria-controls={MOBILE_DIALOG_ID}
        >
          <span className="material-symbols-outlined" aria-hidden="true">menu</span>
        </button>

        {/* Brand Text */}
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="font-black text-lg text-secondary tracking-widest md:hidden cursor-pointer font-mono uppercase"
          aria-label={`${BRAND_NAME} — go to home dashboard`}
        >
          {BRAND_NAME}
        </button>

        {/* Left Links (Live Feed, Alerts) */}
        <nav aria-label="Quick actions" className="hidden md:flex items-center gap-2">
          <button
            type="button"
            onClick={onLiveFeedClick}
            className="text-secondary hover:bg-secondary hover:text-background border border-secondary transition-all font-bold text-xs tracking-wider uppercase px-4 py-2 rounded-none cursor-pointer"
          >
            Live Feed
          </button>
          <button
            type="button"
            onClick={onAlertsClick}
            className="text-secondary hover:bg-secondary hover:text-background border border-secondary transition-all font-bold text-xs tracking-wider uppercase px-4 py-2 rounded-none cursor-pointer flex items-center gap-1.5"
            aria-label="Alerts — active security incident log"
          >
            Alerts
            <span className="w-2 h-2 rounded-none bg-error animate-ping" aria-hidden="true" />
            <span className="sr-only">Active</span>
          </button>
        </nav>
      </div>

      {/* Trailing Search, AI Indicator, Icons */}
      <div className="flex items-center gap-4">
        {/* Real-time System Clock */}
        <time
          className="hidden lg:block font-mono text-xs font-bold text-secondary bg-secondary/5 border border-secondary px-3 py-1.5 rounded-none"
          aria-label={`System time ${formattedTime}`}
          dateTime={time.toISOString()}
        >
          [ {formattedTime} ]
        </time>

        {/* Search Input */}
        <div className="relative hidden sm:block">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-secondary/60 text-base" aria-hidden="true">
            search
          </span>
          <label htmlFor="registry-search" className="sr-only">Search venue registries</label>
          <input
            id="registry-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="SEARCH REGISTRIES..."
            maxLength={SECURITY_LIMITS.MAX_SEARCH_QUERY_LENGTH}
            autoComplete="off"
            spellCheck={false}
            aria-label="Search venue registries"
            className="pl-9 pr-4 py-1.5 bg-white border-2 border-secondary rounded-none text-xs font-bold uppercase tracking-wider focus:bg-white w-52 md:w-60 transition-all placeholder:text-secondary/40"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary hover:text-primary text-xs"
              aria-label="Clear search"
            >
              <span className="material-symbols-outlined" aria-hidden="true">close</span>
            </button>
          )}
        </div>

        {/* AI Status Pill */}
        <div
          className="flex items-center gap-2 bg-primary text-on-primary px-3 py-1.5 border-2 border-secondary select-none font-bold uppercase tracking-wider text-[10px] font-mono rounded-none"
          role="status"
          aria-label="Artificial intelligence assistant active"
        >
          <div className="w-2.5 h-2.5 bg-white animate-pulse rounded-none" aria-hidden="true" />
          <span aria-hidden="true">AI: ACTIVE</span>
        </div>

        {/* Icon Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onNotificationClick}
            className="text-secondary hover:bg-secondary/10 p-2 border border-secondary rounded-none transition-colors relative cursor-pointer"
            aria-label="Notifications — open alert feed"
          >
            <span className="material-symbols-outlined" aria-hidden="true">notifications</span>
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-error border border-secondary rounded-none" aria-hidden="true" />
            <span className="sr-only">Unread</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`text-secondary hover:bg-secondary/10 p-2 border border-secondary rounded-none transition-colors cursor-pointer ${
              activeTab === 'settings' ? 'bg-secondary text-background' : ''
            }`}
            aria-label="Account settings"
            aria-current={activeTab === 'settings' ? 'page' : undefined}
          >
            <span className="material-symbols-outlined" aria-hidden="true">account_circle</span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Backdrop — a real button so it is keyboard/mouse dismissible and
              not a clickable div (parameters/05_accessibility.md — "Interactive
              Elements"). tabIndex=-1 keeps it out of the dialog tab cycle
              while remaining clickable for pointer users. */}
          <button
            type="button"
            onClick={closeMobileMenu}
            tabIndex={-1}
            aria-label="Close navigation menu"
            className="fixed inset-0 bg-black/40 backdrop-blur-xs cursor-default"
          />

          {/* Drawer content */}
          <div
            ref={containerRef}
            id={MOBILE_DIALOG_ID}
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="relative flex flex-col w-64 max-w-xs bg-surface h-full p-6 shadow-xl animate-slide-in"
          >
            <div className="flex items-center justify-between mb-6">
              <span className="font-bold text-lg text-primary">{BRAND_NAME}</span>
              <button
                type="button"
                onClick={closeMobileMenu}
                className="p-1 rounded-full hover:bg-surface-container-low cursor-pointer border border-secondary/30"
                aria-label="Close menu"
              >
                <span className="material-symbols-outlined" aria-hidden="true">close</span>
              </button>
            </div>

            {/* Mobile search — the top-bar search is hidden below the sm
                breakpoint; mirroring it here ensures no functionality is lost
                on small viewports (parameters/05_accessibility.md —
                "Responsive Accessibility": no functionality disappears because
                of screen size). */}
            <div className="relative mb-6">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-secondary/60 text-base" aria-hidden="true">
                search
              </span>
              <label htmlFor="mobile-registry-search" className="sr-only">Search venue registries</label>
              <input
                id="mobile-registry-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="SEARCH REGISTRIES..."
                maxLength={SECURITY_LIMITS.MAX_SEARCH_QUERY_LENGTH}
                autoComplete="off"
                spellCheck={false}
                aria-label="Search venue registries"
                className="w-full pl-9 pr-4 py-2.5 bg-white border-2 border-secondary rounded-none text-xs font-bold uppercase tracking-wider placeholder:text-secondary/40"
              />
            </div>

            <nav aria-label="Mobile operations directory" className="flex flex-col gap-2 flex-grow overflow-y-auto pr-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleMobileSelect(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex items-center gap-4 px-4 py-2.5 rounded-full text-left transition-all text-sm font-medium cursor-pointer ${
                      isActive
                        ? 'bg-secondary-container text-on-secondary-container font-semibold'
                        : 'text-on-surface-variant hover:bg-surface-container-high'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined ${isActive ? 'filled text-primary' : 'text-on-surface-variant'}`}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <div className="pt-6 border-t border-outline-variant/30 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => handleMobileSelect('home')}
                className="w-full bg-primary text-on-primary rounded-full py-2.5 text-xs font-semibold hover:bg-primary-container transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                Launch Center
              </button>
              <div className="flex gap-2 text-center font-semibold text-xs text-on-surface-variant py-2 justify-center">
                <span>{COPYRIGHT_NOTICE}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
