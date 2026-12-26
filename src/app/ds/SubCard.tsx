import type { ReactNode } from 'react';
import { BODY_4A, BODY_5A } from './type';

/** SUB CARD: the Blue 50 card inside a list item, what it is about over when it
 *  is. An Open-house's topic and an upcoming meeting (owner, 2026-12-26). */
export function SubCard({ children, line, onOpen }: {
  children: ReactNode;
  line: ReactNode;
  /** Makes the words the way into the thing. */
  onOpen?: () => void;
}) {
  const words = 'text-left text-[var(--text-default-heading)] ' + BODY_4A;
  return (
    <div className="flex w-full flex-col gap-[4px] rounded-[12px] bg-[var(--surface-primary-subtle)] px-[14px] py-[12px]" data-component="sub-card">
      {onOpen ? <button type="button" onClick={onOpen} className={'rb-hit-exempt ' + words}>{children}</button> : <p className={words}>{children}</p>}
      <span className={'text-[var(--text-default-subtle)] ' + BODY_5A}>{line}</span>
    </div>
  );
}
