import { useEffect } from 'react';

let locks = 0;
let before = '';

/**
 * Holds the page still behind a pop-up. ONE COUNT FOR ALL OF THEM: each used to
 * remember the overflow it found, so a confirm over a modal could remember
 * "hidden" and put that back, and the page never scrolled again (owner,
 * 2026-12-24).
 */
export function useScrollLock(on: boolean) {
  useEffect(() => {
    if (!on) return;
    if (locks++ === 0) {
      before = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    return () => {
      if (--locks === 0) document.body.style.overflow = before;
    };
  }, [on]);
}
