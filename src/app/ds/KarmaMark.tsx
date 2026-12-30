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

const TAG = 'inline-flex h-[24px] shrink-0 items-center gap-[4px] rounded-[var(--border-radius-md)] px-[8px] text-[var(--text-default-heading)] ';

/** KARMA TOKEN: what a trail CAN earn you, "+3" (owner's name, 2026-12-30). The filled
 *  mark, then the figure, both dark, on Yellow 50. */
export function KarmaToken({ value }: { value: number }) {
  return (
    <span className={TAG + 'bg-[var(--surface-secondary-subtle)]'} data-component="karma-token">
      <KarmaMark tone="neutral" size={16} />
      <span className={'tabular-nums ' + TITLE_4B}>+{value.toLocaleString('en-US')}</span>
      <span className="sr-only">karma</span>
    </span>
  );
}

/** KARMA SCORE: what you HAVE earned, in the ledger and the events (owner's name,
 *  2026-12-30). The token turned round: the figure, then the mark, on Green 50, or on
 *  Red 50 when it was lost. `total`: no sign, because it is where you stand. */
export function KarmaScore({ value, total = false }: { value: number; total?: boolean }) {
  return (
    <span className={TAG + (value < 0 ? 'bg-[var(--surface-error-subtle)]' : 'bg-[var(--surface-success-subtle)]')} data-component="karma-score">
      <span className={'tabular-nums ' + TITLE_4B}>{value < 0 ? '−' : total ? '' : '+'}{Math.abs(value).toLocaleString('en-US')}</span>
      <KarmaMark tone="neutral" size={16} />
      <span className="sr-only">karma</span>
    </span>
  );
}
