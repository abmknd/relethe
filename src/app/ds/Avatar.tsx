import { useContext } from 'react';
import { AvatarDotContext, dotInset } from './avatarDot';
import { BadgeIcon } from './BadgeIcon';
import { Tooltip } from './Tooltip';
import { AVATARS, type AvatarName } from '../../assets/avatars';

/**
 * AVATAR — Figma's component set, 903:19925.
 *
 * The file ships 144 variants over Status x Style x Type x Size. Three of those
 * axes matter in code and one does not:
 *
 *   Size    xxs 16 · xs 20 · sm 32 · lg 40 · xl 64 · xxl 72 · xxxl 88
 *           (there is no md)
 *   Type    image | icon | initials
 *   Style   fill | outline
 *   Status  default/hover/focus/disabled — CSS states, not props
 *
 * Status is deliberately not a prop. A component that takes `status="hover"`
 * makes the caller responsible for something the browser already knows, and
 * every caller then has to remember to wire it.
 *
 * WHAT THE COMPONENT ACTUALLY DRAWS, read out of `button-content` rather than
 * guessed from a frame's box:
 *
 *   - a `border/primary/highlight` ring, which resolves to WHITE. It is not a
 *     hairline in a grey — it is the separation a stacked or overlapping avatar
 *     needs, and it is on EVERY avatar, not only stacked ones.
 *   - `border/width/sm` (1px) at 32 and below, `border/width/lg` (2px) at 40
 *     and above. Both are in the file; the small controls carry the thin one.
 *   - with no picture, the person's two initials in Medium on Yellow 100
 *     (owner, 2026-12-24; it was 12 Light on white). An email has one.
 *
 * The size scale is the design system's, not ours: `md` does not exist, so a
 * number is not accepted here. Passing 44 because a frame looked like 44 is how
 * a scale stops being a scale.
 */

export const AVATAR_SIZE = {
  xxs: 16,
  xs: 20,
  sm: 32,
  lg: 40,
  xl: 64,
  xxl: 72,
  /** Added with the Suggested redesign 956:12189 — Figma `Size=xxxl`. */
  xxxl: 88,
} as const;

export type AvatarSize = keyof typeof AVATAR_SIZE;

/** Title 4C at 40, and in step with the disc either side of it. */
const INITIALS: Record<AvatarSize, string> = {
  xxs: 'text-[8px] leading-[8px]',
  xs: 'text-[9px] leading-[12px]',
  sm: 'text-[12px] leading-[16px]',
  lg: 'text-[14px] leading-[16px]',
  xl: 'text-[20px] leading-[24px]',
  xxl: 'text-[24px] leading-[28px]',
  xxxl: 'text-[30px] leading-[32px]',
};

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

export function Avatar({
  name,
  src: srcProp,
  person,
  size = 'sm',
}: {
  /** A member of the `Avatar Image` set. Omit and the initials show through. */
  name?: AvatarName;
  /**
   * A real uploaded photo. `Avatar Image` is Figma's demo cast; the product
   * renders whatever the user gave it, so a URL wins over a set member.
   */
  src?: string;
  /** The person's name — the initials fallback, and the alt text. */
  person?: string;
  size?: AvatarSize;
}) {
  const px = AVATAR_SIZE[size];
  const src = srcProp ?? (name ? AVATARS[name] : undefined);
  const letters = src || !person ? '' : initialsOf(person);
  const dotFor = useContext(AvatarDotContext);
  const dot = person && px >= 40 ? dotFor?.(person) : null;

  const face = (
    <span
      className={
        'relative inline-block shrink-0 overflow-hidden rounded-[var(--border-radius-round)] ' +
        'border-[var(--border-primary-highlight)] ' +
        (letters ? 'bg-[var(--surface-secondary-subtle-hover)] ' : 'bg-[var(--surface-neutral-default)] ') +
        (px >= 40 ? 'border-[length:var(--border-width-lg)]' : 'border-[length:var(--border-width-sm)]')
      }
      style={{ width: px, height: px }}
    >
      {letters && (
        <span
          className={'absolute inset-0 grid place-items-center font-medium text-[var(--text-default-heading)] ' + INITIALS[size]}
          role="img"
          aria-label={person}
        >
          {letters}
        </span>
      )}
      {src && (
        <img
          src={src}
          alt={person ?? ''}
          className="absolute inset-0 size-full rounded-[var(--border-radius-round)] object-cover"
        />
      )}
    </span>
  );
  if (!dot) return face;
  const at = dotInset(px, px >= 64 ? 12 : 8);
  return (
    <span className="relative inline-flex shrink-0" title={dot === 'online' ? 'Online' : 'New message'}>
      {face}
      <span className="absolute flex" style={{ top: at, right: at }}>
        <BadgeIcon size={px >= 64 ? 'lg' : 'md'} status={dot === 'online' ? 'success' : 'warning'} ring />
      </span>
    </span>
  );
}

/**
 * AVATAR STACK — `Avatar Stack` 935:4357.
 *
 * A FLEX ROW WITH NEGATIVE RIGHT MARGINS, which is how the component is built
 * and it is not a detail. In a flex row, later siblings paint over earlier ones,
 * so the RIGHTMOST avatar sits on top and the stack reads as receding to the
 * left.
 *
 * This was absolutely positioned with `zIndex: people.length - i`, which put the
 * LEFTMOST on top and inverted the whole thing. Every avatar overlapped the
 * wrong neighbour and the stack leaned the wrong way. Nothing about the size or
 * the spacing was wrong, which is why it measured correctly and still looked
 * wrong — the same trap as building from geometry instead of reading the node.
 *
 * The overlap is the component's: `mr-[-16px]` at md, `mr-[-10px]` at sm, and
 * the last child has none. The width falls out of that rather than being set —
 * three 32s at -16 is 64, three 20s at -10 is 40, which is exactly what Figma
 * reports. A hardcoded width would be the same number by luck and would stop
 * being true the moment the count changed.
 *
 * The white ring around each avatar belongs to `Avatar` itself
 * (`border/primary/highlight`), not to the stack.
 */
export function AvatarStack({
  people,
  size = 'md',
  more = 0,
  moreTone = 'neutral',
}: {
  /** A demo `name`, a live `src`, or neither — the initials carry it then. */
  people: { name?: AvatarName; src?: string; person: string }[];
  size?: 'sm' | 'md';
  /**
   * How many more people the stack stands for. Draws a last disc in the
   * avatar's own size and ring, `surface/neutral/subtle-hover` behind a
   * medium "+N" (Insights redesign, 2026-12-16: the Patterns rows).
   */
  more?: number;
  /** `on-color`: the disc is white, on a tinted card. */
  moreTone?: 'neutral' | 'on-color';
}) {
  const overlap = size === 'md' ? 16 : 10;
  const shown = people.slice(0, 3);

  return (
    /* THE HOVER (owner's reference, 2026-12-14: animate-ui's AvatarGroup).
       The face under the pointer lifts by 30% of itself on a springy curve
       and comes to the front, and its name opens above it in our Tooltip.
       Resting order is unchanged: later faces paint over earlier ones, the
       lean the component has. */
    <span className="flex shrink-0 items-center">
      {shown.map((p, i) => (
        <span
          key={p.person}
          className="relative flex shrink-0 hover:z-10 focus-within:z-10"
          // Every child but the last pulls the next one back over it.
          style={i < shown.length - 1 ? { marginRight: -overlap } : undefined}
        >
          <Tooltip label={p.person}>
            <span
              tabIndex={0}
              className={
                'flex shrink-0 items-center rounded-[var(--border-radius-round)] outline-none ' +
                'transition-[translate] duration-[500ms] ease-[cubic-bezier(.34,1.56,.64,1)] ' +
                'hover:-translate-y-[30%] focus-visible:-translate-y-[30%] ' +
                'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-primary-default)] ' +
                'motion-reduce:transition-none motion-reduce:hover:translate-y-0'
              }
            >
              <Avatar name={p.name} src={p.src} person={p.person} size={size === 'md' ? 'sm' : 'xs'} />
            </span>
          </Tooltip>
        </span>
      ))}
      {more > 0 && (
        <span
          className={
            'relative grid shrink-0 place-items-center rounded-[var(--border-radius-round)] ' +
            'border-[length:var(--border-width-sm)] border-[var(--border-primary-highlight)] ' +
            (moreTone === 'on-color' ? 'bg-[var(--surface-neutral-default)] ' : 'bg-[var(--surface-neutral-subtle-hover)] ') +
            (size === 'md' ? 'text-[12px] ' : 'px-[4px] text-[10px] ') + 'font-medium leading-[16px] text-[var(--text-default-body)]'
          }
          style={{
            minWidth: AVATAR_SIZE[size === 'md' ? 'sm' : 'xs'],
            height: AVATAR_SIZE[size === 'md' ? 'sm' : 'xs'],
            /* The small disc has no room to lose: its number would sit under a face. */
            marginLeft: size === 'md' ? -overlap : -4,
          }}
          aria-label={`and ${more} more`}
        >
          +{more}
        </span>
      )}
    </span>
  );
}
