import type { ReactNode } from 'react';

type MetricTone = 'default' | 'accent' | 'warning' | 'critical' | 'success';

interface MetricCardProps {
  label: string;
  value: ReactNode;
  icon?: string;
  hint?: string;
  tone?: MetricTone;
}

const TONE_CLASSES: Record<MetricTone, string> = {
  default: 'text-secondary',
  accent: 'text-primary',
  warning: 'text-[#9A6A00]',
  critical: 'text-error',
  success: 'text-[#1E824C]',
};

const MetricCard = ({
  label,
  value,
  icon,
  hint,
  tone = 'default',
}: MetricCardProps) => {
  return (
    <article className="box-geometric flex flex-col gap-3 p-5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-widest text-secondary/60 font-mono">
          {label}
        </span>
        {icon && (
          <span className={`material-symbols-outlined text-lg ${TONE_CLASSES[tone]}`} aria-hidden="true">
            {icon}
          </span>
        )}
      </div>
      <span className={`font-mono text-3xl font-black ${TONE_CLASSES[tone]}`}>
        {value}
      </span>
      {hint && (
        <span className="text-[10px] font-bold uppercase tracking-wider text-secondary/50 font-mono">
          {hint}
        </span>
      )}
    </article>
  );
};

export default MetricCard;
