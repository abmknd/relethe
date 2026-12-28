import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Avatar, GlassTag, Icon, Tooltip, BODY_4A, TITLE_3, TITLE_5, type AvatarSize } from '../ds';
import { ArrowExpandRoundIcon, ComputerFilledIcon, MicOffIcon } from '../../assets/system-icons';
import { TAG_GLASS_DARK } from '../ds/glass';
import { ME, personOf } from './roomsSeed';
import { camOn, firstOf, micOn, type Live } from './roomsStore';
import { VoiceBars } from './callParts';
import { CameraPicture, SharedBook } from './salonStage';
import type { Rect } from './salonLayout';
import type { Big, Corner, Places } from './matchLayout';

/** THE PICTURES IN A MATCH'S CALL. Nothing is pinned: pressing whatever is small
 *  makes it large, and your corner picture drags to any corner. */

const RING = 'pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_2px_var(--color-yellow-400)] transition-opacity duration-300 ';
const PIP = ' shadow-[0_0_0_2px_var(--color-white)]';
const FOCUS = ' focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--border-primary-default)]';
const box = ([left, top, width, height]: Rect) => ({ left, top, width: Math.max(0, width), height: Math.max(0, height) });
const KEYS: Record<string, [0 | 1, string]> = { ArrowUp: [0, 't'], ArrowDown: [0, 'b'], ArrowLeft: [1, 'l'], ArrowRight: [1, 'r'] };

type Move = { corner: Corner; W: number; H: number; onCorner: (c: Corner) => void };

/** One of you. `move`: it is the small picture on a large one. `lifted`: its name
 *  stands at the top, because the small picture covers the bottom left. */
function Picture({ l, n, rect, large, alone, move, lifted, onLarge }: { l: Live; n: string; rect: Rect; large: boolean; alone: boolean; move?: Move; lifted: boolean; onLarge: () => void }) {
  const [held, setHeld] = useState<{ dx: number; dy: number } | null>(null);
  const grip = useRef<{ x: number; y: number } | null>(null);
  const moved = useRef(false);
  const { avatar } = personOf(n);
  const [x, y, w, h] = rect;
  const at: Rect = held && move ? [Math.max(0, Math.min(move.W - w, x + held.dx)), Math.max(0, Math.min(move.H - h, y + held.dy)), w, h] : rect;
  const cam = Boolean(avatar) && camOn(l, n);
  const talking = l.talking === n;
  const muted = !micOn(l, n);
  const name = n === ME ? 'You' : firstOf(n);
  const face: AvatarSize = h > 300 ? 'xxxl' : h > 170 ? 'xl' : 'lg';
  const edge = h < 200 ? 8 : 12;
  const still = large || alone;
  const drop = (e: PointerEvent) => {
    const from = grip.current;
    grip.current = null;
    setHeld(null);
    if (!from || !moved.current || !move) return;
    move.onCorner(((y + e.clientY - from.y + h / 2 < move.H / 2 ? 't' : 'b') + (x + e.clientX - from.x + w / 2 < move.W / 2 ? 'l' : 'r')) as Corner);
    /* The click that ends a drag comes first, and is passed over. */
    window.setTimeout(() => { moved.current = false; }, 0);
  };
  return (
    <button
      type="button"
      aria-label={`${name}${talking ? ', speaking' : muted ? ', muted' : ''}${still ? '' : '. Make this large'}${move ? ', or drag it to another corner' : ''}`}
      tabIndex={still ? -1 : 0}
      onClick={() => {
        /* Letting go of a drag is not a press. */
        if (!moved.current && !still) onLarge();
      }}
      onPointerDown={(e: PointerEvent<HTMLButtonElement>) => {
        moved.current = false;
        if (!move || e.button) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        grip.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerMove={(e) => {
        if (!grip.current) return;
        const dx = e.clientX - grip.current.x;
        const dy = e.clientY - grip.current.y;
        if (!moved.current && Math.hypot(dx, dy) < 6) return;
        moved.current = true;
        setHeld({ dx, dy });
      }}
      onPointerUp={drop}
      onPointerCancel={() => {
        grip.current = null;
        moved.current = false;
        setHeld(null);
      }}
      onKeyDown={(e: KeyboardEvent) => {
        const k = KEYS[e.key];
        if (!move || !k) return;
        e.preventDefault();
        move.onCorner((k[0] ? move.corner[0] + k[1] : k[1] + move.corner[1]) as Corner);
      }}
      style={{ ...box(at), zIndex: held ? 6 : move ? 4 : large ? 1 : 2, borderRadius: move ? 14 : h < 200 ? 16 : 20, cursor: held ? 'grabbing' : move ? 'grab' : still ? 'default' : 'pointer' }}
      className={'rb-hit-exempt absolute touch-none select-none overflow-hidden bg-[var(--surface-primary-subtle)] ' + (held ? '' : 'salon-glide') + (move ? PIP : '') + FOCUS}
    >
      {cam ? <CameraPicture n={n} upright={h > w || Boolean(l.h.phones?.includes(n))} /> : (
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-[8px] px-[12px]">
          <Avatar name={avatar} person={n} size={face} />
          <span className={'flex max-w-full items-center gap-[6px] truncate text-[var(--text-default-heading)] ' + (h > 300 ? TITLE_3 : TITLE_5)}>
            {name}
            {muted && <Icon as={MicOffIcon} size={12} />}
          </span>
        </span>
      )}
      <span aria-hidden className={RING + (talking ? 'opacity-100' : 'opacity-0')} />
      {cam && (
        <span className="absolute flex" style={{ left: edge, [lifted ? 'top' : 'bottom']: edge }}>
          <GlassTag>
            <span className="flex items-center gap-[6px]">
              {talking && <span className="flex [&>*]:text-[var(--text-neutral-heading)]"><VoiceBars /></span>}
              {name}
              {muted && <Icon as={MicOffIcon} size={12} />}
            </span>
          </GlassTag>
        </span>
      )}
      {l.floats?.filter((f) => f.n === n).map((f) => (
        <span key={f.id} className={'salon-float bottom-[16px] ' + (large ? 'left-1/2 -ml-[20px] ' : 'right-[16px] ') + (h > 300 ? 'text-[40px] leading-[40px]' : 'text-[28px] leading-[28px]')}>{f.e}</span>
      ))}
    </button>
  );
}

/** A shared screen. Only theirs expands: while yours is up you're on another tab
 *  (owner, 2026-12-28). */
function Screen({ l, whose, rect, large, mine, onLarge, onExpand }: { l: Live; whose: string; rect: Rect; large: boolean; mine: boolean; onLarge: () => void; onExpand: () => void }) {
  const [x, y, w] = rect;
  const expand = `Expand ${whose} screen`;
  return (
    <>
      <button
        type="button"
        aria-label={`${whose} screen${large ? '' : '. Make this large'}`}
        tabIndex={large ? -1 : 0}
        onClick={() => !large && onLarge()}
        style={{ ...box(rect), zIndex: large ? 1 : 3, borderRadius: large ? 20 : 14, cursor: large ? 'default' : 'pointer' }}
        className={'salon-glide rb-hit-exempt absolute grid place-items-center overflow-hidden bg-[var(--color-yellow-50)] text-left' + (large ? '' : PIP) + FOCUS}
      >
        {mine && l.starting ? (
          <span role="status" className={'flex flex-col items-center gap-[12px] px-[12px] text-center text-[var(--text-default-heading)] ' + BODY_4A}>
            <span className="salon-wait flex text-[var(--icons-secondary-default)]"><Icon as={ComputerFilledIcon} size={20} /></span>
            <span className={w < 180 ? 'sr-only' : ''}>Starting your screen share</span>
          </span>
        ) : <SharedBook meet whose={whose} />}
        <span aria-hidden className={RING + (large ? 'opacity-100' : 'opacity-0')} />
        {!large && w >= 150 && !(mine && l.starting) && <span className="absolute bottom-[8px] left-[8px] flex"><GlassTag>{whose} screen</GlassTag></span>}
      </button>
      {!mine && (
        <span className="salon-glide absolute z-[5] flex" style={large ? { left: x + w - 44, top: y + 12 } : { left: x + w - 32, top: y + 8 }}>
          <Tooltip label={expand}>
            <button type="button" data-expand aria-label={expand} onClick={onExpand} className={'grid place-items-center rounded-full ' + (large ? 'size-[32px] ' : 'size-[24px] ') + TAG_GLASS_DARK}>
              <Icon as={ArrowExpandRoundIcon} size={large ? 16 : 12} />
            </button>
          </Tooltip>
        </span>
      )}
    </>
  );
}

export function MatchStage({ l, at, big, even, phone, corner, W, H, onBig, onCorner, onExpand }: {
  l: Live; at: Places; big: Big; even: boolean; phone: boolean; corner: Corner; W: number; H: number;
  onBig: (b: Big) => void; onCorner: (c: Corner) => void; onExpand: () => void;
}) {
  const over = Boolean(at.them) && !phone && !even;
  const move = { corner, W, H, onCorner };
  const one = (id: 'them' | 'me', n: string, rect: Rect) => (
    <Picture
      key={id} l={l} n={n} rect={rect} large={big === id && !even} alone={!l.h.on.includes(l.h.host)} move={over && big !== id ? move : undefined}
      lifted={over && big === id && corner === 'bl'} onLarge={() => onBig(id)}
    />
  );
  return (
    <>
      {at.screen && (
        <Screen l={l} whose={l.sharing ? 'Your' : `${firstOf(l.h.host)}’s`} mine={Boolean(l.sharing)} rect={at.screen} large={big === 'screen'} onLarge={() => onBig('screen')} onExpand={onExpand} />
      )}
      {at.them && one('them', l.h.host, at.them)}
      {at.me && one('me', ME, at.me)}
    </>
  );
}
