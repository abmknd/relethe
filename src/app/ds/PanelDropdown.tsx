import type { ReactNode, RefObject } from 'react';
import { Tick02Icon } from '../../assets/system-icons';
import { Icon, type Glyph } from './Icon';
import { BODY_4A } from './type';

/**
 * PANEL DROPDOWN — every menu that opens from INSIDE a page: a post's or a
 * profile's options, a title row's dropdown button, a panel's 3-dots menu.
 * Its sibling is NAV DROPDOWN (`NavDropdown`, the top bar's and the phone
 * tab bar's), which keeps the Profile Menu's padded rows (owner, 2026-12-17).
 *
 * THE SURFACE IS PADDED, like the nav one and the sidebars (owner,
 * 2026-12-21; it ran its rows edge to edge from 17 to 21 December): `p-8`
 * around rows 2 apart, each `px-12 py-10` on the medium radius, so a row's
 * hover is a rounded fill inside the menu and never touches its edge.
 *
 * One rule sets it apart from the nav one:
 *
 *   ONE RUNG DOWN. A row's label is one step below the page's own text, Body
 *   4A (14/20) where the page reads Body 3A (16), and its glyph 16 where the
 *   page's are 20.
 *
 * Row: `px-12 py-10`, 40 tall, label left, glyph right. A `danger` row takes
 * the error ink and an error tint on hover; a `checked` row carries the
 * blue tick (a choice, as a dropdown button's list is), or its own coloured
 * `dot` where the trigger shows one (owner, 2026-12-22). Surface: white, the
 * 16 radius, the Neutral 100 hairline, `dropdown-shadow-01`, grown from the
 * corner it hangs from.
 */

export type PanelRow = {
  label: string;
  glyph?: Glyph;
  danger?: boolean;
  /** A choice that is currently chosen: the row carries the tick. */
  checked?: boolean;
  /** The fill class of the choice's own 4px dot. Shown where the tick would
   *  be, so the list and its trigger mark a choice the same way. */
  dot?: string;
  onSelect: () => void;
  /** Keep the menu open after choosing (Copy link shows its tick first). */
  stay?: boolean;
};

const PLACE = {
  /** Under its trigger, right edges aligned. */
  below: 'right-0 top-[calc(100%+8px)] origin-top-right',
  /** Under its trigger, left edges aligned. */
  'below-left': 'left-0 top-[calc(100%+8px)] origin-top-left',
  /** Over its trigger, sitting on it from the top-right corner (a post's
   *  dots are under the menu while it is open). */
  over: '-right-[4px] -top-[4px] origin-top-right',
  /** Over its trigger, right edges aligned, growing upward: the share menu
   *  under a post, where below is the next post. */
  above: 'right-0 bottom-[calc(100%+8px)] origin-bottom-right',
  /** Over its trigger, left edges aligned: a composer's tools, at the left
   *  end of a card that would clip a menu hung to the right edge. */
  'above-left': 'left-0 bottom-[calc(100%+8px)] origin-bottom-left',
} as const;

export function PanelDropdown({
  rows,
  label,
  id,
  onClose,
  place = 'below',
  width = 248,
  menuRef,
  head,
}: {
  rows: PanelRow[];
  /** Names the menu for assistive tech. */
  label: string;
  id?: string;
  /** Called after a row is chosen (unless the row `stay`s). */
  onClose: () => void;
  place?: keyof typeof PLACE;
  width?: number;
  /** The surface, for a caller that runs `useDismiss` on it. */
  menuRef?: RefObject<HTMLDivElement>;
  /** Anything above the rows, ruled off from them (a share sheet's people). */
  head?: ReactNode;
}) {
  const radio = rows.some((r) => r.checked !== undefined);
  return (
    <div
      ref={menuRef}
      id={id}
      role="menu"
      aria-label={label}
      style={{ width }}
      className={
        'absolute z-50 flex flex-col overflow-hidden ' + PLACE[place] + ' ' +
        'rounded-[16px] border border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)] ' +
        'shadow-[0_1px_10px_0_rgba(0,0,0,0.02),1px_0_10px_0_rgba(0,0,0,0.02)] ' +
        'motion-safe:animate-[rb-tip-in_200ms_cubic-bezier(.34,1.4,.64,1)_both]'
      }
      data-component="panel-dropdown"
    >
      {head && <div className="border-b border-[var(--border-neutral-default)]">{head}</div>}
      <div className="flex flex-col gap-[2px] p-[8px]">
      {rows.map((r) => (
        <button
          key={r.label}
          type="button"
          role={radio ? 'menuitemradio' : 'menuitem'}
          aria-checked={radio ? Boolean(r.checked) : undefined}
          onClick={() => {
            r.onSelect();
            if (!r.stay) onClose();
          }}
          className={
            'flex w-full items-center justify-between gap-[10px] rounded-[var(--border-radius-md)] px-[12px] py-[10px] text-left transition-colors ' +
            'focus-visible:outline-none focus-visible:bg-[var(--surface-primary-subtle)] ' +
            (r.danger
              ? 'text-[var(--text-error-default)] hover:bg-[var(--surface-error-subtle)]'
              : 'text-[var(--text-default-heading)] hover:bg-[var(--surface-primary-subtle)]')
          }
        >
          <span className={'min-w-0 flex-1 truncate ' + BODY_4A}>{r.label}</span>
          {(r.glyph || r.checked) && (
            <span
              className={
                'flex size-[16px] shrink-0 items-center justify-center ' +
                (r.danger
                  ? 'text-[var(--icons-error-default)]'
                  : r.checked
                    ? 'text-[var(--icons-primary-default)]'
                    : 'text-[var(--icons-neutral-default)]')
              }
            >
              {r.checked && r.dot ? (
                <span aria-hidden className={'size-[4px] rounded-full ' + r.dot} />
              ) : (
                <Icon as={r.checked ? Tick02Icon : (r.glyph as Glyph)} size={16} />
              )}
            </span>
          )}
        </button>
      ))}
      </div>
    </div>
  );
}
