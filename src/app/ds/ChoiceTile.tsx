import { Icon } from './Icon';
import { Tick02Icon } from '../../assets/system-icons';
import { BODY_5A } from './type';

/**
 * CHOICE TILE — the goal tile on `synthesizer / goals / edit` 1475:77739.
 *
 * Built 2026-12-14 from `figma-screens/synthesizer/goals/edit.png` (the
 * frame's 3x export), measured in css px:
 *
 *     box        165.33 x 68 in a 3-up grid on a 12 gap (520 inside p-20)
 *     padding    12 all round
 *     icon       24, top-left, then a 4 gap
 *     label      Body 5A, 13/16. NOT Body 3A: rendered at 16 the labels ran
 *                24% wider than the export ("Brainstorm with peers" 154
 *                against 124); at 13 they land within 1.5 (125.5, and
 *                "Meet interesting people" 134.4 against 134)
 *     check      16 circle, inset 12 from the top-right corner
 *     radius     8 (`border/radius/md`): a 1px stroke goes straight 5.3 in
 *
 *     12 + 24 + 4 + 16 + 12 = 68   ✓ the export's 80 pitch less its 12 gap
 *
 * TWO STATES, AND THE INK MOVES WITH THEM:
 *
 *     unselected  1px border/neutral/default; label + icon text/default/caption
 *                 (#403b3b, read 64,59,59); ring 1px border/neutral/subtle
 *     selected    1px Blue 600; label + icon Blue 600; ring filled Blue 50
 *                 with a Blue 600 tick
 *
 * The selected check is NOT `Check`'s selected state, which fills Blue 600
 * and drops a white tick. The export is unambiguous (fill 242,242,254, tick
 * 0,0,242), so it is drawn here rather than bent into `Check`.
 *
 * THE ICON IS A MASK, so one image serves both inks: `currentColor` fills the
 * shape. See `GOAL_OPTIONS` for where the images came from.
 */
export function ChoiceTile({
  label,
  icon,
  selected,
  disabled = false,
  big = false,
  onToggle,
}: {
  label: string;
  /** A mask image: alpha is the art, colour comes from the text. */
  icon: string;
  selected: boolean;
  /** At the cap with this one unpicked. */
  disabled?: boolean;
  /** A 48 icon in a 92 tile, for sign-up (owner, 2026-12-30; it was 64). Edit goals keeps 24. */
  big?: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={selected}
      aria-disabled={disabled || undefined}
      onClick={() => {
        if (!disabled) onToggle();
      }}
      className={
        'relative flex ' + (big ? 'h-[92px]' : 'h-[68px]') + ' min-w-0 flex-col items-start gap-[4px] rounded-[var(--border-radius-md)] ' +
        'bg-[var(--surface-neutral-default)] p-[12px] text-left transition-colors ' +
        (selected
          ? 'text-[var(--text-default-highlight-blue)] shadow-[inset_0_0_0_1px_var(--border-primary-default)]'
          : 'text-[var(--text-default-caption)] shadow-[inset_0_0_0_1px_var(--border-neutral-default)] ' +
            (disabled ? 'cursor-not-allowed' : 'hover:shadow-[inset_0_0_0_1px_var(--border-neutral-subtle)]'))
      }
      data-node="1475:77739"
    >
      <span
        aria-hidden
        className={(big ? 'size-[48px]' : 'size-[24px]') + ' shrink-0 bg-current'}
        style={{
          maskImage: `url("${icon}")`,
          WebkitMaskImage: `url("${icon}")`,
          maskSize: '100% 100%',
          WebkitMaskSize: '100% 100%',
        }}
      />
      <span className={'w-full truncate ' + BODY_5A}>{label}</span>
      <span
        aria-hidden
        className={
          'absolute right-[12px] top-[12px] grid size-[16px] place-items-center rounded-[var(--border-radius-round)] ' +
          (selected
            ? 'bg-[var(--surface-primary-subtle)] text-[var(--text-default-highlight-blue)]'
            : 'shadow-[inset_0_0_0_1px_var(--border-neutral-subtle)]')
        }
      >
        {selected && <Icon as={Tick02Icon} size={12} />}
      </span>
    </button>
  );
}
