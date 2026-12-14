import { useEffect, useRef, type ReactNode } from 'react';

/**
 * BUTTON HOVER — the content moves, the fill does not.
 *
 * Owner's direction, 2026-12-14: a button answers the pointer through what is
 * IN it, not by darkening its surface, and the answer is SOFT. A first pass
 * rolled the label out of its line and popped the glyph; the owner found it
 * harsh against the brand's soft, smooth persona and asked for a ripple. So:
 *
 *   label   a ripple. Each letter rises 2px and settles, one after the next,
 *           so a small wave travels through the word. It always finishes,
 *           even if the pointer leaves halfway, so nothing ever snaps back.
 *   glyph   drifts up 1.5px and back down, slowly. No scale.
 *   press   the control eases to 0.98 while held.
 *
 * Everything runs on a sine in-out, `cubic-bezier(.37,0,.63,1)`: no sharp
 * start, no hard landing. Drawn in the kit's own tokens only: no colour, no
 * shadow, no size or weight change, so nothing around a button reflows.
 * `prefers-reduced-motion` turns all of it off.
 */

const SINE = 'ease-[cubic-bezier(.37,0,.63,1)]';

/** On the control itself: makes it the hover group and gives it the press.
 *  The press transitions `scale`, which is the property Tailwind's `scale-*`
 *  sets; `transition-colors` would leave it to snap. */
export const HOVER_PRESS =
  'group/btn transition-[color,scale] duration-[300ms] ' + SINE + ' active:scale-[.98] ' +
  'motion-reduce:transition-none motion-reduce:active:scale-100';

/** On a glyph inside a labelled control, or the only glyph of an icon button. */
export const HOVER_GLYPH =
  'transition-[translate] duration-[600ms] ' + SINE + ' group-hover/btn:-translate-y-[1.5px] ' +
  'motion-reduce:transition-none motion-reduce:group-hover/btn:translate-none';

/** Milliseconds between one letter starting and the next. */
const STAGGER = 28;
/** One letter's rise and settle. Keyframes `rb-ripple` in rebrand-surface.css. */
const RISE = 640;

/**
 * The rippling label. A string is split into letters so the wave has
 * something to travel through; anything else is rendered as it is and stays
 * still. The letters are hidden from assistive tech and the word is given
 * once, whole, so it is read as a word and not spelled out.
 *
 * The wave is started from the control's `pointerenter` and cleared when the
 * LAST letter finishes, rather than living on `:hover`. On `:hover` a pointer
 * that leaves mid-wave would drop every letter back to the line at once.
 */
export function RippleLabel({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const label = ref.current;
    const control = label?.closest('button, a');
    if (!label || !control) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const start = () => {
      if (label.dataset.ripple || (control as HTMLButtonElement).disabled) return;
      label.dataset.ripple = 'on';
    };
    const end = (e: AnimationEvent) => {
      if (e.target === label.lastElementChild) delete label.dataset.ripple;
    };
    control.addEventListener('pointerenter', start);
    label.addEventListener('animationend', end);
    return () => {
      control.removeEventListener('pointerenter', start);
      label.removeEventListener('animationend', end);
    };
  }, []);

  if (typeof children !== 'string') return <>{children}</>;

  return (
    <span className="relative inline-flex whitespace-pre">
      <span className="sr-only">{children}</span>
      <span ref={ref} aria-hidden className="group/ripple inline-flex">
        {[...children].map((ch, i) => (
          <span
            key={i}
            className="inline-block group-data-[ripple=on]/ripple:animate-[rb-ripple_var(--rise)_cubic-bezier(.37,0,.63,1)_both]"
            style={{ animationDelay: `${i * STAGGER}ms`, ['--rise' as string]: `${RISE}ms` }}
          >
            {ch}
          </span>
        ))}
      </span>
    </span>
  );
}
