import type { ReactNode } from 'react';
import { BadgeIcon } from './BadgeIcon';
import { BUTTON_2A } from './type';

/**
 * NAV BUTTON TEXT — Figma `Nav Button Text` 821:2524.
 * TOGGLE BUTTON — `Toggle Button` 844:3258.
 * TAB BAR — `Tab Bar` 843:3146.
 *
 * Three nested components, and it is worth keeping them nested because each one
 * owns exactly one decision:
 *
 *   Nav Button Text  the LABEL. Button 2A, uppercase, and its `Color` axis is
 *                    black / white / blue with `State=selected|unselected`
 *                    deciding weight and ink.
 *   Toggle Button    the BOX around it. px-12 py-8 on a 240 radius — 32 tall.
 *                    `Type=transparent|fill` and `Style=toggle|nav`.
 *   Tab Bar          the ROW. Toggle Buttons at a 2 gap, and it has a FILL of
 *                    its own.
 *
 * THE ROW'S FILL IS A VARIANT, AND IT WAS MISSING. `Tab Bar` 1128:15125 and
 * 1034:11855 are `p-4` on `surface/primary/subtle` at a 240 radius, so 40 tall
 * rather than 32: a Blue 50 track with a white pill sliding inside it. The
 * component rendered a bare row, which is why the activity Likes / Replies /
 * Echoes nav and the messages All / Direct / Unread nav both read as three
 * loose buttons instead of one control.
 *
 * Both forms are in the file and both are placed:
 *
 *     40   `fill`   p-4 on Blue 50     activity 1034:11855, messages 1128:15125
 *     32   bare     no track at all    app header, profile-nav 1241:56497
 *
 * The app header's tab bar is `Type=transparent, Style=nav`: no pill behind the
 * selected tab at all. It is marked by weight and ink only, which is the detail
 * that makes the header read as quiet rather than as a segmented control.
 */

const INK = {
  black: {
    selected: 'font-medium tracking-[0px] text-[var(--text-default-heading)]',
    unselected: 'font-normal text-[var(--text-default-placeholder)] hover:text-[var(--text-default-caption)]',
  },
  white: {
    selected: 'font-medium tracking-[0px] text-[var(--text-neutral-heading)]',
    unselected: 'font-normal text-[var(--text-neutral-hover)] hover:text-[var(--text-neutral-heading)]',
  },
  blue: {
    selected: 'font-medium tracking-[0px] text-[var(--text-primary-default)]',
    unselected: 'font-normal text-[var(--text-default-placeholder)] hover:text-[var(--text-primary-default)]',
  },
} as const;

export type NavButtonColor = keyof typeof INK;

export function NavButtonText({
  children,
  color = 'black',
  selected = false,
}: {
  children: ReactNode;
  color?: NavButtonColor;
  selected?: boolean;
}) {
  return (
    <span className={'flex items-center justify-center whitespace-nowrap ' + BUTTON_2A + ' ' + INK[color][selected ? 'selected' : 'unselected']}>
      {children}
    </span>
  );
}

export function ToggleButton({
  children,
  color,
  active = false,
  fill = false,
  dot = false,
  pad = 12,
  onClick,
}: {
  children: ReactNode;
  color?: NavButtonColor;
  active?: boolean;
  /**
   * `Badge Icon` `Size=sm` (6px) before the label, at a 4 gap — the unread
   * mark on ALL in the messages nav 1128:15125.
   */
  dot?: boolean;
  /**
   * `Scale/400` (12) or `Scale/200` (6) on `btn-content`. The profile-nav
   * 1241:56497 sets 6 on its first three tabs, which is what fits FOR YOU /
   * MATCHES / COMMUNITIES / ECHOES into 358.
   */
  pad?: 6 | 12;
  /**
   * `Type=fill` (844:3296) paints the selected state as a WHITE pill with a
   * BLUE label — `surface/neutral/default` behind `Color=blue`. It is not a
   * Blue 50 pill, which is what this was; that read as a tinted chip rather
   * than a raised segment.
   *
   * `transparent` marks the selection with weight and ink only, which is what
   * the app header's tab bar uses.
   */
  fill?: boolean;
  onClick?: () => void;
}) {
  const ink = color ?? (fill && active ? 'blue' : 'black');
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={
        'inline-flex shrink-0 items-center justify-center gap-[4px] rounded-[var(--border-radius-round)] ' +
        (pad === 6 ? 'px-[6px] ' : 'px-[12px] ') + 'py-[8px] transition-colors ' +
        'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--border-primary-default)] ' +
        (fill && active ? 'bg-[var(--surface-neutral-default)]' : '')
      }
    >
      {dot && <BadgeIcon size="sm" />}
      <NavButtonText color={ink} selected={active}>{children}</NavButtonText>
    </button>
  );
}

export function TabBar({
  children,
  label,
  track = false,
}: {
  children: ReactNode;
  label?: string;
  /**
   * The row's own fill: `p-4` on `surface/primary/subtle`, 240 radius. Turns a
   * 32-tall row of buttons into a 40-tall segmented control. See the note at
   * the top of this file for which frames place it.
   */
  track?: boolean;
}) {
  return (
    <nav
      aria-label={label}
      className={
        'flex w-fit items-center gap-[2px] ' +
        (track ? 'rounded-[var(--border-radius-round)] bg-[var(--surface-primary-subtle)] p-[4px]' : '')
      }
    >
      {children}
    </nav>
  );
}
