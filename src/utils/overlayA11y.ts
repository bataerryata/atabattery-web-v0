import { useEffect, useRef, type RefObject } from 'react';

let activeBodyLockCount = 0;
let previousBodyOverflow = '';

function lockBodyScroll() {
  if (typeof document === 'undefined') return;
  if (activeBodyLockCount === 0) {
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  activeBodyLockCount += 1;
}

function unlockBodyScroll() {
  if (typeof document === 'undefined') return;
  activeBodyLockCount = Math.max(0, activeBodyLockCount - 1);
  if (activeBodyLockCount === 0) {
    document.body.style.overflow = previousBodyOverflow;
  }
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
].join(', ');

export function getFocusableElements(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  const candidates = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  return candidates.filter((el) => {
    if (el.hasAttribute('disabled') || el.getAttribute('aria-hidden') === 'true') {
      return false;
    }
    const style = window.getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden';
  });
}

interface UseAccessibleOverlayOptions {
  open: boolean;
  onClose: () => void;
  containerRef: RefObject<HTMLElement | null>;
}

/**
 * Provides WAI-ARIA dialog accessibility for Modal and Drawer overlays:
 * - Body scroll lock (supports sequential/nested overlays cleanly)
 * - Escape key dismissal
 * - Initial focus into dialog (honors [autofocus] / [data-autofocus] if present)
 * - Tab / Shift+Tab focus trap inside container
 * - Focus restoration to trigger element on close
 */
export function useAccessibleOverlay({
  open,
  onClose,
  containerRef,
}: UseAccessibleOverlayOptions): void {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const previousActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open || typeof document === 'undefined') return;

    previousActiveRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    lockBodyScroll();

    const rafId = window.requestAnimationFrame(() => {
      const container = containerRef.current;
      if (!container) return;

      const active = document.activeElement;
      if (active instanceof HTMLElement && container.contains(active)) {
        return;
      }

      const preferred =
        container.querySelector<HTMLElement>('[autofocus], [data-autofocus]') ??
        getFocusableElements(container)[0] ??
        container;

      preferred.focus({ preventScroll: true });
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (e.key !== 'Tab') return;
      const container = containerRef.current;
      if (!container) return;

      const focusables = getFocusableElements(container);
      if (focusables.length === 0) {
        e.preventDefault();
        container.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (!active || !container.contains(active)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
        return;
      }

      if (e.shiftKey && (active === first || active === container)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown, true);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown, true);
      unlockBodyScroll();

      const prev = previousActiveRef.current;
      if (prev && prev.isConnected) {
        window.requestAnimationFrame(() => {
          prev.focus({ preventScroll: true });
        });
      }
      previousActiveRef.current = null;
    };
  }, [open, containerRef]);
}
