import type { ReactNode } from 'react';
import { Icon } from './Icon';
import { Cancel01Icon, Tick01Icon } from '../../assets/system_icons';
import { BadgeIcon } from './BadgeIcon';
import { BODY_4B, TITLE_6 } from './type';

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
  /** `next up` on `matches / upcoming` 1094:11844 — Success 50 behind
   *  `text/success/deep`. The one tone whose INK changes with the fill. */
  success: 'bg-[var(--surface-success-subtle)] text-[var(--text-success-deep)]',
  /** `upcoming` on the same page 1094:11919 — Warning 50 behind
   *  `text/warning/default`. Two tags side by side on one screen is how the
   *  file says which meeting is next. */
  warning: 'bg-[var(--surface-warning-subtle)] text-[var(--text-warning-default)]',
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
} as const;

export function Tag({
  children,
  tone = 'default',
  size = 'md',
  onRemove,
}: {
  children: ReactNode;
  tone?: keyof typeof TAG_TONE;
  size?: keyof typeof TAG_SIZE;
  /** `Cancel=true`. A removable Tag gets a 12px `cancel-01` after an 8 gap. */
  onRemove?: () => void;
}) {
  return (
    <span
      className={
        'inline-flex shrink-0 items-center gap-[8px] whitespace-nowrap rounded-[var(--border-radius-md)] ' +
        TAG_SIZE[size] + ' ' + TAG_TONE[tone]
      }
    >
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
 * `Size` is `xs` and nothing else; the axis exists in the file with one value.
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
 *     booked   Success 50 / Success 600 dashed / text-default-heading + tick
 *     blocked  Error 50 / Error 600 dashed / text-default-heading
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

export function BadgeText({
  children,
  tone = 'neutral',
  slot,
  dot = false,
  second,
  onRemove,
}: {
  children: ReactNode;
  tone?: 'neutral' | 'primary' | 'success';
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
        'inline-flex shrink-0 items-center whitespace-nowrap rounded-[6px] px-[8px] ' + TITLE_6 + ' ' +
        (slot
          ? 'gap-[2px] border py-[1px] ' + BADGE_SLOT[slot]
          : 'gap-[8px] py-[2px] ' +
            {
              neutral: 'bg-[var(--surface-neutral-subtle)] text-[var(--text-default-caption)]',
              primary: 'bg-[var(--surface-primary-subtle)] text-[var(--text-default-highlight-blue)]',
              success: 'bg-[var(--surface-success-subtle)] text-[var(--text-success-deep)]',
            }[tone])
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
