import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/**
 * HOVER CARD: the surface and the manners `PersonPeek` and `RoomPeek` share.
 *
 * The surface is the dropdowns' own: white, the 16 radius, the Neutral 100
 * hairline and `dropdown-shadow-01`, 320 wide, grown from the corner nearest
 * its trigger (`rb-tip-in`).
 *
 * TIMING: it opens after the pointer has rested 450ms on the trigger, so a
 * pointer passing over a feed does not throw cards at the reader, and it stays
 * while the pointer moves from the trigger onto the card (a 160ms grace), so
 * its buttons can be reached. Keyboard and touch do not open it: the name is
 * already a link, and the card holds nothing the page lacks.
 */
const OPEN_MS = 450;
const CLOSE_MS = 160;
const W = 320;

/** A confirm the card itself opened (Unfollow) is up, and the card is not
 *  inside it: the card waits for the answer. A card opened FROM a confirm
 *  (the retract's name) closes as any other. */
function askingElsewhere(trigger: HTMLElement | null) {
  return Array.from(document.querySelectorAll('[role="alertdialog"]')).some((d) => !d.contains(trigger));
}

export function HoverCard({
  label,
  card,
  inline = false,
  fill = false,
  children,
}: {
  label: string;
  /** What the card holds; it is handed its own way out. */
  card: (close: () => void) => ReactNode;
  /** Inside a sentence (the retract's name): the trigger stays in the line. */
  inline?: boolean;
  /** The trigger takes the width it is given. */
  fill?: boolean;
  children: ReactNode;
}) {
  const trigger = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const enter = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') return;
    window.clearTimeout(timer.current);
    if (!open) timer.current = window.setTimeout(() => setOpen(true), OPEN_MS);
  };
  const leave = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      /* Unfollow asks first; the pointer leaves the card to answer, and the
         card must outlive that question. */
      if (!askingElsewhere(trigger.current)) setOpen(false);
    }, CLOSE_MS);
  };

  return (
    <span
      ref={trigger}
      className={inline ? 'inline' : 'flex min-w-0' + (fill ? ' flex-1' : '')}
      onPointerEnter={enter}
      onPointerLeave={leave}
      /* A press is an answer: the card does not open over what it opened. */
      onPointerDown={() => window.clearTimeout(timer.current)}
    >
      {children}
      {open && (
        <Surface label={label} anchor={trigger} onEnter={enter} onLeave={leave} onClose={() => setOpen(false)}>
          {card(() => setOpen(false))}
        </Surface>
      )}
    </span>
  );
}

function Surface({
  label,
  anchor,
  onEnter,
  onLeave,
  onClose,
  children,
}: {
  label: string;
  anchor: React.RefObject<HTMLSpanElement>;
  onEnter: (e: React.PointerEvent) => void;
  onLeave: () => void;
  onClose: () => void;
  children: ReactNode;
}) {
  const [at, setAt] = useState<{ left: number; top: number; up: boolean } | null>(null);

  /* Under the trigger, left edges aligned; above it when there is no room
     below; never past the window's edges. Fixed, in a portal, so no card or
     column that clips its overflow can cut it. */
  useLayoutEffect(() => {
    const r = anchor.current?.getBoundingClientRect();
    if (!r) return;
    const up = window.innerHeight - r.bottom < 330 && r.top > 330;
    const left = Math.max(8, Math.min(r.left, window.innerWidth - W - 8));
    setAt({ left, top: up ? r.top - 8 : r.bottom + 8, up });
  }, [anchor]);

  const card = useRef<HTMLDivElement>(null);
  const closeNow = useRef(onClose);
  closeNow.current = onClose;
  useEffect(() => {
    const away = () => closeNow.current();
    const down = (e: PointerEvent) => {
      const t = e.target as Element;
      const inQuestion = t.closest?.('[role="alertdialog"]');
      if (card.current?.contains(t)) return;
      if (inQuestion && !inQuestion.contains(anchor.current)) return;
      closeNow.current();
    };
    window.addEventListener('scroll', away, true);
    document.addEventListener('pointerdown', down, true);
    return () => {
      window.removeEventListener('scroll', away, true);
      document.removeEventListener('pointerdown', down, true);
    };
  }, [anchor]);

  if (!at) return null;
  return createPortal(
    <div
      ref={card}
      role="dialog"
      aria-label={label}
      /* A portal still bubbles to its React parents, and the parent is often
         the name itself: without this, FOLLOW also opened the profile. */
      onClick={(e) => e.stopPropagation()}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      style={{ left: at.left, top: at.top, width: W, translate: at.up ? '0 -100%' : undefined }}
      className={
        'fixed z-[130] flex flex-col overflow-hidden text-left ' +
        'rounded-[16px] border border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)] ' +
        'shadow-[0_1px_10px_0_rgba(0,0,0,0.04),1px_0_10px_0_rgba(0,0,0,0.04)] ' +
        (at.up ? 'origin-bottom-left ' : 'origin-top-left ') +
        'motion-safe:animate-[rb-tip-in_200ms_cubic-bezier(.34,1.4,.64,1)_both]'
      }
      data-component="hover-card"
    >
      {children}
    </div>,
    anchor.current?.closest('.app-root') ?? document.body,
  );
}

/** The counts at a hover card's foot: "214 Following". `stacked` puts each
 *  number over its word, 4 apart (a room's card). */
export function PeekCounts({ items, stacked = false }: { items: [string, string][]; stacked?: boolean }) {
  if (stacked) {
    return (
      <dl className="flex gap-[24px] text-[14px] leading-[20px]">
        {items.map(([n, what]) => (
          <div key={what} className="flex flex-col-reverse gap-[4px]">
            <dt className="text-[var(--text-default-placeholder)]">{what}</dt>
            <dd className="font-medium text-[var(--text-default-heading)]">{n}</dd>
          </div>
        ))}
      </dl>
    );
  }
  return (
    <p className="flex flex-wrap gap-x-[16px] text-[14px] font-normal leading-[20px] text-[var(--text-default-placeholder)]">
      {items.map(([n, what]) => (
        <span key={what}>
          <span className="font-medium text-[var(--text-default-heading)]">{n}</span> {what}
        </span>
      ))}
    </p>
  );
}
