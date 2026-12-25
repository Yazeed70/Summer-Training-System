import { useEffect, useRef } from 'react';

/** Open overlays, oldest first. Only the last one reacts to Escape and Tab. */
const stack: symbol[] = [];

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

/**
 * Keyboard, mouse and scroll behaviour shared by dialogs and side panels: focus moves in,
 * stays in, and returns to where it came from. Escape closes the top one only. A click next
 * to the panel closes it too, unless something was filled in, so a stray click loses no work.
 */
export function useOverlay(isOpen: boolean, onClose: () => void) {
  const panelRef = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;
    touched.current = false;
    const id = Symbol('overlay');
    stack.push(id);
    const returnTo = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    if (stack.length === 1) {
      // Keeps the page where it is when its scrollbar goes away.
      const scrollbar = window.innerWidth - root.clientWidth;
      root.style.overflow = 'hidden';
      document.body.style.paddingRight = scrollbar ? `${scrollbar}px` : '';
    }

    const panel = panelRef.current;
    const auto = panel?.querySelector<HTMLElement>('[data-autofocus]');
    (auto ?? panel)?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (stack[stack.length - 1] !== id) return;
      if (event.key === 'Escape') {
        event.stopPropagation();
        closeRef.current();
        return;
      }
      if (event.key !== 'Tab' || !panel) return;
      const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (items.length === 0) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      stack.splice(stack.indexOf(id), 1);
      if (stack.length === 0) {
        root.style.overflow = '';
        document.body.style.paddingRight = '';
      }
      returnTo?.focus?.({ preventScroll: true });
    };
  }, [isOpen]);

  return {
    panel: {
      ref: panelRef,
      onInput: () => {
        touched.current = true;
      },
    },
    scrim: {
      onClick: () => {
        if (!touched.current) onClose();
      },
    },
  };
}
