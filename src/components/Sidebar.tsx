import type { Tab } from '@/src/types';
import { BRAND_NAME, BRAND_SUBTITLE, NAV_ITEMS } from '@/src/config/navigation';

interface SidebarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  onGlobalReport: () => void;
  onSupportClick: () => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  onGlobalReport,
  onSupportClick,
}: SidebarProps) {
  return (
    <aside
      className="hidden md:flex h-screen w-72 flex-col fixed left-0 top-0 bg-background border-r-2 border-secondary py-6 overflow-y-auto z-50"
      aria-label="Primary navigation"
    >
      {/* Brand Header */}
      <div className="px-6 mb-6 flex flex-col gap-4 border-b-2 border-secondary pb-6">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="w-12 h-12 overflow-hidden border-2 border-secondary hover:scale-105 transition-transform rounded-none cursor-pointer"
          aria-label="QUADRANT home — go to home dashboard"
        >
          <img
            alt=""
            className="w-full h-full object-cover"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuA17RjL17w0FG8bauMgr9PfLQTc2KlqBoy3BHT8TQk3I9yz1TcAZLVK0QH8nVKS4uTlAtKbw1CJcxu0810MhmNuORFG-L5NDOOC-G5k8hed5vKRKTDxylJwJFBykeD_jbZKBmJNOhgfacbZUHQKIbD5g2uD-yDiMEM9yYBogXkG908T4za9GhBH7YNi09zwakx8MCqwyEuTNLMhi4oHcdrTzPTQKHHYHlSR6cLmIV4v-yfnbS_Hnjg-n3Oza_s2cvn_RSh8oyfUQQOB"
          />
        </button>
        <div>
          {/* Brand text is a button (action: return home), not a heading —
              the page's single h1 is owned by the active view's PageHeader,
              so the brand never competes with it in the heading outline
              (parameters/05_accessibility.md — "Logical heading hierarchy"). */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="font-black text-xl text-secondary tracking-widest hover:text-primary transition-colors uppercase font-mono text-left"
            aria-label={`${BRAND_NAME} — go to home dashboard`}
          >
            {BRAND_NAME}
          </button>
          <p className="text-[10px] text-secondary font-bold tracking-widest font-mono uppercase mt-1">
            {BRAND_SUBTITLE}
          </p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Operations directory" className="flex-1 flex flex-col gap-0 px-0">
        <div className="px-6 py-2 text-[10px] font-bold text-secondary/60 tracking-widest uppercase border-b border-secondary/20 bg-secondary/5 font-mono">
          Operations Directory
        </div>
        <ul className="flex flex-col gap-0 list-none m-0 p-0">
          {NAV_ITEMS.map((item, idx) => {
            const isActive = activeTab === item.id;
            const formattedNum = String(idx + 1).padStart(2, '0');
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center justify-between px-6 py-3.5 transition-all duration-150 text-left cursor-pointer border-b border-secondary/10 rounded-none group w-full ${
                    isActive
                      ? 'bg-secondary text-on-secondary font-bold border-b-2 border-secondary'
                      : 'text-secondary hover:bg-secondary/10 hover:text-secondary'
                  }`}
                >
                  <span className="flex items-center gap-4">
                    <span className="font-mono text-[10px] font-bold opacity-60 tracking-widest group-hover:opacity-100">
                      {formattedNum}
                    </span>
                    <span className="flex items-center gap-3">
                      <span
                        className={`material-symbols-outlined text-lg ${isActive ? 'filled text-primary' : 'text-secondary/70 group-hover:text-secondary'}`}
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                      <span className="text-xs font-bold uppercase tracking-wider">
                        {item.label}
                      </span>
                    </span>
                  </span>
                  {item.badge && (
                    <span
                      className="flex items-center gap-1"
                      aria-label="Active alert"
                    >
                      <span className="w-2.5 h-2.5 bg-error border border-secondary" aria-hidden="true" />
                      <span className="sr-only">Alert</span>
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* CTA & Footer */}
      <div className="px-6 mt-auto pt-6 flex flex-col gap-3 border-t-2 border-secondary">
        <button
          type="button"
          onClick={onGlobalReport}
          className="w-full bg-primary text-on-primary border-2 border-secondary hover:bg-secondary hover:text-background transition-colors font-bold text-xs uppercase tracking-wider py-3 px-4 flex items-center justify-center gap-2 rounded-none cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm filled" aria-hidden="true">
            summarize
          </span>
          Global Report
        </button>
        <button
          type="button"
          onClick={onSupportClick}
          className="flex items-center gap-4 px-4 py-2.5 text-secondary hover:bg-secondary/10 rounded-none transition-colors text-left text-xs uppercase font-bold tracking-wider cursor-pointer"
        >
          <span className="material-symbols-outlined text-base" aria-hidden="true">
            help_outline
          </span>
          Support
        </button>
      </div>
    </aside>
  );
}
