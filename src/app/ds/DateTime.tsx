import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import { ArrowLeft02RoundIcon, Calendar03Icon, Clock03Icon } from '../../assets/system-icons';
import { FloatPanel } from './FloatPanel';
import { Icon, type Glyph } from './Icon';
import { SettingsField } from './Settings';
import { BODY_4A, BODY_5A, BODY_6B, TITLE_3 } from './type';

/**
 * DATE FIELD AND TIME FIELD. The settings field we already have, with a
 * calendar or a wheel under it in place of the browser's own (owner's two
 * references, 2026-12-24; both drawn here, nothing imported).
 *
 * MOTION, from the references: a month slides 8 and blurs 3 as it fades (250),
 * the title and the chosen date swap through a 2 blur (200) while their width
 * follows (240), and a press goes to 95% (150). `surface.css` has it all.
 */

/** A field that opens something instead of being typed in. The whole box is
 *  the button. */
export function PickField({ id, label, value, placeholder, glyph, lead, locked = false, invalid, describedBy, open, onToggle, anchor }: {
  id?: string;
  label: string;
  value?: string;
  placeholder?: string;
  /** Left out when there is nothing to open. */
  glyph?: Glyph;
  /** Ahead of the value: a room's picture. */
  lead?: ReactNode;
  /** There is only the one answer: the glyph stays, greyed, and nothing opens. */
  locked?: boolean;
  invalid?: boolean;
  describedBy?: string;
  open: boolean;
  onToggle: () => void;
  anchor: RefObject<HTMLDivElement>;
}) {
  return (
    <div ref={anchor} className="relative w-full">
      <SettingsField
        lead={lead}
        iconRight={locked ? undefined : glyph}
        action={locked && glyph && <span className="flex shrink-0 text-[var(--icons-neutral-subtle)]"><Icon as={glyph} size={16} /></span>}
        invalid={invalid}
      >
        <button
          id={id}
          type="button"
          disabled={!glyph || locked}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`${label}, ${value ?? 'not set'}`}
          aria-describedby={describedBy}
          onClick={onToggle}
          className={
            'min-w-0 flex-1 truncate py-[2px] text-left outline-none before:absolute before:inset-0 before:content-[""] ' +
            (value ? 'text-[var(--text-default-body)] ' : 'text-[var(--text-default-placeholder)] ') + BODY_4A
          }
        >
          {value ?? placeholder}
        </button>
      </SettingsField>
    </div>
  );
}

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Text that changes through a blur, its width following. */
function SoftText({ children }: { children: string }) {
  const [was, setWas] = useState<string | null>(null);
  const [now, setNow] = useState(children);
  const box = useRef<HTMLSpanElement>(null);
  const wide = useRef(0);
  if (children !== now) {
    setWas(now);
    setNow(children);
  }
  useLayoutEffect(() => {
    const el = box.current;
    const to = el?.querySelector<HTMLElement>('[data-now]')?.offsetWidth ?? 0;
    if (el && wide.current && !still()) {
      el.animate([{ width: `${wide.current}px` }, { width: `${to}px` }], { duration: 240, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
    wide.current = to;
    const t = window.setTimeout(() => setWas(null), 240);
    return () => window.clearTimeout(t);
  }, [now]);
  return (
    <span ref={box} className="inline-grid justify-items-start">
      {was !== null && <span aria-hidden key={'old' + was} className="rb-soft-out whitespace-pre [grid-area:1/1]">{was}</span>}
      <span data-now key={now} className={(was !== null ? 'rb-soft-in ' : '') + 'whitespace-pre [grid-area:1/1]'}>{now}</span>
    </span>
  );
}

const two = (n: number) => String(n).padStart(2, '0');
const isoOf = (d: Date) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
const dateOf = (iso: string) => new Date(iso + 'T12:00:00');
const said = (iso: string, o: Intl.DateTimeFormatOptions) => dateOf(iso).toLocaleDateString('en-US', o);
const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function Month({ first, value, min, focus, className, dx, onPick }: {
  /** The first of the month, as a day. */
  first: string;
  value: string;
  min?: string;
  /** The one day Tab lands on. */
  focus?: string;
  className: string;
  dx: number;
  onPick: (iso: string) => void;
}) {
  const at = dateOf(first);
  const lead = at.getDay();
  const count = new Date(at.getFullYear(), at.getMonth() + 1, 0).getDate();
  const today = isoOf(new Date());
  return (
    <div
      aria-hidden={focus === undefined}
      className={'absolute inset-0 grid grid-cols-7 content-start justify-items-center ' + className}
      style={{ ['--dx' as string]: `${dx}px` }}
    >
      {Array.from({ length: lead }, (_, i) => <span key={'x' + i} />)}
      {Array.from({ length: count }, (_, i) => {
        const iso = first.slice(0, 8) + two(i + 1);
        const on = iso === value;
        const off = Boolean(min && iso < min);
        return (
          <button
            key={iso}
            type="button"
            data-iso={iso}
            tabIndex={iso === focus ? 0 : -1}
            disabled={off}
            aria-pressed={on}
            aria-current={iso === today ? 'date' : undefined}
            aria-label={said(iso, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            onClick={() => onPick(iso)}
            className={
              'rb-hit-exempt rb-press grid size-[36px] place-items-center rounded-full tabular-nums outline-none ' + BODY_5A + ' ' +
              'focus-visible:shadow-[0_0_0_2px_var(--surface-neutral-default),0_0_0_4px_var(--border-primary-default)] ' +
              (on
                ? 'bg-[var(--surface-primary-default)] text-[var(--text-neutral-heading)]'
                : off
                  ? 'cursor-default text-[var(--text-default-placeholder)]'
                  : 'text-[var(--text-default-heading)] hover:bg-[var(--surface-primary-subtle)] ' +
                    (iso === today ? 'shadow-[inset_0_0_0_1px_var(--border-neutral-subtle)]' : ''))
            }
          >
            {i + 1}
          </button>
        );
      })}
    </div>
  );
}

function Calendar({ value, min, onPick }: { value: string; min?: string; onPick: (iso: string) => void }) {
  const [focus, setFocus] = useState(value || min || isoOf(new Date()));
  /* Told to move there by the keyboard, or by opening. */
  const [move, setMove] = useState(1);
  const month = focus.slice(0, 8) + '01';
  const [seen, setSeen] = useState({ now: month, was: '', dir: 1 });
  if (seen.now !== month) setSeen({ now: month, was: seen.now, dir: month > seen.now ? 1 : -1 });
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (move) box.current?.querySelector<HTMLElement>('[tabindex="0"][data-iso]')?.focus({ preventScroll: true });
  }, [move]);

  const land = (d: Date) => setFocus(min && isoOf(d) < min ? min : isoOf(d));
  const byDays = (n: number) => {
    const d = dateOf(focus);
    d.setDate(d.getDate() + n);
    land(d);
  };
  const byMonths = (n: number) => {
    const d = dateOf(focus);
    const day = d.getDate();
    d.setDate(1);
    d.setMonth(d.getMonth() + n);
    d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
    land(d);
  };
  const key = (e: KeyboardEvent) => {
    const step: Record<string, () => void> = {
      ArrowLeft: () => byDays(-1), ArrowRight: () => byDays(1), ArrowUp: () => byDays(-7), ArrowDown: () => byDays(7),
      PageUp: () => byMonths(-1), PageDown: () => byMonths(1),
    };
    if (!step[e.key]) return;
    e.preventDefault();
    step[e.key]();
    setMove((n) => n + 1);
  };
  const arrow = (label: string, by: number, off: boolean) => (
    <button
      type="button"
      aria-label={label}
      disabled={off}
      onClick={() => byMonths(by)}
      className={
        'rb-press grid size-[32px] place-items-center rounded-full ' +
        (off ? 'text-[var(--text-default-placeholder)]' : 'text-[var(--icons-neutral-default)] hover:bg-[var(--surface-primary-subtle)]')
      }
    >
      <span className={'flex ' + (by > 0 ? 'rotate-180' : '')}><Icon as={ArrowLeft02RoundIcon} size={16} /></span>
    </button>
  );
  return (
    <div className="p-[16px]">
      <div className="flex items-center justify-between pb-[12px] pl-[8px]">
        <p aria-live="polite" className={'text-[var(--text-default-heading)] ' + TITLE_3}>
          <SoftText>{said(month, { month: 'long', year: 'numeric' })}</SoftText>
        </p>
        <span className="flex gap-[4px]">
          {arrow('Previous month', -1, Boolean(min && month <= min))}
          {arrow('Next month', 1, false)}
        </span>
      </div>
      <div aria-hidden className={'grid grid-cols-7 pb-[8px] text-center text-[var(--text-default-placeholder)] ' + BODY_6B}>
        {DAYS.map((d) => <span key={d}>{d}</span>)}
      </div>
      <div ref={box} onKeyDown={key} className="relative h-[216px]">
        {seen.was && (
          <Month key={seen.was} first={seen.was} value={value} min={min} dx={-8 * seen.dir} className="rb-page-out pointer-events-none" onPick={onPick} />
        )}
        <Month key={seen.now} first={seen.now} value={value} min={min} focus={focus} dx={8 * seen.dir} className={seen.was ? 'rb-page-in' : ''} onPick={onPick} />
      </div>
      <div className={'mt-[12px] flex items-center justify-between border-t border-[var(--border-neutral-default)] px-[8px] pt-[12px] ' + BODY_5A}>
        <span className="text-[var(--text-default-placeholder)]">Selected</span>
        <span className="text-[var(--text-default-heading)]">
          <SoftText>{value ? said(value, { weekday: 'short', month: 'short', day: 'numeric' }) : 'None'}</SoftText>
        </span>
      </div>
    </div>
  );
}

/** `value` and `min` are `YYYY-MM-DD`. */
export function DateField({ id, label, value, min, onChange }: {
  id?: string;
  label: string;
  value: string;
  min?: string;
  onChange: (iso: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLDivElement>(null);
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <>
      <PickField
        id={id}
        label={label}
        value={value ? said(value, { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }) : undefined}
        placeholder="Pick a day"
        glyph={Calendar03Icon}
        open={open}
        onToggle={() => setOpen((o) => !o)}
        anchor={anchor}
      />
      <FloatPanel open={open} onClose={() => setOpen(false)} anchor={anchor} label={label} width={300}>
        <Calendar
          value={value}
          min={min}
          onPick={(iso) => {
            onChange(iso);
            /* Long enough to see the day take. */
            window.clearTimeout(timer.current);
            timer.current = window.setTimeout(() => setOpen(false), 320);
          }}
        />
      </FloatPanel>
    </>
  );
}

// -------------------------------------------------------------------- time
const ROW = 36;

/** One wheel: five rows showing, the middle one chosen. */
function Wheel({ label, items, index, onIndex, start = false }: {
  label: string;
  items: string[];
  index: number;
  onIndex: (i: number) => void;
  /** Takes the focus when the wheel opens. */
  start?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef<number>();
  /** The row under the band while it turns. */
  const [near, setNear] = useState(index);
  const held = (i: number) => Math.max(0, Math.min(items.length - 1, i));
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    el.scrollTop = index * ROW;
    if (start) el.focus({ preventScroll: true });
    return () => window.clearTimeout(timer.current);
    // Where it opens. After that the wheel leads and the value follows.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const turn = (i: number) => {
    const to = held(i);
    setNear(to);
    onIndex(to);
    box.current?.scrollTo({ top: to * ROW, behavior: still() ? 'auto' : 'smooth' });
  };
  const key = (e: KeyboardEvent) => {
    const by: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5, Home: -items.length, End: items.length };
    if (by[e.key] !== undefined) {
      e.preventDefault();
      turn(index + by[e.key]);
    }
    const side = e.key === 'ArrowLeft' ? 'previousElementSibling' : e.key === 'ArrowRight' ? 'nextElementSibling' : null;
    if (side) {
      e.preventDefault();
      (e.currentTarget[side] as HTMLElement | null)?.focus?.({ preventScroll: true });
    }
  };
  return (
    <div
      ref={box}
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={index}
      aria-valuemin={0}
      aria-valuemax={items.length - 1}
      aria-valuetext={items[index]}
      onKeyDown={key}
      onScroll={(e) => {
        const i = held(Math.round(e.currentTarget.scrollTop / ROW));
        setNear(i);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => {
          if (i !== index) onIndex(i);
        }, 90);
      }}
      className={
        'rb-wheel relative h-[180px] min-w-0 flex-1 snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-[8px] py-[72px] outline-none ' +
        'focus-visible:shadow-[inset_0_0_0_1px_var(--border-primary-default)]'
      }
    >
      {items.map((t, i) => (
        <div
          key={t}
          aria-hidden
          onClick={() => turn(i)}
          className={
            'flex h-[36px] cursor-pointer select-none snap-center items-center justify-center tabular-nums transition-colors duration-150 ' + BODY_4A + ' ' +
            (i === near ? 'font-medium text-[var(--text-primary-default)]' : 'text-[var(--text-default-placeholder)]')
          }
        >
          {t}
        </div>
      ))}
    </div>
  );
}

const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1));
const STEP = 5;
const MINUTES = Array.from({ length: 60 / STEP }, (_, i) => two(i * STEP));

function TimeWheel({ value, onChange, onDone }: { value: string; onChange: (v: string) => void; onDone: () => void }) {
  const [h, m] = value.split(':').map(Number);
  const pm = h >= 12;
  const hour = (h % 12 || 12) - 1;
  const put = (hourAt: number, minute: number, late: boolean) => onChange(`${two(((hourAt + 1) % 12) + (late ? 12 : 0))}:${two(minute)}`);
  return (
    <div
      className="relative flex gap-[4px] p-[8px]"
      onKeyDown={(e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        onDone();
      }}
    >
      <span aria-hidden className="absolute inset-x-[8px] top-1/2 h-[36px] -translate-y-1/2 rounded-[8px] bg-[var(--surface-primary-subtle)]" />
      <Wheel start label="Hour" items={HOURS} index={hour} onIndex={(i) => put(i, m, pm)} />
      <Wheel label="Minute" items={MINUTES} index={Math.floor(m / STEP)} onIndex={(i) => put(hour, i * STEP, pm)} />
      <Wheel label="AM or PM" items={['AM', 'PM']} index={Number(pm)} onIndex={(i) => put(hour, m, i === 1)} />
    </div>
  );
}

/** `value` is a 24-hour `HH:mm`; it is read and picked on a 12-hour clock.
 *  Escape puts back the time it opened on. */
export function TimeField({ id, label, value, invalid, describedBy, onChange }: {
  id?: string;
  label: string;
  value: string;
  invalid?: boolean;
  describedBy?: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLDivElement>(null);
  const was = useRef(value);
  const [h, m] = value.split(':').map(Number);
  return (
    <>
      <PickField
        id={id}
        label={label}
        value={`${h % 12 || 12}:${two(m)} ${h < 12 ? 'AM' : 'PM'}`}
        glyph={Clock03Icon}
        invalid={invalid}
        describedBy={describedBy}
        open={open}
        onToggle={() => {
          was.current = value;
          setOpen((o) => !o);
        }}
        anchor={anchor}
      />
      <FloatPanel
        open={open}
        onClose={(why) => {
          if (why === 'escape') onChange(was.current);
          setOpen(false);
        }}
        anchor={anchor}
        label={label}
        width={220}
      >
        <TimeWheel value={value} onChange={onChange} onDone={() => setOpen(false)} />
      </FloatPanel>
    </>
  );
}
