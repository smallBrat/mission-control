type StatusTone = 'neutral' | 'accent' | 'warning' | 'critical' | 'success';

interface StatusBadgeProps {
  label: string;
  tone?: StatusTone;
}

const TONE_CLASSES: Record<StatusTone, string> = {
  neutral: 'bg-secondary/10 text-secondary border-secondary/40',
  accent: 'bg-primary text-on-primary border-primary',
  warning: 'bg-[#9A6A00]/10 text-[#9A6A00] border-[#9A6A00]',
  critical: 'bg-error text-on-error border-error',
  success: 'bg-secondary text-on-secondary border-secondary',
};

const StatusBadge = ({ label, tone = 'neutral' }: StatusBadgeProps) => {
  return (
    <span
      className={`inline-flex items-center border px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest font-mono rounded-none ${TONE_CLASSES[tone]}`}
    >
      {label}
    </span>
  );
};

export default StatusBadge;
