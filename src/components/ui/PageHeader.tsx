import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

const PageHeader = ({ title, subtitle, actions }: PageHeaderProps) => {
  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-8 border-b-2 border-secondary pb-4">
      <div className="flex flex-col gap-1">
        <h1 className="title-geometric text-2xl text-secondary font-mono md:text-3xl">
          {title}
        </h1>
        {subtitle && (
          <p className="text-[10px] font-bold uppercase tracking-widest text-secondary/60 font-mono">
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </header>
  );
};

export default PageHeader;
