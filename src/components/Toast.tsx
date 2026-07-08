import { useEffect } from 'react';

interface ToastProps {
  message: string;
  onClose: () => void;
}

export default function Toast({ message, onClose }: ToastProps) {
  // Allow keyboard users to dismiss the toast immediately with Escape rather
  // than waiting for the auto-dismiss timer
  // (parameters/05_accessibility.md — "Dialog Accessibility" / keyboard
  // operability). The toast is a non-blocking status update, so it does not
  // trap focus; Escape is a convenience, not a focus-management concern.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-24 right-6 z-50 bg-inverse-surface text-inverse-on-surface text-xs font-semibold px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 animate-slide-in border border-outline-variant/20 max-w-sm"
    >
      <span className="material-symbols-outlined text-primary text-sm filled" aria-hidden="true">info</span>
      <span className="flex-1 leading-snug">{message}</span>
      <button
        type="button"
        onClick={onClose}
        className="p-0.5 rounded-full hover:bg-white/10 text-inverse-on-surface cursor-pointer flex items-center justify-center"
        aria-label="Dismiss notification"
      >
        <span className="material-symbols-outlined text-base" aria-hidden="true">close</span>
      </button>
    </div>
  );
}
