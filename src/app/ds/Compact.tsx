import { BrokenRing } from './Loaders';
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
/**
 * THE BOX AND THE FILL ARE TWO AXES, and they used to be one.
 *
 * `tone="neutral"` meant 32 on a radius 4 and `tone="primary"` meant 40 on a
 * radius 8, welded together, which made the grey-40 tile on
 * `settings / availability` unreachable — `SettingRow` had to draw its own
 * copy of this span to get it, and a second copy is how a hover or a radius
 * ends up on one and not the other. Split, there is one drawing and
 * `SettingRow` calls it.
 *
 * The numbers are the kit's own, and `SettingRow` already named them: 32 is
 * `p-8` on a radius 4, 40 is `p-12` on a radius 8. 48 is the same radius with
 * `p-16`, which is what an `md` `Compact Item` places.
 */
const COMPACT_BOX = {
  32: 'rounded-[4px] p-[8px]',
  40: 'rounded-[8px] p-[12px]',
  48: 'rounded-[8px] p-[16px]',
} as const;

/** The ink does NOT move with the fill. Both tiles carry a Neutral 900 glyph;
 *  a tint that also inverted its glyph was the blue-filled tile this component
 *  no longer has. */
const COMPACT_FILL = {
  primary: 'bg-[var(--surface-primary-subtle)]',
  neutral: 'bg-[var(--surface-neutral-subtle-hover)]',
  /* White, for a tile that sits ON a Blue 50 surface: the icon banner. A
     Blue 50 tile on a Blue 50 banner has no edge at all. */
  surface: 'bg-[var(--surface-neutral-default)]',
  /* Yellow 400, for the BANNER BADGE: the tile that leads an announcement
     (owner, 2026-12-21; it was Blue 200 on the blue banner). */
  banner: 'bg-[var(--color-yellow-400)]',
} as const;

export type CompactTile = keyof typeof COMPACT_BOX;

/**
 * BANNER BADGE — the 32 compact icon that leads a `BannerAnnouncement`: `p-8`
 * on the 4 radius, a 16 OUTLINED glyph in Blue 600, Yellow 400 fill (owner,
 * 2026-12-21). It is the one tile whose glyph is not Neutral 900.
 */
export function BannerBadge({ glyph }: { glyph: Glyph }) {
  return <CompactIcon glyph={glyph} tile={32} tone="banner" />;
}

export function CompactIcon({
  glyph,
  tile = 40,
  tone = 'primary',
  busy = false,
}: {
  glyph: Glyph;
  /** 32 is `p-8` on a radius 4; 40 is `p-12` on a radius 8; 48 is `p-16`. */
  tile?: CompactTile;
  /** Blue 50, or `surface/neutral/subtle-hover` — the grey one every settings
   *  row and every system notification draws. */
  tone?: keyof typeof COMPACT_FILL;
  /** The row is saving: the broken ring stands where the glyph was. */
  busy?: boolean;
}) {
  return (
    <span
      className={
        'inline-flex shrink-0 items-center overflow-hidden ' +
        (tone === 'banner' ? 'text-[var(--icons-primary-default)] ' : 'text-[var(--icons-neutral-default)] ') +
        COMPACT_BOX[tile] + ' ' + COMPACT_FILL[tone]
      }
      data-node="817:2103"
    >
      {busy ? <BrokenRing /> : <Icon as={glyph} size={16} />}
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
  tile,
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
  /**
   * The tile, when the row wants one the default does not give it. The
   * default is what the frames place: `settings / notifications` puts a 32
   * under the grey fill, and the Suggested flow's own `Compact Item` puts a
   * 40 under the blue one, 48 at `md`.
   */
  tile?: CompactTile;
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
          <CompactIcon
            glyph={glyph}
            tile={tile ?? (tone === 'neutral' ? 32 : size === 'md' ? 48 : 40)}
            tone={tone}
          />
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
