import type { ReactNode } from 'react';
import { BODY_4A, BODY_5A } from './type';

/** SUB CARD: the Blue 50 card inside a list item, what it is about over when it
 *  is. An Open-house's topic and an upcoming meeting (owner, 2026-12-26). */
export function SubCard({ children, line, ruled = false, onOpen }: {
  children: ReactNode;
  line: ReactNode;
  /** A white line, edge to edge, between the two, with the card's own 12 on
   *  either side of it. Upcoming (owner, 2026-12-26). */
  ruled?: boolean;
  /** Makes the words the way into the thing. */
  onOpen?: () => void;
}) {
  const words = 'text-left text-[var(--text-default-heading)] ' + BODY_4A;
  return (
    <div className={'flex w-full flex-col rounded-[12px] bg-[var(--surface-primary-subtle)] px-[14px] py-[12px] ' + (ruled ? 'gap-[12px]' : 'gap-[4px]')} data-component="sub-card">
      {onOpen ? <button type="button" onClick={onOpen} className={'rb-hit-exempt ' + words}>{children}</button> : <p className={words}>{children}</p>}
      {ruled && <span aria-hidden className="-mx-[14px] h-[2px] bg-[var(--surface-neutral-default)]" />}
      <span className={'text-[var(--text-default-subtle)] ' + BODY_5A}>{line}</span>
    </div>
  );
}
