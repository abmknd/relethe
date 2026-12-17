import { useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Avatar } from './Avatar';
import { Button } from './Button';
import { FollowButton } from './Follow';
import { PersonLinkContext, PersonPeekContext, type PersonRef } from './personLink';
import { VerifiedBadge } from './VerifiedBadge';
import { BODY_4A, TITLE_3 } from './type';

/**
 * PERSON PEEK — the card a name or a face opens on hover (owner's reference,
 * 2026-12-17): who they are before you commit to their page.
 *
 *     [name ✓        ] [avatar 64]
 *     [@handle       ]
 *     bio, two lines at most
 *     [ FOLLOW (fill) ] [ MESSAGE (subtle) ]
 *
 * The surface is the dropdowns' own: white, the 16 radius, the Neutral 100
 * hairline and `dropdown-shadow-01`, 320 wide on `p-16`, grown from the
 * corner nearest its trigger (`rb-tip-in`). The name is Title 3 and a link to
 * the page; the handle and bio are Body 4A in placeholder and body ink.
 *
 * TIMING: it opens after the pointer has rested 450ms on the trigger, so a
 * pointer passing over a feed does not throw cards at the reader, and it
 * stays while the pointer moves from the trigger onto the card (a 160ms
 * grace), so its buttons can be reached. Keyboard and touch do not open it:
 * the name is already a link, and the card holds nothing the page lacks.
 *
 * WHO it shows comes from `PersonPeekContext`, which the app fills from its
 * cast; a person it does not know opens no card.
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

export function PersonPeek({
  who,
  inline = false,
  children,
}: {
  who: PersonRef;
  /** Inside a sentence (the retract's name): the trigger stays in the line. */
  inline?: boolean;
  children: ReactNode;
}) {
  const peek = useContext(PersonPeekContext);
  const data = peek?.lookup(who);
  const trigger = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  if (!data) return <>{children}</>;

  const enter = () => {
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
    <span ref={trigger} className={inline ? 'inline' : 'flex min-w-0'} onPointerEnter={enter} onPointerLeave={leave}>
      {children}
      {open && (
        <PeekCard
          who={who}
          anchor={trigger}
          onEnter={enter}
          onLeave={leave}
          onClose={() => setOpen(false)}
          onMessage={peek?.message}
        />
      )}
    </span>
  );
}

function PeekCard({
  who,
  anchor,
  onEnter,
  onLeave,
  onClose,
  onMessage,
}: {
  who: PersonRef;
  anchor: React.RefObject<HTMLSpanElement>;
  onEnter: () => void;
  onLeave: () => void;
  onClose: () => void;
  onMessage?: (who: PersonRef) => void;
}) {
  const peek = useContext(PersonPeekContext);
  const openProfile = useContext(PersonLinkContext);
  const data = peek?.lookup(who);
  const [following, setFollowing] = useState(false);
  const [at, setAt] = useState<{ left: number; top: number; up: boolean } | null>(null);

  /* Under the trigger, left edges aligned; above it when there is no room
     below; never past the window's edges. Fixed, in a portal, so no card or
     column that clips its overflow can cut it. */
  useLayoutEffect(() => {
    const r = anchor.current?.getBoundingClientRect();
    if (!r) return;
    const up = window.innerHeight - r.bottom < 240 && r.top > 240;
    const left = Math.max(8, Math.min(r.left, window.innerWidth - W - 8));
    setAt({ left, top: up ? r.top - 8 : r.bottom + 8, up });
  }, [anchor]);

  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const away = () => onClose();
    const down = (e: PointerEvent) => {
      const t = e.target as Element;
      const inQuestion = t.closest?.('[role="alertdialog"]');
      if (card.current?.contains(t)) return;
      if (inQuestion && !inQuestion.contains(anchor.current)) return;
      onClose();
    };
    window.addEventListener('scroll', away, true);
    document.addEventListener('pointerdown', down, true);
    return () => {
      window.removeEventListener('scroll', away, true);
      document.removeEventListener('pointerdown', down, true);
    };
  }, [onClose, anchor]);

  if (!data || !at) return null;
  const host = anchor.current?.closest('.app-root') ?? document.body;
  const go = () => {
    onClose();
    openProfile?.(who);
  };

  return createPortal(
    <div
      ref={card}
      role="dialog"
      aria-label={`${data.name}, at a glance`}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      style={{ left: at.left, top: at.top, width: W, translate: at.up ? '0 -100%' : undefined }}
      className={
        'fixed z-[130] flex flex-col gap-[12px] p-[16px] text-left ' +
        'rounded-[16px] border border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)] ' +
        'shadow-[0_1px_10px_0_rgba(0,0,0,0.04),1px_0_10px_0_rgba(0,0,0,0.04)] ' +
        (at.up ? 'origin-bottom-left ' : 'origin-top-left ') +
        'motion-safe:animate-[rb-tip-in_200ms_cubic-bezier(.34,1.4,.64,1)_both]'
      }
      data-component="person-peek"
    >
      <div className="flex items-start justify-between gap-[12px]">
        <div className="flex min-w-0 flex-col gap-[2px]">
          <button
            type="button"
            onClick={go}
            className="flex min-w-0 items-center gap-[6px] text-left hover:underline"
          >
            <span className={'truncate text-[var(--text-default-heading)] ' + TITLE_3}>{data.name}</span>
            {data.verified && <VerifiedBadge label={`${data.name} is verified`} />}
          </button>
          <span className={'truncate text-[var(--text-default-placeholder)] ' + BODY_4A}>{data.handle}</span>
        </div>
        <button type="button" onClick={go} aria-label={`Open ${data.name}’s profile`} className="flex shrink-0 rounded-full">
          <Avatar name={data.avatar} person={data.name} size="xl" />
        </button>
      </div>
      {data.bio && (
        <p className={'line-clamp-2 text-[var(--text-default-body)] ' + BODY_4A}>{data.bio}</p>
      )}
      <div className="grid grid-cols-2 gap-[8px] [&>*]:w-full [&_button]:w-full">
        {following ? (
          <FollowButton following onToggle={() => setFollowing(false)} person={data.name} handle={data.handle} />
        ) : (
          <Button tone="fill" onClick={() => setFollowing(true)}>FOLLOW</Button>
        )}
        <Button
          tone="subtle"
          onClick={() => {
            onClose();
            if (onMessage) onMessage(who);
            else openProfile?.(who);
          }}
        >
          MESSAGE
        </Button>
      </div>
    </div>,
    host,
  );
}
