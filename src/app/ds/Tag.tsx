import type { ReactNode } from 'react';
import { Icon } from './Icon';
import { Cancel01Icon, Tick01Icon } from '../../assets/system-icons';
import { BadgeIcon } from './BadgeIcon';
import { BODY_4B, BODY_5A, TITLE_6 } from './type';

/**
 * TAG — Figma `Tag` 863:3673.
 *
 * `px-12 py-8` on an 8 radius with a Body 4B label — 32 tall.
 *
 * Two fills, and WHICH ONE GOES WHERE is the part that gets misread:
 *
 *     default   surface/primary/subtle   the role chip, the meeting formats
 *     neutral   surface/neutral/subtle   common interests
 *
 * The label is `text/default/caption` in both. The fill carries the
 * distinction; the ink does not change.
 */
const TAG_TONE = {
  default: 'bg-[var(--surface-primary-subtle)] text-[var(--text-default-caption)]',
  neutral: 'bg-[var(--surface-neutral-subtle)] text-[var(--text-default-caption)]',
  /** `next up` on `matches / upcoming` 1094:11844 — Green 50 behind
   *  `text/success/deep`. The one tone whose INK changes with the fill. */
  success: 'bg-[var(--surface-success-subtle)] text-[var(--text-success-deep)]',
  /** `upcoming` on the same page 1094:11919 — Orange 50 behind
   *  `text/warning/default`. Two tags side by side on one screen is how the
   *  file says which meeting is next. */
  warning: 'bg-[var(--surface-warning-subtle)] text-[var(--text-warning-default)]',
  /** HOSTING: Blue 600 on the same Blue 50. */
  primary: 'bg-[var(--surface-primary-subtle)] text-[var(--text-primary-default)]',
  /** LIVE for a salon, wherever one is said to be on. An Open-house's LIVE is
   *  `success` (owner, 2026-12-24). */
  'success-solid': 'bg-[var(--surface-success-default-hover)] text-[var(--text-neutral-heading)]',
} as const;

/**
 * `md` is the 32 the interest chips place. `sm` is the 20 on `meet-info`
 * 1085:19209: `px-10 py-2` on a 12/16 label, which is a third set of numbers
 * again rather than `md` scaled — the same relationship `Chip`'s two sizes
 * have.
 */
const TAG_SIZE = {
  md: 'px-[12px] py-[8px] ' + BODY_4B,
  sm: 'px-[10px] py-[2px] uppercase ' + TITLE_6,
  /**
   * `xs` is the 24 that `interest-tags` places on endorsed and invited
   * (`Tag` 918:6367, read through `endorsed-card-0` 1101:16919): `px-10 py-4`
   * on Body 5A, 4 + 16 + 4 = 24. Figma calls this placement `Size=sm`; the
   * local `sm` was already taken by `meet-info`'s uppercase 20, so the name
   * here is local and the node id is the link.
   */
  xs: 'px-[10px] py-[4px] ' + BODY_5A,
} as const;

export function Tag({
  children,
  tone = 'default',
  size = 'md',
  live = false,
  onColor = false,
  onRemove,
}: {
  children: ReactNode;
  tone?: keyof typeof TAG_TONE;
  size?: keyof typeof TAG_SIZE;
  /**
   * A 6px dot in the tag's own ink before the label, breathing slowly: the
   * Synth's ACTIVE status on Insights (redesign, 2026-12-16). It says
   * the thing is running now, which a static tag cannot. Still under reduced
   * motion.
   */
  live?: boolean;
  /** On a tinted card: white behind the same ink. */
  onColor?: boolean;
  /** `Cancel=true`. A removable Tag gets a 12px `cancel-01` after an 8 gap. */
  onRemove?: () => void;
}) {
  return (
    <span
      className={
        'inline-flex shrink-0 items-center gap-[8px] whitespace-nowrap rounded-[var(--border-radius-md)] ' +
        TAG_SIZE[size] + ' ' + (onColor ? TAG_TONE[tone].replace(/bg-\S+/, 'bg-[var(--surface-neutral-default)]') : TAG_TONE[tone])
      }
    >
      {live && (
        <span
          aria-hidden
          className="size-[6px] shrink-0 rounded-[var(--border-radius-round)] bg-current motion-safe:animate-[rb-pulse_2.4s_ease-in-out_infinite]"
        />
      )}
      {children}
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label="Remove" className="shrink-0">
          <Icon as={Cancel01Icon} size={12} />
        </button>
      )}
    </span>
  );
}

/**
 * BADGE TEXT — Figma `Badge Text` 863:3236 (`Status=neutral`) and 860:2688
 * (`Status=default`).
 *
 * `px-8 py-2` on a 6 radius with a Title 6 label — 20 tall. NOT a small Tag:
 * different padding, different radius, different type, and it is the component
 * a list row uses for its note and a match row uses for its status.
 *
 * IT HUGS ITS LABEL. Every `follow-profile` in the file sets `items-start` on
 * the column that holds it. This is an `inline-flex`, which hugs on its own —
 * but a flex column defaults to `align-items: stretch` and will pull it to full
 * width anyway, which is exactly what happened in both right sidebars. A caller
 * that stacks one must set `items-start`.
 *
 * `Size` IS A REAL AXIS NOW, and it carries two values rather than the one it
 * had while the file drew one. The right columns' `bar-content` rows moved to
 * `sm`, whose label is Body 5A where `xs` is Title 6.
 *
 * CORRECTED 2026-12-14: this said "only the type moves" and both sizes were
 * 20. They are not. `sm` is 24 on an 8 radius with heading ink; see
 * `BADGE_SIZE` below for the read.
 */
/**
 * THE AVAILABILITY VARIANTS — 1094:12898, 1094:12938 and 1094:12948, which the
 * week rows on `matches / upcoming` place.
 *
 * Same box as the solid Badge Text, and three things change: the rule is 1px
 * DASHED in a saturated border token rather than absent, the ink is not the
 * tone's ink, and the booked one carries a leading 12px `tick-01`.
 *
 *     open     Blue 50 / Blue 400 dashed / text-default-highlight-blue
 *     booked   Green 50 / Green 600 dashed / text-default-heading + tick
 *     blocked  Red 50 / Red 600 dashed / text-default-heading
 *
 * The ink on booked and blocked is BLACK, not the status colour. A green time
 * on a green chip inside a green rule reads as decoration; the file keeps the
 * hue in the rule and the fill and leaves the time legible. That is the file's
 * call, recorded rather than corrected.
 *
 * A dashed CSS border is 1px OUTSIDE the padding box, which would make these
 * 22 against the frame's 20 — `border-style: dashed` cannot be drawn with an
 * inset shadow, so the padding absorbs it: `py-[1px]` with a border in place of
 * `py-[2px]` without.
 */
const BADGE_SLOT = {
  open:
    'border-dashed border-[var(--border-primary-deep)] bg-[var(--surface-primary-subtle)] ' +
    'text-[var(--text-default-highlight-blue)]',
  booked:
    'border-dashed border-[var(--border-success-default)] bg-[var(--surface-success-subtle)] ' +
    'text-[var(--text-default-heading)]',
  blocked:
    'border-dashed border-[var(--border-error-default)] bg-[var(--surface-error-subtle)] ' +
    'text-[var(--text-default-heading)]',
} as const;

/**
 * THE SUBSCRIPTION PAGE'S BADGES ARE ROUND, and that is the one thing they
 * change. `synthesizer / subscription` 1545:51381 places six of them —
 * ACTIVE, FREE, CURRENT, VISA, 5 payments, PAID — all 20 tall, all `px-8 py-2`
 * on a Title 6 label, and all on `border/radius/round` rather than the 6 every
 * other Badge Text in the file carries.
 *
 * Measured, not assumed: a radius 6 corner is inset 2.7 one pixel down from
 * the top edge and these are inset 5.3, which is a 10 — a full pill on a 20
 * box. It holds for all six, including the two greys and greens that have
 * radius-6 twins elsewhere in the product.
 *
 * So it is a flag on the component rather than a new one, and the page sets it
 * once per badge instead of the component guessing from its tone.
 */
const BADGE_TONE = {
  neutral: 'bg-[var(--surface-neutral-subtle)] text-[var(--text-default-caption)]',
  primary: 'bg-[var(--surface-primary-subtle)] text-[var(--text-default-highlight-blue)]',
  /** The room you are inviting people to, on the "are you sure". */
  secondary: 'bg-[var(--surface-secondary-subtle-hover)] text-[var(--text-default-body)]',
  success: 'bg-[var(--surface-success-subtle)] text-[var(--text-success-deep)]',
  /** BLOCKED: Red 600 on Red 50 (owner, 2026-12-26). */
  error: 'bg-[var(--surface-error-subtle)] text-[var(--text-error-default)]',
  /**
   * WHITE behind `text/primary/default` — FREE on the Basic plan card and the
   * "Go annual, save $20" flag beside the price, both of which sit on Blue 50.
   * The same inversion `Button`'s `on-color` makes: on a tinted block the
   * quiet surface is the lighter one, and `primary` would be a Blue 50 chip on
   * a Blue 50 block.
   */
  'on-color': 'bg-[var(--surface-neutral-default)] text-[var(--text-primary-default)]',
  /**
   * BLUE 600 behind white — the VISA mark on the payment row, the one badge in
   * the file that is a logo plate rather than a status. It is the only solid
   * fill in the set, and it is solid because a card network's mark is the one
   * thing on that row that is not Relethe's own voice.
   */
  'primary-solid': 'bg-[var(--surface-primary-default)] text-[var(--text-neutral-heading)]',
} as const;

/**
 * THE TWO SIZES ARE NOT THE SAME BOX, which this file used to claim.
 * `Badge Text` 863:3253 (`Status=neutral, Size=sm, Type=plain`), read with
 * `get_design_context` through `endorsed-by-invite` 1101:16967 on 2026-12-14:
 * `px-8 py-4` on an 8 radius (`border/radius/md`), Body 5A in
 * `text/default/HEADING`. 4 + 16 + 4 = 24, and the frame measures every one of
 * them 24 tall, which is what makes a `follow-profile` row 8 + 40 + 8 + 24 + 8
 * = 88. `xs` (863:3236) is the 20 with the 6 radius and the caption ink.
 */
const BADGE_SIZE = { xs: TITLE_6, sm: BODY_5A } as const;
const BADGE_PAD = { xs: 'py-[2px]', sm: 'py-[4px]' } as const;
const BADGE_RADIUS = { xs: 'rounded-[6px]', sm: 'rounded-[var(--border-radius-md)]' } as const;

/** `Size=sm` neutral: the same grey fill, heading ink rather than caption. */
const BADGE_NEUTRAL_SM = 'bg-[var(--surface-neutral-subtle)] text-[var(--text-default-heading)]';

export function BadgeText({
  children,
  tone = 'neutral',
  size = 'xs',
  slot,
  round = false,
  dot = false,
  second,
  onRemove,
}: {
  children: ReactNode;
  tone?: keyof typeof BADGE_TONE;
  /** `xs` sets Title 6, `sm` sets Body 5A. The box is 20 either way. */
  size?: keyof typeof BADGE_SIZE;
  /** `border/radius/round` in place of the 6. See the note above. */
  round?: boolean;
  /** One of the three dashed availability variants. Replaces `tone`. */
  slot?: keyof typeof BADGE_SLOT;
  /** `dotShow`. A 4px Badge Icon between the two labels. */
  dot?: boolean;
  /** `secondLabelShow`. Always `text/default/highlight-blue`. */
  second?: ReactNode;
  /** `cancelShow`. A 12px `cancel-01` at the end, after an 8 gap. */
  onRemove?: () => void;
}) {
  return (
    <span
      className={
        'inline-flex shrink-0 items-center whitespace-nowrap px-[8px] ' + BADGE_SIZE[size] + ' ' +
        (round
          ? 'rounded-[var(--border-radius-round)] '
          : slot
            ? 'rounded-[6px] '
            : BADGE_RADIUS[size] + ' ') +
        (slot
          ? 'gap-[2px] border py-[1px] ' + BADGE_SLOT[slot]
          : 'gap-[8px] ' + BADGE_PAD[size] + ' ' +
            (size === 'sm' && tone === 'neutral' ? BADGE_NEUTRAL_SM : BADGE_TONE[tone]))
      }
    >
      {slot === 'booked' && <Icon as={Tick01Icon} size={12} />}
      <span className="flex items-center justify-center gap-[4px]">
        {children}
        {dot && <BadgeIcon size="xs" />}
        {second && <span className="text-[var(--text-default-highlight-blue)]">{second}</span>}
      </span>
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label="Remove" className="shrink-0">
          <Icon as={Cancel01Icon} size={12} />
        </button>
      )}
    </span>
  );
}
