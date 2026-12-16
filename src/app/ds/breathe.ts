/**
 * THE BREATHE — the hover of every ICON button (owner's direction,
 * 2026-12-14): media buttons, the header's icons, every `Badge Button`.
 * Text buttons keep the letter ripple in `Hover.tsx`; this is the other half.
 *
 * The button's padding grows a little, smoothly, as if it breathes in, and
 * the glyph keeps its size and its centre. Built as two layers: the button
 * box never changes (so nothing beside it moves) and the button's SURFACE,
 * its fill and ring, is its own layer under the glyph that grows 2px out on
 * every side. A small press on click; nothing under reduced motion.
 *
 * Positioning is the caller's: add `relative`, or `absolute ...`, to the
 * button. It is not in here because two position utilities on one element
 * resolve by stylesheet order, and `relative` beat the centre play button's
 * `absolute`, dropping it under the video.
 */
export const BREATHE_BUTTON =
  'group/breathe grid shrink-0 place-items-center rounded-[var(--border-radius-round)] ' +
  'transition-[scale] duration-[300ms] ease-[cubic-bezier(.37,0,.63,1)] active:scale-[.96] ' +
  'motion-reduce:transition-none motion-reduce:active:scale-100 ' +
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-primary-default)]';

/** The surface layer. Give it the button's fill and ring. */
export const BREATHE_SURFACE =
  'pointer-events-none absolute inset-0 rounded-[var(--border-radius-round)] ' +
  'transition-[inset] duration-[450ms] ease-[cubic-bezier(.37,0,.63,1)] group-hover/breathe:-inset-[2px] ' +
  'motion-reduce:transition-none motion-reduce:group-hover/breathe:inset-0';

/** The glyph's layer: above the surface, never moving. */
export const BREATHE_GLYPH = 'relative';
