import type { ReactNode } from 'react';

interface SectionHeaderProps {
  title: string;
  icon?: string;
  actions?: ReactNode;
}

const SectionHeader = ({ title, icon, actions }: SectionHeaderProps) => {
  return (
    <div className="mb-4 flex items-center justify-between">
      <div className="flex items-center gap-2">
        {icon && (
          <span className="material-symbols-outlined text-base text-primary" aria-hidden="true">
            {icon}
          </span>
        )}
        <h2 className="text-xs font-bold uppercase tracking-widest text-secondary font-mono">
          {title}
        </h2>
      </div>
      {actions}
    </div>
  );
};

export default SectionHeader;
