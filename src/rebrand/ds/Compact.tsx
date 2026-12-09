import type { ReactNode } from 'react';
import { Check } from './Check';
import { Icon, type Glyph } from './Icon';
import { BODY_6, TITLE_5 } from './type';

/**
 * COMPACT ICON — Figma `Compact Icon` 810:8511.
 *
 * A glyph in a tinted rounded square: `surface/primary/subtle`, `p-12` around a
 * 16 glyph on a radius 8 — a 40 box at `Size=sm`, 48 at `md`.
 *
 * `Status` is hover and disabled, which the browser knows, so it is not a prop.
 *
 * THE TILE DOES NOT REACT TO SELECTION, and it used to. There was a `selected`
 * axis that filled the tile with `surface/primary/default` and inverted the
 * glyph to white, which produced the one thing the icon set does not contain:
 * a compact icon with a solid blue fill. Nowhere in the file does one exist.
 * Every tile in settings is a quiet tint behind a Neutral 900 glyph — the 32
 * grey one on `settings / notifications`, the 32 Blue 50 one on the social
 * rows, the 40 Blue 50 one on `settings / account` — and the blue-filled
 * version made the notifications tab the only page in the kit whose icons
 * changed colour when you flipped a switch. Four rows on, four blue blocks
 * down the left edge, reading like four errors.
 *
 * Selection is already said twice in that row, by the `Check` on the right and
 * by the switch the row controls. The tile is the row's subject, not its
 * state, so it holds still. With this gone, `tone="neutral"` is byte-identical
 * to the tile `SettingRow` draws at `tile={32}`, which is the point: one
 * drawing for the same object across every settings surface.
 */
export function CompactIcon({
  glyph,
  size = 'sm',
  tone = 'primary',
}: {
  glyph: Glyph;
  size?: 'sm' | 'md';
  /**
   * THE SLOT INSIDE A `Compact Item` IS THE GREY ONE, and it is not the blue
   * tile with less padding. `I1328:33526;817:2103` on
   * `settings / notifications` is `surface/neutral/subtle-hover` with `p-8` on
   * a radius 4 — a 32 box, where `primary` is Blue 50 with `p-12` on a radius
   * 8 and comes out 40. Two numbers and a fill all change together, so it is a
   * variant rather than a tint.
   */
  tone?: 'primary' | 'neutral';
}) {
  if (tone === 'neutral') {
    return (
      <span className="inline-flex shrink-0 items-center overflow-hidden rounded-[4px] bg-[var(--surface-neutral-subtle-hover)] p-[8px] text-[var(--icons-neutral-default)]">
        <Icon as={glyph} size={16} />
      </span>
    );
  }
  const pad = size === 'md' ? 'p-[16px]' : 'p-[12px]';
  return (
    <span
      className={
        'inline-flex shrink-0 items-center overflow-hidden rounded-[8px] ' + pad +
        ' bg-[var(--surface-primary-subtle)] text-[var(--icons-neutral-default)]'
      }
    >
      <Icon as={glyph} size={16} />
    </span>
  );
}

/**
 * COMPACT ITEM — Figma `Compact Item` 817:2126.
 *
 * A selectable row with an icon, two lines of copy, and a circular Check:
 * `p-12` on white with a bottom rule, `gap-24` between the copy and the check,
 * `gap-8` between the icon and the copy, and `gap-2` between the two lines.
 *
 *     title  Title 5  in text/default/heading, with its own py-2
 *     sub    Body 6   in text/default/subtle
 *
 * 400x64 at `Size=sm`, 480x84 at `md`. The `py-2` on the title is not padding
 * for its own sake — it is what puts the 2px between the lines onto the right
 * side of the baseline.
 */
export function CompactItem({
  glyph,
  title,
  children,
  selected = false,
  size = 'sm',
  tone = 'primary',
  shape = 'circle',
  last = false,
  disabled,
  onSelect,
}: {
  glyph: Glyph;
  title: ReactNode;
  children?: ReactNode;
  selected?: boolean;
  size?: 'sm' | 'md';
  /** The icon tile. `settings / notifications` places the grey one. */
  tone?: 'primary' | 'neutral';
  /**
   * The trailing Check. A CIRCLE picks one of several; a SQUARE toggles one
   * setting independently, which is what every row on
   * `settings / notifications` does (I1328:33526;817:2111 is `Shape=square`).
   * Rendering a radio there says you can only have one notification on.
   */
  shape?: 'circle' | 'square';
  /** Drops the bottom rule. `compact-items-container` clips, so the last row's
   *  rule lands on the container's own edge and doubles it. */
  last?: boolean;
  disabled?: boolean;
  onSelect?: (selected: boolean) => void;
}) {
  return (
    <div
      className={
        'flex w-full items-center bg-[var(--surface-neutral-default)] p-[12px] ' +
        (last ? '' : 'shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]')
      }
    >
      <div className="flex min-w-0 flex-1 items-start gap-[24px]">
        <div className="flex min-w-0 flex-1 items-center gap-[8px]">
          {/* The tile takes no `selected`: see `CompactIcon`. The `Check` and
              the switch say it, and the tile is the row's subject. */}
          <CompactIcon glyph={glyph} size={size} tone={tone} />
          {/* `py-px` IS LOAD-BEARING. `Copy` I1328:33526;817:2097 carries it,
              and 1 + 20 + 2 + 16 + 1 = 40 is what makes the row 64 with its
              `p-12`. Without it the row is 62 and a four-row list comes out 8
              short of the frame. */}
          <div className="flex min-w-0 flex-1 flex-col justify-center gap-[2px] py-px">
            <span className={'flex w-full items-center py-[2px] text-[var(--text-default-heading)] ' + TITLE_5}>
              {title}
            </span>
            {children && (
              <span className={'flex w-full items-center text-[var(--text-default-subtle)] ' + BODY_6}>
                {children}
              </span>
            )}
          </div>
        </div>
        <Check shape={shape} checked={selected} disabled={disabled} onChange={onSelect} />
      </div>
    </div>
  );
}
