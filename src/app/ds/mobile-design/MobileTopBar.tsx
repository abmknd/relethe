import type { ReactNode } from 'react';
import { Brandmark } from '../../components/landing/brand';
import { Button } from '../Button';

/**
 * MOBILE TOP BAR — mobile-design, from the owner's Insights redesign
 * (2026-12-16).
 *
 * The phone's header: the brand on the left, INVITE and the profile menu on
 * the right, everything 32 tall in a 56 bar on a 12 gutter. The section tabs,
 * the bell and the messages mark leave it for the `FloatingTabBar`, which is
 * where a thumb is. Shows below 641 only, sticky, over a
 * `border/neutral/default` hairline.
 *
 * `menu` is the shell's `ProfileMenu`, passed in with its unread `dot` on:
 * with the messages mark gone, the avatar is where an unread shows here.
 */
export function MobileTopBar({ onInvite, menu }: { onInvite?: () => void; menu: ReactNode }) {
  return (
    <header
      className={
        'sticky top-0 z-40 flex h-[56px] items-center justify-between border-b border-[var(--border-neutral-default)] ' +
        'bg-[var(--surface-neutral-default)] px-[12px] min-[641px]:hidden'
      }
    >
      <Brandmark size={28} />
      <div className="flex items-center gap-[8px]">
        <span className="rb-hit-pad flex">
          <Button tone="outline" onClick={onInvite}>INVITE</Button>
        </span>
        {menu}
      </div>
    </header>
  );
}
