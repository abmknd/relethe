import type { ReactNode } from 'react';
import { Icon, type Glyph } from './Icon';
import { HOVER_GLYPH, HOVER_PRESS, RippleLabel } from './Hover';
import { BODY_4B } from './type';

/**
 * BUTTON — Figma `Button` 767:3012.
 *
 * `btn-content` is px-12 py-8 on a 240 radius, which is where the 32 height and
 * the 70px INVITE come from — not a fixed width.
 *
 * FIGMA STROKES ARE INSIDE THE SHAPE, and CSS borders are not. A 1.5px `border`
 * renders this 35 tall and 73 wide where Figma says 32 and 70, because a border
 * sits outside the padding box. An inset box-shadow is the accurate
 * translation: it paints the ring inside the box and costs no layout.
 *
 * Class strings are written out in full rather than composed, because Tailwind
 * scans SOURCE TEXT — a class name assembled at runtime is a class name that
 * never gets generated.
 *
 * The set has 72 variants over size x style x tone. These five are the ones the
 * app surfaces place; building the rest before a screen asks is how a library
 * fills with code nothing imports.
 */

/**
 * Each tone carries its own WEIGHT, because Figma varies it per variant rather
 * than per size: PASS is Button 2A (Medium) and MATCH beside it is Body 4C
 * (Regular). Putting the weight on the size instead would make one of the two
 * wrong, and two `font-*` utilities on one element resolve by stylesheet order,
 * not by the order they appear in the string.
 */
const BUTTON_TONE = {
  /** Outline on a white surface — the header's INVITE. */
  outline:
    'font-medium shadow-[inset_0_0_0_1.5px_var(--border-primary-default)] ' +
    'text-[var(--text-primary-default)]',
  /** Its darker twin, under a solid button it is the lesser half of: a Blue 700 line and
   *  ink, and no fill (owner, 2026-12-30). ONBOARD LATER at the end of sign up. */
  'outline-deep':
    'font-medium shadow-[inset_0_0_0_1.5px_var(--color-blue-700)] text-[var(--color-blue-700)]',
  /** Outline on a coloured surface — the blue banner's action, which carries its
   *  own white fill so the card does not show through the label. */
  'outline-on-color':
    'font-medium shadow-[inset_0_0_0_1.5px_var(--border-primary-default)] ' +
    'bg-[var(--surface-neutral-default)] text-[var(--text-primary-default)]',
  /** Solid — MATCH (918:8021), and the feed banner's INVITE. Regular, white on
   *  Blue 600. */
  fill: 'font-normal bg-[var(--surface-primary-default)] text-[var(--text-neutral-heading)]',
  /**
   * Tinted — `md-fill-subtle` 768:3483, which is Blue 50 behind BLUE ink
   * (`text/primary/default` #0000f2). FOLLOW on `profile / others` 1241:55522
   * is this variant, unaltered.
   */
  subtle:
    'font-medium bg-[var(--surface-primary-subtle)] text-[var(--text-primary-default)]',
  /**
   * PASS (918:7983) — `md-fill-subtle` with the two overrides the file carries
   * on that one instance: `text/default/heading` in place of the variant's
   * blue, because it is the quiet half of PASS / MATCH and blue-on-blue would
   * read as the primary action.
   *
   * It is its own tone rather than a flag on `subtle` because it is an
   * OVERRIDDEN INSTANCE, not a variant of the set. Naming it `subtle` is what
   * made the canonical variant wrong everywhere else it is placed.
   */
  'subtle-dark':
    'font-medium bg-[var(--surface-primary-subtle)] text-[var(--text-default-heading)]',
  /**
   * GREEN TINT — RETRACT on a `disavowed-card` (I1211:52376;1211:47481).
   * `surface/success/subtle` behind `text/success/default-hover`.
   *
   * The same drawing as `subtle` on the success ramp, and it only ever appears
   * at `sm`: undoing a disavowal is the one affirmative action on that page,
   * and the file gives it green rather than the blue the REVIEW button beside
   * it in the right column carries.
   */
  'success-subtle':
    'font-medium bg-[var(--surface-success-subtle)] text-[var(--text-success-default-hover)]',
  /** RED FILL: the action of a dialog that destroys something (DELETE,
   *  DISCARD). `fill` on the error ramp, and only inside a `ConfirmDialog` at
   *  `tone="danger"`: on a page a red button shouts. */
  danger: 'font-normal bg-[var(--surface-error-default)] text-[var(--text-neutral-heading)]',
  /** LEAVE ROOM: Red 50 behind Red 700 (owner, 2026-12-24). A way out, where
   *  `danger` is for what can't come back. */
  'danger-subtle': 'font-medium bg-[var(--surface-error-subtle)] text-[var(--color-red-700)]',
  /** RAISE YOUR HAND: Grey 50 behind dark ink, and no ring. */
  grey: 'font-medium bg-[var(--surface-neutral-subtle)] text-[var(--text-default-heading)]',
  /** GO BACK IN on a salon pass: Yellow 600 behind Blue 600. */
  yellow: 'font-medium bg-[var(--color-yellow-600)] text-[var(--text-primary-default)]',
  /** A `fill` you can see but not press: Blue 50 behind Blue 200, for a salon
   *  you weren't invited to (owner, 2026-12-24). Always with `disabled`. */
  'fill-off': 'font-normal cursor-not-allowed bg-[var(--surface-primary-subtle)] text-[var(--color-blue-200)]',
  /** Quiet grey outline — MESSAGE on a match row (910:24601). A 1px
   *  `border/neutral/subtle`, not the 1.5px blue: it sits beside a name and must
   *  not out-shout it. */
  neutral:
    'font-normal shadow-[inset_0_0_0_1px_var(--border-neutral-subtle)] ' +
    'text-[var(--text-default-body)]',
  /** The quiet half of a `ButtonPair`: Grey 50 inside a 1px outline, heading
   *  ink (owner's snippet of Upcoming, 2026-12-23). */
  quiet:
    'font-medium bg-[var(--surface-neutral-subtle)] shadow-[inset_0_0_0_1px_var(--border-neutral-default)] ' +
    'text-[var(--text-default-heading)]',
  /**
   * SWITCH TO BASIC on `synthesizer / subscription` 1545:51381 — white behind
   * `text/primary/default`, and NO RING.
   *
   * `outline-on-color` is the same two tokens with a 1.5px blue stroke, and
   * that stroke is there because that button sits on a BLUE 600 banner where
   * a white pill needs its own edge to stop reading as a hole. This one sits
   * on Blue 50, where white already separates, and the file draws no stroke.
   *
   * It is the pattern the whole subscription page runs on: on a tinted block
   * the quiet surface is the one a step LIGHTER, not the one a step darker.
   */
  'on-color':
    'font-medium bg-[var(--surface-neutral-default)] text-[var(--text-primary-default)]',
  /** `on-color`'s quiet partner on Blue 600: no fill, a 1.5px white stroke and
   *  white ink, so the second choice beside it is plainly a button and plainly
   *  the lesser one (sign-up's pause screen, owner 2026-12-21). */
  'outline-white':
    'font-medium shadow-[inset_0_0_0_1.5px_var(--text-neutral-heading)] text-[var(--text-neutral-heading)]',
} as const;

/**
 * `Status=disabled`, which REPLACES the tone rather than fading it.
 *
 * `SaveButton` 1328:32806 is the file's statement of what disabled looks like:
 * `surface/neutral/subtle-hover` behind `text/default/placeholder`, no ring and
 * no hover. The component had `disabled:opacity-100` — a no-op that left a
 * disabled POST and a live one drawn identically, so the only thing telling you
 * the button was dead was that clicking it did nothing.
 */
const BUTTON_DISABLED =
  'font-medium cursor-not-allowed bg-[var(--surface-neutral-subtle-hover)] ' +
  'text-[var(--text-default-placeholder)]';

/**
 * Disabled ON a coloured block — CURRENT PLAN on 1545:51381, which is the
 * same control as the SWITCH TO BASIC beside it in the state that says you
 * already have this one.
 *
 * It stays on the blue ramp: `surface/primary/subtle` behind
 * `text/primary/subtle`, Blue 50 on Blue 300. The grey pair above is correct
 * on white and wrong here — a Grey 100 slab on a Blue 600 card reads as a
 * rendering fault, not as a disabled button, and it is the only grey on the
 * card. Dropping the ink one ramp step says the same thing in the card's own
 * colour.
 */
const BUTTON_DISABLED_ON_COLOR =
  'font-medium cursor-not-allowed bg-[var(--surface-primary-subtle)] ' +
  'text-[var(--text-primary-subtle)]';

/** Disabled on Blue 50, where Grey 100 looks dirty (owner, 2026-12-30). */
const BUTTON_DISABLED_ON_TINT =
  'font-medium cursor-not-allowed bg-[var(--surface-neutral-default)] text-[var(--text-default-placeholder)]';

/**
 * `md` is the 32-tall control; `sm` is the 20-tall one on a list row, which
 * drops to Body 5C (13/16) rather than shrinking Button 2A. `xs` is also 20
 * tall and is NOT `sm` — it halves the horizontal padding to `Scale/200` (6) so
 * a 16px glyph and a cap label fit a panel header in 71px
 * (`xs-fill-subtle` 1306:7628, 78x20 at its widest variant label).
 */
const BUTTON_SIZE = {
  /** 40 tall: the one action of sign in and sign up (owner's design, 2026-12-28). */
  lg: 'px-[20px] py-[12px] text-[14px] uppercase leading-[16px] tracking-[0px]',
  md: 'px-[12px] py-[8px] text-[14px] uppercase leading-[16px] tracking-[0px]',
  sm: 'px-[12px] py-[2px] text-[13px] uppercase leading-[16px] tracking-[0px]',
  /** 24 tall: a row's own buttons, inside a panel. See `ButtonPair`. */
  row: 'px-[12px] py-[4px] text-[13px] uppercase leading-[16px] tracking-[0px]',
  xs: 'px-[6px] py-[2px] text-[13px] uppercase leading-[16px] tracking-[0px]',
} as const;

/**
 * Figma's `Style` axis, which is the RADIUS and nothing else: `rounded` is
 * `border/radius/round` (240) and `straight` is a flat 4.
 *
 * It had been missing, and the component defaulted every button to the pill.
 * APPLY on `Recommendations` 1334:38689 is `Style=straight`, so substituting a
 * pill there was wrong twice over — wrong radius and, with the 32-tall
 * `PillButton` standing in for it, wrong height.
 */
const BUTTON_STYLE = {
  rounded: 'rounded-[var(--border-radius-round)]',
  straight: 'rounded-[4px]',
} as const;

export function Button({
  children,
  tone = 'outline',
  size = 'md',
  style = 'rounded',
  glyph,
  wide = false,
  block = false,
  offOnTint = false,
  onClick,
  type = 'button',
  disabled,
}: {
  children: ReactNode;
  tone?: keyof typeof BUTTON_TONE;
  size?: keyof typeof BUTTON_SIZE;
  /** Figma's `Style` axis. Named as Figma names it, like `Chip`'s. */
  style?: keyof typeof BUTTON_STYLE;
  /**
   * `right-btn-stack`'s leading `icon-container` — a 16px glyph at the base
   * gap of 2. Figma models it as `Style=with-icon` on `Nav Button Text`; here
   * it is the presence of a glyph, so a call site cannot set one without the
   * other.
   */
  glyph?: Glyph;
  /**
   * `Scale/500` (16) on `btn-content` in place of the variant's `Scale/400`
   * (12). FOLLOW on `profile / others` 1241:55522 sets it, which is what makes
   * that button 91 wide where the variant's own label renders 83.
   *
   * A token swap on one instance, so it is a flag rather than a size: the
   * height, the weight and the leading are all still `md`.
   */
  wide?: boolean;
  /**
   * FULL WIDTH, label centred — the plan buttons on
   * `synthesizer / subscription` 1545:51381, which stretch to the plan card's
   * 325 rather than hugging their labels.
   *
   * It has to be a prop rather than a `w-full` from the caller, because the
   * component is `inline-flex shrink-0`: a parent that stretches it has to
   * defeat both, and a button that hugs in one place and stretches in another
   * should say so in one word.
   */
  block?: boolean;
  /** On Blue 50, where it waits for something: disabled is white, not grey. */
  offOnTint?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={
        // NO FILL CHANGE ON HOVER: the label rolls and the glyph lifts. See
        // `Hover.tsx`. Disabled drops the group so a dead button stays still.
        'inline-flex items-center whitespace-nowrap ' + (size === 'lg' ? 'gap-[8px] ' : 'gap-[2px] ') +
        (disabled ? '' : HOVER_PRESS + ' ') +
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-primary-default)] ' +
        (block ? 'w-full justify-center ' : 'shrink-0 ') +
        BUTTON_STYLE[style] + ' ' + BUTTON_SIZE[size] + ' ' +
        (disabled && tone !== 'fill-off'
          ? tone === 'on-color' ? BUTTON_DISABLED_ON_COLOR : offOnTint ? BUTTON_DISABLED_ON_TINT : BUTTON_DISABLED
          : BUTTON_TONE[tone]) +
        (wide ? ' px-[16px]' : '')
      }
    >
      {glyph && <Icon as={glyph} size={16} className={HOVER_GLYPH} />}
      <RippleLabel>{children}</RippleLabel>
    </button>
  );
}

/**
 * BUTTON TEXT — Figma `Button Text` 893:19014.
 *
 * A label-only action with no box. "See all". Body 4B, `gap-4` to an optional
 * glyph (`Style=with-icon`), and `Color` is black / white / blue.
 */
const BUTTON_TEXT_COLOR = {
  black: 'text-[var(--text-default-heading)]',
  white: 'text-[var(--text-neutral-heading)]',
  blue: 'text-[var(--text-primary-default)]',
} as const;

export function ButtonText({
  children,
  color = 'blue',
  glyph,
  trail,
  turned = false,
  expanded,
  onClick,
}: {
  children: ReactNode;
  color?: keyof typeof BUTTON_TEXT_COLOR;
  glyph?: Glyph;
  /**
   * A 16 glyph AFTER the label: the chevron on a "See all" or "Calendar"
   * link, and the disclosure chevron on "Show 5 more" (Insights redesign,
   * 2026-12-16). `glyph` stays the leading one.
   */
  trail?: Glyph;
  /** Turns `trail` half round, on a slow ease: a disclosure that is open. */
  turned?: boolean;
  /** For a disclosure: sets `aria-expanded`. */
  expanded?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-expanded={expanded}
      onClick={onClick}
      className={
        // NOT an underline on hover. `Status=hover` keeps the size, the leading
        // and the ink and steps the WEIGHT up one — Body 4B to Title 4C, both
        // 14/16, Regular to Medium. Same token pair, one notch heavier.
        'inline-flex shrink-0 items-center gap-[4px] whitespace-nowrap no-underline hover:font-medium ' +
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ' +
        'focus-visible:outline-[var(--border-primary-default)] ' + BODY_4B + ' ' + BUTTON_TEXT_COLOR[color]
      }
    >
      {glyph && <Icon as={glyph} size={16} />}
      {children}
      {trail && (
        <Icon
          as={trail}
          size={16}
          className={
            'transition-[rotate] duration-[280ms] ease-[cubic-bezier(.23,1,.32,1)] motion-reduce:transition-none ' +
            (turned ? 'rotate-180' : '')
          }
        />
      )}
    </button>
  );
}

/**
 * BUTTON TEXT CAP — Figma `Button Text Cap` 877:18766.
 *
 * `Button Text` in caps. Same axes, same drawing, and Figma keeps it as its own
 * component rather than a `case` prop — so it is one here too, and a call site
 * never has to remember to add `uppercase`.
 */
export function ButtonTextCap({
  children,
  color = 'blue',
  glyph,
  onClick,
}: {
  children: ReactNode;
  color?: keyof typeof BUTTON_TEXT_COLOR;
  glyph?: Glyph;
  onClick?: () => void;
}) {
  return (
    // `flex`, NOT a bare `<span>`. An inline wrapper puts the inline-flex
    // button on a text baseline and the line box grows by the font's descent —
    // 24 where the button is 16, which ran `footer` 1101:15980 to 78 against
    // the frame's 70. The same bug the icon wrappers in `Post` carry a note
    // about. `w-fit` keeps it hugging inside a stretch column.
    <span className="flex w-fit [&>button]:uppercase">
      <ButtonText color={color} glyph={glyph} onClick={onClick}>
        {children}
      </ButtonText>
    </span>
  );
}


/**
 * BUTTON PAIR: the two answers a list row in a panel offers (owner,
 * 2026-12-23), 24 tall and 12 apart. The quiet one on the left is Grey 50 with
 * an outline; the one you are meant to press is on the right, Blue 50 behind
 * Blue 600.
 *
 * ONLY FOR ROWS IN A PANEL. Navs, modals, KYC, empty states, right-column
 * banners, Suggested and the website keep the 32 `Button`.
 */
export function ButtonPair({ quiet, main }: {
  quiet: { label: string; onClick?: () => void }[] | { label: string; onClick?: () => void };
  main: { label: string; onClick?: () => void } | null;
}) {
  return (
    <div className="flex flex-wrap items-center gap-[12px]" data-component="button-pair">
      {(Array.isArray(quiet) ? quiet : [quiet]).map((b) => (
        <Button key={b.label} size="row" tone="quiet" onClick={b.onClick}>{b.label}</Button>
      ))}
      {main && <Button size="row" tone="subtle" onClick={main.onClick}>{main.label}</Button>}
    </div>
  );
}
