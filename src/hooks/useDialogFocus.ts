import { useEffect, useRef } from 'react';

/**
 * Reusable focus manager for modal dialogs and disclosure overlays
 * (parameters/05_accessibility.md — "Dialog Accessibility" / "Focus
 * Management").
 *
 * A dialog must, while open:
 *   - move focus into itself so the keyboard user is not left behind,
 *   - keep Tab/Shift+Tab cycles confined to the dialog (no escaping to the
 *     background page),
 *   - be dismissible with Escape,
 *   - restore focus to the element that opened it when it closes.
 *
 * This hook centralises that behaviour so every overlay (mobile drawer, future
 * dialogs) inherits the same accessible focus contract instead of each
 * component re-implementing it. The returned ref is attached to the dialog's
 * root container.
 *
 * Native HTML (<dialog>) is preferred per the spec, but the mobile navigation
 * drawer is a disclosure-style overlay rather than a true modal form, and the
 * project intentionally avoids new libraries; this ARIA-enhanced overlay
 * preserves native button semantics while adding the dialog focus contract.
 */

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface UseDialogFocusResult<T extends HTMLElement> {
  containerRef: React.RefObject<T | null>;
}

export function useDialogFocus<T extends HTMLElement = HTMLDivElement>(
  isOpen: boolean,
  onClose: () => void,
): UseDialogFocusResult<T> {
  const containerRef = useRef<T>(null);
  // Keep the latest close handler without re-running the focus effect on every
  // render (the effect only depends on `isOpen`, so focus is not re-stolen when
  // the parent re-renders while the dialog stays open).
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const container = containerRef.current;

    // Move focus into the dialog on open.
    if (container) {
      const firstFocusable = container.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      firstFocusable?.focus();
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key !== 'Tab') {
        return;
      }

      const dialog = containerRef.current;
      if (!dialog) {
        return;
      }

      const focusables = Array.from(
        dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );
      if (focusables.length === 0) {
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      // Restore focus to the trigger that opened the dialog.
      previouslyFocused?.focus?.();
    };
  }, [isOpen]);

  return { containerRef };
}
