import type { ReactNode } from 'react';

/**
 * RAIL STRIP — mobile-design, from the owner's Insights redesign
 * (2026-12-16).
 *
 * The left rail when there is no left column: the same `NavItem`s laid in a
 * row that scrolls sideways, on the rail's own white 16 card. 8 of padding,
 * 4 on a phone. The items keep their own look and selection; the strip only
 * stops them stretching to its width.
 */
export function RailStrip({ children, label }: { children: ReactNode; label: string }) {
  return (
    <nav
      aria-label={label}
      className={
        'flex gap-[4px] overflow-x-auto rounded-[16px] bg-[var(--surface-neutral-default)] p-[8px] max-[640px]:p-[4px] ' +
        '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden ' +
        '[&>button]:w-auto [&>button]:shrink-0 [&>button]:whitespace-nowrap'
      }
    >
      {children}
    </nav>
  );
}
