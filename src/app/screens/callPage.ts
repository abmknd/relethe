import { useEffect } from 'react';
import { BODY_4A } from '../ds';

/** What a salon's call and a match's call both stand on: the full white page, and
 *  a line in one of its menus. */
export const CALL_PAGE = 'app-root salon-call fixed inset-0 z-[90] flex overflow-hidden !bg-[var(--surface-neutral-default)] text-[var(--text-default-body)] ';

export const CALL_LINE = 'row-glare flex w-full cursor-pointer items-center gap-[12px] rounded-[8px] px-[12px] py-[10px] text-left text-[var(--text-default-heading)] ' + BODY_4A;

/** The page behind stays put. */
export function useStill() {
  useEffect(() => {
    const was = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = was;
    };
  }, []);
}
