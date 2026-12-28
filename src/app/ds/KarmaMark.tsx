import { KarmaFilledIcon, KarmaOutlinedIcon } from '../../assets/system-icons';
import { Icon } from './Icon';
import { TITLE_4B } from './type';

/**
 * KARMA MARK — the owner's karma glyph (exported 2026-12-16), and the only
 * thing that may stand for karma. Never the insight star, which marks an
 * insight.
 *
 * Variants are the glyph on its own: two SHAPES by three TONES.
 *
 *   shape  filled     karma as a figure: Insights' Karma heading
 *          outlined   karma as a promise: the invite note
 *   tone   primary    icons/primary/default, Blue 600, on a light surface
 *          neutral    icons/neutral/default, the export's own ink
 *          on-color   icons/neutral/on-color, white, on a Blue 600 surface
 *
 * A Compact Icon tile around it is the TILE's variant, not the mark's: put
 * `KarmaOutlinedIcon` in the tile's `glyph` and the tile sets the ink.
 */
export type KarmaShape = 'filled' | 'outlined';
export type KarmaTone = 'primary' | 'neutral' | 'on-color';

const INK: Record<KarmaTone, string> = {
  primary: 'text-[var(--icons-primary-default)]',
  neutral: 'text-[var(--icons-neutral-default)]',
  'on-color': 'text-[var(--icons-neutral-on-color)]',
};

export function KarmaMark({
  shape = 'filled',
  tone = 'primary',
  size = 20,
  label,
}: {
  shape?: KarmaShape;
  tone?: KarmaTone;
  size?: 16 | 20;
  /** Name it when it stands alone; leave it out beside the word "karma". */
  label?: string;
}) {
  return (
    <span
      className={'inline-flex shrink-0 ' + INK[tone]}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <Icon as={shape === 'filled' ? KarmaFilledIcon : KarmaOutlinedIcon} size={size} />
    </span>
  );
}

/**
 * KARMA COUNT: a number of karma, wherever one stands on its own (owner,
 * 2026-12-26). The filled mark and the figure, both dark, on Yellow 50. `plus`:
 * what something earns, "+3".
 */
export function KarmaCount({ value, plus = false }: { value: number; plus?: boolean }) {
  return (
    <span className="inline-flex h-[24px] shrink-0 items-center gap-[4px] rounded-[var(--border-radius-md)] bg-[var(--surface-secondary-subtle)] px-[8px] text-[var(--text-default-heading)]" data-component="karma-count">
      <KarmaMark tone="neutral" size={16} />
      <span className={'tabular-nums ' + TITLE_4B}>{plus ? '+' : ''}{value.toLocaleString('en-US')}</span>
      <span className="sr-only">karma</span>
    </span>
  );
}
