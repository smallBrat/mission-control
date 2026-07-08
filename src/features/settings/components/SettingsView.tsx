import { useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { Contact } from '@/src/types';
import PageHeader from '@/src/components/ui/PageHeader';
import SectionHeader from '@/src/components/ui/SectionHeader';
import EmptyState from '@/src/components/ui/EmptyState';
import ContactCard from './ContactCard';

interface SettingsViewProps {
  contacts: Contact[];
  setContacts: Dispatch<SetStateAction<Contact[]>>;
  showToast: (message: string) => void;
}

interface ToggleSetting {
  id: string;
  label: string;
  icon: string;
  enabled: boolean;
}

const INITIAL_TOGGLES: ToggleSetting[] = [
  { id: 'toggle-alerts', label: 'Live Alert Audio', icon: 'volume_up', enabled: true },
  { id: 'toggle-telemetry', label: 'Telemetry Streaming', icon: 'sensors', enabled: true },
  { id: 'toggle-autotriage', label: 'AI Auto-Triage', icon: 'smart_toy', enabled: false },
  { id: 'toggle-darkops', label: 'Dark Ops Mode', icon: 'dark_mode', enabled: false },
];

const ToggleRow = ({
  toggle,
  onToggle,
}: {
  toggle: ToggleSetting;
  onToggle: (id: string) => void;
}) => (
  <button
    type="button"
    onClick={() => onToggle(toggle.id)}
    aria-pressed={toggle.enabled}
    aria-label={toggle.label}
    className="box-geometric flex items-center justify-between gap-4 p-4 text-left cursor-pointer"
  >
    <span className="flex items-center gap-3">
      <span className="material-symbols-outlined text-xl text-primary" aria-hidden="true">{toggle.icon}</span>
      <span className="text-xs font-bold uppercase tracking-wider text-secondary">
        {toggle.label}
      </span>
    </span>
    {/* Visual switch affordance. The real state is exposed to assistive tech
        via aria-pressed on the button; the switch graphic itself is
        decorative so it is hidden from the accessibility tree to avoid a
        redundant second "on/off" announcement
        (parameters/05_accessibility.md — "ARIA Principles": native button +
        aria-pressed rather than a custom switch widget). */}
    <span
      className={`flex h-6 w-12 items-center border-2 border-secondary p-0.5 transition-colors ${
        toggle.enabled ? 'justify-end bg-primary' : 'justify-start bg-background'
      }`}
      aria-hidden="true"
    >
      <span className="h-4 w-4 bg-on-primary" />
    </span>
  </button>
);

const SettingsView = ({ contacts, setContacts, showToast }: SettingsViewProps) => {
  const [toggles, setToggles] = useState<ToggleSetting[]>(INITIAL_TOGGLES);

  const handleToggle = (id: string) => {
    setToggles((current) =>
      current.map((toggle) =>
        toggle.id === id ? { ...toggle, enabled: !toggle.enabled } : toggle,
      ),
    );
    const toggle = toggles.find((entry) => entry.id === id);
    if (toggle) {
      showToast(`${toggle.label} ${toggle.enabled ? 'disabled' : 'enabled'}.`);
    }
  };

  const handleRemoveContact = (contact: Contact) => {
    setContacts((current) => current.filter((entry) => entry.id !== contact.id));
    showToast(`${contact.name} removed from priority contacts.`);
  };

  return (
    <div className="flex flex-col gap-6 p-6 md:p-8">
      <PageHeader
        title="System Settings"
        subtitle="Operational Configuration // Priority Directory"
      />

      <section>
        <SectionHeader title="Operational Toggles" icon="tune" />
        <div
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
          role="group"
          aria-label="Operational toggles"
        >
          {toggles.map((toggle) => (
            <ToggleRow key={toggle.id} toggle={toggle} onToggle={handleToggle} />
          ))}
        </div>
      </section>

      <section>
        <SectionHeader title="Priority Contacts" icon="contact_phone" />
        {contacts.length === 0 ? (
          <EmptyState
            icon="contact_phone"
            message="No priority contacts configured."
          />
        ) : (
          <ul
            className="grid grid-cols-1 gap-4 lg:grid-cols-2 list-none m-0 p-0"
            aria-label="Priority contacts"
          >
            {contacts.map((contact) => (
              <li key={contact.id}>
                <ContactCard
                  contact={contact}
                  onRemove={handleRemoveContact}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default SettingsView;
