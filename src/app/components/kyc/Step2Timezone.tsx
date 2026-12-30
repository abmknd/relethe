import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { StepProps } from './kycData';
import { FieldLead, Icon, SettingsField, BODY_4A, BODY_5A, TITLE_4B, TITLE_5 } from '../../ds';
import { SearchIcon, Tick02Icon } from '../../../assets/system-icons';
import flags from '../../../assets/globe/flags.webp';
import { Em } from './kycKit';
import { Globe } from './timezone/globe';
import { cityNamed, everyZone, findZones, gmtOf, guessCity, landName, savedZone, timeIn, type City } from './timezone/zones';

/**
 * STEP 2, YOUR TIMEZONE (the owner's draft, 2026-12-30). It was a list of cities with
 * their evenings drawn as bars; now we guess from your clock, show it on a globe, and
 * all you do is say yes. The guess asks for no permission.
 */

const Flag = ({ c }: { c: City }) => (
  <span
    aria-hidden
    className="block h-[15px] w-[20px] shrink-0 rounded-[2px] shadow-[inset_0_0_0_0.5px_var(--border-neutral-deep)]"
    style={{ background: `url("${flags}") ${-c.flag[0] * 20}px ${-c.flag[1] * 15}px / 320px 150px` }}
  />
);

export function Step2Timezone({ data, updateData }: StepProps) {
  const me = cityNamed(data.city);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [hi, setHi] = useState(0);
  const [over, setOver] = useState('');
  const [tall, setTall] = useState(276);
  const [, tick] = useState(0);

  const pick = (c: City, sure = true) => {
    updateData({ city: c.name, zone: c.zone, timezone: savedZone(c.zone), citySure: sure });
    setOpen(false);
    setQ('');
    input.current?.blur();
  };
  const pickRef = useRef(pick);
  pickRef.current = pick;

  /* The guess, once. A city you chose earlier is kept. */
  useEffect(() => {
    if (me) return;
    const g = guessCity();
    if (g) pickRef.current(g, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* The clocks move. */
  useEffect(() => {
    const t = window.setInterval(() => tick((n) => n + 1), 15000);
    return () => window.clearInterval(t);
  }, []);

  const sections = useMemo(() => (open ? findZones(q, me) : []), [open, q, me]);
  const rows = useMemo(() => sections.flatMap((s) => s.cities), [sections]);
  const at = Math.min(hi, rows.length - 1);
  /* The globe faces the row you are on, else your city. */
  const facing = (open && rows[at]) || me;

  const box = useRef<HTMLDivElement>(null);
  const ground = useRef<HTMLCanvasElement>(null);
  const map = useRef<HTMLCanvasElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const globe = useRef<Globe | null>(null);
  useEffect(() => {
    const el = box.current!;
    const g = new Globe(
      { box: el, ground: ground.current!, map: map.current!, pin: pin.current! },
      {
        pick: (c) => pickRef.current(c),
        over: (l) => setOver(l ? (l.cc ? landName(l.cc) : l.name ?? '') : ''),
        size: (h) => setTall(h > 370 ? h - 142 : Math.max(196, h - 12)),
      },
      cityNamed(data.city) ?? guessCity(),
    );
    globe.current = g;
    const on = { pointerdown: (e: PointerEvent) => g.down(e), pointermove: (e: PointerEvent) => g.move(e), pointerup: (e: PointerEvent) => g.up(e), pointercancel: (e: PointerEvent) => g.up(e, true), pointerleave: () => g.leave() };
    const each = Object.entries(on) as [keyof typeof on, (e: PointerEvent) => void][];
    each.forEach(([k, f]) => el.addEventListener(k, f));
    return () => {
      each.forEach(([k, f]) => el.removeEventListener(k, f));
      g.stop();
      globe.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => globe.current?.face(facing, open), [facing, open]);

  const start = () => {
    if (open) return;
    setOpen(true);
    setQ('');
    setHi(Math.max(0, everyZone(me).flatMap((s) => s.cities).indexOf(me ?? cityNamed('London')!)));
  };
  /* It opens at your own time zone, its name at the top. */
  useLayoutEffect(() => {
    const l = list.current;
    if (!l) return;
    if (q.trim()) {
      l.scrollTop = 0;
      return;
    }
    let head = l.querySelector<HTMLElement>('[aria-selected="true"]');
    while (head && !head.dataset.zone) head = head.previousElementSibling as HTMLElement | null;
    let y = 0;
    for (const n of Array.from(l.children) as HTMLElement[]) {
      if (n === head) break;
      y += n.offsetHeight;
    }
    l.scrollTop = head ? y : 0;
  }, [open, q]);
  const step = (by: number) => {
    if (!rows.length) return;
    const to = (at + by + rows.length) % rows.length;
    setHi(to);
    const l = list.current;
    const row = l?.querySelector<HTMLElement>(`#kyc-city-${rows[to].i}`);
    if (!l || !row) return;
    if (row.offsetTop - 36 < l.scrollTop) l.scrollTop = row.offsetTop - 36;
    else if (row.offsetTop + 44 > l.scrollTop + l.clientHeight) l.scrollTop = row.offsetTop + 44 - l.clientHeight;
  };
  /* Escape closes the list, not whatever sign up is standing in. */
  useEffect(() => {
    if (!open) return;
    const esc = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      e.preventDefault();
      input.current?.blur();
    };
    window.addEventListener('keydown', esc, true);
    return () => window.removeEventListener('keydown', esc, true);
  }, [open]);

  let n = 0;
  return (
    <div className="flex min-h-0 w-full flex-1 flex-col">
      <div aria-live="polite" className="flex shrink-0 flex-col gap-[8px] px-[20px] pt-[4px]">
        <div className="flex items-start justify-between gap-[16px]">
          <h2 className="type-display text-[30px] font-normal leading-[110%] text-[var(--text-default-heading)]">
            {!me ? <>Where in the world <Em>are you?</Em></> : data.citySure ? <>Hello, <Em>{me.name}.</Em></> : <>Are you in <Em>{me.name}?</Em></>}
          </h2>
          {me && <span className={'mt-[2px] flex h-[28px] shrink-0 items-center whitespace-nowrap rounded-full bg-[var(--color-yellow-100)] px-[12px] tabular-nums text-[var(--text-default-heading)] ' + TITLE_4B}>{gmtOf(me.zone)}</span>}
        </div>
        <p className={'text-[var(--text-default-caption)] ' + BODY_4A}>Find and select your time zone below.</p>
      </div>

      <div className="relative z-[3] mx-[20px] mt-[20px] shrink-0">
        <SettingsField
          lead={me && !open ? <Flag c={me} /> : <span className="flex w-[20px] justify-center"><FieldLead glyph={SearchIcon} /></span>}
          action={me && !open ? <button type="button" onClick={() => input.current?.focus()} className={'shrink-0 text-[var(--text-default-highlight-blue)] ' + TITLE_5}>CHANGE</button> : undefined}
        >
          <input
            ref={input}
            type="text"
            role="combobox"
            aria-label="Your city"
            aria-expanded={open}
            aria-controls="kyc-cities"
            aria-autocomplete="list"
            aria-activedescendant={open && rows[at] ? `kyc-city-${rows[at].i}` : undefined}
            autoComplete="off"
            spellCheck={false}
            value={open ? q : me?.name ?? ''}
            placeholder="Search a city, country or time zone"
            onFocus={start}
            onBlur={() => {
              setOpen(false);
              setQ('');
            }}
            onChange={(e) => {
              setOpen(true);
              setQ(e.currentTarget.value);
              setHi(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                step(e.key === 'ArrowDown' ? 1 : -1);
              } else if (e.key === 'Enter' && open && rows[at]) {
                e.preventDefault();
                pick(rows[at]);
              }
            }}
            className={'h-[24px] min-w-0 flex-1 cursor-pointer bg-transparent text-[var(--text-default-body)] outline-none placeholder:text-[var(--text-default-placeholder)] focus:cursor-text pointer-coarse:text-[16px] ' + BODY_4A}
          />
        </SettingsField>
        {open && (
          <ul
            ref={list}
            id="kyc-cities"
            role="listbox"
            aria-label="Cities by time zone"
            /* Pressing a row must not blur the field first. */
            onMouseDown={(e) => e.preventDefault()}
            style={{ maxHeight: tall }}
            className="app-scroll absolute inset-x-0 top-[56px] overflow-y-auto overflow-x-hidden overscroll-contain rounded-[8px] border border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)] px-[4px] pb-[4px]"
          >
            {sections.flatMap((s) => [
              ...(s.name ? [
                <li key={'z' + s.name} role="presentation" data-zone="true" className={'sticky top-0 z-[1] -mx-[4px] flex h-[36px] items-center justify-between bg-[var(--surface-neutral-subtle)] px-[16px] text-[var(--text-default-caption)] ' + BODY_5A}>
                  <span>{s.name}</span>
                  {!s.plain && <time className="tabular-nums">{timeIn(s.cities[0].zone)}</time>}
                </li>,
              ] : []),
              ...s.cities.map((c) => {
                const i = n++;
                return (
                  <li
                    key={(s.name ?? '') + c.i}
                    id={`kyc-city-${c.i}`}
                    role="option"
                    aria-selected={i === at}
                    onClick={() => pick(c)}
                    onPointerMove={(e) => {
                      if (e.pointerType === 'mouse' && i !== at) setHi(i);
                    }}
                    className={'flex h-[40px] cursor-pointer items-center gap-[12px] rounded-[6px] px-[12px] ' + (i === at ? 'bg-[var(--surface-primary-subtle)]' : '')}
                  >
                    <Flag c={c} />
                    <span className={'whitespace-nowrap text-[var(--text-default-heading)] ' + TITLE_4B}>{c.name}</span>
                    <span className={'min-w-0 flex-1 truncate text-[var(--text-default-subtle)] ' + BODY_4A}>{c.land}</span>
                    {s.plain && <time className={'whitespace-nowrap tabular-nums text-[var(--text-default-subtle)] ' + BODY_5A}>{timeIn(c.zone)}</time>}
                    {c === me && <span className="flex text-[var(--icons-primary-default)]"><Icon as={Tick02Icon} size={16} /></span>}
                  </li>
                );
              }),
            ])}
            {rows.length === 0 && <li role="presentation" className={'p-[12px] text-[var(--text-default-caption)] ' + BODY_4A}>We don’t have that one yet. Pick the nearest city.</li>}
          </ul>
        )}
      </div>

      <div ref={box} data-component="globe" className="group relative mt-[4px] min-h-[260px] flex-1 cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing">
        <canvas ref={ground} aria-hidden className="absolute inset-0 size-full" />
        <canvas ref={map} aria-hidden className="absolute inset-0 size-full" />
        <p aria-hidden className={'pointer-events-none absolute inset-x-0 bottom-[12px] text-center text-[var(--text-neutral-heading)] [text-shadow:0_0_4px_var(--color-blue-700),0_0_4px_var(--color-blue-700)] ' + TITLE_5}>{over}</p>
        <div ref={pin} aria-hidden style={{ opacity: 0 }} className="group/pin pointer-events-none absolute left-0 top-0 size-0 transition-opacity duration-200">
          <span className="absolute -left-[14px] -top-[14px] size-[28px] rounded-full bg-[var(--color-yellow-600)] motion-safe:animate-ping" />
          <span className="absolute -left-[7px] -top-[7px] size-[14px] rounded-full border-[3px] border-[var(--color-white)] bg-[var(--color-blue-600)] shadow-[0_0_0_4px_var(--color-yellow-600)]" />
          <span className={'absolute bottom-[18px] left-0 flex h-[28px] origin-bottom-left -translate-x-1/2 items-center whitespace-nowrap rounded-full bg-[var(--color-blue-600)] px-[12px] tabular-nums text-[var(--text-neutral-heading)] opacity-0 shadow-[0_0_0_1px_var(--color-blue-200)] transition-opacity duration-300 group-data-[landed=true]/pin:opacity-100 ' + TITLE_5}>
            {facing && `It’s ${timeIn(facing.zone)}`}
          </span>
        </div>
      </div>
    </div>
  );
}
