import { useEffect, useRef, type RefObject } from 'react';

/**
 * Closes the menu on a press outside `ref`, Escape, or a scroll (a menu that
 * no longer sits on its trigger once the page moves is lying about where it
 * came from). `trigger` is for a menu drawn apart from what opens it.
 */
export function useDismiss(open: boolean, onClose: (why?: 'escape') => void, ref: RefObject<HTMLElement>, trigger?: RefObject<HTMLElement>) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      const at = e.target as Node;
      if (!ref.current?.contains(at) && !trigger?.current?.contains(at)) close.current();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      /* Captured and stopped: the modal under a menu closes on Escape too, and
         one press closes one thing. */
      e.stopPropagation();
      close.current('escape');
    };
    /* A list inside it may scroll. */
    const scroll = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) close.current();
    };
    document.addEventListener('pointerdown', down, true);
    document.addEventListener('keydown', key, true);
    window.addEventListener('scroll', scroll, true);
    return () => {
      document.removeEventListener('pointerdown', down, true);
      document.removeEventListener('keydown', key, true);
      window.removeEventListener('scroll', scroll, true);
    };
  }, [open, ref, trigger]);
}
