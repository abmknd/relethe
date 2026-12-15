import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { BODY_6 } from './type';

/**
 * TOOLTIP (owner's reference, 2026-12-14: the animate-ui / base-ui tooltip).
 *
 * What it takes from the reference, in our tokens:
 *
 *   surface      `surface/neutral/deep` (the reference's `bg-foreground`)
 *   ink          `text/neutral/heading`, white
 *   type         Body 6, 12/16 Light, as the owner set it
 *   box          px-12 py-6, an 8 radius (`border-radius-md`), at most 320
 *   arrow        a 10px square turned 45deg with a 2px radius, half tucked
 *                under the box, on the side facing the trigger
 *   placement    above the trigger by default, 4px off it, centred; it
 *                FLIPS below when there is no room above (the header's
 *                icons sit 16 from the top of the window) and slides
 *                sideways to stay 8 inside the window, arrow kept on the
 *                trigger
 *   timing       opens with no delay, scaling up from the trigger's side
 *
 * It renders through a portal at `position: fixed`, because the buttons that
 * need it most sit inside frames that clip (a video's control bar, a post's
 * media), and a tooltip cut off by its own frame is no tooltip.
 *
 * The trigger keeps its own `aria-label`; the tooltip repeats it for sighted
 * pointer users and is hidden from assistive tech so nothing is read twice.
 */
export function Tooltip({
  label,
  children,
  side = 'top',
  offset = 4,
}: {
  label: ReactNode;
  children: ReactNode;
  side?: 'top' | 'bottom';
  offset?: number;
}) {
  const anchor = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ x: number; y: number; arrow: number; side: 'top' | 'bottom' } | null>(null);

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    const a = anchor.current?.getBoundingClientRect();
    const t = tip.current?.getBoundingClientRect();
    if (!a || !t) return;
    const centre = a.left + a.width / 2;
    // Keep 8px inside the window; the arrow stays on the trigger's centre.
    const x = Math.min(Math.max(centre - t.width / 2, 8), window.innerWidth - t.width - 8);
    const above = a.top - offset - t.height - 5;
    const below = a.bottom + offset + 5;
    const placed: 'top' | 'bottom' =
      side === 'top'
        ? above >= 8 ? 'top' : 'bottom'
        : below + t.height <= window.innerHeight - 8 ? 'bottom' : 'top';
    setPos({ x, y: placed === 'top' ? above : below, arrow: centre - x, side: placed });
  }, [open, side, offset, label]);

  // A tooltip never outlives a scroll: the trigger has moved out from under it.
  useEffect(() => {
    if (!open) return;
    const hide = () => setOpen(false);
    window.addEventListener('scroll', hide, true);
    return () => window.removeEventListener('scroll', hide, true);
  }, [open]);

  return (
    <span
      ref={anchor}
      className="inline-flex"
      onPointerEnter={(e) => { if (e.pointerType !== 'touch') setOpen(true); }}
      onPointerLeave={() => setOpen(false)}
      onPointerDown={() => setOpen(false)}
      onFocus={(e) => { if (e.target.matches(':focus-visible')) setOpen(true); }}
      onBlur={() => setOpen(false)}
    >
      {children}
      {open &&
        createPortal(
          <div
            ref={tip}
            aria-hidden
            /* `bg-transparent`: `rebrand-root` paints Blue 600 on whatever
               carries it, and this wrapper hugs the bubble, so the blue
               showed round its corners and arrow. */
            className="rebrand-root pointer-events-none fixed left-0 top-0 z-[130] bg-transparent"
            style={{
              transform: pos ? `translate(${pos.x}px, ${pos.y}px)` : undefined,
              visibility: pos ? 'visible' : 'hidden',
            }}
          >
            <div
              className={
                'relative w-fit max-w-[320px] rounded-[var(--border-radius-md)] px-[12px] py-[6px] ' +
                'whitespace-nowrap bg-[var(--surface-neutral-deep)] text-[var(--text-neutral-heading)] ' + BODY_6 + ' ' +
                (pos
                  ? pos.side === 'top'
                    ? 'origin-bottom motion-safe:animate-[rb-tip-in_220ms_cubic-bezier(.34,1.4,.64,1)_both]'
                    : 'origin-top motion-safe:animate-[rb-tip-in_220ms_cubic-bezier(.34,1.4,.64,1)_both]'
                  : '')
              }
              style={pos ? { transformOrigin: `${pos.arrow}px ${pos.side === 'top' ? '100%' : '0%'}` } : undefined}
            >
              {label}
              <span
                className={
                  'absolute size-[10px] -translate-x-1/2 rotate-45 rounded-[2px] bg-[var(--surface-neutral-deep)] ' +
                  ((pos?.side ?? side) === 'top' ? '-bottom-[4px]' : '-top-[4px]')
                }
                style={{ left: pos?.arrow ?? '50%' }}
              />
            </div>
          </div>,
          document.body,
        )}
    </span>
  );
}
