import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { HelpCircleIcon } from '../../assets/system-icons';
import type { AvatarName } from '../../assets/avatars';
import { Avatar } from './Avatar';
import { Check } from './Check';
import { CountNob } from './CountNob';
import { Icon } from './Icon';
import { BODY_4A, TITLE_4B } from './type';
import { RoomMark } from './Rooms';
import { useDismiss } from './useDismiss';

/** The closing fade, in step with `.rb-float` in surface.css. */
const OUT_MS = 120;

/**
 * FLOAT PANEL: a popover with anything in it (a calendar, a time wheel, a list
 * of people), over the page rather than in it, so a modal that scrolls can't
 * cut it. The dropdowns' surface: white, radius 16, the Grey 100 hairline.
 * It opens under its anchor, or over it when the window ends first, and fades
 * and scales from 95% (150 in, 120 out).
 */
export function FloatPanel({ open, onClose, anchor, label, width, align = 'left', pill = false, children }: {
  open: boolean;
  onClose: (why?: 'escape') => void;
  anchor: RefObject<HTMLElement>;
  /** Names the panel for assistive tech. */
  label: string;
  width: number;
  /** Which edge of the anchor it lines up with, or its middle. */
  align?: 'left' | 'right' | 'center';
  /** Round-ended, for a single row of buttons (the salon's reactions). */
  pill?: boolean;
  children: ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(open);
  const [at, setAt] = useState<{ left: number; top: number; up: boolean } | null>(null);
  if (open && !shown) setShown(true);
  useDismiss(open, onClose, panel, anchor);

  useLayoutEffect(() => {
    const r = anchor.current?.getBoundingClientRect();
    const card = panel.current;
    if (!open || !r || !card) return;
    const h = card.offsetHeight;
    const w = card.offsetWidth;
    const under = window.innerHeight - r.bottom;
    const up = under < h + 16 && r.top > under;
    const x = align === 'left' ? r.left : align === 'right' ? r.right - w : r.left + (r.width - w) / 2;
    setAt({
      left: Math.max(8, Math.min(x, window.innerWidth - w - 8)),
      top: Math.max(8, Math.min(up ? r.top - 8 - h : r.bottom + 8, window.innerHeight - h - 8)),
      up,
    });
  }, [open, shown, anchor, align]);

  useEffect(() => {
    if (open) return;
    /* Focus goes back to what opened it, if it was still in here. */
    if (panel.current?.contains(document.activeElement)) anchor.current?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
    const t = window.setTimeout(() => setShown(false), OUT_MS);
    return () => window.clearTimeout(t);
  }, [open, anchor]);

  if (!shown) return null;
  return createPortal(
    /* The presses stay here: a modal reads one outside its card as Close. */
    <div
      className="app-root fixed z-[110] h-0 !bg-transparent"
      /* See-through until it is placed, not `hidden`: what opens in it takes the
         focus at once, and nothing hidden can. */
      style={at ? { left: at.left, top: at.top } : { left: 0, top: 0, opacity: 0 }}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        ref={panel}
        role="dialog"
        aria-label={label}
        data-state={open ? 'open' : 'closed'}
        style={{ width, transformOrigin: `${at?.up ? 'bottom' : 'top'} ${align}` }}
        className={
          'rb-float max-w-[calc(100vw-16px)] ' + (pill ? 'rounded-[28px]' : 'rounded-[16px]') + ' border border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)] ' +
          'text-[var(--text-default-body)] shadow-[0_1px_10px_0_rgba(0,0,0,0.02),1px_0_10px_0_rgba(0,0,0,0.02)]'
        }
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}

/** The question mark at the end of a settings title, with something to say. */
export function HelpPopover({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  return (
    <span ref={anchor} className="flex shrink-0">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="relative flex text-[var(--icons-neutral-default)] before:absolute before:-inset-[8px] before:content-['']"
      >
        <Icon as={HelpCircleIcon} size={16} />
      </button>
      <FloatPanel open={open} onClose={() => setOpen(false)} anchor={anchor} label={label} width={296} align="right">
        {children}
      </FloatPanel>
    </span>
  );
}

/** PEOPLE PICKER: what goes in a `FloatPanel` to tick people in a room. A 20
 *  face, the name, and a round check at the far right. No handle. Without
 *  `onChange` it is only a list, with no checks. */
export function PeoplePicker({ title, count, people, picked = [], onChange }: {
  title?: string;
  /** The yellow number beside the title. */
  count?: number;
  people: { person: string; name?: AvatarName }[];
  picked?: readonly string[];
  onChange?: (picked: string[]) => void;
}) {
  return (
    <div className="flex flex-col">
      {title && (
        <p className={'flex items-center gap-[8px] border-b border-[var(--border-neutral-default)] px-[20px] py-[12px] text-[var(--text-default-heading)] ' + TITLE_4B}>
          {title}
          {count !== undefined && <CountNob tone="secondary">{count}</CountNob>}
        </p>
      )}
      <div role="group" aria-label={title ?? 'Members'} className="app-scroll relative flex max-h-[240px] flex-col gap-[2px] overflow-y-auto overscroll-contain p-[8px]">
        {people.map((p) => {
          const on = picked.includes(p.person);
          const who = (
            <>
              <Avatar name={p.name} person={p.person} size="xs" />
              <span className={'min-w-0 flex-1 truncate text-[var(--text-default-heading)] ' + BODY_4A}>{p.person}</span>
            </>
          );
          if (!onChange) return <div key={p.person} className="flex w-full shrink-0 items-center gap-[8px] px-[12px] py-[8px]">{who}</div>;
          return (
            <label
              key={p.person}
              className="row-glare flex w-full shrink-0 cursor-pointer items-center gap-[8px] rounded-[var(--border-radius-md)] px-[12px] py-[8px]"
            >
              {who}
              <Check
                shape="circle"
                many
                checked={on}
                onChange={() => onChange(on ? picked.filter((n) => n !== p.person) : [...picked, p.person])}
              />
            </label>
          );
        })}
      </div>
    </div>
  );
}

/** ROOM PICKER: the same list for rooms, where you pick one. */
export function RoomPicker({ title, rooms, value, onPick }: {
  title: string;
  rooms: { id: string; name: string; src?: string }[];
  value: string;
  onPick: (id: string) => void;
}) {
  return (
    <div className="flex flex-col">
      <p className={'border-b border-[var(--border-neutral-default)] px-[20px] py-[12px] text-[var(--text-default-heading)] ' + TITLE_4B}>{title}</p>
      <div role="radiogroup" aria-label={title} className="app-scroll relative flex max-h-[240px] flex-col gap-[2px] overflow-y-auto overscroll-contain p-[8px]">
        {rooms.map((r) => (
          <label key={r.id} className="row-glare flex w-full shrink-0 cursor-pointer items-center gap-[8px] rounded-[var(--border-radius-md)] px-[12px] py-[8px]">
            <RoomMark name={r.name} src={r.src} size={20} />
            <span className={'min-w-0 flex-1 truncate text-[var(--text-default-heading)] ' + BODY_4A}>{r.name}</span>
            <Check shape="circle" name="room-picker" value={r.id} checked={r.id === value} onChange={() => onPick(r.id)} />
          </label>
        ))}
      </div>
    </div>
  );
}
