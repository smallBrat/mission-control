interface EmptyStateProps {
  icon?: string;
  message: string;
}

const EmptyState = ({ icon = 'info', message }: EmptyStateProps) => {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 py-12 text-center"
      role="status"
    >
      <span className="material-symbols-outlined text-3xl text-secondary/40" aria-hidden="true">
        {icon}
      </span>
      <p className="text-[10px] font-bold uppercase tracking-widest text-secondary/50 font-mono">
        {message}
      </p>
    </div>
  );
};

export default EmptyState;
